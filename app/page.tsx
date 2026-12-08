import Hero from "@/components/Hero";
import LiveInfo from "@/components/LiveInfo";
import LiveArchive from "@/components/LiveArchive";
import YouTubeSection from "@/components/YouTube";
import Discography from "@/components/Discography";
import LyricsQuote from "@/components/LyricsQuote";
import TwitterTimeline from "@/components/TwitterTimeline";
import NotifySignupForm from "@/components/NotifySignupForm";
import Bio from "@/components/Bio";
import FirstTimeGuide from "@/components/FirstTimeGuide";
import FAQ from "@/components/FAQ";
import Footer from "@/components/Footer";
import StickyNav from "@/components/StickyNav";
import LoadingScreen from "@/components/LoadingScreen";
import FadeIn from "@/components/FadeIn";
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
      <main>
        <Hero
          upcomingLives={upcomingLives.map((live) => ({
            date: live.date,
            title: live.title,
            label: live.label,
            venue: live.venue,
            status: live.status,
          }))}
        />
        <FadeIn>
          <LiveInfo />
        </FadeIn>
        <FadeIn>
          <YouTubeSection />
        </FadeIn>
        <FadeIn>
          <Discography />
        </FadeIn>
        <LyricsQuote />
        <FadeIn>
          <TwitterTimeline />
        </FadeIn>
        <FadeIn>
          <NotifySignupForm />
        </FadeIn>
        <FadeIn>
          <LiveArchive />
        </FadeIn>
        <FadeIn>
          <Bio />
        </FadeIn>
        <FadeIn>
          <FirstTimeGuide />
        </FadeIn>
        <FadeIn>
          <FAQ />
        </FadeIn>
        <FadeIn>
          <Footer />
        </FadeIn>
        <StickyNav
          upcomingLives={upcomingLives.map((live) => ({
            date: live.date,
            status: live.status,
          }))}
        />
      </main>
    </>
  );
}
