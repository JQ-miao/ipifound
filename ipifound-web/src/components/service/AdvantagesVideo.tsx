"use client";

import { useRef, useState } from "react";
import { asset } from "@/lib/asset";
import { PosterVideo } from "@/components/ui/PosterVideo";
import { playSound } from "@/lib/sound-engine";

export function AdvantagesVideo() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);

  function togglePlayback() {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      playSound("play");
      if (video.ended) video.currentTime = 0;
      void video.play().catch(() => setPlaying(false));
    } else {
      playSound("pause");
      video.pause();
    }
  }

  return (
    <button
      type="button"
      data-sound-hover="hover"
      className="group absolute cursor-pointer overflow-hidden rounded-[22px] bg-transparent p-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
      style={{ left: 220.96, top: 1873.5, width: 678.76, height: 415.02 }}
      onClick={togglePlayback}
      aria-label={playing ? "暂停我们的优势视频" : "播放我们的优势视频"}
      aria-pressed={playing}
    >
      {/* Crop only the 36px/70px black sidebars outside the video's own frame. */}
      <PosterVideo
        videoRef={videoRef}
        src={asset("/videos/service-advantages.mp4")}
        poster={asset("/videos/service-advantages-poster.webp")}
        className="pointer-events-none absolute top-0 h-full max-w-none object-fill"
        style={{ left: `${(-36 / 1174) * 100}%`, width: `${(1280 / 1174) * 100}%` }}
        fit="fill"
        width={1280}
        height={720}
        preload="none"
        playsInline
        controls={false}
        disablePictureInPicture
        disableRemotePlayback
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)}
        aria-hidden
      />
      <span
        aria-hidden
        className={`pointer-events-none absolute inset-0 flex items-center justify-center bg-ink/0 transition-[background-color,opacity] duration-150 group-hover:bg-ink/20 ${
          playing ? "opacity-0" : "opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100"
        }`}
      >
        <span className="flex size-[80px] items-center justify-center rounded-full border-4 border-ink bg-lucky-yellow transition-transform group-active:scale-90">
          <svg viewBox="0 0 24 24" className="ml-[4px] size-[32px] fill-ink">
            <path d="M6 4.5c0-1.2 1.3-1.9 2.3-1.3l12 7.5c1 .6 1 2 0 2.6l-12 7.5C7.3 21.4 6 20.7 6 19.5Z" />
          </svg>
        </span>
      </span>
    </button>
  );
}
