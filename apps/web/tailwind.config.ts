import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#151827",
        muted: "#667085",
        line: "#E4E7EC",
        brand: "#DC4460",
        ocean: "#2F80ED",
        success: "#12A150",
        warning: "#D97706"
      },
      boxShadow: {
        soft: "0 12px 30px rgba(21, 24, 39, 0.08)"
      }
    }
  },
  plugins: []
};

export default config;
