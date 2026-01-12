import { NextRequest, NextResponse } from "next/server";
import { 
  BlobServiceClient, 
  generateBlobSASQueryParameters, 
  BlobSASPermissions, 
  StorageSharedKeyCredential 
} from "@azure/storage-blob";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { rateLimit, getClientIp, rateLimitResponse } from "@/lib/rate-limit";

const getCredentials = () => {
  const accountName = process.env.AZURE_STORAGE_ACCOUNT_NAME?.trim();
  const accountKey = process.env.AZURE_STORAGE_ACCOUNT_KEY?.trim();
  
  if (!accountName || !accountKey) return null;
  return { accountName, accountKey };
};

const containerName = process.env.AZURE_STORAGE_CONTAINER_NAME || "portfolio-images";

export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions);
  // SAS tokens can also be used for public uploads (e.g. during registration)
  // If no session, we still allow it but maybe with a more strict rate limit.
  
  const ip = getClientIp(request);
  const limit = await rateLimit(ip, "sas-token");
  if (!limit.allowed) {
    return rateLimitResponse(limit.retryAfter);
  }

  const credentials = getCredentials();
  if (!credentials) {
    return NextResponse.json({ error: "Storage not configured" }, { status: 503 });
  }

  try {
    const { filename, contentType, folder = "general" } = await request.json();

    if (!filename || !contentType) {
      return NextResponse.json({ error: "Filename and contentType are required" }, { status: 400 });
    }

    // Sanitize folder
    const safeFolder = folder.replace(/[^a-zA-Z0-9_-]/g, "");
    const userId = session?.user?.id || "anonymous";
    const blobName = `${safeFolder}/${userId}/${Date.now()}-${filename}`;

    const sharedKeyCredential = new StorageSharedKeyCredential(
      credentials.accountName,
      credentials.accountKey
    );

    // Set expiry to 30 minutes
    const expiresOn = new Date();
    expiresOn.setMinutes(expiresOn.getMinutes() + 30);

    const sasToken = generateBlobSASQueryParameters(
      {
        containerName,
        blobName,
        permissions: BlobSASPermissions.parse("w"), // Write only
        expiresOn,
        contentType,
      },
      sharedKeyCredential
    ).toString();

    const uploadUrl = `https://${credentials.accountName}.blob.core.windows.net/${containerName}/${blobName}?${sasToken}`;

    return NextResponse.json({
      uploadUrl,
      blobUrl: `https://${credentials.accountName}.blob.core.windows.net/${containerName}/${blobName}`,
      blobName,
    });
  } catch (error: any) {
    console.error("[SAS] Error generating SAS token:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
