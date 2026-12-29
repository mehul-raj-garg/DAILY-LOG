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
        obsidian: {
          950: "#070709",
          900: "#0b0b0f",
          850: "#101016",
          800: "#15151d",
          750: "#1b1b25",
          700: "#242430",
        },
        ember: {
          50: "#fdf8ea",
          100: "#f8ecc7",
          200: "#f0d68a",
          300: "#e6be58",
          400: "#d4a33b",
          500: "#b88424",
          600: "#91631a",
          700: "#6a4515",
        },
        ash: {
          100: "#eceae3",
          200: "#d2cec4",
          300: "#a8a399",
          400: "#7e7970",
          500: "#59554e",
          600: "#3c3935",
        },
        crimson: {
          400: "#cf5c5c",
          500: "#a83e3e",
          900: "#2a1214",
        },
        verdigris: {
          400: "#5ab393",
          500: "#3e8b70",
          900: "#11251f",
        },
      },
      fontFamily: {
        display: ["var(--font-cinzel)", "Georgia", "serif"],
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        mono: ["var(--font-jetbrains-mono)", "ui-monospace", "monospace"],
      },
      boxShadow: {
        panel: "0 0 0 1px rgba(255,255,255,0.03), 0 18px 40px -24px rgba(0,0,0,0.85)",
        ember: "0 0 24px -6px rgba(212, 163, 59, 0.35)",
        "ember-lg": "0 0 48px -10px rgba(212, 163, 59, 0.45)",
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "flame-breathe": {
          "0%, 100%": { opacity: "0.85", transform: "scale(1)" },
          "50%": { opacity: "1", transform: "scale(1.06)" },
        },
        "rule-expand": {
          "0%": { transform: "scaleX(0)", opacity: "0" },
          "100%": { transform: "scaleX(1)", opacity: "1" },
        },
        "banner-in": {
          "0%": { opacity: "0", transform: "scale(0.96)" },
          "100%": { opacity: "1", transform: "scale(1)" },
        },
        "ember-rise": {
          "0%": { transform: "translateY(0) scale(1)", opacity: "0" },
          "20%": { opacity: "0.7" },
          "100%": { transform: "translateY(-64px) scale(0.4)", opacity: "0" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.35s ease-out both",
        "flame-breathe": "flame-breathe 2.8s ease-in-out infinite",
        "rule-expand": "rule-expand 0.55s cubic-bezier(0.22, 1, 0.36, 1) both",
        "banner-in": "banner-in 0.35s cubic-bezier(0.16, 1, 0.3, 1) both",
        "ember-rise": "ember-rise 2.4s ease-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
