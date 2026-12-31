import type { NextConfig } from "next";

// Routes rendered with next/og read the fonts and stills in assets from disk. They are
// not detected by file tracing, so without this they are missing from the
// serverless functions on Vercel and the images fail with a 500.
const ogAssets = ["./assets/**/*"];

const nextConfig: NextConfig = {
  outputFileTracingIncludes: {
    "/opengraph-image": ogAssets,
    "/projects/[id]/opengraph-image/[__metadata_id__]": ogAssets,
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
