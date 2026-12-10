import { asset } from "@/lib/asset";
import type { CSSProperties, ReactNode } from "react";

export type ArtworkNode = string | {
  tag: string;
  className?: string;
  src?: string;
  style?: CSSProperties;
  children?: ArtworkNode[];
};
export type ArtworkLayer = { x: number; y: number; w: number; h: number; content: ArtworkNode };

/** Render the exported Figma artwork layers in their original coordinate space. */
function Artwork({ node, eager }: { node: ArtworkNode; eager: boolean }): ReactNode {
  if (typeof node === "string") return node;
  const children = node.children?.map((child, i) => <Artwork key={i} node={child} eager={eager} />);
  if (node.tag === "img") return <img loading={eager ? "eager" : "lazy"} decoding="async" src={asset(node.src!)} alt="" className={node.className} style={node.style} />;
  if (node.tag === "p") return <p className={node.className} style={node.style}>{children}</p>;
  if (node.tag === "span") return <span className={node.className} style={node.style}>{children}</span>;
  return <div className={node.className} style={node.style}>{children}</div>;
}
/** Layers touching a canvas edge stretch outward (keeping their inner edge) to fill wide-screen margins. */
function layerBox(layer: ArtworkLayer): CSSProperties {
  const box = { top: layer.y, height: layer.h };
  if (layer.w < 1440 && layer.x < 5) {
    const left = `min(${layer.x}px, -1 * var(--bleed, 0px))`;
    return { ...box, left, width: `calc(${layer.x + layer.w}px - ${left})` };
  }
  if (layer.w < 1440 && layer.x + layer.w > 1435) {
    return { ...box, left: layer.x, width: `calc(max(${layer.x + layer.w}px, 1440px + var(--bleed, 0px)) - ${layer.x}px)` };
  }
  return { ...box, left: layer.x, width: layer.w };
}

export function ProjectArtwork({ layers, eager = true }: { layers: ArtworkLayer[]; eager?: boolean }) {
  return <div aria-hidden className="pointer-events-none absolute top-0 left-0 h-[3409px] w-[1440px]">
    {/* Layers starting in the first screen load eagerly; full-frame layers span the page so stay lazy. */}
    {layers.map((layer, i) => <div key={i} className="absolute" style={layerBox(layer)}><Artwork node={layer.content} eager={eager && layer.y < 900 && layer.h < 2000} /></div>)}
  </div>;
}
