import { ImageResponse } from "next/og";
import { personalInfo } from "@/lib/data";
import { loadFonts, homeCard } from "@/lib/og";

export const alt = `${personalInfo.name}, Data Systems Engineering student`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpengraphImage() {
  return new ImageResponse(
    await homeCard({
      title: personalInfo.name,
      subtitle: "Data Systems Engineering student. Data platforms, machine learning and AI tools.",
      footer: "ETSIT-UPM, Madrid",
    }),
    { ...size, fonts: await loadFonts() },
  );
}
