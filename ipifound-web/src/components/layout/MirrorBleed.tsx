import type { ReactNode } from "react";

/**
 * Continues full-width artwork past the fixed 1440px canvas on wide screens by
 * mirroring it at both canvas edges, so the texture meets itself seamlessly.
 * Children are positioned in the parent's 1440px coordinate space.
 */
export function MirrorBleed({ children }: { children: ReactNode }) {
  return (
    <>
      <div aria-hidden className="pointer-events-none absolute inset-y-0 right-full w-[1440px] -scale-x-100">
        {children}
      </div>
      <div aria-hidden className="pointer-events-none absolute inset-y-0 left-full w-[1440px] -scale-x-100">
        {children}
      </div>
    </>
  );
}
