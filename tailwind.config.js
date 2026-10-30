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
          50: "var(--sand-50, #FFFFFF)",
          100: "var(--sand-100, #F8F8FA)",
          150: "var(--sand-150, #F2F2F5)",
          200: "var(--sand-200, #EAEAEF)",
          300: "var(--sand-300, #E2E2E6)",
          400: "var(--sand-400, #A1A1AA)",
        },
        ink: {
          950: "var(--ink-950, #111111)",
          900: "var(--ink-900, #18181B)",
          800: "var(--ink-800, #27272A)",
          700: "var(--ink-700, #3F3F46)",
          600: "var(--ink-600, #52525B)",
          500: "var(--ink-500, #71717A)",
          400: "var(--ink-400, #A1A1AA)",
          300: "var(--ink-300, #D4D4D8)",
          200: "var(--ink-200, #E4E4E7)",
          100: "var(--ink-100, #F4F4F6)",
        },
        accent: {
          DEFAULT: "var(--accent, #111111)",
          hover: "var(--accent-hover, #000000)",
          subtle: "var(--accent-subtle, #F4F4F6)",
          border: "var(--accent-border, #E2E2E6)",
          dark: "var(--accent-dark, #000000)",
        },
        pine: {
          DEFAULT: "var(--pine, #111111)",
          hover: "var(--pine-hover, #000000)",
          subtle: "var(--pine-subtle, #F4F4F6)",
        },
        amberstatus: {
          DEFAULT: "var(--amberstatus, #3F3F46)",
          subtle: "var(--amberstatus-subtle, #F4F4F6)",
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
