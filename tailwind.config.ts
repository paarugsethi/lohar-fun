import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        gold: {
          400: "#FFD700",
          500: "#DAA520",
          600: "#B8860B",
        },
        silver: {
          400: "#E8E8E8",
          500: "#C0C0C0",
          600: "#A8A8A8",
        },
        copper: {
          400: "#E8985E",
          500: "#B87333",
          600: "#8B5A2B",
        },
      },
      fontFamily: {
        display: ["var(--font-display)", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
