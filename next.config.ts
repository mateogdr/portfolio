import type { NextConfig } from "next";

// Routes rendered with next/og read the fonts in assets/fonts from disk. They are
// not detected by file tracing, so without this they are missing from the
// serverless functions on Vercel and the images fail with a 500.
const ogFonts = ["./assets/fonts/**/*"];

const nextConfig: NextConfig = {
  outputFileTracingIncludes: {
    "/opengraph-image": ogFonts,
    "/icon": ogFonts,
    "/apple-icon": ogFonts,
    "/projects/[id]/opengraph-image/[__metadata_id__]": ogFonts,
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
    ],
  },
};

export default nextConfig;
