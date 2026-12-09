import localFont from "next/font/local";

export const switzer = localFont({
  src: [
    {
      path: "../fonts/Switzer-Regular.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "../fonts/Switzer-Semibold.woff2",
      weight: "600",
      style: "normal",
    },
  ],
  variable: "--font-switzer",
  display: "swap",
  adjustFontFallback: false,
});

export const involve = localFont({
  src: [
    {
      path: "../fonts/Involve-SemiBold.woff2",
      weight: "600",
      style: "normal",
    },
  ],
  variable: "--font-involve",
  display: "swap",
  adjustFontFallback: false,
});
