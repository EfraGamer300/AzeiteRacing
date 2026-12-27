import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Titillium_Web } from "next/font/google";
import "./globals.css";
import Shell from "@/components/Shell";

const racing = Titillium_Web({ subsets: ["latin"], weight: ["300", "400", "600", "700", "900"], variable: "--font-racing" });

export const metadata: Metadata = {
  title: "F1 Manager Simulator",
  description: "Crie sua categoria, monte o grid e acompanhe corridas 2D em circuitos reais.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR" className={racing.variable}>
      <body className="font-sans text-gray-100 antialiased">
        <Shell>{children}</Shell>
      </body>
    </html>
  );
}
