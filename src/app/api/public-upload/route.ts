import { NextRequest, NextResponse } from "next/server";
import { BlobServiceClient } from "@azure/storage-blob";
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

  // Prefer split variables if available as they are more explicit in Vercel UI
  if (accName && accKey) {
    return `DefaultEndpointsProtocol=https;AccountName=${accName};AccountKey=${accKey};EndpointSuffix=core.windows.net`;
  }
  if (connStr) return connStr;
  return null;
};

const containerName =
  process.env.AZURE_STORAGE_CONTAINER_NAME || "portfolio-images";

/**
 * Public upload endpoint for artist registration (no auth required)
 * Files are stored in Azure Blob Storage under the specified folder.
 * SECURED: Validates File Magic Bytes & Enforces Rate Limits.
 */
export async function POST(request: NextRequest) {
  // 1. Rate Limit (Critical for public write)
  const ip = getClientIp(request);
  const limit = await rateLimit(ip, "public-upload");
  if (!limit.allowed) {
    return rateLimitResponse(limit.retryAfter);
  }

  // PRODUCTION REQUIREMENT: Azure Storage must be configured
  const connectionString = getConnectionString();
  if (!connectionString) {
    console.error("[PUBLIC_UPLOAD] Azure Storage credentials missing (CONNECTION_STRING or NAME+KEY)");
    return NextResponse.json(
      { error: "Storage configuration missing. Contact support." },
      { status: 503 }
    );
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file") as File;
    const folder = (formData.get("folder") as string) || "registration";

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    // 1. Content-Length Check
    const allowedImageTypes = [
      "image/jpeg",
      "image/jpg",
      "image/png",
      "image/webp",
    ];
    const allowedVideoTypes = ["video/mp4", "video/webm", "video/quicktime"];
    
    const isVideo = allowedVideoTypes.includes(file.type);
    const maxSize = isVideo ? 50 * 1024 * 1024 : 10 * 1024 * 1024; // 10MB / 50MB

    if (file.size > maxSize) {
      return NextResponse.json({ error: "File too large" }, { status: 400 });
    }

    // 2. Magic Byte Validation
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const type = await fileTypeFromBuffer(buffer);

    if (!type) {
      return NextResponse.json(
        { error: "Could not detect file type" },
        { status: 400 },
      );
    }

    // Whitelist allowed MIME types strictly
    const safeMimes = [...allowedImageTypes, ...allowedVideoTypes];
    if (!safeMimes.includes(type.mime)) {
      console.error(
        `Security Alert: Upload attempt with mismatched type. Claimed: ${file.type}, Real: ${type.mime}`,
      );
      return NextResponse.json(
        { error: "Invalid file content. Spoofing detected." },
        { status: 400 },
      );
    }

    // 3. Generate Secure Filename
    const timestamp = Date.now();
    const randomString = Math.random().toString(36).substring(7);
    const extension = type.ext;
    const filename = `${timestamp}-${randomString}.${extension}`;

    // 4. Upload to Azure Blob Storage
    const safeFolder = folder.replace(/[^a-zA-Z0-9_-]/g, ""); // Alphanumeric only
    
    console.log(`[PUBLIC_UPLOAD] Starting upload for ${filename} to folder ${safeFolder}`);
    
    const blobServiceClient = BlobServiceClient.fromConnectionString(connectionString);
    const containerClient = blobServiceClient.getContainerClient(containerName);
    
    // Create container if it doesn't exist
    await containerClient.createIfNotExists({ access: "blob" });

    // Path structure: folder/filename (No User ID available yet)
    const blobName = `${safeFolder}/${filename}`;
    const blockBlobClient = containerClient.getBlockBlobClient(blobName);

    console.log(`[PUBLIC_UPLOAD] Uploading to blob: ${blobName}`);
    await blockBlobClient.upload(buffer, buffer.length, {
      blobHTTPHeaders: { blobContentType: type.mime },
    });

    console.log(`[PUBLIC_UPLOAD] Success: ${blockBlobClient.url}`);
    return NextResponse.json({
      success: true,
      url: blockBlobClient.url,
      filename: blobName,
      provider: "azure",
    });

  } catch (error: any) {
    console.error("[PUBLIC_UPLOAD] Error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to upload file" },
      { status: 500 },
    );
  }
}
