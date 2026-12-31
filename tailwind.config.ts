import type { Config } from "tailwindcss";

/** Black theatre, one lit object, one accent. Tokens shared with app/globals.css. */
const config: Config = {
  content: ["./components/**/*.{ts,tsx}", "./app/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-mona)", "system-ui", "sans-serif"],
      },
      colors: {
        silk: "#f5f5f7", // headings, primary buttons
        ash: "#a1a1a8", // text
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
