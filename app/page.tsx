import { About } from "@/components/home/About";
import { Contact } from "@/components/home/Contact";
import { Education } from "@/components/home/Education";
import { Hero } from "@/components/home/Hero";
import { Projects } from "@/components/home/Projects";

export default function Home() {
  return (
    <main>
      <Hero />
      <Projects />
      <About />
      <Education builtAt={Date.now()} />
      <Contact />
      <noscript>
        <style>{`.bp-hero{height:100svh}.bp-plan[data-drawn]{height:auto}`}</style>
      </noscript>
    </main>
  );
}
