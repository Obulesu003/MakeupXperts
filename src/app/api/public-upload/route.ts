import { NextRequest, NextResponse } from "next/server";
import { writeFile, mkdir } from "fs/promises";
import path from "path";
import { fileTypeFromBuffer } from "file-type";

/**
 * Public upload endpoint for artist registration (no auth required)
 * Files are stored in public/uploads/registration/{timestamp}-{random}
 * SECURED: Now validates File Magic Bytes to prevent Malware/Spoofing.
 */
export async function POST(request: NextRequest) {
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

    // 3. Generate Secure Filename (Ignore user filename)
    const timestamp = Date.now();
    const randomString = Math.random().toString(36).substring(7);
    const extension = type.ext; // Use the REAL extension
    const filename = `${timestamp}-${randomString}.${extension}`;

    // 4. Save to Disk
    // Path Traversal Prevention: 'folder' is still from user input, but we prefix it firmly.
    // Ideally sanitize 'folder' too.
    const safeFolder = folder.replace(/[^a-zA-Z0-9_-]/g, ""); // Alphanumeric only
    const uploadDir = path.join(
      process.cwd(),
      "public",
      "uploads",
      "registration",
      safeFolder,
    );

    await mkdir(uploadDir, { recursive: true });

    const filePath = path.join(uploadDir, filename);
    await writeFile(filePath, buffer);

    const publicUrl = `/uploads/registration/${safeFolder}/${filename}`;

    return NextResponse.json({
      success: true,
      url: publicUrl,
      filename: filename,
    });
  } catch (error) {
    console.error("Public upload error:", error);
    return NextResponse.json(
      { error: "Failed to upload file" },
      { status: 500 },
    );
  }
}
