"use client";

import { useEffect } from "react";
import { asset, link } from "@/lib/asset";

export function ServiceWorkerRegistrar() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return;
    if (typeof window === "undefined" || !("serviceWorker" in navigator)) return;

    const swUrl = asset("/sw.js");
    const scope = link("/");

    navigator.serviceWorker
      .register(swUrl, { scope, updateViaCache: "none" })
      .catch(() => {
        // Ignore registration errors in restricted or private browsing contexts.
      });
  }, []);

  return null;
}
