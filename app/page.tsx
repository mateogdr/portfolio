import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Hero } from "@/components/home/Hero";
import { About } from "@/components/home/About";
import { Projects } from "@/components/home/Projects";
import { Stack } from "@/components/home/Stack";
import { Education } from "@/components/home/Education";
import { Contact } from "@/components/home/Contact";

export default function Home() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <Projects />
        <About />
        <Stack />
        <Education />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
