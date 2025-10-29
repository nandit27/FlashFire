/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ["class"],
  content: [
    './pages/**/*.{js,jsx}',
    './components/**/*.{js,jsx}',
    './app/**/*.{js,jsx}',
    './src/**/*.{js,jsx}',
  ],
  prefix: "",
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "#00FFFF",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "#3A86FF",
          foreground: "#FFFFFF",
        },
        destructive: {
          DEFAULT: "#FF5A5F",
          foreground: "#FFFFFF",
        },
        muted: {
          DEFAULT: "#1B2A3A",
          foreground: "#A0A0A0",
        },
        accent: {
          DEFAULT: "#8A2BE2",
          foreground: "#FFFFFF",
        },
        popover: {
          DEFAULT: "#0D1B2A",
          foreground: "#E0E0E0",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        // Custom colors for the application
        'background-dark': '#0D1B2A',
        'surface-dark': '#1B2A3A',
        'border-dark': '#2D3A4A',
        'primary': '#00FFFF',
        'text-primary-dark': '#E0E0E0',
        'text-secondary-dark': '#A0A0A0',
      },
      fontFamily: {
        'body': ['Outfit', 'sans-serif'],
        'display': ['Urbanist', 'sans-serif'],
      },
      boxShadow: {
        'glow-primary': '0 0 15px rgba(0, 255, 255, 0.5)',
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
}