import { readFile } from "node:fs/promises";
import { join } from "node:path";
import type { ShapeId } from "@/lib/projectTheme";

/** Geist, the site's typeface, bundled in assets/fonts. */
export async function loadFonts() {
  const dir = join(process.cwd(), "assets/fonts");
  const [regular, medium] = await Promise.all([readFile(join(dir, "geist-400.woff")), readFile(join(dir, "geist-500.woff"))]);
  return [
    { name: "Geist", data: regular, weight: 400 as const, style: "normal" as const },
    { name: "Geist", data: medium, weight: 500 as const, style: "normal" as const },
  ];
}

/** A still of one of the site's 3D forms, 760×760 (assets/og). */
async function loadForm(shape: ShapeId) {
  const file = await readFile(join(process.cwd(), "assets/og", `${shape}.png`));
  return `data:image/png;base64,${file.toString("base64")}`;
}

/** 1200×630 card: text on the left, the 3D form on the right, like the site. */
export async function ogCard({
  title,
  subtitle,
  footer,
  shape,
}: {
  title: string;
  subtitle: string;
  footer: string;
  shape: ShapeId;
}) {
  const form = await loadForm(shape);
  const side = shape === "ribbon" ? 640 : 760; // the ribbon is wider than the rest
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        position: "relative",
        background: "#f3f4fb",
        color: "#0d0f24",
        fontFamily: "Geist",
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
      <img
        src={form}
        width={side}
        height={side}
        style={{ position: "absolute", right: shape === "ribbon" ? -10 : -70, top: (630 - side) / 2 }}
      />
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "76px 0 68px 72px",
          width: 650,
        }}
      >
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 82, fontWeight: 500, letterSpacing: "-0.05em", lineHeight: 1 }}>{title}</div>
          <div style={{ display: "flex", marginTop: 28, fontSize: 32, lineHeight: 1.35, color: "#565a75", maxWidth: 520 }}>
            {subtitle}
          </div>
        </div>
        <div style={{ display: "flex", fontSize: 26, fontWeight: 500 }}>{footer}</div>
      </div>
    </div>
  );
}

/** The site's mark: one lit sphere. */
export function OrbMark({ size, padding }: { size: number; padding: number }) {
  const d = size - padding * 2;
  return (
    <div
      style={{
        width: size,
        height: size,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: padding ? "#f3f4fb" : "transparent",
      }}
    >
      <div
        style={{
          width: d,
          height: d,
          borderRadius: d,
          display: "flex",
          backgroundImage: "radial-gradient(circle at 34% 28%, #ffffff 0%, #ffcbb9 16%, #7aa2ff 48%, #2a2bff 88%)",
        }}
      />
    </div>
  );
}
