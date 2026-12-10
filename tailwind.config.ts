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
          violet: "#7C3AED",
          azure: "#087CFF",
          emerald: "#00C896",
          red: "#FF3B4E",
          cloud: "#F7F9FC",
          navy: "#17152B",
        },
      },
      fontFamily: {
        sans: ["var(--font-plus-jakarta)", "system-ui", "sans-serif"],
        display: ["var(--font-space-grotesk)", "system-ui", "sans-serif"],
      },
      backgroundImage: {
        "brand-gradient": "linear-gradient(135deg, #7C3AED 0%, #087CFF 100%)",
        "navy-gradient": "linear-gradient(180deg, #17152B 0%, #1E1B3A 100%)",
      },
      boxShadow: {
        soft: "0 10px 30px -10px rgba(23, 21, 43, 0.08)",
        glow: "0 12px 32px -8px rgba(124, 58, 237, 0.35)",
      },
    },
  },
  plugins: [],
};

export default config;
