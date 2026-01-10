"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import styles from "./VideoBackground.module.css";

interface VideoBackgroundProps {
  videoSrc?: string;
  imageSrc: string;
  alt: string;
  priority?: boolean;
}

export default function VideoBackground({
  videoSrc,
  imageSrc,
  alt,
  priority = false,
}: VideoBackgroundProps) {
  const [useVideo, setUseVideo] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    // Only use video on desktop and with good connection
    const isDesktop = window.innerWidth > 1024;
    const connection = (navigator as any).connection;
    const isGoodConnection = !connection || connection.effectiveType === "4g";

    setTimeout(() => {
      setUseVideo(isDesktop && isGoodConnection && !!videoSrc);
    }, 0);
  }, [videoSrc]);

  return (
    <div className={styles.videoBackground}>
      {useVideo && videoSrc ? (
        <video
          className={styles.video}
          autoPlay
          loop
          muted
          playsInline
          onLoadedData={() => setIsLoaded(true)}
        >
          <source src={videoSrc} type="video/mp4" />
          {/* Fallback to image */}
          <Image
            src={imageSrc}
            alt={alt}
            fill
            priority={priority}
            style={{ objectFit: "cover" }}
          />
        </video>
      ) : (
        <Image
          src={imageSrc}
          alt={alt}
          fill
          priority={priority}
          style={{ objectFit: "cover" }}
          onLoad={() => setIsLoaded(true)}
        />
      )}

      {/* Loading placeholder */}
      {!isLoaded && <div className={styles.placeholder} />}
    </div>
  );
}
