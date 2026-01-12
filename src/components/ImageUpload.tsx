"use client";

import { useState, useRef } from "react";
import styles from "./ImageUpload.module.css";
import { compressImage } from "@/lib/imageCompression";

type ImageUploadProps = {
  onUpload: (url: string) => void;
  folder?: string;
  currentImage?: string;
  label?: string;
  accept?: string;
  usePublicApi?: boolean; // Use /api/public-upload instead of /api/upload
  showPreview?: boolean;
};

export default function ImageUpload({
  onUpload,
  folder = "general",
  currentImage,
  label = "Upload Image",
  accept = "image/jpeg,image/jpg,image/png,image/webp",
  usePublicApi = false,
  showPreview = true,
}: ImageUploadProps) {
  const [uploading, setUploading] = useState(false);
  const [compressing, setCompressing] = useState(false);
  const [preview, setPreview] = useState<string | null>(currentImage || null);
  const [error, setError] = useState<string | null>(null);
  const [isVideo, setIsVideo] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Unique ID to prevent label collision when multiple components exist
  const uniqueId = useRef(`file-upload-${Math.random().toString(36).substr(2, 9)}`);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const originalFile = e.target.files?.[0];
    if (!originalFile) return;

    const isVideoFile = originalFile.type.startsWith("video/");
    setIsVideo(isVideoFile);

    // Validate file type
    const allowedTypes = accept.split(",").map((t) => t.trim());
    if (!allowedTypes.includes(originalFile.type)) {
      setError(`Invalid file type. Allowed: ${allowedTypes.join(", ")}`);
      return;
    }

    // Validate file size (10MB for images, 50MB for videos)
    const maxSize = isVideoFile ? 50 * 1024 * 1024 : 10 * 1024 * 1024;
    if (originalFile.size > maxSize) {
      setError(
        `File too large. Maximum size is ${isVideoFile ? "50MB" : "10MB"}.`,
      );
      return;
    }

    setError(null);

    // Only compress images
    if (!isVideoFile) {
      setCompressing(true);
    } else {
      setUploading(true); // Go straight to uploading for videos
    }

    try {
      let fileToUpload = originalFile;

      // Compress Image if applicable
      if (!isVideoFile) {
        fileToUpload = await compressImage(originalFile);
        setCompressing(false);
      }

      // Create preview
      const objectUrl = URL.createObjectURL(fileToUpload);
      setPreview(objectUrl);

      setUploading(true);
      setError(null);

      const fileName = originalFile.name;
      const contentType = originalFile.type;

      // DECISION: Use SAS for large files or videos to bypass Vercel limits
      // Vercel limit is 4.5MB, so we use SAS for anything > 4MB
      const useSas = originalFile.size > 4 * 1024 * 1024 || isVideoFile;

      if (useSas) {
        // 1. Get SAS Token
        const sasResponse = await fetch("/api/upload/sas", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            filename: fileName,
            contentType,
            folder: folder,
          }),
        });

        if (!sasResponse.ok) {
           const sasData = await sasResponse.json();
           throw new Error(sasData.error || "Failed to get upload authorization");
        }

        const { uploadUrl, blobUrl } = await sasResponse.json();

        // 2. Upload directly to Azure
        try {
          const uploadRes = await fetch(uploadUrl, {
            method: "PUT",
            headers: {
              "x-ms-blob-type": "BlockBlob",
              "Content-Type": contentType,
            },
            body: fileToUpload,
          });

          if (!uploadRes.ok) {
            throw new Error(`Direct upload failed: ${uploadRes.statusText}`);
          }
          
          onUpload(blobUrl);
          
        } catch (sasError) {
          console.warn("Direct upload failed, falling back to proxy:", sasError);
          // Fallback to standard proxy API
          // Note: This might still fail if file is > 4.5MB on Vercel, but it's our best effort.
          // Ideally we fix CORS on Azure, but we can't do that from here.
          const formData = new FormData();
          formData.append("file", fileToUpload);
          formData.append("folder", folder);

          const apiUrl = usePublicApi ? "/api/public-upload" : "/api/upload";
          const response = await fetch(apiUrl, {
            method: "POST",
            body: formData,
          });

          const data = await response.json();

          if (!response.ok) {
            console.error("Upload error detail:", data);
            throw new Error(data.error || `Upload failed with status ${response.status}`);
          }

          if (!data.url) {
            throw new Error("Server responded successfully but no URL was returned");
          }

          onUpload(data.url);
        }
      } else {
        // Use standard proxy API for small files (simpler, handles logging/session)
        const formData = new FormData();
        formData.append("file", fileToUpload);
        formData.append("folder", folder);

        const apiUrl = usePublicApi ? "/api/public-upload" : "/api/upload";
        const response = await fetch(apiUrl, {
          method: "POST",
          body: formData,
        });

        const data = await response.json();

        if (!response.ok) {
          console.error("Upload error detail:", data);
          throw new Error(data.error || `Upload failed with status ${response.status}`);
        }

        if (!data.url) {
          throw new Error("Server responded successfully but no URL was returned");
        }

        onUpload(data.url);
      }
    } catch (err: any) {
      console.error("Frontend upload catch:", err);
      let msg = err.message || "Failed to upload file.";
      if (msg.includes("Unexpected token")) {
        msg = "File too large for standard upload. Please try a smaller file or wait for system sync.";
      }
      setError(msg.includes("storage") ? "System Error: Storage not configured. Contact Support." : msg);
      setPreview(null);
    } finally {
      setCompressing(false);
      setUploading(false);
    }
  };

  return (
    <div className={styles.uploadContainer}>
      <label className={styles.uploadLabel}>{label}</label>

      {showPreview && preview && (
        <div className={styles.previewContainer}>
          {isVideo || preview.endsWith(".mp4") || preview.endsWith(".webm") ? (
            <video src={preview} className={styles.preview} controls />
          ) : (
            <img src={preview} alt="Preview" className={styles.preview} />
          )}
        </div>
      )}

      <div className={styles.uploadButton}>
        <input
          ref={fileInputRef}
          type="file"
          accept={accept}
          onChange={handleFileChange}
          disabled={uploading || compressing}
          className={styles.fileInput}
          id={uniqueId.current}
        />
        <label htmlFor={uniqueId.current} className={styles.fileLabel}>
          {compressing ? (
            <>
              <span className={styles.spinner}></span>
              Compressing...
            </>
          ) : uploading ? (
            <>
              <span className={styles.spinner}></span>
              Uploading...
            </>
          ) : (
            <>{isVideo ? "🎥 Change Video" : "📸 Choose File"}</>
          )}
        </label>
      </div>

      {error && <p className={styles.error}>{error}</p>}

      <p className={styles.hint}>Max size: 10MB (Img) / 50MB (Vid)</p>
    </div>
  );
}
