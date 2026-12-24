import type { Metadata } from "next";
import { Geist } from "next/font/google";
import Link from "next/link";
import { LogoTile } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import "./globals.css";

const geist = Geist({ variable: "--font-geist", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "Jobspecs · Remote jobs you can really get", template: "%s · Jobspecs" },
  description: "Remote jobs for new graduates and remote workers. See if a job is open to your country before you apply.",
};

// Runs before paint so a saved (or OS) dark choice never flashes light first.
const themeScript = `try{const t=localStorage.theme;if(t==="dark"||(!t&&matchMedia("(prefers-color-scheme: dark)").matches))document.documentElement.classList.add("dark")}catch{}`;

const navLink = "flex h-11 items-center rounded-lg px-3 text-sm font-medium hover:bg-accent";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // The script adds .dark before React hydrates.
    <html lang="en" suppressHydrationWarning className={`${geist.variable} h-full antialiased`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="flex min-h-full flex-col">
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-20 focus:bg-card focus:p-3">Skip to content</a>
        <header className="border-b">
          <div className="mx-auto flex h-16 max-w-5xl items-center gap-1 px-4">
            <Link href="/" className="mr-auto flex items-center gap-2 text-lg font-semibold">
              <LogoTile compact className="size-9 rounded-lg" /> Jobspecs
            </Link>
            <nav aria-label="Main" className="flex">
              <Link href="/saved" className={navLink}>My jobs</Link>
              <Link href="/about" className={navLink}>About</Link>
            </nav>
            <ThemeToggle />
          </div>
        </header>
        <main id="main" className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:py-12">{children}</main>
        <footer className="border-t">
          <p className="mx-auto max-w-5xl px-4 py-6 text-sm text-muted-foreground">
            Jobs from <a className="text-link" href="https://himalayas.app">Himalayas</a>. Always read the full post before you apply.
          </p>
        </footer>
      </body>
    </html>
  );
}
