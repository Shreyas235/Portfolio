import type { Metadata, Viewport } from "next";
import "@fontsource-variable/unbounded";
import "@fontsource-variable/onest";
import "./globals.css";
import Providers from "@/components/Providers";

export const metadata: Metadata = {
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
