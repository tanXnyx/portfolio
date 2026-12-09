/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/pages/**/*.{js,jsx,mdx}",
    "./src/components/**/*.{js,jsx,mdx}",
    "./src/app/**/*.{js,jsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        dusk: {
          deep: "#131126",
          base: "#17142e",
          card: "#1e1a3a",
          raised: "#27224a",
          border: "rgba(254, 249, 239, 0.10)",
        },
        starberry: {
          cream: "#fef9ef",
          muted: "#cfc7df",
          subtle: "#9f95b8",
          gold: "#fbbf24",
          honey: "#f59e0b",
          rose: "#f9a8d4",
          mint: "#a7f3d0",
          lavender: "#c4b5fd",
        },
      },
      fontFamily: {
        serif: ['"Fraunces"', "Iowan Old Style", "Palatino Linotype", "Georgia", "serif"],
        sans: ['"Plus Jakarta Sans"', "system-ui", "-apple-system", "sans-serif"],
        mono: ['"JetBrains Mono"', "ui-monospace", "SFMono-Regular", "monospace"],
      },
    },
  },
  plugins: [],
};
