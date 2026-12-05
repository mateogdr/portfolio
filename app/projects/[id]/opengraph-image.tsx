import { ImageResponse } from "next/og";
import { personalInfo, projects } from "@/lib/data";
import { bicimadDailyTrips } from "@/lib/bicimad";
import { OgCard, og, loadFonts } from "@/lib/og";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export function generateStaticParams() {
  return projects.map((p) => ({ id: p.id }));
}

// `params` is a Promise in newer Next.js versions; awaiting works either way.
export async function generateImageMetadata({ params }: { params: Promise<{ id: string }> | { id: string } }) {
  const { id } = await params;
  const project = projects.find((p) => p.id === id);
  return [{ id: "card", alt: project ? `${project.title} — ${project.tagline}` : personalInfo.name, size, contentType }];
}

/** Weekly averages of the real BiciMAD series, drawn as a small line chart. */
function TripsSparkline() {
  const W = 340;
  const H = 170;
  const weeks: number[] = [];
  for (let i = 0; i < bicimadDailyTrips.length; i += 7) {
    const w = bicimadDailyTrips.slice(i, i + 7);
    weeks.push(w.reduce((a, b) => a + b, 0) / w.length);
  }
  const max = 90000;
  const pts = weeks.map((v, i) => [(i / (weeks.length - 1)) * W, H - (v / max) * H] as const);
  const line = pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  const area = `${line} L${W},${H} L0,${H} Z`;
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end" }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <path d={area} fill="rgba(83,58,253,0.12)" />
        <path d={line} fill="none" stroke={og.accent} strokeWidth={4} strokeLinejoin="round" />
      </svg>
      <div style={{ display: "flex", marginTop: 12, fontFamily: "JetBrains Mono", fontSize: 18, color: og.subtle }}>
        973 days of real trips
      </div>
    </div>
  );
}

export default async function ProjectOgImage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const project = projects.find((p) => p.id === id) ?? projects[0];
  return new ImageResponse(
    (
      <OgCard
        eyebrow={["Project", project.period].filter(Boolean).join(" · ")}
        title={project.title}
        subtitle={project.tagline}
        footer={personalInfo.name}
        aside={project.id === "bicimad-forecast" ? <TripsSparkline /> : undefined}
      />
    ),
    { ...size, fonts: await loadFonts() },
  );
}
