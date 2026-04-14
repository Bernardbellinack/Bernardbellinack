import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50:  "#eef3ff",
          100: "#d9e4ff",
          200: "#bcccff",
          300: "#8eaaff",
          400: "#5c7ef7",
          500: "#3558ed",
          600: "#1865f2",   // Khan Academy primary blue
          700: "#1450c8",
          800: "#1240a0",
          900: "#0e347e",
        },
        khan: {
          green:  "#14BF96",
          teal:   "#1C758A",
          purple: "#A347BA",
          orange: "#E07D10",
          brown:  "#6A4C2B",
          olive:  "#6A9B41",
        },
        success: { 50: "#f0fdf4", 500: "#22c55e", 700: "#15803d" },
        warning: { 50: "#fffbeb", 500: "#f59e0b", 700: "#b45309" },
        error:   { 50: "#fef2f2", 500: "#ef4444", 700: "#b91c1c" },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
      },
      animation: {
        "fade-in":  "fadeIn 0.2s ease-in-out",
        "slide-up": "slideUp 0.3s ease-out",
      },
      keyframes: {
        fadeIn:  { "0%": { opacity: "0" },                                    "100%": { opacity: "1" } },
        slideUp: { "0%": { transform: "translateY(10px)", opacity: "0" },     "100%": { transform: "translateY(0)", opacity: "1" } },
      },
    },
  },
  plugins: [],
};

export default config;
