"use client";

import { createContext, useContext, useEffect, useMemo } from "react";
import type { SiteSettings } from "@/lib/settings";
import { waMessages, waUrl } from "@/lib/whatsapp";

type SiteContext = {
  contact: SiteSettings["contact"];
  socials: SiteSettings["socials"];
  /** WhatsApp link (optionally pre-filled) using the number configured in admin settings. */
  wa: (message?: string) => string;
  /** Navigate to WhatsApp with a message (safe after async calls on iOS). */
  openWhatsApp: (message: string) => void;
};

const Ctx = createContext<SiteContext | null>(null);

export function SiteProvider({ settings, children }: { settings: SiteSettings; children: React.ReactNode }) {
  const value = useMemo<SiteContext>(() => {
    const number = settings.contact.whatsapp;
    return {
      contact: settings.contact,
      socials: settings.socials,
      wa: (message?: string) => waUrl(message, number),
      openWhatsApp: (message: string) => {
        window.location.href = waUrl(message, number);
      },
    };
  }, [settings]);
  // links typed in admin (banners, articles) may have no message: add the greeting before they open
  useEffect(() => {
    const fill = (e: Event) => {
      const a = (e.target as HTMLElement).closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a) return;
      const u = new URL(a.href);
      const chat = (u.hostname === "wa.me" && u.pathname.length > 1) || (u.hostname === "api.whatsapp.com" && u.searchParams.has("phone"));
      if (!chat || u.searchParams.get("text")) return;
      u.searchParams.delete("text");
      a.href = `${u.toString()}${u.search ? "&" : "?"}text=${encodeURIComponent(waMessages.general)}`;
    };
    document.addEventListener("click", fill, true);
    document.addEventListener("auxclick", fill, true);
    return () => {
      document.removeEventListener("click", fill, true);
      document.removeEventListener("auxclick", fill, true);
    };
  }, []);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useSite(): SiteContext {
  const v = useContext(Ctx);
  if (!v) throw new Error("useSite must be used inside SiteProvider");
  return v;
}
