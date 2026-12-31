import { ImageResponse } from "next/og";
import { personalInfo, projects } from "@/lib/data";
import { projectTheme } from "@/lib/projectTheme";
import { loadFonts, ogCard } from "@/lib/og";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export function generateStaticParams() {
  return projects.map((p) => ({ id: p.id }));
}

// `params` is a Promise in newer Next.js versions; awaiting works either way.
export async function generateImageMetadata({ params }: { params: Promise<{ id: string }> | { id: string } }) {
  const { id } = await params;
  const project = projects.find((p) => p.id === id);
  return [{ id: "card", alt: project ? `${project.title}. ${project.tagline}` : personalInfo.name, size, contentType }];
}

export default async function ProjectOgImage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const project = projects.find((p) => p.id === id) ?? projects[0];
  return new ImageResponse(
    await ogCard({
      title: project.title,
      subtitle: project.tagline,
      footer: personalInfo.name,
      shape: projectTheme(project.id).shape,
    }),
    { ...size, fonts: await loadFonts() },
  );
}
