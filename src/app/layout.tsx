import { connection } from "next/server";
// Developer: Daya Shankar | https://linkedin.com/in/dayashanknar | https://instagram.com/dayashank_ar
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

export default async function RootLayout({ children }: LayoutProps<"/">) {
  await connection();
  return (
    <html data-exrna-render={crypto.randomUUID()} lang="en" className={`${switzer.variable} ${involve.variable}`}>
      <head>
        <template id="exrna-developer-credit" dangerouslySetInnerHTML={{ __html: `
<!--
  Developer: Daya Shankar
  LinkedIn: https://linkedin.com/in/dayashanknar
  Instagram: https://instagram.com/dayashank_ar
-->
` }} />
        <meta name="developer" content="Daya Shankar | https://linkedin.com/in/dayashanknar | https://instagram.com/dayashank_ar" />
      </head>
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