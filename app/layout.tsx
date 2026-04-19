import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Mini Bio Page",
  description:
    "Create a simple link-in-bio page by picking a username and publishing your links to a shareable URL.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-950 text-slate-100">{children}</body>
    </html>
  );
}