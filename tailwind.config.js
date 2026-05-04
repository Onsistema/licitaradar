/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,jsx,ts,tsx}", "./src/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        // ── Brand Core ────────────────────────────────
        primary: "#0A2540",       // Navy escuro — "Licita"
        "primary-mid": "#0D2E4E", // Navy médio
        "primary-light": "#1A3A5C",// Navy claro (hover states)

        // ── Accent ───────────────────────────────────
        green: "#00C853",         // Verde vibrante — "Radar"
        "green-dark": "#009C40",  // Verde escuro (hover)
        "green-glow": "#00C85320",// Verde transparente (glow)
        "green-bg": "#00380F",    // Verde fundo cards

        // ── Neutrals ─────────────────────────────────
        surface: "#F5F7FA",       // Background principal
        card: "#FFFFFF",          // Cards e painéis
        border: "#E2E8F0",        // Bordas suaves
        muted: "#64748B",         // Texto secundário
        "muted-light": "#94A3B8", // Texto desativado

        // ── Dark UI (telas escuras) ──────────────────
        dark: "#071829",          // Background dark
        "dark-card": "#0D2E4E",   // Cards dark
        "dark-border": "#1A3A5C", // Bordas dark
        "dark-text": "#B8D0E8",   // Texto dark

        // ── Status ───────────────────────────────────
        warning: "#F59E0B",
        error: "#EF4444",
        success: "#00C853",
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        heading: ["Montserrat", "Inter", "sans-serif"],
      },
      borderRadius: {
        "2xl": "16px",
        "3xl": "24px",
        "4xl": "32px",
      },
      boxShadow: {
        "green-glow": "0 0 20px rgba(0,200,83,0.35)",
        card: "0 4px 24px rgba(10,37,64,0.12)",
        "card-hover": "0 8px 40px rgba(10,37,64,0.2)",
      },
    },
  },
  plugins: [],
}
