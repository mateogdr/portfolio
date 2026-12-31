import type { Metadata } from "next";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Form } from "@/components/three/Form";
import { introTheme } from "@/lib/projectTheme";
import { Button } from "@/components/ui/Button";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false, follow: true },
  // Don't inherit the home page's canonical URL.
  alternates: { canonical: null },
  openGraph: { title: "Page not found", type: "website" },
};

export default function NotFound() {
  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-[1480px] px-6 pt-24 md:px-10 lg:grid lg:min-h-[86svh] lg:grid-cols-2 lg:items-center lg:pr-0 lg:pt-0">
        <div className="max-w-[520px]">
          <h1 className="text-balance text-5xl font-medium leading-none tracking-[-0.05em] text-ink md:text-7xl md:leading-none">
            This page doesn&apos;t exist
          </h1>
          <p className="mt-6 text-pretty text-xl leading-relaxed text-muted">
            The link may be broken or the page may have moved.
          </p>
          <Button href="/" size="lg" className="mt-8">
            Go to the home page
          </Button>
        </div>
        <Form theme={introTheme} className="-mx-6 mt-4 h-[46svh] md:-mx-10 lg:mx-0 lg:mt-[72px] lg:h-[calc(86svh-72px)]" />
      </main>
      <Footer />
    </>
  );
}
