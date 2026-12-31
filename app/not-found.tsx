import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false, follow: true },
  // Don't inherit the home page's canonical URL.
  alternates: { canonical: null },
  openGraph: { title: "Page not found", type: "website" },
};

export default function NotFound() {
  return (
    <main className="bp-page">
      <div className="bp-shell grid min-h-[86svh] items-center gap-6 pt-28 lg:grid-cols-[1.1fr_1fr] lg:pt-14">
        <div>
          <h1 className="bp-display">This page doesn&apos;t exist</h1>
          <p className="mt-6 text-pretty text-[17px] leading-[1.5] lg:text-[21px]">
            The link may be broken or the page may have moved.
          </p>
          <Link href="/" className="bp-button mt-8">
            Go to the home page
          </Link>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/block/closed.webp" alt="" width={1200} height={1600} className="mx-auto w-full max-w-[min(420px,56svh)]" />
      </div>
    </main>
  );
}
