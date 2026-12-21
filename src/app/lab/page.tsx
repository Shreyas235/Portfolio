import type { Metadata } from "next";
import Nav from "@/components/Nav";
import Cursor from "@/components/Cursor";
import Lab from "@/components/Lab";
import PageFooter from "@/components/PageFooter";

export const metadata: Metadata = {
  title: "Lab · Shreyas Kowndinya R",
  description: "Small interactive frontend experiments: text effects, SVG, CSS 3D and GSAP.",
};

export default function LabPage() {
  return (
    <>
      <Cursor />
      <Nav />
      <Lab />
      <PageFooter />
    </>
  );
}
