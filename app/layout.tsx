import type { Metadata, Viewport } from "next";
import { Hanken_Grotesk, Libre_Caslon_Text, Pinyon_Script } from "next/font/google";
import { ExperienciaProvider } from "@/components/experiencia/AudioContext";
import CapaConvite from "@/components/experiencia/CapaConvite";
import { MonogramaTraco } from "@/components/icons/Monograma";
import { SCRIPT_DECIDE_CAPA } from "@/lib/capa";
import "./globals.css";

const caslon = Libre_Caslon_Text({
  variable: "--font-caslon",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
});

// mesma família de traço do monograma: só para os nomes e assinaturas
const pinyon = Pinyon_Script({
  variable: "--font-pinyon",
  subsets: ["latin"],
  weight: "400",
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
  // pede às extensões de modo escuro (Dark Reader e as que seguem o mesmo aviso) que não recolorem
  other: { "darkreader-lock": "true" },
  openGraph: { title: TITULO, description: DESCRICAO, locale: "pt_BR", type: "website" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  colorScheme: "only light", // o Chrome do Android não escurece a página por conta própria
  themeColor: "#f0e9dd",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // data-capa é escrito pelo script abaixo antes da primeira pintura, para o site não
    // piscar por trás do convite; por isso o suppressHydrationWarning.
    <html lang="pt-BR" className={`${caslon.variable} ${pinyon.variable} ${hanken.variable}`} suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: SCRIPT_DECIDE_CAPA }} />
        <MonogramaTraco />
        <ExperienciaProvider>
          <CapaConvite />
          {children}
        </ExperienciaProvider>
      </body>
    </html>
  );
}
