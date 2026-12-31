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
  // The frames of the hero never change: cache them for good (rename the folder to replace them).
  headers: async () => [
    { source: "/block/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] },
  ],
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
