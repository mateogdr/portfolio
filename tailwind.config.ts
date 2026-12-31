import type { Config } from "tailwindcss";

/** Night blue graphite, one lit object, one accent. Tokens shared with app/globals.css. */
const config: Config = {
  content: ["./components/**/*.{ts,tsx}", "./app/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-mona)", "system-ui", "sans-serif"],
      },
      colors: {
        night: "#141a25", // page
        silk: "#f5f5f7", // headings, primary buttons
        ash: "#aab0be", // text
        beam: "#7fa8ff", // the accent
      },
      boxShadow: {
        lift: "0 24px 48px -20px rgba(0,0,0,.85), 0 4px 10px rgba(0,0,0,.35)",
      },
    },
  },
  plugins: [],
};

export default config;
