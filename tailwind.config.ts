import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: "rgb(var(--bg) / <alpha-value>)",
        surface: "rgb(var(--surface) / <alpha-value>)",
        ink: "rgb(var(--ink) / <alpha-value>)",
        muted: "rgb(var(--muted) / <alpha-value>)",
        line: "rgb(var(--line) / <alpha-value>)",
        violet: "rgb(var(--violet) / <alpha-value>)",
        cyan: "rgb(var(--cyan) / <alpha-value>)",
      },
      fontFamily: {
        display: ['"Unbounded Variable"', "system-ui", "sans-serif"],
        sans: ['"Onest Variable"', "system-ui", "sans-serif"],
      },
      maxWidth: { wrap: "1240px" },
    },
  },
  plugins: [],
};

export default config;
