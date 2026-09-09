"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

export function LoopingVideo({
  src,
  poster,
  className,
  preload = "metadata",
}: {
  src: string;
  poster: string;
  className?: string;
  preload?: "none" | "metadata" | "auto";
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    video.muted = true;
    const play = () => {
      video.play().catch(() => {});
    };
    play();
    video.addEventListener("canplay", play);
    return () => video.removeEventListener("canplay", play);
  }, [src]);

  if (failed) {
    return (
      <div
        className={cn("bg-cover bg-center", className)}
        style={{ backgroundImage: `url(${poster})` }}
        role="img"
        aria-label=""
      />
    );
  }

  return (
    <video
      ref={ref}
      className={className}
      autoPlay
      muted
      loop
      playsInline
      poster={poster}
      preload={preload}
      onError={() => setFailed(true)}
    >
      <source src={src} type="video/mp4" />
    </video>
  );
}
