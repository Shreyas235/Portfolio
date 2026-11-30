import type { Metadata, Viewport } from "next";
import "@fontsource-variable/unbounded";
import "@fontsource-variable/onest";
import "./globals.css";
import Providers from "@/components/Providers";

// Absolute base for OG/Twitter image URLs. Set NEXT_PUBLIC_SITE_URL for a custom
// domain; on Vercel the production domain is picked up automatically.
const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:5173");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Shreyas Kowndinya R — Frontend Developer & UI/UX Designer",
  description:
    "Frontend developer and UI/UX designer in Mysuru. I design in Figma and build fast, responsive websites and web apps in React and WordPress.",
  openGraph: {
    title: "Shreyas Kowndinya R — Frontend Developer & UI/UX Designer",
    description: "Figma → React. Pixel-perfect design, production-ready code.",
    type: "website",
    images: ["/og.png"],
  },
  icons: { icon: "/favicon.svg" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#0D1330" },
    { media: "(prefers-color-scheme: light)", color: "#EEF0F8" },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `try{if(sessionStorage.getItem('skr-intro'))document.documentElement.classList.add('seen')}catch(e){}`,
          }}
        />
      </head>
      {/* suppressHydrationWarning: browser extensions (cursor/colour-picker tools) add attributes to <body> */}
      <body suppressHydrationWarning>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
