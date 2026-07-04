/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    screens: { xs: "375px", sm: "640px", md: "768px", lg: "1024px", xl: "1280px" },
    extend: {
      colors: {
        brand: { 50: "#eef4ff", 500: "#2F6FED", 700: "#1B2A4A" },
      },
      spacing: { safe: "env(safe-area-inset-bottom)" }, // notch-safe bottom nav
    },
  },
  plugins: [],
};
