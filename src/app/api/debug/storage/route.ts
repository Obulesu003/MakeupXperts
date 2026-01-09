import { NextResponse } from "next/server";
import { BlobServiceClient } from "@azure/storage-blob";

export async function GET() {
  const connectionString = process.env.AZURE_STORAGE_CONNECTION_STRING;
  const accName = process.env.AZURE_STORAGE_ACCOUNT_NAME;
  const accKey = process.env.AZURE_STORAGE_ACCOUNT_KEY;
  const containerName = process.env.AZURE_STORAGE_CONTAINER_NAME || "portfolio-images";

  const effectiveConnStr = connectionString || (accName && accKey ? `DefaultEndpointsProtocol=https;AccountName=${accName};AccountKey=${accKey};EndpointSuffix=core.windows.net` : null);

  const results: any = {
    env_vars: {
      has_connection_string: !!connectionString,
      has_acc_name: !!accName,
      has_acc_key: !!accKey,
      container_name: containerName,
      effective_method: connectionString ? "CONNECTION_STRING" : (accName && accKey ? "NAME_AND_KEY" : "NONE"),
      connection_string_preview: effectiveConnStr ? `${effectiveConnStr.substring(0, 30)}...` : "MISSING"
    },
    azure_test: null
  };

  if (!effectiveConnStr) {
    return NextResponse.json(results);
  }

  try {
    const blobServiceClient = BlobServiceClient.fromConnectionString(effectiveConnStr);
    const containerClient = blobServiceClient.getContainerClient(containerName);

    // Test connectivity by getting properties or listing
    // We try to just check if container exists first (requires less permission than listing all)
    const exists = await containerClient.exists();
    results.azure_test = {
      success: true,
      container_exists: exists,
      message: exists ? "Connection successful and container found." : "Connection successful but container not found."
    };
  } catch (error: any) {
    results.azure_test = {
      success: false,
      error_message: error.message,
      error_code: error.code,
      details: error.details
    };
  }

  return NextResponse.json(results);
}
