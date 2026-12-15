"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { asset } from "@/lib/asset";
import {
  COLOR_SWATCHES,
  PERSONALITY_COLORS,
  getInventoryForPersonality,
} from "@/lib/inventory";
import type { ZodiacId } from "@/lib/zodiacs";
import { playSound } from "@/lib/sound-engine";

export type SearchLoadingTarget =
  | {
      mode: "zodiac";
      zodiacId: ZodiacId;
      zodiacName: string;
    }
  | {
      mode: "birthday";
      year: string;
      month: string;
      day: string;
      luckyNumber: number;
    };

const STATUS_STEPS = [
  "正在匹配品牌人格...",
  "正在匹配品牌幸运色...",
  "马上揭晓答案！",
] as const;

const TOTAL_DURATION_MS = 1420;
const REDUCED_DURATION_MS = 260;

export function SearchLoadingOverlay({
  target,
  onComplete,
}: {
  target: SearchLoadingTarget;
  onComplete: () => void;
}) {
  const [stepIndex, setStepIndex] = useState(0);

  const personalityId =
    target.mode === "zodiac" ? target.zodiacId : String(target.luckyNumber);
  const colors = PERSONALITY_COLORS[personalityId] ?? [];

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    // Preload the first few matched WebP images so the result grid renders immediately.
    const preloadItems = getInventoryForPersonality(personalityId).slice(0, 8);
    for (const item of preloadItems) {
      const img = new window.Image();
      img.src = asset(item.src);
    }

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (reducedMotion) {
      playSound("searchReveal");
      const finishTimer = window.setTimeout(onComplete, REDUCED_DURATION_MS);
      return () => {
        document.body.style.overflow = prevOverflow;
        window.clearTimeout(finishTimer);
      };
    }

    playSound("searchStart");
    const t1 = window.setTimeout(() => {
      setStepIndex(1);
      playSound("searchStep");
    }, 460);
    const t2 = window.setTimeout(() => {
      setStepIndex(2);
      playSound("searchReveal");
    }, 960);
    const tDone = window.setTimeout(onComplete, TOTAL_DURATION_MS);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(tDone);
    };
  }, [personalityId, onComplete]);

  if (typeof document === "undefined") return null;

  const badgeLabel =
    target.mode === "zodiac"
      ? `${target.zodiacName}型品牌`
      : `数字 ${target.luckyNumber} 型品牌`;

  const subMeta =
    target.mode === "zodiac"
      ? `生肖 · ${target.zodiacName}`
      : `${target.year}.${target.month.padStart(2, "0")}.${target.day.padStart(2, "0")}`;

  return createPortal(
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      aria-label={STATUS_STEPS[stepIndex]}
      className="loader-backdrop fixed inset-0 z-50 flex items-center justify-center bg-ink/55 px-4 backdrop-blur-[3px]"
    >
      <div className="loader-card relative w-[440px] max-w-full rounded-[24px] border-4 border-ink bg-[#f3f4eb] px-8 pt-6 pb-8 text-ink shadow-[10px_10px_0_#333441]">
        {/* Lucky yellow masking tape strip at top */}
        <span
          aria-hidden
          className="pointer-events-none absolute -top-[14px] left-1/2 z-10 h-[26px] w-[112px] -translate-x-1/2 -rotate-[2.5deg] border-2 border-ink/20 bg-lucky-yellow/95"
        />

        {/* Spotlight stage */}
        <div className="relative mx-auto flex h-[228px] w-full flex-col items-center justify-end overflow-hidden rounded-[16px] border-[3px] border-ink bg-white pb-5">
          {/* Subtle notebook dot grid */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 opacity-[0.14]"
            style={{
              backgroundImage: "radial-gradient(#333441 1.25px, transparent 1.25px)",
              backgroundSize: "16px 16px",
            }}
          />

          {/* Swinging spotlight lamp + warm lucky-yellow beam */}
          <div
            aria-hidden
            className="loader-lamp pointer-events-none absolute top-0 left-1/2 z-10 -translate-x-1/2"
          >
            <svg
              width="260"
              height="196"
              viewBox="0 0 260 196"
              fill="none"
              className="block overflow-visible"
            >
              <defs>
                <linearGradient id="ipifound-beam-grad" x1="130" y1="36" x2="130" y2="196" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#f9ff58" stopOpacity="0.62" />
                  <stop offset="72%" stopColor="#f9ff58" stopOpacity="0.2" />
                  <stop offset="100%" stopColor="#f9ff58" stopOpacity="0" />
                </linearGradient>
              </defs>
              {/* Spotlight cone */}
              <polygon
                points="111,36 149,36 226,196 34,196"
                fill="url(#ipifound-beam-grad)"
                className="loader-beam"
              />
              {/* Cord */}
              <line x1="130" y1="0" x2="130" y2="16" stroke="#333441" strokeWidth="3" strokeLinecap="round" />
              {/* Bulb glow */}
              <circle cx="130" cy="37" r="9" fill="#f9ff58" stroke="#333441" strokeWidth="2.5" />
              {/* Hand-drawn lampshade */}
              <path
                d="M114 18 C116 14, 144 14, 146 18 L156 34 C140 37, 120 37, 104 34 Z"
                fill="#596471"
                stroke="#333441"
                strokeWidth="3"
                strokeLinejoin="round"
              />
            </svg>
          </div>

          {/* Twinkling hand-drawn sparkles */}
          <Sparkle
            className="loader-sparkle absolute top-[54px] left-[66px] text-radio"
            size={20}
            delay="0ms"
          />
          <Sparkle
            className="loader-sparkle absolute top-[72px] right-[58px] text-lucky-pink"
            size={18}
            delay="320ms"
          />
          <Sparkle
            className="loader-sparkle absolute bottom-[44px] left-[86px] text-[#dab74c]"
            size={14}
            delay="640ms"
          />
          <Sparkle
            className="loader-sparkle absolute bottom-[52px] right-[82px] text-radio"
            size={15}
            delay="180ms"
          />

          {/* Stage shadow ellipse */}
          <span
            aria-hidden
            className="pointer-events-none absolute bottom-[18px] left-1/2 h-[14px] w-[112px] -translate-x-1/2 rounded-full bg-ink/12"
          />

          {/* Center subject */}
          {target.mode === "zodiac" ? (
            <div className="loader-hop relative z-10 flex items-center justify-center">
              <img
                src={asset(`/figma/zodiacs/${target.zodiacId}.png`)}
                alt=""
                aria-hidden
                className="h-[118px] w-auto object-contain drop-shadow-[0_4px_0_rgba(51,52,65,0.12)]"
              />
            </div>
          ) : (
            <div className="relative z-10 flex items-end gap-3">
              <div className="loader-hop relative flex size-[104px] items-center justify-center rounded-[22px] border-4 border-ink bg-lucky-yellow shadow-[5px_5px_0_#333441]">
                <span className="font-display text-[60px] leading-none font-bold text-ink">
                  {target.luckyNumber}
                </span>
                <span
                  aria-hidden
                  className="font-hand absolute -top-[13px] -right-[14px] rotate-[10deg] rounded-full border-2 border-ink bg-radio px-2.5 py-0.5 text-[13px] leading-none text-white"
                >
                  数字
                </span>
              </div>
              <img
                src={asset(
                  target.luckyNumber % 2 === 0
                    ? "/figma/contact/character-ip.png"
                    : "/figma/birthday-mascot.png"
                )}
                alt=""
                aria-hidden
                className={
                  target.luckyNumber % 2 === 0
                    ? "mb-0.5 h-[96px] w-auto object-contain"
                    : "mb-0.5 h-[72px] w-auto object-contain"
                }
              />
            </div>
          )}
        </div>

        {/* Matched meta pill + color swatches */}
        <div className="mt-5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="loader-badge font-hand inline-flex items-center rounded-full border-2 border-ink bg-lucky-yellow px-3 py-1 text-[16px] leading-none font-bold">
              {badgeLabel}
            </span>
            <span className="font-nav text-[14px] font-semibold text-ink/60">
              {subMeta}
            </span>
          </div>

          <div className="flex items-center gap-1.5" aria-hidden>
            <span className="font-hand mr-1 text-[14px] text-ink/70">幸运色</span>
            {colors.map((color, idx) => (
              <span
                key={color}
                className="loader-dot inline-block size-[22px] rounded-full border-[2.5px] border-ink shadow-[2px_2px_0_#333441]"
                style={{
                  backgroundColor: COLOR_SWATCHES[color],
                  animationDelay: `${180 + idx * 140}ms`,
                }}
              />
            ))}
          </div>
        </div>

        {/* Hand-drawn striped progress track */}
        <div className="mt-4 h-[18px] w-full overflow-hidden rounded-full border-[3px] border-ink bg-white p-[2px]">
          <div className="loader-progress-fill h-full rounded-full border-r-2 border-ink" />
        </div>

        {/* Dynamic status text */}
        <p className="font-hand mt-3.5 text-center text-[19px] leading-none text-ink">
          {STATUS_STEPS[stepIndex]}
        </p>
      </div>
    </div>,
    document.body
  );
}

function Sparkle({
  className,
  size,
  delay,
}: {
  className: string;
  size: number;
  delay: string;
}) {
  return (
    <svg
      aria-hidden
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      className={`pointer-events-none ${className}`}
      style={{ animationDelay: delay }}
    >
      <path d="M12 1.5 L14.4 9.6 L22.5 12 L14.4 14.4 L12 22.5 L9.6 14.4 L1.5 12 L9.6 9.6 Z" />
    </svg>
  );
}
