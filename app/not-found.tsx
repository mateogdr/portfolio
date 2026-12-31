import type { Metadata } from "next";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { LostSpheres } from "@/components/projects/ProjectForm";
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
      <main className="relative overflow-hidden">
        <LostSpheres />
        <div className="shell pointer-events-none relative flex min-h-[86svh] flex-col justify-end pb-12 lg:justify-center lg:pb-0">
          <div className="pointer-events-auto max-w-[520px]">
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
        </div>
      </main>
      <Footer />
    </>
  );
}
