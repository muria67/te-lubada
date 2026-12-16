import type { Config } from "tailwindcss";
export default { content: ["./src/**/*.{ts,tsx}"], theme: { extend: { colors: { navy: { DEFAULT: "#0B1F3A", 700: "#12305A" }, gold: { DEFAULT: "#C9A24B", 600: "#B08A35" } } } }, plugins: [] } satisfies Config;
