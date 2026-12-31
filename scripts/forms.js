/*
 * Takes the stills of the 3D forms from the running site:
 *   public/forms/<form>.webp  without labels, shown when there is no WebGL and in the project cards
 *   assets/og/<form>.png      with labels, for the social cards
 *
 * Needs Playwright, and the production build running:
 *   node scripts/forms.js http://localhost:3000
 */
const { chromium } = require("playwright");
const sharp = require("sharp"); // comes with Next.js
const fs = require("node:fs");

const base = process.argv[2] ?? "http://localhost:3000";
const pages = {
  order: "/not-a-page",
  tools: "/projects/moodle-mcp",
  chart: "/projects/bicimad-forecast",
  figure: "/projects/eurichallenge-2026",
  court: "/projects/mundo-tenis",
};

(async () => {
  fs.mkdirSync("public/forms", { recursive: true });
  const browser = await chromium.launch();
  for (const [form, path] of Object.entries(pages)) {
    const page = await browser.newPage({
      viewport: { width: 1100, height: 900 },
      deviceScaleFactor: 2.5,
      reducedMotion: "reduce", // draws the finished form at once
    });
    await page.goto(base + path, { waitUntil: "load" });
    await page.addStyleTag({
      content: `
        html, body { background: none !important; }
        body * { visibility: hidden; }
        main { position: static !important; }
        [data-form] { position: fixed !important; left: 0; top: 0; margin: 0 !important; width: 480px !important; height: 480px !important; }
        [data-form] canvas, .form-labels, .form-labels * { visibility: visible; }
        .form-canvas { mask-image: none !important; }`,
    });
    await page.locator(".form-canvas:not(.opacity-0)").waitFor();
    await page.waitForTimeout(1500);
    const take = () => page.screenshot({ clip: { x: 0, y: 0, width: 480, height: 480 }, omitBackground: true });
    await sharp(await take())
      .png({ palette: true, quality: 90 })
      .toFile(`assets/og/${form}.png`);
    await page.addStyleTag({ content: ".form-labels, .form-labels * { visibility: hidden !important; }" });
    await sharp(await take())
      .resize(900)
      .webp({ quality: 84 })
      .toFile(`public/forms/${form}.webp`);
    await page.close();
  }
  await browser.close();
})();
