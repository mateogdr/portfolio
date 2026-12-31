import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Stage } from "@/components/home/Stage";
import { About } from "@/components/home/About";
import { Education } from "@/components/home/Education";
import { Contact } from "@/components/home/Contact";

export default function Home() {
  return (
    <>
      <Navbar />
      <main>
        <Stage />
        <About />
        <Education builtAt={Date.now()} />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
