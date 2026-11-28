import type { Config } from "tailwindcss";

/**
 * Light, Apple-inspired theme: white and #f5f5f7 canvases, near-black ink,
 * one blue for actions. Depth comes from surface shifts and hairlines.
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
        muted: "#6e6e73", // secondary text
        subtle: "#86868b", // captions
        night: "#000000", // dark "product" surfaces
        blue: {
          DEFAULT: "#0071e3", // filled actions
          link: "#0066cc", // links, outlined actions
          sky: "#2997ff", // decorative, charts
          wash: "#eef5ff", // tinted fills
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
        "pulse-dot": "pulseDot 2s ease-in-out infinite",
      },
      keyframes: {
        blink: {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0" },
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
