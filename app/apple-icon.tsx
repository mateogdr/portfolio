import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

/** The monogram of app/icon.svg, on a full square: iOS rounds the corners itself. */
export default async function AppleIcon() {
  const svg = (await readFile(join(process.cwd(), "app/icon.svg"), "utf8")).replace('rx="14" ', "");
  return new ImageResponse(
    <div style={{ display: "flex", width: 180, height: 180, padding: 14, background: "#161c28" }}>
      {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
      <img src={`data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`} width={152} height={152} />
    </div>,
    size,
  );
}
