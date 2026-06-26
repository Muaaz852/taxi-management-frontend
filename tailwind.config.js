/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}", // All JavaScript and TypeScript files in the src directory
    "./public/index.html", // Include the index.html if you use Tailwind classes there
  ],
  theme: {
    extend: {
      fontFamily: {
        montserrat: ["Montserrat", "sans-serif"],
        segoe: ["Segoe UI", "sans-serif"],
      },
    },
  },
  plugins: [],
};
