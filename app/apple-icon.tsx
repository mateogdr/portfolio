import { ImageResponse } from "next/og";
import { PieceMark } from "@/lib/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(<PieceMark size={180} padding={26} />, size);
}
