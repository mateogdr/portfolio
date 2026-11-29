import { readFile } from "node:fs/promises";
import { join } from "node:path";

/** Site palette, mirrored from tailwind.config.ts for next/og images. */
export const og = {
  paper: "#ffffff",
  frost: "#f5f5f7",
  line: "#d2d2d7",
  ink: "#1d1d1f",
  muted: "#6e6e73",
  subtle: "#86868b",
  accent: "#533afd",
  accentSoft: "#8b7bff",
} as const;

/** Inter (the site's fallback for SF Pro) and JetBrains Mono, bundled in assets/fonts. */
export async function loadFonts() {
  const dir = join(process.cwd(), "assets/fonts");
  const [inter400, inter600, mono400] = await Promise.all([
    readFile(join(dir, "inter-latin-400-normal.woff")),
    readFile(join(dir, "inter-latin-600-normal.woff")),
    readFile(join(dir, "jetbrains-mono-latin-400-normal.woff")),
  ]);
  return [
    { name: "Inter", data: inter400, weight: 400 as const, style: "normal" as const },
    { name: "Inter", data: inter600, weight: 600 as const, style: "normal" as const },
    { name: "JetBrains Mono", data: mono400, weight: 400 as const, style: "normal" as const },
  ];
}

/** "MG" on the accent colour; used by the favicon, Apple icon and OG images. */
export function Monogram({ size, radius }: { size: number; radius: number }) {
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: radius,
        background: og.accent,
        color: "#ffffff",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: "Inter",
        fontWeight: 600,
        fontSize: size * 0.46,
        letterSpacing: "-0.04em",
      }}
    >
      MG
    </div>
  );
}

/**
 * 1200×630 card in the site's style: white canvas, soft indigo glow, mono
 * eyebrow, large title, muted subtitle and a footer.
 */
export function OgCard({
  eyebrow,
  title,
  subtitle,
  footer,
  aside,
}: {
  eyebrow: string;
  title: string;
  subtitle: string;
  footer: string;
  aside?: React.ReactNode;
}) {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        position: "relative",
        background: og.paper,
        fontFamily: "Inter",
        color: og.ink,
      }}
    >
      {/* Indigo glow (solid stops: next/og renders translucent gradients poorly) */}
      <div
        style={{
          position: "absolute",
          right: -260,
          bottom: -340,
          width: 1000,
          height: 820,
          display: "flex",
          backgroundImage: "radial-gradient(circle at center, #e3ddff 0%, #f0edff 35%, #ffffff 70%)",
        }}
      />

      <div
        style={{
          position: "relative",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          width: "100%",
          height: "100%",
          padding: "72px 80px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div
            style={{
              display: "flex",
              fontFamily: "JetBrains Mono",
              fontSize: 22,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              color: og.subtle,
            }}
          >
            <span style={{ color: og.accent }}>MG</span>
            <span style={{ margin: "0 14px" }}>—</span>
            <span>{eyebrow}</span>
          </div>
          <Monogram size={64} radius={16} />
        </div>

        <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 48 }}>
          <div style={{ display: "flex", flexDirection: "column", maxWidth: aside ? 660 : 1040 }}>
            <div
              style={{
                display: "flex",
                fontSize: aside ? 64 : title.length > 24 ? 72 : 88,
                fontWeight: 600,
                letterSpacing: "-0.035em",
                lineHeight: 1.04,
              }}
            >
              {title}
            </div>
            <div style={{ display: "flex", marginTop: 20, fontSize: aside ? 28 : 32, color: og.muted, lineHeight: 1.3 }}>
              {subtitle}
            </div>
          </div>
          {aside}
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            borderTop: `1px solid ${og.line}`,
            paddingTop: 24,
            fontSize: 22,
            color: og.subtle,
          }}
        >
          <span>{footer}</span>
          <span style={{ color: og.accent }}>Madrid, Spain</span>
        </div>
      </div>
    </div>
  );
}
