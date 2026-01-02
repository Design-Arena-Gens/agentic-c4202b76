import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/app/**/*.{ts,tsx}",
    "./src/components/**/*.{ts,tsx}",
    "./src/lib/**/*.{ts,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: "#f2f5ff",
          100: "#e6ecff",
          200: "#c1d1ff",
          300: "#99b4ff",
          400: "#7296ff",
          500: "#4b78ff",
          600: "#2f5bed",
          700: "#203fc4",
          800: "#142a8d",
          900: "#0a1657"
        }
      }
    }
  },
  plugins: []
};

export default config;
