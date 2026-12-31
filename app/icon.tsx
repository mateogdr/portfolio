import { ImageResponse } from "next/og";
import { PieceMark } from "@/lib/og";

export const size = { width: 64, height: 64 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(<PieceMark size={64} padding={0} />, size);
}
