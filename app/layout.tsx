import type { Metadata, Viewport } from "next";
import { Bodoni_Moda, Hanken_Grotesk } from "next/font/google";
import { ExperienciaProvider } from "@/components/experiencia/AudioContext";
import CapaConvite from "@/components/experiencia/CapaConvite";
import PlayerMusica from "@/components/experiencia/PlayerMusica";
import { SCRIPT_DECIDE_CAPA } from "@/lib/capa";
import "./globals.css";

const bodoni = Bodoni_Moda({
  variable: "--font-bodoni",
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz"],
});

const TITULO = "Jéssica & Willian | 24 de abril de 2027";
const DESCRICAO =
  "Confirme presença e acompanhe todos os detalhes do casamento de Jéssica Andrioli e Willian Meirelles, 24 de abril de 2027.";

const hanken = Hanken_Grotesk({
  variable: "--font-hanken",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: TITULO,
  description: DESCRICAO,
  // a prévia do WhatsApp usa isto e app/opengraph-image.jpg
  openGraph: { title: TITULO, description: DESCRICAO, locale: "pt_BR", type: "website" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#6b1e36",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // data-capa é escrito pelo script abaixo antes da primeira pintura, para o site não
    // piscar por trás do convite; por isso o suppressHydrationWarning.
    <html lang="pt-BR" className={`${bodoni.variable} ${hanken.variable}`} suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: SCRIPT_DECIDE_CAPA }} />
        <ExperienciaProvider>
          <CapaConvite />
          {children}
          <PlayerMusica />
        </ExperienciaProvider>
      </body>
    </html>
  );
}
