import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Accent Generator",
  description: "Transform your voice and text into 10 different accents",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full`}>
      <body className="flex min-h-full flex-col antialiased">
        <header className="sticky top-0 z-50 border-b border-white/10 bg-black/20 backdrop-blur-md">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
            <Link
              href="/"
              className="flex items-center gap-2 font-bold text-xl text-white hover:opacity-80 transition-opacity"
            >
              <span className="text-2xl">🎭</span>
              <span>Accent Generator</span>
            </Link>
            <nav className="hidden sm:flex items-center gap-1 text-sm font-medium">
              {[
                { href: "/tts", label: "Text → Speech" },
                { href: "/convert", label: "Voice Convert" },
                { href: "/rewrite", label: "Text Rewrite" },
                { href: "/realtime", label: "Live" },
              ].map(({ href, label }) => (
                <Link
                  key={href}
                  href={href}
                  className="rounded-full px-3 py-1.5 text-white/60 hover:text-white hover:bg-white/10 transition-all"
                >
                  {label}
                </Link>
              ))}
            </nav>
          </div>
        </header>

        <main className="flex-1">{children}</main>

        <footer className="border-t border-white/10 py-6 text-center text-sm text-white/30">
          Powered by ElevenLabs &amp; OpenAI
        </footer>
      </body>
    </html>
  );
}
