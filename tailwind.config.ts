import type { Config } from "tailwindcss";

/**
 * Dark "blueprint terminal" theme.
 * Surfaces step up in luminance instead of using shadows; one lime accent
 * (`signal`) is the only chromatic colour and is used sparingly.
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
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "SFMono-Regular", "Menlo", "monospace"],
      },
      colors: {
        ink: "#000000", // deepest: backdrops, logo plates
        canvas: "#0a0a0a", // page background
        surface: "#111111", // cards
        raised: "#191919", // hover, nested panels
        line: "#232323", // hairline borders
        "line-strong": "#333333", // stronger borders, ghost buttons
        smoke: "#4a4a4a",
        mist: "#7c7c7c", // low-emphasis text
        ash: "#a7a7a7", // secondary text
        bone: "#f5f5f5", // primary text
        signal: {
          DEFAULT: "#d4ff3f", // lime accent
          dim: "rgba(212, 255, 63, 0.12)",
        },
      },
      letterSpacing: {
        display: "-0.036em",
        heading: "-0.022em",
        stamp: "0.08em",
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
      backgroundImage: {
        "grid-pattern":
          "linear-gradient(to right, rgba(255,255,255,0.045) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.045) 1px, transparent 1px)",
      },
      backgroundSize: {
        "grid-sm": "48px 48px",
      },
    },
  },
  plugins: [],
};

export default config;
