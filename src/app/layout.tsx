import type { Metadata } from "next";

import { LocaleProvider } from "@/components/i18n/LocaleProvider";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";

import "./globals.css";
import "@/styles/desh-language.css";
import "@/styles/site-shell.css";
import "@/styles/site-backgrounds.css";

export const metadata: Metadata = {
  title: {
    default: "Desh Solar",
    template: "%s | Desh Solar",
  },

  description:
    "Solar products and complete solar energy solutions for homes, businesses, industries and agriculture in Bangladesh.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html 
      lang="en" 
        data-scroll-behavior="smooth"
    >
      <body>
        <LocaleProvider>
          <Header />
          <main>{children}</main>
          <Footer />
        </LocaleProvider>
      </body>
    </html>
  );
}