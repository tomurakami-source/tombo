import Link from "next/link";
import { AudioPreviewProvider } from "@/components/AudioPreviewContext";
import LoadingScreen from "@/components/LoadingScreen";
import Hero from "@/components/Hero";
import Discography from "@/components/Discography";
import LiveInfo from "@/components/LiveInfo";
import EditorialNav from "@/components/EditorialNav";
import Bio from "@/components/Bio";
import FAQ from "@/components/FAQ";
import TwitterTimeline from "@/components/TwitterTimeline";
import Footer from "@/components/Footer";
import StickyNav from "@/components/StickyNav";
import { getUpcomingLives, type LivePost } from "@/lib/lives";
import { getSiteUrl } from "@/lib/site";

function normalizeClock(raw?: string | null): string | undefined {
  const m = raw?.match(/(\d{1,2}):(\d{2})/);
  if (!m) return undefined;
  return `${m[1].padStart(2, "0")}:${m[2]}`;
}

function buildSingleEventJsonLd(live: LivePost, siteUrl: string) {
  const startClock = normalizeClock(live.startTime) || "19:00";
  const doorClock = normalizeClock(live.openTime);

  return {
    "@context": "https://schema.org",
    "@type": "MusicEvent",
    name: live.title || `The Tonbo Bunch LIVE (${live.label})`,
    description:
      live.content ||
      `The Tonbo Bunch ライブ（${live.label}／${live.venue}）。お一人参加・途中入場・普段着OK。`,
    image: [`${siteUrl}/opengraph-image`],
    startDate: `${live.date}T${startClock}:00+09:00`,
    ...(doorClock ? { doorTime: `${live.date}T${doorClock}:00+09:00` } : {}),
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    eventStatus: "https://schema.org/EventScheduled",
    location: {
      "@type": "MusicVenue",
      name: live.venue,
      ...(live.address
        ? {
            address: {
              "@type": "PostalAddress",
              streetAddress: live.address,
              addressCountry: "JP",
            },
          }
        : {}),
    },
    performer: (live.lineup && live.lineup.length > 0 ? live.lineup : ["The Tonbo Bunch"]).map(
      (name) => ({
        "@type": "MusicGroup",
        name,
      })
    ),
    offers: {
      "@type": "Offer",
      url: live.ticketUrl || `${siteUrl}/reserve?live=${encodeURIComponent(live.slug)}`,
      price: String(live.price),
      priceCurrency: "JPY",
      availability:
        live.status === "soldout"
          ? "https://schema.org/SoldOut"
          : "https://schema.org/InStock",
    },
  };
}

function buildEventsJsonLd(lives: LivePost[]) {
  if (lives.length === 0) return null;
  const siteUrl = getSiteUrl();
  const items = lives.map((live) => buildSingleEventJsonLd(live, siteUrl));
  return items.length === 1 ? items[0] : items;
}

export default function Home() {
  const upcomingLives = getUpcomingLives();
  const eventsJsonLd = buildEventsJsonLd(upcomingLives);

  return (
    <>
      {eventsJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(eventsJsonLd).replace(/</g, "\\u003c"),
          }}
        />
      )}
      <LoadingScreen />
      <AudioPreviewProvider>
        <main>
          {/* Slim Top Navigation Bar (Live / Column / Live Report) */}
          <nav
            aria-label="ページ内および読みものナビゲーション"
            className="border-b border-white/10 bg-[#121318]"
          >
            <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-2 md:px-6">
              <span className="font-[var(--font-sans-mod)] text-[10px] font-black tracking-[0.26em] text-[#fb923c] uppercase">
                THE TONBO BUNCH
              </span>
              <div className="flex items-center gap-3 font-[var(--font-sans-mod)] text-[11px] font-bold sm:gap-5 sm:text-xs">
                <a
                  href="#live"
                  className="text-[#d6d3ce] transition-colors hover:text-[#fb923c]"
                >
                  ライブ
                </a>
                <Link
                  href="/column"
                  className="text-[#faf7f2] transition-colors hover:text-[#fb923c]"
                >
                  コラム
                </Link>
                <Link
                  href="/live-report"
                  className="text-[#faf7f2] transition-colors hover:text-[#fb923c]"
                >
                  ライブレポ
                </Link>
              </div>
            </div>
          </nav>
          {/* Block 1: First View (Real Band Photo + 1-line Catch + Instant 35s Play + Primary CTA + 1-line Transparency) */}
          <Hero
            upcomingLives={upcomingLives.map((live) => ({
              slug: live.slug,
              date: live.date,
              title: live.title,
              label: live.label,
              venue: live.venue,
              price: live.price,
              drinkFee: live.drinkFee,
              status: live.status,
            }))}
          />
          {/* Block 2: 35s 3-Track Horizontal Swipe + Collapsible Streaming/MV */}
          <Discography />
          {/* Block 3: Ultra-Compact Live Summary + TIGET CTA */}
          <LiveInfo />
          {/* Block 3.5: Column & Live Report Entry Cards */}
          <EditorialNav />
          {/* Block 4: Real Band Photo Horizontal Swipe Gallery (6 WebP) + Compact Bio */}
          <Bio />
          {/* Block 5: Unified First-Visit Guide & FAQ Accordion */}
          <FAQ />
          {/* Block 6: Official SNS Follow + Legal Footer */}
          <TwitterTimeline />
          <Footer />
          {/* Mobile Thumb-Friendly Fixed Bottom Bar (Play/Pause + Reserve) */}
          <StickyNav
            upcomingLives={upcomingLives.map((live) => ({
              date: live.date,
              status: live.status,
            }))}
          />
        </main>
      </AudioPreviewProvider>
    </>
  );
}
