import type { Config } from "tailwindcss";

/**
 * Light theme: white and #f5f5f7 canvases, near-black ink and buttons, one
 * indigo accent. Depth comes from surface shifts and hairlines.
 */
const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        // SF Pro on Apple devices, Inter everywhere else.
        sans: [
          "-apple-system",
          "BlinkMacSystemFont",
          "var(--font-inter)",
          "system-ui",
          "sans-serif",
        ],
        mono: ["var(--font-mono)", "ui-monospace", "SFMono-Regular", "Menlo", "monospace"],
      },
      colors: {
        paper: "#ffffff", // main canvas
        frost: "#f5f5f7", // alternate sections, footer
        pebble: "#e8e8ed", // pill fills
        line: "#d2d2d7", // hairlines
        ink: "#1d1d1f", // primary text
        muted: "#68686d", // secondary text (AA on white, frost and pebble)
        subtle: "#707075", // captions (AA on white and frost)
        night: "#000000", // dark "product" surfaces
        accent: {
          DEFAULT: "#533afd", // indigo: links, charts, status
          soft: "#8b7bff", // lighter series, hovers
          wash: "#f1efff", // tinted fills
        },
      },
      letterSpacing: {
        display: "-0.025em",
        tightish: "-0.016em",
      },
      boxShadow: {
        product: "0 5px 30px rgba(0, 0, 0, 0.18)",
      },
      animation: {
        blink: "blink 1.1s step-end infinite",
        nudge: "nudge 2.8s ease-in-out infinite",
        "pulse-dot": "pulseDot 2s ease-in-out infinite",
      },
      keyframes: {
        blink: {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0" },
        },
        nudge: {
          "0%, 100%": { transform: "translateY(-2px)" },
          "50%": { transform: "translateY(3px)" },
        },
        pulseDot: {
          "0%, 100%": { opacity: "1", transform: "scale(1)" },
          "50%": { opacity: "0.45", transform: "scale(0.85)" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
