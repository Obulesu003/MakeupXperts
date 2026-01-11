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

      // Upload to server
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
    } catch (err: any) {
      console.error("Frontend upload catch:", err);
      const msg = err.message || "Failed to upload file.";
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
