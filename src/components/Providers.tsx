"use client";

import { ThemeProvider } from "next-themes";
import SmoothScroll from "./SmoothScroll";
import Ambient from "./Ambient";

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false} disableTransitionOnChange={false}>
      <SmoothScroll>
        <Ambient />
        {children}
      </SmoothScroll>
    </ThemeProvider>
  );
}
