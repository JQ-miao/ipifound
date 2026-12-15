"use client";

import { useRef, useState } from "react";
import { preload } from "react-dom";
import { SiteHeader } from "./SiteHeader";
import { asset } from "@/lib/asset";
import { PosterVideo } from "@/components/ui/PosterVideo";
import { playSound } from "@/lib/sound-engine";

export function Hero() {
  preload(asset("/videos/hero-poster.jpg"), { as: "image", fetchPriority: "high" });
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);

  function startPlayback() {
    const video = videoRef.current;
    if (!video) return;
    if (!video.paused && !video.ended) return;
    playSound("play");
    if (video.ended) video.currentTime = 0;
    void video.play().catch(() => setPlaying(false));
  }

  return (
    <section
      id="home"
      className="relative h-[840px] w-full overflow-y-clip bg-hero"
    >
      <h1 className="sr-only">Let&apos;s found found!!</h1>

      <PosterVideo
        videoRef={videoRef}
        className="full-bleed pointer-events-none absolute inset-y-0"
        mediaClassName="hero-video"
        src={asset("/videos/hero.mp4")}
        poster={asset("/videos/hero-poster.jpg")}
        playsInline
        preload="none"
        disablePictureInPicture
        disableRemotePlayback
        controls={false}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)}
        aria-hidden
      />

      <button
        type="button"
        className={
          playing
            ? "pointer-events-none absolute inset-0 z-10 bg-transparent"
            : "group absolute inset-0 z-10 cursor-pointer bg-transparent"
        }
        onPointerDown={startPlayback}
        onClick={startPlayback}
        aria-label="播放片头动画"
      >
        <span
          aria-hidden
          data-sound-hover={playing ? undefined : "hover"}
          className={`absolute bottom-[64px] left-1/2 flex -translate-x-1/2 flex-col items-center gap-[10px] transition-opacity duration-200 ${
            playing ? "opacity-0" : "opacity-100"
          }`}
        >
          <svg
            viewBox="0 0 88 88"
            className="size-[88px] transition-transform duration-150 group-hover:-rotate-6 group-hover:scale-105 group-active:scale-95"
          >
            <path
              d="M44 5c21 0 39 16 39 38 1 22-16 40-39 40C22 84 5 67 5 45 4 22 22 5 44 5Z"
              className="fill-lucky-yellow stroke-ink transition-colors group-active:fill-radio"
              strokeWidth="4"
              strokeLinejoin="round"
            />
            <path
              d="M36 29c0-3 2-4 5-3l20 14c3 2 3 5 0 7L41 61c-3 1-5 0-5-3Z"
              className="fill-ink transition-colors group-hover:fill-radio group-active:fill-white"
            />
          </svg>
          <span className="font-hand text-[20px] leading-none text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.35)]">
            点我播放
          </span>
        </span>
      </button>

      <div className="pointer-events-none relative z-20">
        <SiteHeader />
      </div>
    </section>
  );
}
