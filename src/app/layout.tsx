import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "paperdeck",
  description: "JSON-as-source slide framework",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="zh-Hant">
      <body>{children}</body>
    </html>
  );
}
