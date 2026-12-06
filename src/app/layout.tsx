import type { Metadata, Viewport } from "next";
import { Archivo, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const archivo = Archivo({
  variable: "--ff-archivo",
  subsets: ["latin"],
  axes: ["wdth"],
  display: "swap",
});

const mono = JetBrains_Mono({
  variable: "--ff-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Pedro Henrique — Desenvolvedor Front-end",
  description:
    "Portfólio de Pedro Henrique: transformo ideias em experiências digitais, unindo tecnologia, criatividade e atenção aos detalhes.",
};

export const viewport: Viewport = {
  themeColor: "#0e0e0e",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="pt-BR"
      className={`${archivo.variable} ${mono.variable} antialiased`}
    >
      {/* extensões do navegador (ex.: ColorZilla) injetam atributos no <body> antes do React carregar */}
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
