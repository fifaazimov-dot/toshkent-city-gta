import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Toshkent City: Open World 3D",
  description: "Toshkent City ochiq dunyo 3D o'yini — o'zbek mashinalari, dom, lift, telefon, bozor va bizneslar",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="uz" className="h-full">
      <body className="h-full">{children}</body>
    </html>
  );
}
