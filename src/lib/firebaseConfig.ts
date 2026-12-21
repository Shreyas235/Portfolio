// Public Firebase web config. These values only identify the project; the Firestore rules keep the data safe.
export const firebaseConfig = {
  apiKey: "AIzaSyCTBYRE6fKx2AYDuOZWA1Je-SbXhIkCvuE",
  authDomain: "portfolio-skr.firebaseapp.com",
  projectId: "portfolio-skr",
  storageBucket: "portfolio-skr.firebasestorage.app",
  messagingSenderId: "1054856034968",
  appId: "1:1054856034968:web:32040b0222c0f2d69b2eed",
};

/** The only account allowed into /admin. The Firestore rules check the same ID. */
export const ADMIN_UID = "ESpgwpM4pVPqmyQSnyOqym60pQx1";
