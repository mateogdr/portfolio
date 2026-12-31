// Saves the technical drawing of each project for its social card (assets/og/<id>.png).
// With the site running: node scripts/og-plans.js http://localhost:3000 moodle-mcp bicimad-forecast ...
// Needs Playwright (not a dependency of the site): npx playwright install chromium
const { chromium } = require("playwright");

(async () => {
  const [site, ...ids] = process.argv.slice(2);
  const browser = await chromium.launch();
  const page = await browser.newPage({
    viewport: { width: 1192, height: 900 },
    deviceScaleFactor: 1.5,
    reducedMotion: "reduce",
  });
  for (const id of ids) {
    await page.goto(`${site}/projects/${id}`, { waitUntil: "networkidle" });
    // Only the lines: the card has its own background.
    await page.addStyleTag({
      content: "*, *::before, *::after { background: transparent !important } .bp-header { display: none !important }",
    });
    await page
      .locator(".bp-drawing svg")
      .first()
      .screenshot({ path: `assets/og/${id}.png`, omitBackground: true });
  }
  await browser.close();
})();
