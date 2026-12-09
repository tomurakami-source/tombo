import type { Metadata } from "next";
import Link from "next/link";
import { getUpcomingLives } from "@/lib/lives";
import ReserveClient from "./ReserveClient";
import Footer from "@/components/Footer";

export const metadata: Metadata = {
  title: "ライブ予約 | The Tonbo Bunch",
  description:
    "The Tonbo Bunch ライブ予約ページ。新大久保 CLUB Voice を中心に開催中。TIGETオンライン予約または当日精算取り置き予約のご案内。",
};

const ENV_LINE_URL = process.env.NEXT_PUBLIC_LINE_URL ?? "";

export default function ReservePage() {
  const upcomingLives = getUpcomingLives();

  return (
    <main className="min-h-screen bg-[#121318] px-4 py-14">
      {/* Back link */}
      <div className="mx-auto mb-10 max-w-xl">
        <Link
          href="/"
          className="font-[var(--font-sans-mod)] text-xs tracking-[0.3em] text-[#d6cdc0] transition-colors hover:text-[#f97316]"
        >
          ← TOP
        </Link>
      </div>

      {/* Header */}
      <div className="mx-auto max-w-xl">
        <p className="mb-2 font-[var(--font-sans-mod)] text-xs tracking-[0.4em] text-[#f97316] uppercase">
          Reservation
        </p>
        <h1 className="font-[var(--font-serif-ja)] text-3xl font-bold text-[#faf7f2] md:text-4xl">
          ライブ予約・チケット
        </h1>
      </div>

      {/* Multi-live selector + ticket/reserve flow (client-side JST rollover enabled) */}
      <ReserveClient initialLives={upcomingLives} envLineUrl={ENV_LINE_URL} />

      {/* Privacy Policy / Tokushoho footer link on /reserve */}
      <div className="mt-16">
        <Footer />
      </div>
    </main>
  );
}
