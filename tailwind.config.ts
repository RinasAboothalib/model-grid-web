import type { Config } from "tailwindcss"

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        cream: "#F7F2EA",
        sand: "#EFE6D8",
        char: "#241D18",
        ink: "#17120F",
        mag: "#C8184F",
        deep: "#A1123F",
        blush: "#E68AA6",
        paper: "#FFFDF9",
      },
      fontFamily: {
        serif: ['"Playfair Display"', "Georgia", "serif"],
        sans: ['"Plus Jakarta Sans"', "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
} satisfies Config
