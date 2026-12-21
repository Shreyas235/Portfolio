import { getDb } from "./firebase";

function save(href: string, name: string) {
  const a = document.createElement("a");
  a.href = href;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

/** Downloads the resume uploaded in /admin, or the built-in PDF when none has been uploaded. */
export async function downloadResume(fallbackHref: string) {
  try {
    const { doc, getDoc } = await import("firebase/firestore");
    const snap = await getDoc(doc(await getDb(), "siteContent", "resume"));
    const d = snap.data() as { data?: string; name?: string } | undefined;
    if (d?.data) {
      const bin = atob(d.data);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      const url = URL.createObjectURL(new Blob([bytes], { type: "application/pdf" }));
      save(url, d.name || "Resume.pdf");
      setTimeout(() => URL.revokeObjectURL(url), 2000);
      return;
    }
  } catch {
    // fall through to the built-in file
  }
  save(fallbackHref, "Shreyas_Kowndinya_Resume.pdf");
}
