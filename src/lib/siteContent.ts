import { useEffect, useState } from "react";
import { getDb } from "./firebase";

/** Text you can change from /admin. Anything missing falls back to src/data/content.ts. */
export type SiteOverride = {
  about?: { status?: string; text?: string };
  available?: boolean;
  availableLabel?: string;
  skills?: { group: string; items: string[] }[];
  projects?: Record<string, { description?: string }>;
};

let cache: Promise<SiteOverride | null> | null = null;

export function loadSiteContent() {
  cache ??= (async () => {
    try {
      const { doc, getDoc } = await import("firebase/firestore");
      const snap = await getDoc(doc(await getDb(), "siteContent", "main"));
      return snap.exists() ? (snap.data() as SiteOverride) : null;
    } catch {
      return null; // offline or not set up yet: the built-in text is used
    }
  })();
  return cache;
}

export function resetSiteContentCache() {
  cache = null;
}

export function useSiteContent() {
  const [value, setValue] = useState<SiteOverride | null>(null);
  useEffect(() => {
    let on = true;
    loadSiteContent().then((v) => on && setValue(v));
    return () => {
      on = false;
    };
  }, []);
  return value;
}
