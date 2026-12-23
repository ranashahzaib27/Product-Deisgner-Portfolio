import type { Metadata, Viewport } from "next";
import { Geist } from "next/font/google";
import { ContactProvider } from "@/components/contact/ContactProvider";
import { CommandMenuProvider } from "@/components/hiring/CommandMenu";
import { QuickViewProvider } from "@/components/hiring/QuickView";
import { SecretToast } from "@/components/ui/SecretToast";
import { AskMe } from "@/components/assistant/AskMe";
import { BackToTop } from "@/components/layout/BackToTop";
import { ToastProvider } from "@/components/ui/Toast";
import { Cursor } from "@/components/layout/Cursor";
import { Intro } from "@/components/layout/Intro";
import { introHeadScript, themeHeadScript } from "@/lib/head-scripts";
import { Footer } from "@/components/layout/Footer";
import { Nav } from "@/components/layout/Nav";
import { SmoothScroll } from "@/components/layout/SmoothScroll";
import { EdgeBlur } from "@/components/layout/EdgeBlur";
import { site } from "@/lib/site";
import "./globals.css";

const geist = Geist({ variable: "--font-geist-sans", subsets: ["latin"], display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: site.title,
    template: `%s · ${site.fullName}`,
  },
  description: site.description,
  authors: [{ name: site.fullName }],
  openGraph: {
    type: "website",
    siteName: site.fullName,
    title: site.title,
    description: site.description,
    locale: "en",
  },
  twitter: { card: "summary_large_image", creator: "@ranashahzaib27" },
};

export const viewport: Viewport = {
  themeColor: "#000000",
  colorScheme: "dark light",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={geist.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeHeadScript + introHeadScript }} />
        <noscript>
          <style>{`.intro{display:none}`}</style>
        </noscript>
      </head>
      <body className="min-h-dvh bg-bg text-fg antialiased">
        <a
          href="#main"
          className="button-sm fixed top-3 left-3 z-[110] -translate-y-24 rounded-full bg-white px-3 py-3 text-black transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] focus:translate-y-0"
        >
          Skip to content
        </a>
        <SmoothScroll>
          <ToastProvider>
            <ContactProvider>
              <QuickViewProvider>
                <CommandMenuProvider>
                  <Intro />
                  <Nav />
                  {children}
                  <Footer />
                  <EdgeBlur />
                  <Cursor />
                  <AskMe />
                  <BackToTop />
                  <SecretToast />
                </CommandMenuProvider>
              </QuickViewProvider>
            </ContactProvider>
          </ToastProvider>
        </SmoothScroll>
      </body>
    </html>
  );
}
