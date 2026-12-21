import { firebaseConfig } from "./firebaseConfig";

// Firebase is loaded only when needed (contact form, page views, resume download), so it stays out of the first page load.
let dbPromise: Promise<import("firebase/firestore").Firestore> | null = null;

export function getDb() {
  dbPromise ??= (async () => {
    const [{ getApp, getApps, initializeApp }, { getFirestore }] = await Promise.all([
      import("firebase/app"),
      import("firebase/firestore"),
    ]);
    return getFirestore(getApps().length ? getApp() : initializeApp(firebaseConfig));
  })();
  return dbPromise;
}
