import { Contact } from "@/components/home/Contact";
import { SiteFooter } from "@/components/home/SiteFooter";
import { ServiceWorkerRegistrar } from "@/components/ui/ServiceWorkerRegistrar";
import { SoundController } from "@/components/ui/SoundController";
import { asset } from "@/lib/asset";
import type { CSSProperties, ReactNode } from "react";

export function PageShell({ children }: { children: ReactNode }) {
  return (
    <div className="home-shell min-h-full overflow-x-hidden bg-white" style={{
      "--button-search-hover": `url("${asset("/design/ui/search-hover.svg")}")`,
      "--button-search-pressed": `url("${asset("/design/ui/search-pressed.svg")}")`,
      "--button-back-hover": `url("${asset("/design/ui/back-hover.svg")}")`,
      "--button-back-pressed": `url("${asset("/design/ui/back-pressed.svg")}")`,
      "--button-search-icon-hover": `url("${asset("/design/ui/search-go-hover.svg")}")`,
      "--button-search-icon-pressed": `url("${asset("/design/ui/search-go-pressed.svg")}")`,
      "--button-back-icon-hover": `url("${asset("/design/ui/back-icon-hover.svg")}")`,
      "--button-back-icon-pressed": `url("${asset("/design/ui/back-icon-pressed.svg")}")`,
    } as CSSProperties}>
      <div className="home-canvas w-[1440px] bg-white">
        {children}
        <Contact />
        <SiteFooter />
      </div>
      <SoundController />
      <ServiceWorkerRegistrar />
    </div>
  );
}
