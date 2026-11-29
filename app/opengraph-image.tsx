import { ImageResponse } from "next/og";
import { personalInfo } from "@/lib/data";
import { OgCard, loadFonts } from "@/lib/og";

export const alt = `${personalInfo.name} — Data Systems Engineering Student · Data Engineering`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpengraphImage() {
  return new ImageResponse(
    (
      <OgCard
        eyebrow="Portfolio"
        title={personalInfo.name}
        subtitle="Data Systems Engineering Student · Data Engineering"
        footer="ETSIT · Universidad Politécnica de Madrid"
      />
    ),
    { ...size, fonts: await loadFonts() },
  );
}
