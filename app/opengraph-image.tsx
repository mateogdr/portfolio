import { ImageResponse } from "next/og";
import { personalInfo } from "@/lib/data";
import { introTheme } from "@/lib/projectTheme";
import { loadFonts, ogCard } from "@/lib/og";

export const alt = `${personalInfo.name}, Data Systems Engineering student`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpengraphImage() {
  return new ImageResponse(
    await ogCard({
      title: personalInfo.name,
      subtitle: "Data Systems Engineering student. Data platforms, machine learning and AI tools.",
      footer: "ETSIT-UPM, Madrid",
      shape: introTheme.shape,
    }),
    { ...size, fonts: await loadFonts() },
  );
}
