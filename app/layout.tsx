import type { Metadata } from "next";
import { Noto_Serif_JP, Inter } from "next/font/google";
import Script from "next/script";
import { getSiteUrl } from "@/lib/site";
import "./globals.css";

const GA_ID = process.env.NEXT_PUBLIC_GA_ID ?? "";
const SITE_URL = getSiteUrl();

const notoSerifJP = Noto_Serif_JP({
  subsets: ["latin"],
  weight: ["400", "700", "900"],
  variable: "--font-serif-ja",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans-mod",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  verification: {
    google: "PHtYTI81QewHHjX8zhH5CXXGqW4cDNqapAGuK76oK3U",
  },
  title: "The Tonbo Bunch | Neo-Heisei Soul Rock",
  description:
    "平成の熱狂を、令和のビートで。新しいロックンロールの夜明け。ザ・トンボバンチ公式ライブ予約ページ。",
  keywords: [
    "ザ・トンボバンチ",
    "The Tonbo Bunch",
    "the tombo bunch",
    "トンボバンチ",
    "ロックバンド",
    "新大久保 CLUB Voice",
    "ライブ",
    "Neo-Heisei Soul Rock",
  ],
  openGraph: {
    title: "The Tonbo Bunch | Neo-Heisei Soul Rock",
    description: "平成の熱狂を、令和のビートで。新しいロックンロールの夜明け。",
    type: "website",
    url: SITE_URL,
    locale: "ja_JP",
  },
  twitter: {
    card: "summary_large_image",
    title: "The Tonbo Bunch | Neo-Heisei Soul Rock",
    description: "平成の熱狂を、令和のビートで。新しいロックンロールの夜明け。",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-snippet": -1,
      "max-image-preview": "large",
      "max-video-preview": -1,
    },
  },
  alternates: {
    canonical: SITE_URL,
  },
  icons: {
    icon: [
      { url: "/favicon.ico" },
      { url: "/favicon-96x96.png", sizes: "96x96", type: "image/png" },
      { url: "/favicon.svg", type: "image/svg+xml" },
    ],
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
  manifest: "/site.webmanifest",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ja" className={`${notoSerifJP.variable} ${inter.variable}`}>
      <head>
        {/* JSON-LD Structured Data */}
        <Script
          id="json-ld-organization"
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "MusicGroup",
              name: "The Tonbo Bunch",
              alternateName: ["ザ・トンボバンチ", "the tombo bunch", "トンボバンチ"],
              url: SITE_URL,
              genre: "Rock",
              description: "平成の熱狂を、令和のビートで。新しいロックンロールの夜明け。",
              sameAs: [
                "https://twitter.com/the_tonbo_bunch",
                "https://www.tiktok.com/@thetonbobunch",
                "https://www.instagram.com/the_tonbo_bunch/",
                "https://youtu.be/kQqYu2FCxfo",
                "https://open.spotify.com/artist/5s4BP2W6yy8n4ZlzB5Cqkt",
                "https://music.apple.com/jp/artist/1632351865",
              ],
            }),
          }}
        />
        {GA_ID && (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
              strategy="afterInteractive"
            />
            <Script id="ga4-init" strategy="afterInteractive">
              {`
                window.dataLayer = window.dataLayer || [];
                function gtag(){dataLayer.push(arguments);}
                gtag('js', new Date());
                gtag('config', '${GA_ID}');
              `}
            </Script>
          </>
        )}
      </head>
      <body>{children}</body>
    </html>
  );
}
