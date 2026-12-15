import { asset } from "@/lib/asset";
import { getInventoryForPersonality } from "@/lib/inventory";
import type { Personality } from "@/lib/personalities";
import Link from "next/link";
import { OutlinedLabel } from "@/components/ui/OutlinedLabel";
import { InventoryGrid } from "@/components/inventory/InventoryGrid";
import { ZODIACS } from "@/lib/zodiacs";

// Figma draws mascots only on these zodiac pages.
// Paths stay literal so scripts/optimize-assets.mjs can find them.
const MASCOTS: Record<string, { icon: string; iconW: number; iconH: number; decor: string }> = {
  rat: { icon: "/figma/zodiacs/inventory/rat-icon.svg", iconW: 64, iconH: 52, decor: "/figma/zodiacs/inventory/rat-decor.svg" },
  ox: { icon: "/figma/zodiacs/inventory/ox-icon.svg", iconW: 68, iconH: 68, decor: "/figma/zodiacs/inventory/ox-decor.svg" },
  tiger: { icon: "/figma/zodiacs/inventory/tiger-icon.svg", iconW: 68, iconH: 68, decor: "/figma/zodiacs/inventory/tiger-decor.svg" },
  rabbit: { icon: "/figma/zodiacs/inventory/rabbit-icon.png", iconW: 68, iconH: 68, decor: "/figma/zodiacs/inventory/rabbit-decor.svg" },
  dragon: { icon: "/figma/zodiacs/inventory/dragon-icon.png", iconW: 68, iconH: 68, decor: "/figma/zodiacs/inventory/dragon-decor.png" },
  horse: { icon: "/figma/zodiacs/inventory/horse-icon.svg", iconW: 68, iconH: 68, decor: "/figma/zodiacs/inventory/horse-decor.svg" },
  goat: { icon: "/figma/zodiacs/inventory/goat-icon.svg", iconW: 68, iconH: 68, decor: "/figma/zodiacs/inventory/goat-decor.svg" },
  monkey: { icon: "/figma/zodiacs/inventory/monkey-icon.svg", iconW: 68, iconH: 68, decor: "/figma/zodiacs/inventory/monkey-decor.svg" },
};

/** One template for all twelve zodiacs and all nine date numbers. */
export function InventoryResults({ backHref, backLabel, personality: p }: {
  backHref: string; backLabel: string; personality: Personality;
}) {
  const mascot = MASCOTS[p.id];
  const zodiacIndex = ZODIACS.findIndex((z) => z.id === p.id);
  const personalityPitchIndex = zodiacIndex >= 0 ? zodiacIndex : Math.max(0, Number(p.id) || 0) + 1;
  const items = getInventoryForPersonality(p.id).map((item, i) => ({
    id: item.id,
    src: asset(item.src),
    alt: `${p.name}型灵感库存 ${String(i + 1).padStart(2, "0")}`,
    fit: item.fit,
    bg: item.bg,
  }));
  return (
    <main className="bg-white text-ink">
      <div className="px-[120px] pt-[30px]">
        <Link
          href={backHref}
          prefetch={false}
          aria-label={backLabel}
          data-sound-hover="hover"
          data-sound-click="back"
          className="sketch-button relative inline-flex h-[48px] w-[136px] items-center justify-center"
        >
          <img decoding="async" src={asset("/figma/ui/btn-back.svg")} alt="" aria-hidden className="button-shape pointer-events-none absolute inset-[-2px] size-[calc(100%+4px)] max-w-none" />
          <span className="relative z-10 flex items-center gap-[4px] leading-none">
            <img decoding="async" src={asset("/figma/ui/btn-back-icon.svg")} alt="" aria-hidden className="button-icon size-[24px] shrink-0 -scale-x-100" />
            <OutlinedLabel name="back-label" />
          </span>
        </Link>
      </div>
      <section aria-label="品牌人格解读" className="mx-auto mt-[24px] flex w-[1000px] items-end gap-[86px]" style={{ minHeight: p.height }}>
        <div className="w-[482px] shrink-0 self-start">
          <p className="text-[20px] leading-[20px]">你的品牌人格是：</p>
          <h1
            data-sound-hover="hover"
            data-sound-click="brandChime"
            className="mt-[12px] h-[132px] cursor-pointer text-[60px] leading-[1.1] text-radio transition-transform duration-150 hover:-translate-y-[2px] active:translate-y-0"
          >
            <span className="sr-only">{p.title}</span>
            {/* Preserve the Figma display lettering, with accessible text in the data model. */}
            <img decoding="async" src={asset(p.titleArtwork)} alt="" aria-hidden width={p.titleWidth} height={132} className="block h-[132px] max-w-none object-contain object-left-top" style={{ width: p.titleWidth }} />
          </h1>
          <ul aria-label="人格关键词" className="mt-[24px] flex h-[24px] items-center gap-[12px]">
            {p.tags.map((tag, index) => (
              <li
                key={tag}
                data-sound-hover="zodiacHover"
                data-sound-click="click"
                data-sound-index={index + 2}
                className="font-hand flex h-[24px] cursor-pointer items-center rounded-full border-2 border-[#d3d76c] bg-[#f9ff58] px-[12px] text-[16px] leading-none transition-transform duration-150 hover:-translate-y-[2px] hover:-rotate-[1.5deg] active:translate-y-0 active:scale-95"
              >
                {tag}
              </li>
            ))}
          </ul>
          <p className="mt-[16px] text-[16px] leading-[24px]" style={{ minHeight: p.height - 365 }}>{p.description}</p>
          <div
            data-sound-hover="cardHover"
            data-sound-click="tabSwitch"
            data-sound-index={personalityPitchIndex}
            className="relative mt-[20px] h-[117px] w-[482px] cursor-pointer transition-transform duration-150 hover:-translate-y-[2px] active:translate-y-0"
          >
            <img decoding="async" src={asset("/figma/brand/tone-box.svg")} alt="" aria-hidden className="absolute top-[25px] left-px h-[92px] w-[481px] max-w-none" />
            <p className="absolute top-[49px] left-[31px] w-[414px] text-[18px] leading-[1.2]">{p.brandBox}</p>
            <img decoding="async" src={asset("/figma/brand/tone-badge.svg")} alt="" aria-hidden className="absolute top-0 left-0 h-[42px] w-[78px] max-w-none" />
            <span className="font-hand absolute top-[8px] left-[3px] -rotate-[16.86deg] text-[16px] leading-none text-lucky-yellow">品牌调性</span>
          </div>
        </div>
        <figure className="flex w-[432px] shrink-0 flex-col gap-[30px]">
          <img
            decoding="async"
            src={asset(p.artwork)}
            alt={`${p.name}型品牌人格插画`}
            width={432}
            height={312}
            data-sound-hover="hotspotHover"
            data-sound-click={zodiacIndex >= 0 ? "zodiacSelect" : "brandChime"}
            data-sound-index={personalityPitchIndex}
            className="h-[312px] w-[432px] cursor-pointer object-contain transition-transform duration-200 hover:-translate-y-[4px] hover:-rotate-[1.5deg] active:scale-95"
          />
          <figcaption
            data-sound-hover="hover"
            data-sound-click="click"
            className="relative w-[432px] cursor-pointer transition-transform duration-150 hover:-translate-y-[2px] active:translate-y-0"
            style={{ height: p.quoteHeight }}
          >
            <span className="sr-only">{p.quote}——{p.quoteBy}</span>
            <img decoding="async" src={asset(p.quoteArtwork)} alt="" aria-hidden width={432} height={p.quoteHeight} className="h-full w-full object-contain object-right" />
          </figcaption>
        </figure>
      </section>
      <section aria-label="适配的灵感库存" className="mx-auto mt-[40px] w-[1200px] pb-[80px]">
        <div className="relative pt-[38px]">
          <img decoding="async" src={asset("/figma/ui/pick-yours.svg")} alt="Pick yours!" width={230} height={78} className="pointer-events-none absolute top-0 left-[28px] z-10 h-[78px] w-[230px] max-w-none" />
          <div className="relative min-h-[1002px] w-full bg-[#f3f4eb] px-[104px] pt-[60px] pb-[64px]">
            {mascot ? (
              <img
                decoding="async"
                src={asset(mascot.icon)}
                alt=""
                aria-hidden
                width={mascot.iconW}
                height={mascot.iconH}
                data-sound-hover="zodiacHover"
                data-sound-click="zodiacSelect"
                data-sound-index={personalityPitchIndex}
                className="absolute cursor-pointer object-contain transition-transform duration-150 hover:scale-110 hover:-rotate-6 active:scale-95"
                style={{ left: 104 - 16 - mascot.iconW, top: 60, width: mascot.iconW, height: mascot.iconH }}
              />
            ) : null}
            <h2 className="text-[24px] leading-[24px] font-bold">{p.name}型品牌适配的灵感库存</h2>
            <p className="mt-[8px] h-[24px] text-[16px] leading-[24px]">{p.inventoryIntro}</p>
            <InventoryGrid key={p.id} items={items} />
            {mascot ? (
              <img
                decoding="async"
                src={asset(mascot.decor)}
                alt=""
                aria-hidden
                data-sound-hover="zodiacHover"
                data-sound-click="zodiacSelect"
                data-sound-index={personalityPitchIndex}
                className="absolute right-[12px] bottom-[-16px] h-[100px] w-[100px] cursor-pointer object-contain transition-transform duration-150 hover:scale-110 hover:rotate-6 active:scale-95"
              />
            ) : null}
          </div>
        </div>
      </section>
    </main>
  );
}
