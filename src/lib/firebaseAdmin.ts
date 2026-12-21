// Used only by the /admin page, which loads Firebase Auth and Firestore directly.
import { getApp, getApps, initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { firebaseConfig } from "./firebaseConfig";

const app = () => (getApps().length ? getApp() : initializeApp(firebaseConfig));

export const adminAuth = () => getAuth(app());
export const adminDb = () => getFirestore(app());
