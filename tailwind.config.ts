import type { Config } from "tailwindcss";

/**
 * A pale lavender gallery: near-colourless interface, soft layered shadows, and
 * the 3D form as the only saturated thing on the page.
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
        sans: ["var(--font-geist)", "system-ui", "sans-serif"],
      },
      colors: {
        ground: "#f3f4fb", // page
        paper: "#ffffff", // raised surfaces
        haze: "#e5e7f2", // quiet fills, hairlines
        ink: "#0d0f24", // text, primary buttons
        muted: "#565a75", // secondary text (AA on ground and paper)
        accent: {
          DEFAULT: "#2a34f0",
          soft: "#7aa2ff",
        },
      },
      letterSpacing: {
        display: "-0.04em",
        snug: "-0.02em",
      },
      borderRadius: {
        card: "28px",
      },
      boxShadow: {
        // Tinted, layered: contact, ambient, distance.
        float: "0 1px 2px rgba(24,28,84,.05), 0 8px 20px -6px rgba(24,28,84,.10)",
        lift: "0 1px 2px rgba(24,28,84,.05), 0 12px 28px -10px rgba(24,28,84,.12), 0 44px 80px -32px rgba(24,28,84,.20)",
        button: "0 1px 2px rgba(13,15,36,.3), 0 10px 22px -8px rgba(13,15,36,.45), inset 0 1px 0 rgba(255,255,255,.16)",
        inset: "inset 0 1px 3px rgba(24,28,84,.10)",
      },
    },
  },
  plugins: [],
};

export default config;
