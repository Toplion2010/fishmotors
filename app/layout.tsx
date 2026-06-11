import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "FishMotors — Мониторинг Каспия",
  description:
    "Платформа обнаружения незаконного промысла на Каспии с помощью гидрофонов (Северный Каспий, Атырауская область, Казахстан)",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ru" className="h-full">
      <body className="min-h-full">{children}</body>
    </html>
  );
}
