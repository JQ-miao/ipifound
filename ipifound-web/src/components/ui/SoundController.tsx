"use client";

import { useEffect, useSyncExternalStore } from "react";
import { playSound, soundEngine, type SoundName } from "@/lib/sound-engine";

const VALID_SOUNDS = new Set<SoundName>([
  "hover",
  "click",
  "back",
  "cardHover",
  "hotspotHover",
  "zodiacHover",
  "zodiacSelect",
  "dialogOpen",
  "dialogClose",
  "inputTick",
  "error",
  "tabSwitch",
  "play",
  "pause",
  "searchStart",
  "searchStep",
  "searchReveal",
  "brandChime",
]);

function isSoundName(value: string | undefined): value is SoundName {
  return Boolean(value && VALID_SOUNDS.has(value as SoundName));
}

function isDisabledControl(el: HTMLElement): boolean {
  return (
    el.getAttribute("aria-disabled") === "true" ||
    ("disabled" in el && Boolean((el as HTMLButtonElement).disabled))
  );
}

function readIndex(el: HTMLElement): number | undefined {
  const raw = el.dataset.soundIndex;
  if (raw === undefined || raw === "") return undefined;
  const parsed = Number(raw);
  return Number.isFinite(parsed) ? parsed : undefined;
}

export function SoundController() {
  const enabled = useSyncExternalStore(
    soundEngine.subscribe,
    () => soundEngine.isEnabled(),
    () => true
  );

  useEffect(() => {
    soundEngine.hydrateFromStorage();

    let activeHoverEl: HTMLElement | null = null;

    function handlePointerOver(event: PointerEvent) {
      if (event.pointerType === "touch") return;
      const target = (event.target as Element | null)?.closest<HTMLElement>("[data-sound-hover]");
      if (!target || target === activeHoverEl || isDisabledControl(target)) return;
      activeHoverEl = target;
      const name = target.dataset.soundHover;
      if (isSoundName(name)) {
        playSound(name, { index: readIndex(target) });
      }
    }

    function handlePointerOut(event: PointerEvent) {
      if (!activeHoverEl) return;
      const related = event.relatedTarget as Node | null;
      if (!related || !activeHoverEl.contains(related)) {
        activeHoverEl = null;
      }
    }

    function triggerClickSound(event: Event) {
      const target = (event.target as Element | null)?.closest<HTMLElement>("[data-sound-click]");
      if (!target || isDisabledControl(target)) return;
      const name = target.dataset.soundClick;
      if (name === "none") return;
      if (isSoundName(name)) {
        playSound(name, { index: readIndex(target) });
      }
    }

    function handlePointerDown(event: PointerEvent) {
      soundEngine.unlock();
      if (event.button !== 0 && event.pointerType === "mouse") return;
      triggerClickSound(event);
    }

    function handleClick(event: MouseEvent) {
      // Keyboard activation (Enter / Space) has detail === 0; mouse/touch already fired on pointerdown.
      if (event.detail !== 0) return;
      soundEngine.unlock();
      triggerClickSound(event);
    }

    function handleKeyDown() {
      soundEngine.unlock();
    }

    document.addEventListener("pointerover", handlePointerOver, { passive: true });
    document.addEventListener("pointerout", handlePointerOut, { passive: true });
    document.addEventListener("pointerdown", handlePointerDown, { capture: true, passive: true });
    document.addEventListener("click", handleClick, { capture: true });
    document.addEventListener("keydown", handleKeyDown, { capture: true, passive: true });

    return () => {
      document.removeEventListener("pointerover", handlePointerOver);
      document.removeEventListener("pointerout", handlePointerOut);
      document.removeEventListener("pointerdown", handlePointerDown, { capture: true });
      document.removeEventListener("click", handleClick, { capture: true });
      document.removeEventListener("keydown", handleKeyDown, { capture: true });
    };
  }, []);

  return (
    <button
      type="button"
      onClick={() => soundEngine.toggle()}
      data-sound-hover="hover"
      data-sound-click="none"
      aria-pressed={enabled}
      aria-label={enabled ? "关闭交互音效" : "开启交互音效"}
      title={enabled ? "关闭交互音效" : "开启交互音效"}
      className={`group fixed right-5 bottom-5 z-40 flex h-[44px] cursor-pointer items-center gap-[8px] rounded-full border-[3px] border-ink px-[14px] text-ink shadow-[4px_4px_0_#333441] transition-[transform,box-shadow,background-color,color] duration-150 hover:-translate-y-[2px] hover:shadow-[6px_6px_0_#333441] active:translate-y-[1px] active:shadow-[2px_2px_0_#333441] ${
        enabled ? "bg-lucky-yellow" : "bg-white text-ink/60"
      }`}
    >
      <span className="relative flex size-[20px] items-center justify-center" aria-hidden>
        {enabled ? (
          <svg viewBox="0 0 24 24" className="size-[20px] overflow-visible" fill="none">
            <path
              d="M4 9.5h3.8L13 5.2v13.6L7.8 14.5H4a1 1 0 0 1-1-1v-3a1 1 0 0 1 1-1Z"
              className="fill-ink stroke-ink"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            <path
              d="M16.2 8.8a4.6 4.6 0 0 1 0 6.4"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              className="sound-wave-1"
            />
            <path
              d="M19.2 6.2a8.2 8.2 0 0 1 0 11.6"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              className="sound-wave-2"
            />
          </svg>
        ) : (
          <svg viewBox="0 0 24 24" className="size-[20px]" fill="none">
            <path
              d="M4 9.5h3.8L13 5.2v13.6L7.8 14.5H4a1 1 0 0 1-1-1v-3a1 1 0 0 1 1-1Z"
              className="fill-ink/20 stroke-current"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            <path
              d="M16.5 9.5 21 14m0-4.5L16.5 14"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          </svg>
        )}
      </span>
      <span className="font-hand text-[16px] leading-none whitespace-nowrap">
        {enabled ? "音效" : "静音"}
      </span>
    </button>
  );
}
