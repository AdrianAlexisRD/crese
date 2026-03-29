/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,jsx,ts,tsx}", "./components/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        background: "#F7F8F0",
        primary: "#355872",
        secondary: "#7AAACE",
        cta: "#9CD5FF",
        income: "#2ECC71",
        expense: "#E74C3C",
      },
    },
  },
  plugins: [],
};
