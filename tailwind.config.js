/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: "rgb(var(--accent-rgb) / <alpha-value>)",
        dark: "#101217",
        light: "#ffffff",
      },
    },
  },
  plugins: [],
}
