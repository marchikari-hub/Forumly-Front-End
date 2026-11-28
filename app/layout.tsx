import type { Metadata } from "next";
import localFont from "next/font/local";
import "bootstrap/dist/css/bootstrap.min.css";
import "./globals.css";
import AppShell from "./components/appshell";
import { ForumContentProvider } from "./components/ForumContent";

const geistSans = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-geist-sans",
  weight: "100 900",
});
const geistMono = localFont({
  src: "./fonts/GeistMonoVF.woff",
  variable: "--font-geist-mono",
  weight: "100 900",
});

export const metadata: Metadata = {
  title: "Forumly - Platform Diskusi",
  description: "Platform Diskusi Mahasiswa",
  other: {
    google: "notranslate",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" translate="no" data-theme="light">
      <body className={`${geistSans.variable} ${geistMono.variable}`}>
        <ForumContentProvider>
          <AppShell>{children}</AppShell>
        </ForumContentProvider>
      </body>
    </html>
  );
}