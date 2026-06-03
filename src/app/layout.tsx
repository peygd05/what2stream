import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/Header";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "What2Stream",
  description:
    "Descubre películas y series y en qué plataformas de streaming están disponibles en tu país.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className={`${geistSans.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-neutral-950 text-neutral-100">
        <Header />
        <main className="flex-1">{children}</main>
        <footer className="border-t border-neutral-800 px-4 py-6 text-center text-xs text-neutral-500">
          Datos de disponibilidad por cortesía de{" "}
          <span className="text-neutral-300">JustWatch</span> vía la API de{" "}
          <span className="text-neutral-300">TMDB</span>. Este producto usa la
          API de TMDB pero no está avalado ni certificado por TMDB.
        </footer>
      </body>
    </html>
  );
}
