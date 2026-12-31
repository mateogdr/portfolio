import { readFile } from "node:fs/promises";
import { join } from "node:path";

/** Mona Sans, the site's typeface, bundled in assets/fonts (the medium weight is the wide one of the headings). */
export async function loadFonts() {
  const font = async (weight: 400 | 500) => ({
    name: "Mona Sans",
    data: await readFile(join(process.cwd(), `assets/fonts/mona-sans-${weight}.woff`)),
    weight,
    style: "normal" as const,
  });
  return Promise.all([font(400), font(500)]);
}

/** An image of assets/og, or nothing if the project has none yet. */
async function loadPicture(name: string) {
  const file = await readFile(join(process.cwd(), "assets/og", `${name}.png`)).catch(() => null);
  return file && `data:image/png;base64,${file.toString("base64")}`;
}

const base = {
  width: "100%",
  height: "100%",
  display: "flex",
  position: "relative",
  backgroundColor: "#161c28",
  backgroundImage: "radial-gradient(circle at 78% 50%, #2c3a57, #161c28 62%)",
  color: "#aab0be",
  fontFamily: "Mona Sans",
} as const;
const heading = { display: "flex", color: "#f5f5f7", fontWeight: 500, letterSpacing: "-0.03em", lineHeight: 1.05 } as const;

/** 1200×630, home: the name and the open block. */
export async function homeCard({ title, subtitle, footer }: { title: string; subtitle: string; footer: string }) {
  const block = await loadPicture("home");
  return (
    <div style={base}>
      {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
      {block && <img src={block} width={380} height={560} style={{ position: "absolute", right: 56, top: 35 }} />}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "80px 0 72px 72px",
          width: 660,
        }}
      >
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ ...heading, fontSize: 74 }}>{title}</div>
          <div style={{ display: "flex", marginTop: 28, fontSize: 30, lineHeight: 1.4, maxWidth: 520 }}>{subtitle}</div>
        </div>
        <div style={{ display: "flex", fontSize: 26, color: "#f5f5f7" }}>{footer}</div>
      </div>
    </div>
  );
}

/** 1200×630, project: its title over its technical drawing (assets/og/<id>.png). */
export async function projectCard({
  id,
  title,
  subtitle,
  footer,
}: {
  id: string;
  title: string;
  subtitle: string;
  footer: string;
}) {
  const plan = await loadPicture(id);
  return (
    <div style={{ ...base, flexDirection: "column", justifyContent: "space-between", padding: "52px 64px 48px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
        <div style={{ ...heading, fontSize: 60 }}>{title}</div>
        <div style={{ display: "flex", fontSize: 24, paddingBottom: 6 }}>{footer}</div>
      </div>
      <div style={{ display: "flex", fontSize: 26 }}>{subtitle}</div>
      {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
      {plan && <img src={plan} width={1072} height={370} />}
    </div>
  );
}
