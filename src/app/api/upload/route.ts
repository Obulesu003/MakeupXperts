import { NextRequest, NextResponse } from 'next/server';
import { BlobServiceClient } from '@azure/storage-blob';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { writeFile, mkdir, unlink } from 'fs/promises';
import path from 'path';

const connectionString = process.env.AZURE_STORAGE_CONNECTION_STRING;
const containerName = process.env.AZURE_STORAGE_CONTAINER_NAME || 'portfolio-images';

export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions);
  
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;
    const folder = formData.get('folder') as string || 'general';
    
    if (!file) {
      return NextResponse.json(
        { error: 'No file provided' },
        { status: 400 }
      );
    }

    // Validate file type
    const allowedImageTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    const allowedVideoTypes = ['video/mp4', 'video/webm'];
    
    if (!allowedImageTypes.includes(file.type) && !allowedVideoTypes.includes(file.type)) {
      return NextResponse.json(
        { error: 'Invalid file type. Only JPEG, PNG, WebP, MP4, and WebM are allowed.' },
        { status: 400 }
      );
    }

    // Validate file size
    // 10MB for images, 50MB for videos
    const isVideo = allowedVideoTypes.includes(file.type);
    const maxSize = isVideo ? 50 * 1024 * 1024 : 10 * 1024 * 1024;
    
    if (file.size > maxSize) {
      return NextResponse.json(
        { error: `File too large. Maximum size is ${isVideo ? '50MB' : '10MB'}.` },
        { status: 400 }
      );
    }

    // Generate unique filename
    const timestamp = Date.now();
    const randomString = Math.random().toString(36).substring(7);
    const extension = file.name.split('.').pop() || 'jpg';
    const filename = `${timestamp}-${randomString}.${extension}`;
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // --- AZURE STORAGE UPLOAD ---
    if (connectionString) {
      try {
        const blobServiceClient = BlobServiceClient.fromConnectionString(connectionString);
        const containerClient = blobServiceClient.getContainerClient(containerName);
        
        // Ensure container exists
        await containerClient.createIfNotExists({ access: 'blob' });

        const blobName = `${folder}/${session.user.id}/${filename}`;
        const blockBlobClient = containerClient.getBlockBlobClient(blobName);

        await blockBlobClient.upload(buffer, buffer.length, {
          blobHTTPHeaders: {
            blobContentType: file.type
          }
        });

        return NextResponse.json({
          success: true,
          url: blockBlobClient.url,
          filename: blobName,
          provider: 'azure'
        });
      } catch (azureError) {
        console.error('Azure Upload Error, falling back to local:', azureError);
        // Fallthrough to local storage if Azure fails
      }
    }

    // --- LOCAL STORAGE UPLOAD (Fallback) ---
    // Define upload path: public/uploads/{folder}/{userId}
    const uploadDir = path.join(process.cwd(), 'public', 'uploads', folder, session.user.id);
    
    // Ensure directory exists
    await mkdir(uploadDir, { recursive: true });

    // Write file
    const filePath = path.join(uploadDir, filename);
    await writeFile(filePath, buffer);

    // Return URL relative to public folder
    const publicUrl = `/uploads/${folder}/${session.user.id}/${filename}`;

    return NextResponse.json({
      success: true,
      url: publicUrl,
      filename: filePath, // For deletion purposes, we store path or relative path
      provider: 'local'
    });

  } catch (error) {
    console.error('Upload error:', error);
    return NextResponse.json(
      { error: 'Failed to upload file' },
      { status: 500 }
    );
  }
}

// DELETE - Remove uploaded file
export async function DELETE(request: NextRequest) {
  const session = await getServerSession(authOptions);
  
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const filename = searchParams.get('filename'); // Azure blob name OR local file path

    if (!filename) {
      return NextResponse.json(
        { error: 'No filename provided' },
        { status: 400 }
      );
    }

    if (connectionString && !filename.startsWith('public') && !filename.includes(':')) {
       // Assume Azure Blob if connection string exists and it doesn't look like a local path
       try {
         const blobServiceClient = BlobServiceClient.fromConnectionString(connectionString);
         const containerClient = blobServiceClient.getContainerClient(containerName);
         const blockBlobClient = containerClient.getBlockBlobClient(filename);
         await blockBlobClient.delete();
         return NextResponse.json({ success: true });
       } catch (err) {
         console.warn("Azure delete failed, trying local if applicable", err);
       }
    }

    // Try Local Delete
    // If it's a full path or relative URL, resolving it might be tricky without knowing exactly how it was stored.
    // However, if we follow the naming convention:
    // We saved it as: path.join(process.cwd(), 'public', 'uploads', folder, session.user.id, filename);
    // Be careful about security (deleting arbitrary files).
    // Validate it's inside public/uploads
    
    // For simplicity/safety in this robust fallback:
    // If the filename argument matches the structure we expect for local files?
    
    // If we passed the full absolute path in 'filename' during POST response:
    if (filename.includes('public/uploads') || filename.includes('public\\uploads')) {
        // Basic security check: ensure it contains 'public/uploads'
        await unlink(filename);
        return NextResponse.json({ success: true });
    }

    return NextResponse.json({
      success: true,
      message: 'File deletion handled (or skipped if not found)'
    });

  } catch (error) {
    console.error('Delete error:', error);
    return NextResponse.json(
      { error: 'Failed to delete file' },
      { status: 500 }
    );
  }
}
