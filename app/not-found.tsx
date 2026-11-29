import type { Metadata } from "next";
import { ArrowLeft } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/Button";
import { Eyebrow } from "@/components/ui/Eyebrow";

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
      <main className="relative flex min-h-[80vh] items-center overflow-hidden bg-paper px-5 pb-24 pt-32">
        <div className="dot-grid pointer-events-none absolute inset-0" aria-hidden="true" />
        <div className="relative mx-auto max-w-[980px] text-center">
          <Eyebrow index="404">
            Not found
          </Eyebrow>
          <h1 className="mt-4 text-4xl font-semibold tracking-display text-ink sm:text-[56px] sm:leading-[1.07]">
            This page doesn&apos;t exist.
          </h1>
          <p className="mx-auto mt-4 max-w-md text-[19px] font-light leading-relaxed text-muted">
            The link may be broken or the page may have moved.
          </p>
          <div className="mt-8 flex justify-center">
            <Button href="/" variant="primary" size="lg" icon={<ArrowLeft size={17} />} iconPosition="left">
              Back to home
            </Button>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
