import Preloader from "@/components/Preloader";
import Nav from "@/components/Nav";
import Cursor from "@/components/Cursor";
import ShapeLayer from "@/components/ShapeLayer";
import Hero from "@/components/Hero";
import About from "@/components/About";
import Skills from "@/components/Skills";
import Process from "@/components/Process";
import Work from "@/components/Work";
import LiveSites from "@/components/LiveSites";
import Experience from "@/components/Experience";
import Testimonial from "@/components/Testimonial";
import Contact from "@/components/Contact";

export default function Home() {
  return (
    <>
      <Preloader />
      <Cursor />
      <Nav />
      <ShapeLayer />
      <main>
        <Hero />
        <About />
        <Skills />
        <Process />
        <Work />
        <LiveSites />
        <Experience />
        <Testimonial />
        <Contact />
      </main>
    </>
  );
}
