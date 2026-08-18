/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: {
          950: "#0b1220",
          900: "#101a2c",
          800: "#182338",
        },
        brand: {
          50: "#eef7f4",
          100: "#d7ebe3",
          200: "#b0d7c8",
          300: "#83bfa8",
          400: "#569f86",
          500: "#357e69",
          600: "#276353",
          700: "#204f43",
          800: "#1c4038",
          900: "#193530",
        },
        saffron: {
          400: "#e8a33d",
          500: "#d98a1f",
          600: "#b5701a",
        },
      },
      fontFamily: {
        sans: [
          "Inter",
          "system-ui",
          "-apple-system",
          "Segoe UI",
          "Roboto",
          "sans-serif",
        ],
      },
      boxShadow: {
        card: "0 1px 2px 0 rgba(16, 26, 44, 0.06), 0 1px 3px 1px rgba(16, 26, 44, 0.08)",
        elevated: "0 4px 12px -2px rgba(16, 26, 44, 0.12), 0 2px 6px -2px rgba(16, 26, 44, 0.08)",
      },
    },
  },
  plugins: [],
};
