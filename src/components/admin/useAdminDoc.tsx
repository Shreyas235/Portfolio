"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { adminDb } from "@/lib/firebaseAdmin";

export type SaveState = "loading" | "idle" | "saving" | "saved" | "error";

/** A private document in the admin-only `adminData` collection. Edits save automatically a moment after you stop typing. */
export function useAdminDoc<T extends object>(id: string, initial: T) {
  const [data, setData] = useState<T>(initial);
  const [state, setState] = useState<SaveState>("loading");
  const latest = useRef<T>(initial);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const pending = useRef(false);

  useEffect(() => {
    let on = true;
    getDoc(doc(adminDb(), "adminData", id))
      .then((s) => {
        if (!on) return;
        if (s.exists()) {
          const d = { ...latest.current, ...(s.data() as T) };
          latest.current = d;
          setData(d);
        }
        setState("idle");
      })
      .catch(() => on && setState("error"));
    return () => {
      on = false;
      clearTimeout(timer.current);
      // Leaving the tab with an unsaved edit: save it now
      if (pending.current) void setDoc(doc(adminDb(), "adminData", id), latest.current);
    };
  }, [id]);

  const update = useCallback(
    (fn: (d: T) => T) => {
      const next = fn(latest.current);
      latest.current = next;
      setData(next);
      setState("saving");
      pending.current = true;
      clearTimeout(timer.current);
      timer.current = setTimeout(async () => {
        try {
          await setDoc(doc(adminDb(), "adminData", id), next);
          pending.current = false;
          setState("saved");
        } catch {
          setState("error");
        }
      }, 700);
    },
    [id],
  );

  return { data, update, state };
}

export const uid = () => Math.random().toString(36).slice(2, 9);

export function SaveBadge({ state }: { state: SaveState }) {
  const text = { loading: "Loading…", idle: "", saving: "Saving…", saved: "Saved", error: "Couldn't save. Check the Firestore rules." }[state];
  return (
    <p aria-live="polite" className={`text-[0.9rem] ${state === "error" ? "text-red-600 dark:text-red-400" : "text-muted"}`}>
      {text}
    </p>
  );
}
