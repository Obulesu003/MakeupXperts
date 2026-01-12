import { NextRequest, NextResponse } from "next/server";
import { BlobServiceClient } from "@azure/storage-blob";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { fileTypeFromBuffer } from "file-type";
import { rateLimit, getClientIp, rateLimitResponse } from "@/lib/rate-limit";

export const config = {
  api: {
    bodyParser: {
      sizeLimit: "50mb",
    },
  },
};

const getConnectionString = () => {
  const connStr = process.env.AZURE_STORAGE_CONNECTION_STRING?.trim();
  const accName = process.env.AZURE_STORAGE_ACCOUNT_NAME?.trim();
  const accKey = process.env.AZURE_STORAGE_ACCOUNT_KEY?.trim();

  // Prefer split variables if available
  if (accName && accKey) {
    return `DefaultEndpointsProtocol=https;AccountName=${accName};AccountKey=${accKey};EndpointSuffix=core.windows.net`;
  }
  if (connStr) return connStr;
  return null;
};

const containerName =
  process.env.AZURE_STORAGE_CONTAINER_NAME || "portfolio-images";

/**
 * POST - Upload file to Azure Blob Storage
 * 
 * IMPORTANT: This endpoint now REQUIRES Azure Storage.
 * Local storage fallback has been removed for production readiness.
 */
export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions);

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Rate Limiting (Cost Control)
  const ip = getClientIp(request);
  const limit = await rateLimit(ip, "azure-upload");
  if (!limit.allowed) {
    return rateLimitResponse(limit.retryAfter);
  }

  // PRODUCTION REQUIREMENT: Azure Storage must be configured
  const connectionString = getConnectionString();
  if (!connectionString) {
    console.error("[UPLOAD] AZURE_STORAGE_CONNECTION_STRING not configured!");
    return NextResponse.json(
      { error: "File storage not configured. Please contact support." },
      { status: 503 }
    );
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file") as File;
    const folder = (formData.get("folder") as string) || "general";

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    // 1. Validations
    const allowedImageTypes = [
      "image/jpeg",
      "image/jpg",
      "image/png",
      "image/webp",
    ];
    const allowedVideoTypes = ["video/mp4", "video/webm"];
    const safeMimes = [...allowedImageTypes, ...allowedVideoTypes];

    const isVideo = allowedVideoTypes.includes(file.type);
    const maxSize = isVideo ? 50 * 1024 * 1024 : 10 * 1024 * 1024;

    if (file.size > maxSize) {
      return NextResponse.json(
        { error: `File too large. Max size: ${isVideo ? "50MB" : "10MB"}` },
        { status: 400 }
      );
    }

    // 2. Magic Byte Check (prevent file type spoofing)
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const type = await fileTypeFromBuffer(buffer);

    if (!type || !safeMimes.includes(type.mime)) {
      return NextResponse.json(
        { error: "Invalid file content. Only images and videos are allowed." },
        { status: 400 }
      );
    }

    // 3. Generate secure filename
    const timestamp = Date.now();
    const randomString = Math.random().toString(36).substring(2, 10);
    const extension = type.ext;
    const filename = `${timestamp}-${randomString}.${extension}`;

    // Sanitize folder name (prevent path traversal)
    const safeFolder = folder.replace(/[^a-zA-Z0-9_-]/g, "");

    // 4. Upload to Azure Blob Storage
    console.log(`[UPLOAD] Starting upload for user ${session.user.id}, file: ${filename}`);
    
    const blobServiceClient =
      BlobServiceClient.fromConnectionString(connectionString);
    const containerClient =
      blobServiceClient.getContainerClient(containerName);
    
    // Create container if it doesn't exist (first upload)
    await containerClient.createIfNotExists({ access: "blob" });

    const blobName = `${safeFolder}/${session.user.id}/${filename}`;
    const blockBlobClient = containerClient.getBlockBlobClient(blobName);

    console.log(`[UPLOAD] Uploading to blob: ${blobName}`);
    await blockBlobClient.upload(buffer, buffer.length, {
      blobHTTPHeaders: { blobContentType: type.mime },
    });

    console.log(`[UPLOAD] Success: ${blockBlobClient.url}`);
    return NextResponse.json({
      success: true,
      url: blockBlobClient.url,
      filename: blobName,
      provider: "azure",
    });
  } catch (error: any) {
    console.error("[UPLOAD] Azure upload error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to upload file. Please try again." },
      { status: 500 }
    );
  }
}

/**
 * DELETE - Remove file from Azure Blob Storage
 * 
 * SECURITY: Validates that the file belongs to the current user
 */
export async function DELETE(request: NextRequest) {
  const session = await getServerSession(authOptions);

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const connectionString = getConnectionString();
  if (!connectionString) {
    return NextResponse.json(
      { error: "Storage not configured" },
      { status: 503 }
    );
  }

  try {
    const { searchParams } = new URL(request.url);
    const filename = searchParams.get("filename");

    if (!filename) {
      return NextResponse.json(
        { error: "No filename provided" },
        { status: 400 }
      );
    }

    // SECURITY: Validate the filename contains the user's ID
    // This prevents users from deleting other users' files
    if (!filename.includes(session.user.id)) {
      return NextResponse.json(
        { error: "Forbidden: Cannot delete this file" },
        { status: 403 }
      );
    }

    // SECURITY: Prevent path traversal attacks
    if (filename.includes("..") || filename.includes("//")) {
      return NextResponse.json(
        { error: "Invalid filename" },
        { status: 400 }
      );
    }

    const blobServiceClient =
      BlobServiceClient.fromConnectionString(connectionString);
    const containerClient =
      blobServiceClient.getContainerClient(containerName);
    const blockBlobClient = containerClient.getBlockBlobClient(filename);

    // Check if blob exists before deleting
    const exists = await blockBlobClient.exists();
    if (!exists) {
      return NextResponse.json(
        { error: "File not found" },
        { status: 404 }
      );
    }

    await blockBlobClient.delete();

    return NextResponse.json({
      success: true,
      message: "File deleted successfully",
    });
  } catch (error) {
    console.error("[DELETE] Azure delete error:", error);
    return NextResponse.json(
      { error: "Failed to delete file" },
      { status: 500 }
    );
  }
}
