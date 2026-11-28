import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Hero } from "@/components/home/Hero";
import { Numbers } from "@/components/home/Numbers";
import { About } from "@/components/home/About";
import { BicimadStory } from "@/components/home/BicimadStory";
import { Projects } from "@/components/home/Projects";
import { Education } from "@/components/home/Education";
import { CVBlock } from "@/components/home/CVBlock";
import { Contact } from "@/components/home/Contact";

export default function Home() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <Numbers />
        <About />
        <BicimadStory />
        <Projects />
        <Education />
        <CVBlock />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
