import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-dm-sans)", "system-ui", "-apple-system", "sans-serif"],
      },
      colors: {
        knockout: {
          DEFAULT: "#2e0054",
          light: "#54217d",
          soft: "#9e6bd1",
          dark: "#1e0038",
        },
      },
    },
  },
  plugins: [],
};
export default config;
