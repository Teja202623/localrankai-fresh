/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          primary: "#2C6ECB",
          hover: "#1F5197",
          light: "#EBF5FA",
          lighter: "#F6FAFD",
          border: "#E3EAF2",
          text: "#0F172A",
        },
        p: {
          muted: "#64748B",
          success: "#166534",
          warn: "#B45309",
          critical: "#B91C1C",
          primary: "#0F172A",
          border: "#E3EAF2",
        },
      },
      boxShadow: {
        subtle: "0 1px 2px rgba(15,23,42,0.06)",
        card: "0 8px 24px rgba(15,23,42,0.06)",
      },
      fontFamily: {
        inter: ["Inter", "ui-sans-serif", "system-ui", "Segoe UI", "Roboto", "Arial", "sans-serif"],
      },
      keyframes: {
        fadeSlideIn: {
          "0%": { opacity: 0, transform: "translateX(10px)" },
          "100%": { opacity: 1, transform: "translateX(0)" },
        },
        widthGrow: {
          "0%": { width: "0%" },
          "100%": { width: "100%" },
        },
        cardIn: {
          "0%": { opacity: 0, transform: "translateY(6px)" },
          "100%": { opacity: 1, transform: "translateY(0)" },
        },
      },
      animation: {
        fadeSlideIn: "fadeSlideIn .3s cubic-bezier(0.32, 0.72, 0, 1) both",
        widthGrow: "widthGrow 0.8s ease-out forwards",
        cardIn: "cardIn .25s ease-out both",
      },
    },
  },
  plugins: [],
}
