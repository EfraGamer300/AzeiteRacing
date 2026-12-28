import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Inter, JetBrains_Mono, Space_Grotesk, Titillium_Web } from "next/font/google";
import CookieConsent from "@/components/CookieConsent";
import "./globals.css";

const racing = Titillium_Web({ subsets: ["latin"], weight: ["300", "400", "600", "700", "900"], variable: "--font-racing" });
const inter = Inter({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-inter" });
const grotesk = Space_Grotesk({ subsets: ["latin"], weight: ["500", "600", "700"], variable: "--font-space-grotesk" });
const mono = JetBrains_Mono({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-jetbrains-mono" });

export const metadata: Metadata = {
  title: "AzeiteRacing — Equipes, Liga e Corridas Ao Vivo",
  description: "Crie sua equipe, escale seus pilotos e acompanhe a liga, o ranking e as corridas ao vivo.",
};

const themeScript = `
(function(){
  try {
    var k = 'azeiteracing-theme';
    var s = localStorage.getItem(k);
    var t = (s === 'light' || s === 'dark') ? s : 'dark';
    var d = document.documentElement;
    d.classList.remove('dark', 'light');
    d.classList.add(t);
    d.dataset.theme = t;
  } catch (e) {
    document.documentElement.classList.add('dark');
  }
})();
`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR" className={`${racing.variable} ${inter.variable} ${grotesk.variable} ${mono.variable} dark`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="font-sans text-gray-100 antialiased">
        {children}
        <CookieConsent />
      </body>
    </html>
  );
}
