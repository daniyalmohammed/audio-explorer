import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "David AI - Audio Dataset Explorer",
  description: "AI is meaningful when you can naturally interact with it.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
