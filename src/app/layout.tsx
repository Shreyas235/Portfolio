import type { Metadata, Viewport } from "next";
import "@fontsource-variable/unbounded";
import "@fontsource-variable/onest";
import "./globals.css";
import Providers from "@/components/Providers";
import ViewTracker from "@/components/ViewTracker";
import RouteLoader from "@/components/RouteLoader";
import { SITE_URL } from "@/lib/site";


export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  alternates: { canonical: "/" },
  title: "Shreyas Kowndinya R — Frontend Developer & UI/UX Designer",
  description:
    "Frontend developer and UI/UX designer in Mysuru. I design in Figma and build fast, responsive websites and web apps in React.",
  openGraph: {
    title: "Shreyas Kowndinya R — Frontend Developer & UI/UX Designer",
    description: "Figma → React. Pixel-perfect design, production-ready code.",
    type: "website",
    url: SITE_URL,
    siteName: "Shreyas Kowndinya R",
    locale: "en_IN",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "Shreyas Kowndinya R, Frontend Developer" }],
  },
  twitter: { card: "summary_large_image", title: "Shreyas Kowndinya R — Frontend Developer & UI/UX Designer", images: ["/og.png"] },
  icons: { icon: "/favicon.svg" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#0E0F22",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      {/* suppressHydrationWarning: browser extensions (cursor/colour-picker tools) add attributes to <body> */}
      <body suppressHydrationWarning>
        <Providers>{children}</Providers>
        <ViewTracker />
        <RouteLoader />
      </body>
    </html>
  );
}
