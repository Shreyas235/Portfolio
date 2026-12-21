import { useEffect, useState } from "react";
import { getDb } from "./firebase";

const cache = new Map<string, Promise<unknown>>();

/** Reads one document from the public siteContent collection (cached per page load). */
export function loadSiteDoc<T>(id: string): Promise<T | null> {
  if (!cache.has(id)) {
    cache.set(
      id,
      (async () => {
        try {
          const { doc, getDoc } = await import("firebase/firestore");
          const snap = await getDoc(doc(await getDb(), "siteContent", id));
          return snap.exists() ? snap.data() : null;
        } catch {
          return null; // offline or not set up: the page just shows nothing extra
        }
      })(),
    );
  }
  return cache.get(id) as Promise<T | null>;
}

export function useSiteDoc<T>(id: string): T | null {
  const [value, setValue] = useState<T | null>(null);
  useEffect(() => {
    let on = true;
    loadSiteDoc<T>(id).then((v) => on && setValue(v));
    return () => {
      on = false;
    };
  }, [id]);
  return value;
}

export type ProjectMedia = {
  images?: { src: string; alt: string }[];
  results?: { label: string; value: string }[];
};

export type TestimonialDoc = { enabled?: boolean; quote?: string; name?: string; role?: string };
