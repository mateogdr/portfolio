import { ImageResponse } from "next/og";
import { Monogram, loadFonts } from "@/lib/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

// iOS applies its own rounded mask, so the square fills the whole canvas.
export default async function AppleIcon() {
  return new ImageResponse(<Monogram size={180} radius={0} />, {
    ...size,
    fonts: await loadFonts(),
  });
}
