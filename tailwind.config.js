/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        sand: {
          50: "#FAF8F5",
          100: "#F5F2EB",
          150: "#EFECE4",
          200: "#E6E1D6",
          300: "#D7D0C2",
          400: "#B8B0A0",
        },
        ink: {
          950: "#121211",
          900: "#1A1A18",
          800: "#2B2A27",
          700: "#45433F",
          600: "#605E59",
          500: "#7E7B74",
          400: "#9C9890",
          300: "#C4C0B6",
          200: "#E2DFD8",
          100: "#F0EFEA",
        },
        accent: {
          DEFAULT: "#C15535", // Warm terracotta
          hover: "#AD482B",
          subtle: "#F8ECE7",
          border: "#E9BEB2",
          dark: "#8F3A20",
        },
        pine: {
          DEFAULT: "#2C4A3E",
          hover: "#223B31",
          subtle: "#EDF3F0",
        },
        amberstatus: {
          DEFAULT: "#B46914",
          subtle: "#FDF4E7",
        }
      },
      fontFamily: {
        serif: ["var(--font-serif)", "Georgia", "Cambria", "Times New Roman", "serif"],
        sans: ["var(--font-sans)", "system-ui", "-apple-system", "BlinkMacSystemFont", "Segoe UI", "Roboto", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "SFMono-Regular", "Menlo", "monospace"],
      },
      boxShadow: {
        'subtle': '0 1px 3px rgba(20, 20, 19, 0.04), 0 1px 2px rgba(20, 20, 19, 0.02)',
        'card': '0 4px 12px -2px rgba(20, 20, 19, 0.05), 0 2px 6px -1px rgba(20, 20, 19, 0.03)',
        'modal': '0 16px 36px -4px rgba(20, 20, 19, 0.12), 0 6px 16px -2px rgba(20, 20, 19, 0.08)',
      },
      borderRadius: {
        'xl': '0.875rem',
        '2xl': '1.25rem',
        '3xl': '1.75rem',
      }
    },
  },
  plugins: [],
};
