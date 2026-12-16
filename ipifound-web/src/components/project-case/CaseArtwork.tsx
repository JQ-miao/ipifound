import { asset } from "@/lib/asset";
import caseImages from "@/lib/design/case-images.json";
import type { ProjectCaseArtwork } from "@/lib/design/project-cases";

type Tile = { src: string; src2x: string; edge: string; height: number };

const MARGIN = "calc(50vw - 720px)";
const HERO_BLEED_WING = "max(calc(50vw - 720px + 36px), 260px)";
/** Height of page background that runs under Contact's transparent torn top edge. */
export const CONTACT_OVERLAP = 120;

/**
 * Full Figma case frame. The copy is already typeset in the artwork exactly as designed,
 * so it is exposed to assistive tech/search only — no HTML overlays that could reflow over images.
 */
export function CaseArtwork({ data }: { data: ProjectCaseArtwork }) {
  const tiles = (caseImages.pages as Record<string, Tile[]>)[data.slug] ?? [];
  const tops = tiles.map((_, index) => tiles.slice(0, index).reduce((sum, tile) => sum + tile.height, 0));
  const lastRow = data.contentHeight - 1;
  const lastIndex = tiles.findIndex((tile, index) => lastRow < tops[index] + tile.height);

  return (
    <div
      className="absolute top-0 left-0 w-[1440px] overflow-y-clip bg-[#f7f6f6]"
      style={{ height: data.contentHeight + CONTACT_OVERLAP }}
    >
      {lastIndex >= 0 ? (
        <div
          aria-hidden
          className="full-bleed pointer-events-none absolute h-px origin-top overflow-hidden"
          style={{ top: data.contentHeight, scale: `1 ${CONTACT_OVERLAP}` }}
        >
          <img
            src={asset(tiles[lastIndex].src)}
            alt=""
            loading="lazy"
            decoding="async"
            className="absolute left-0 max-w-none"
            style={{ top: tops[lastIndex] - lastRow, width: "100%", height: tiles[lastIndex].height }}
          />
        </div>
      ) : null}
      {tiles.map((tile, index) => {
        const y = tops[index];
        if (y >= data.contentHeight) return null;
        const heroUrl = `url(${asset(tile.src)})`;
        const edgeUrl = `url(${asset(tile.edge)})`;
        const edge = { top: y, height: tile.height, width: MARGIN, backgroundImage: edgeUrl, backgroundSize: "200% 100%", imageRendering: "pixelated" } as const;
        if (index === 0) {
          const leftWingStyle = {
            width: HERO_BLEED_WING,
            backgroundImage: heroUrl,
            backgroundSize: "2000% 100%",
            backgroundPosition: "0% 0%",
            backgroundRepeat: "no-repeat",
          } as const;
          const centerHeroStyle = {
            backgroundImage: heroUrl,
            backgroundSize: "100% 100%",
            backgroundRepeat: "no-repeat",
          } as const;
          const rightWingStyle = {
            width: HERO_BLEED_WING,
            backgroundImage: heroUrl,
            backgroundSize: "2000% 100%",
            backgroundPosition: "100% 0%",
            backgroundRepeat: "no-repeat",
          } as const;
          return [
            <div
              key={`${tile.src}-bleed`}
              aria-hidden
              className="case-hero-bleed full-bleed pointer-events-none absolute top-0 overflow-hidden"
              style={{ height: tile.height }}
            >
              {/* Full-width opaque backstop prevents top/bottom/corner blur transparency from revealing page gray. */}
              <div className="relative mx-auto h-full w-[1440px]">
                <div
                  className="absolute top-0 right-full h-full"
                  style={{ width: MARGIN, backgroundImage: edgeUrl, backgroundSize: "200% 100%", backgroundPosition: "0 0" }}
                />
                <div className="absolute inset-0" style={centerHeroStyle} />
                <div
                  className="absolute top-0 left-full h-full"
                  style={{ width: MARGIN, backgroundImage: edgeUrl, backgroundSize: "200% 100%", backgroundPosition: "100% 0" }}
                />
              </div>

              {/* Filter sits on the full-viewport layer so Gaussian blur stays seamless across x=0 and x=1440. */}
              <div className="absolute inset-0" style={{ filter: "blur(26px) saturate(1.06)" }}>
                <div className="relative mx-auto h-full w-[1440px]">
                  <div className="absolute top-0 right-full h-full -scale-x-100" style={leftWingStyle} />
                  <div className="absolute inset-0" style={centerHeroStyle} />
                  <div className="absolute top-0 left-full h-full -scale-x-100" style={rightWingStyle} />
                </div>
              </div>

              {/* Gentle outer vignette draws focus toward the 1440px hero subject without creating a hard seam. */}
              <div className="pointer-events-none absolute inset-0">
                <div className="relative mx-auto h-full w-[1440px]">
                  <div
                    className="absolute top-0 right-full h-full"
                    style={{ width: MARGIN, background: "linear-gradient(to left, rgba(0, 0, 0, 0) 0%, rgba(0, 0, 0, 0.08) 100%)" }}
                  />
                  <div
                    className="absolute top-0 left-full h-full"
                    style={{ width: MARGIN, background: "linear-gradient(to right, rgba(0, 0, 0, 0) 0%, rgba(0, 0, 0, 0.08) 100%)" }}
                  />
                </div>
              </div>
            </div>,
            <img
              key={tile.src}
              src={asset(tile.src)}
              srcSet={`${asset(tile.src)} 1x, ${asset(tile.src2x)} 2x`}
              alt=""
              aria-hidden
              width={1440}
              height={tile.height}
              loading="eager"
              fetchPriority="high"
              decoding="async"
              className="case-hero-feathered pointer-events-none absolute left-0 max-w-none select-none"
              style={{ top: y, width: 1440, height: tile.height }}
            />,
          ];
        }
        return [
          <div key={`${tile.src}-l`} aria-hidden className="pointer-events-none absolute right-full" style={{ ...edge, backgroundPosition: "0 0" }} />,
          <div key={`${tile.src}-r`} aria-hidden className="pointer-events-none absolute left-full" style={{ ...edge, backgroundPosition: "100% 0" }} />,
          <img
            key={tile.src}
            src={asset(tile.src)}
            srcSet={`${asset(tile.src)} 1x, ${asset(tile.src2x)} 2x`}
            alt=""
            aria-hidden
            width={1440}
            height={tile.height}
            loading="lazy"
            fetchPriority="auto"
            decoding="async"
            className="pointer-events-none absolute left-0 max-w-none select-none"
            style={{ top: y, width: 1440, height: tile.height }}
          />,
        ];
      })}

      <div className="sr-only">
        <h1>
          {data.title} — {data.tags}
        </h1>
        <p>{data.heroSummary}</p>
        <section aria-label="项目介绍">
          {data.introBody.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
          <p>{data.credit}</p>
        </section>
        <section aria-label="设计理念">
          <h2>设计理念</h2>
          {data.conceptBody.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
          <h3>{data.featureCardA.title}</h3>
          <p>{data.featureCardA.body}</p>
          <h3>{data.featureCardB.title}</h3>
          <p>{data.featureCardB.body}</p>
        </section>
        <section aria-label={data.detailsTitle}>
          <h2>{data.detailsTitle}</h2>
          {data.detailsBody.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
        </section>
      </div>
    </div>
  );
}
