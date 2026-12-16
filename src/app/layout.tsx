import { SiteFooter } from "@/components/SiteFooter";
import type { Metadata } from "next";
import { Header } from "@/components/Header";
import { SmoothScrollProvider } from "@/components/SmoothScrollProvider";
import { involve, switzer } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: "exRNA Therapeutics",
  description:
    "Nucleic-acid structure, oligonucleotide systems and microbial biology.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${switzer.variable} ${involve.variable}`}>
      <body>
        <SmoothScrollProvider>
          <Header />
          {children}
          <SiteFooter />
        </SmoothScrollProvider>
      </body>
    </html>
  );
}

