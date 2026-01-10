import { NextResponse } from "next/server";
import { BlobServiceClient } from "@azure/storage-blob";

export async function GET() {
  const connectionString = process.env.AZURE_STORAGE_CONNECTION_STRING?.trim();
  const accName = process.env.AZURE_STORAGE_ACCOUNT_NAME?.trim();
  const accKey = process.env.AZURE_STORAGE_ACCOUNT_KEY?.trim();
  const containerName = (process.env.AZURE_STORAGE_CONTAINER_NAME || "portfolio-images").trim();

  // Diagnostic checks
  const diagnostics = {
    acc_name: {
      exists: !!accName,
      length: accName?.length || 0,
    },
    acc_key: {
      exists: !!accKey,
      length: accKey?.length || 0,
      is_base64: accKey ? /^[A-Za-z0-9+/=]+$/.test(accKey) : false,
      ends_with_equals: accKey?.endsWith("==") || false,
      preview: accKey ? `${accKey.substring(0, 5)}...${accKey.substring(accKey.length - 5)}` : "N/A"
    },
    connection_string: {
      exists: !!connectionString,
      length: connectionString?.length || 0,
      contains_key: connectionString?.includes("AccountKey=") || false,
    }
  };

  const results: any = {
    diagnostics,
    tests: []
  };

  // Test 1: Using reconstructed string (Priority)
  if (accName && accKey) {
    const reconStr = `DefaultEndpointsProtocol=https;AccountName=${accName};AccountKey=${accKey};EndpointSuffix=core.windows.net`;
    try {
      const client = BlobServiceClient.fromConnectionString(reconStr);
      const container = client.getContainerClient(containerName);
      await container.exists();
      results.tests.push({ method: "NAME_AND_KEY", success: true });
    } catch (e: any) {
      results.tests.push({ method: "NAME_AND_KEY", success: false, error: e.message, code: e.code });
    }
  }

  // Test 2: Using raw connection string
  if (connectionString) {
    try {
      const client = BlobServiceClient.fromConnectionString(connectionString);
      const container = client.getContainerClient(containerName);
      await container.exists();
      results.tests.push({ method: "CONNECTION_STRING", success: true });
    } catch (e: any) {
      results.tests.push({ method: "CONNECTION_STRING", success: false, error: e.message, code: e.code });
    }
  }

  return NextResponse.json(results);
}

