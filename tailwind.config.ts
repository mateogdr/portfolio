import type { Config } from "tailwindcss";

/**
 * Dark "blueprint terminal" theme.
 * Surfaces step up in luminance instead of using shadows; one accent
 * (`signal`, electric blue) is the only chromatic colour.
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
        ink: "#030407", // deepest: backdrops, logo plates
        canvas: "#07080c", // page background, faintly blue
        surface: "#0d0f15", // panels and cards
        raised: "#141720", // hover, nested panels
        line: "#1d212c", // hairline borders
        "line-strong": "#2b3040", // stronger borders, ghost buttons
        smoke: "#465066",
        mist: "#7b8499", // low-emphasis text
        ash: "#a9b0c0", // secondary text
        bone: "#eef1f7", // primary text
        signal: {
          DEFAULT: "#5b8cff", // electric blue accent
          soft: "#8fb0ff",
          dim: "rgba(91, 140, 255, 0.12)",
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
          "linear-gradient(to right, rgba(120,150,255,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(120,150,255,0.06) 1px, transparent 1px)",
      },
      backgroundSize: {
        "grid-sm": "48px 48px",
      },
    },
  },
  plugins: [],
};

export default config;
