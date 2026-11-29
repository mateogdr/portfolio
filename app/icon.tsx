import { ImageResponse } from "next/og";
import { Monogram, loadFonts } from "@/lib/og";

export const size = { width: 32, height: 32 };
export const contentType = "image/png";

export default async function Icon() {
  return new ImageResponse(<Monogram size={32} radius={8} />, {
    ...size,
    fonts: await loadFonts(),
  });
}
