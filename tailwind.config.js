/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["*.{html,js}", "javascript/**/*.{js,ts}"],
  theme: {
    extend: {
      fontFamily: {
        latinMonoRegular: ['"IBM Plex Mono"', "ui-mono", "monospace"],
        latinMonoCaps: ['"IBM Plex Sans"', "ui-sans-serif", "sans-serif"],
        latinMonoCondOblique: ['"IBM Plex Sans"', "ui-sans-serif", "sans-serif"],
        latinRoman: ['"Source Serif 4"', "ui-serif", "serif"],
        latinRomanCaps: ['"IBM Plex Sans"', "ui-sans-serif", "sans-serif"],
        latinRomanDunhillOblique: ['"Source Serif 4"', "ui-serif", "serif"],
      },
      colors: {
        ivory: {
          50: "#FFFDF9",
          100: "#FFF8EE",
          200: "#F6ECD8",
        },
        lilac: {
          50: "#F6F0FF",
          100: "#E9DAFF",
          200: "#D4C0FF",
        },
        plum: {
          500: "#3B0A78",
          400: "#5B2CA3",
          200: "#CDB7F3",
        },
        mustard: {
          500: "#F2A900",
          400: "#FFD36A",
          100: "#FFF7E0",
        },
        burgundy: {
          500: "#330072",
          400: "#5B2C9A",
        },
        navy: {
          900: "#120028",
          800: "#1E0042",
          500: "#330072",
          400: "#94E1FF",
        },
        black: {
          900: "#202020",
          800: "#19191B",
        },
      },
    },
  },
  plugins: [],
};
