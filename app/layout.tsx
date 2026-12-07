import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import "./globals.css";

const geistSans = Geist({ subsets: ["latin"], variable: "--font-geist-sans", display: "swap" });
const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono", display: "swap" });
const serif = Instrument_Serif({ subsets: ["latin"], weight: "400", style: ["normal", "italic"], variable: "--font-instrument-serif", display: "swap" });

const description =
  "AI engineer building RAG systems, agents, computer vision and the backends that ship them. Open source contributor to google/benchmark and LLVM.";

export const metadata: Metadata = {
  metadataBase: new URL("https://www.harshchaturvedi.me"),
  title: "Harsh Chaturvedi — AI Engineer",
  description,
  keywords: [
    "Harsh Chaturvedi",
    "AI Engineer",
    "Machine Learning",
    "RAG",
    "AI Agents",
    "Computer Vision",
    "FastAPI",
    "Open Source",
  ],
  authors: [{ name: "Harsh Chaturvedi" }],
  openGraph: {
    title: "Harsh Chaturvedi — AI Engineer",
    description,
    type: "website",
    locale: "en_US",
    url: "https://www.harshchaturvedi.me",
  },
  twitter: {
    card: "summary_large_image",
    title: "Harsh Chaturvedi — AI Engineer",
    description,
  },
  robots: { index: true, follow: true },
  icons: { icon: "/favicon.svg" },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#0c0b09" },
    { media: "(prefers-color-scheme: light)", color: "#f6f4ef" },
  ],
};

// Runs before paint so the saved theme never flashes. Dark is the default.
const themeScript = `(function(){try{var t=localStorage.getItem('theme');if(t!=='light'&&t!=='dark')t='dark';var d=document.documentElement;d.dataset.theme=t;d.style.colorScheme=t;}catch(e){document.documentElement.dataset.theme='dark';}})();`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning className={`${geistSans.variable} ${geistMono.variable} ${serif.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-screen">{children}</body>
    </html>
  );
}
