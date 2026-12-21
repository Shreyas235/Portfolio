"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { getDb } from "@/lib/firebase";

/** Counts one page view per page per visit (no cookies, no personal data). Skips your own admin pages and local testing. */
export default function ViewTracker() {
  const pathname = usePathname();

  useEffect(() => {
    if (!pathname || pathname.startsWith("/admin")) return;
    if (["localhost", "127.0.0.1"].includes(window.location.hostname)) return;
    const key = `view:${pathname}`;
    try {
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, "1");
    } catch {
      // storage blocked: count it anyway
    }
    (async () => {
      try {
        const { addDoc, collection, serverTimestamp } = await import("firebase/firestore");
        await addDoc(collection(await getDb(), "views"), { path: pathname, createdAt: serverTimestamp() });
      } catch {
        // stats are optional
      }
    })();
  }, [pathname]);

  return null;
}
