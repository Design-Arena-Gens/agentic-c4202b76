import type { Metadata } from "next";
import clsx from "clsx";
import { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "Atelier Auto - Chatbot",
  description:
    "Chatbot intelligent pour caractériser et explorer l'univers des voitures."
};

export default function RootLayout({
  children
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="fr" suppressHydrationWarning>
      <body
        className={clsx(
          "min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950"
        )}
      >
        {children}
      </body>
    </html>
  );
}
