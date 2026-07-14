import type { Config } from "tailwindcss";

const config: Config = {
    darkMode: ["class"],
    content: [
        "./pages/**/*.{ts,tsx}",
        "./components/**/*.{ts,tsx}",
        "./app/**/*.{ts,tsx}",
        "./src/**/*.{ts,tsx}",
    ],
    prefix: "",
    theme: {
        container: {
            center: true,
            padding: "2rem",
            screens: { "2xl": "1400px" },
        },
        extend: {
            colors: {
                // Youth Computing Brand Colors
                navy: {
                    DEFAULT: "#010B40",
                    50: "#E8EAFA",
                    100: "#C5C9F2",
                    200: "#9FA6E8",
                    300: "#7882DE",
                    400: "#5965D4",
                    500: "#3A47C9",
                    600: "#2D38A8",
                    700: "#202988",
                    800: "#131B67",
                    900: "#010B40",
                    950: "#000820",
                },
                fuchsia: {
                    DEFAULT: "#F13544",
                    50: "#FEE8EA",
                    100: "#FCBFC5",
                    200: "#F9919F",
                    300: "#F6637A",
                    400: "#F44055",
                    500: "#F13544",
                    600: "#D42234",
                    700: "#A81929",
                    800: "#7D121F",
                    900: "#510B14",
                },
                // Semantic tokens
                primary: {
                    DEFAULT: "#010B40",
                    foreground: "#FFFFFF",
                },
                accent: {
                    DEFAULT: "#F13544",
                    foreground: "#FFFFFF",
                },
                background: "#FFFFFF",
                foreground: "#010B40",
                muted: {
                    DEFAULT: "#F5F7FA",
                    foreground: "#6B7280",
                },
                border: "#E5E7EB",
                card: {
                    DEFAULT: "#FFFFFF",
                    foreground: "#010B40",
                },
                destructive: {
                    DEFAULT: "#F13544",
                    foreground: "#FFFFFF",
                },
                input: "#E5E7EB",
                ring: "#010B40",
            },
            fontFamily: {
                ubuntu: ["Ubuntu", "sans-serif"],
                gothic: ["Century Gothic", "CenturyGothic", "AppleGothic", "sans-serif"],
                brush: ["Dry Brush", "cursive"],
                sans: ["Century Gothic", "CenturyGothic", "AppleGothic", "sans-serif"],
            },
            fontSize: {
                "display-xl": ["4.5rem", { lineHeight: "1.1", fontWeight: "700" }],
                "display-lg": ["3.75rem", { lineHeight: "1.15", fontWeight: "700" }],
                "display-md": ["3rem", { lineHeight: "1.2", fontWeight: "600" }],
                "display-sm": ["2.25rem", { lineHeight: "1.25", fontWeight: "600" }],
            },
            spacing: {
                "18": "4.5rem",
                "22": "5.5rem",
                "30": "7.5rem",
            },
            borderRadius: {
                xl: "0.75rem",
                "2xl": "1rem",
                "3xl": "1.5rem",
            },
            boxShadow: {
                card: "0 2px 20px rgba(1, 11, 64, 0.08)",
                "card-hover": "0 8px 40px rgba(1, 11, 64, 0.15)",
                glow: "0 0 30px rgba(241, 53, 68, 0.3)",
                "glow-navy": "0 0 30px rgba(1, 11, 64, 0.3)",
                float: "0 20px 60px rgba(1, 11, 64, 0.2)",
            },
            backgroundImage: {
                "gradient-navy": "linear-gradient(135deg, #010B40 0%, #020E5C 100%)",
                "gradient-fuchsia": "linear-gradient(135deg, #F13544 0%, #C41B2D 100%)",
                "gradient-hero": "linear-gradient(135deg, #010B40 0%, #051470 50%, #010B40 100%)",
                "gradient-card": "linear-gradient(135deg, rgba(255,255,255,0.1), rgba(255,255,255,0.05))",
                "mesh-pattern": "radial-gradient(at 40% 20%, rgba(241,53,68,0.15) 0px, transparent 50%), radial-gradient(at 80% 0%, rgba(1,11,64,0.3) 0px, transparent 50%)",
            },
            keyframes: {
                "fade-up": {
                    "0%": { opacity: "0", transform: "translateY(30px)" },
                    "100%": { opacity: "1", transform: "translateY(0)" },
                },
                "fade-in": {
                    "0%": { opacity: "0" },
                    "100%": { opacity: "1" },
                },
                "slide-in-left": {
                    "0%": { opacity: "0", transform: "translateX(-30px)" },
                    "100%": { opacity: "1", transform: "translateX(0)" },
                },
                "slide-in-right": {
                    "0%": { opacity: "0", transform: "translateX(30px)" },
                    "100%": { opacity: "1", transform: "translateX(0)" },
                },
                "scale-in": {
                    "0%": { opacity: "0", transform: "scale(0.95)" },
                    "100%": { opacity: "1", transform: "scale(1)" },
                },
                float: {
                    "0%, 100%": { transform: "translateY(0px)" },
                    "50%": { transform: "translateY(-10px)" },
                },
                "count-up": {
                    "0%": { opacity: "0" },
                    "100%": { opacity: "1" },
                },
                shimmer: {
                    "0%": { backgroundPosition: "-200% 0" },
                    "100%": { backgroundPosition: "200% 0" },
                },
                "spin-slow": {
                    "0%": { transform: "rotate(0deg)" },
                    "100%": { transform: "rotate(360deg)" },
                },
                pulse: {
                    "0%, 100%": { opacity: "1" },
                    "50%": { opacity: "0.5" },
                },
            },
            animation: {
                "fade-up": "fade-up 0.6s ease forwards",
                "fade-in": "fade-in 0.4s ease forwards",
                "slide-in-left": "slide-in-left 0.6s ease forwards",
                "slide-in-right": "slide-in-right 0.6s ease forwards",
                "scale-in": "scale-in 0.4s ease forwards",
                float: "float 3s ease-in-out infinite",
                shimmer: "shimmer 2s linear infinite",
                "spin-slow": "spin-slow 8s linear infinite",
            },
        },
    },
    plugins: [],
};

export default config;