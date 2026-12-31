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
        <style>{`.bp-panel{display:block!important;visibility:visible!important;grid-area:auto!important}.bp-panel-title{position:static!important;clip-path:none!important;width:auto!important;height:auto!important}`}</style>
      </noscript>
    </main>
  );
}
