import type { Config } from "tailwindcss";
import animate from "tailwindcss-animate";

/* Màu lấy từ tiệm: giấy kem của landing, đỏ của logo, và bức tường gạch trong tiệm. */
const landingSans = [
  '"Neue Haas Grotesk Display"', '"Helvetica Neue"', "Helvetica", "Arial",
  '"Hiragino Sans"', '"Yu Gothic"', "sans-serif",
];

const token = (name: string) => `hsl(var(--${name}))`;

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./views/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        paper: "#FDF1E3",
        wall: "#F6E6CF",
        surface: "#FFF9F0",
        line: "#E2CFB2",
        ink: "#252726",
        sub: "#6A645B",
        shu: { DEFAULT: "#CA3A3A", dark: "#A52D2D" },
        mustard: "#C4932F",
        moss: "#66754F",
        taupe: "#6F655B",
        cork: "#A8875A",
        stone: "#8F928F",
        // tên màu mà STATUS_CONFIG đang dùng
        yellow: { 50: "#F6E7C4", 500: "#C4932F", 700: "#765713" },
        blue: { 50: "#E1E5E6", 500: "#5F7585", 700: "#394C5A" },
        green: { 50: "#E4E6D1", 500: "#66754F", 700: "#46532F" },
        red: { 50: "#F7DDD3", 500: "#CA3A3A", 700: "#8F2727" },
        background: token("background"),
        foreground: token("foreground"),
        card: { DEFAULT: token("card"), foreground: token("foreground") },
        popover: { DEFAULT: token("card"), foreground: token("foreground") },
        primary: { DEFAULT: token("primary"), foreground: token("primary-foreground") },
        secondary: { DEFAULT: token("muted"), foreground: token("foreground") },
        muted: { DEFAULT: token("muted"), foreground: token("muted-foreground") },
        accent: { DEFAULT: token("muted"), foreground: token("foreground") },
        destructive: { DEFAULT: token("destructive"), foreground: token("primary-foreground") },
        border: token("border"),
        input: token("border"),
        ring: token("ring"),
      },
      borderRadius: { lg: "4px", md: "3px", sm: "2px" },
      fontFamily: {
        sans: landingSans,
        // Petale chỉ có chữ Latin cơ bản: dùng cho số, giờ, giá tiền
        num: ["var(--font-petale)", ...landingSans],
      },
    },
  },
  plugins: [animate],
};
export default config;
