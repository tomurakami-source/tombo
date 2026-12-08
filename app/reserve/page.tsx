import type { Metadata } from "next";
import Link from "next/link";
import {
  DEFAULT_DRINK_FEE,
  DEFAULT_VENUE_ADDRESS,
  DEFAULT_VENUE_NAME,
  getUpcomingLive,
} from "@/lib/lives";
import ReserveForm from "./ReserveForm";
import Footer from "@/components/Footer";

export const metadata: Metadata = {
  title: "ライブ予約 | The Tonbo Bunch",
  description:
    "The Tonbo Bunch ライブ予約ページ。新大久保 CLUB Voice を中心に開催中。TIGETオンライン予約または当日精算取り置き予約のご案内。",
};

const ENV_LINE_URL = process.env.NEXT_PUBLIC_LINE_URL ?? "";

export default function ReservePage() {
  const live = getUpcomingLive();
  const liveLabel = live?.label || "次回公演（日程確定後に更新）";
  const liveTitle = live?.title;
  const liveVenue = live?.venue || DEFAULT_VENUE_NAME;
  const liveAddress = live?.address || DEFAULT_VENUE_ADDRESS;
  const liveAccess =
    live?.access || (liveVenue.includes("CLUB Voice") ? "JR新大久保駅 徒歩1〜2分" : undefined);
  const liveLineup = live?.lineup && live.lineup.length > 0 ? live.lineup : undefined;
  const liveTime = live?.openTime
    ? live.startTime
      ? `${live.openTime} / ${live.startTime}`
      : live.openTime
    : "TIME未定";
  const price = live?.price ?? 3000;
  const drinkFee = live ? live.drinkFee : DEFAULT_DRINK_FEE;
  const pairPrice = live?.pairPrice;
  const discount = live?.discount;
  const ticketUrl = live?.ticketUrl;
  const pairTicketUrl = live?.pairTicketUrl;
  const lineUrl = live?.lineUrl || ENV_LINE_URL || undefined;

  return (
    <main className="min-h-screen bg-[#020617] px-4 py-16">
      {/* Back link */}
      <div className="mx-auto mb-10 max-w-xl">
        <Link
          href="/"
          className="font-[var(--font-sans-mod)] text-xs tracking-[0.3em] text-[#a89880] transition-colors hover:text-[#f97316]"
        >
          ← TOP
        </Link>
      </div>

      {/* Header */}
      <div className="mx-auto mb-10 max-w-xl">
        <p className="mb-2 font-[var(--font-sans-mod)] text-xs tracking-[0.4em] text-[#f97316] uppercase">
          Reservation
        </p>
        <h1 className="font-[var(--font-serif-ja)] text-3xl font-bold text-[#f5f0e8] md:text-4xl">
          ライブ予約・チケット
        </h1>

        {!live ? (
          <div className="mt-8 border border-[#f97316]/30 bg-[#0a0f1e] p-6">
            <p className="font-[var(--font-sans-mod)] text-xs tracking-[0.3em] text-[#f97316] uppercase">
              COMING SOON
            </p>
            <p className="mt-3 font-[var(--font-serif-ja)] text-base font-bold text-[#f5f0e8]">
              現在、次回ライブの日程を調整中です
            </p>
            <p className="mt-2 font-[var(--font-serif-ja)] text-xs leading-loose text-[#a89880]">
              新しい日程が決まり次第、トップページおよびお知らせメール・公式SNSにて先行案内をお届けします。
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              {lineUrl ? (
                <a
                  href={lineUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block border border-[#06c755] bg-[#06c755] px-6 py-3.5 text-center font-[var(--font-sans-mod)] text-xs font-black tracking-[0.12em] text-[#020617] transition-all hover:bg-transparent hover:text-[#06c755]"
                >
                  公式LINEで次回先行案内を受け取る ↗
                </a>
              ) : (
                <Link
                  href="/#notify"
                  className="inline-block border border-[#f97316] bg-[#f97316] px-6 py-3.5 text-center font-[var(--font-sans-mod)] text-xs font-black tracking-[0.12em] text-[#020617] transition-all hover:bg-transparent hover:text-[#f97316]"
                >
                  お知らせメールに登録する →
                </Link>
              )}
              <Link
                href="/"
                className="inline-block border border-[#f97316]/30 px-6 py-3.5 text-center font-[var(--font-sans-mod)] text-xs tracking-[0.15em] text-[#a89880] transition-colors hover:border-[#f97316] hover:text-[#f5f0e8]"
              >
                トップページへ戻る
              </Link>
            </div>
          </div>
        ) : (
          <>
            {/* Live info card */}
            <div className="mt-8 border border-[#f97316]/30 bg-[#0a0f1e] p-6">
              {liveTitle && (
                <p className="mb-1 font-[var(--font-sans-mod)] text-xs font-bold tracking-[0.18em] text-[#f97316]">
                  {liveTitle}
                </p>
              )}
              <p className="font-[var(--font-serif-ja)] text-xl font-bold text-[#f5f0e8]">
                {liveLabel}
              </p>
              <p className="mt-1 text-sm text-[#a89880]">{liveVenue}</p>
              <p className="mt-1 text-xs text-[#a89880]/70">
                {liveAddress}
                {liveAccess ? `（${liveAccess}）` : ""}
              </p>
              {liveLineup && (
                <p className="mt-3 text-xs text-[#f5f0e8]/90">
                  <span className="mr-2 font-[var(--font-sans-mod)] text-[10px] tracking-[0.2em] text-[#f97316]">
                    ACT
                  </span>
                  {liveLineup.join(" / ")}
                </p>
              )}
              <div className="mt-4 flex flex-wrap gap-2 text-xs">
                <span className="border border-[#f97316]/30 px-3 py-1 text-[#f97316]">
                  {liveTime}
                </span>
                <span className="border border-[#f97316]/30 px-3 py-1 text-[#f5f0e8]">
                  {drinkFee !== null ? (
                    <>
                      通常 ¥{price.toLocaleString()}＋1D ¥{drinkFee.toLocaleString()} ＝{" "}
                      <strong className="text-[#f97316]">
                        総額 ¥{(price + drinkFee).toLocaleString()}
                      </strong>
                    </>
                  ) : (
                    <>通常 ¥{price.toLocaleString()}（別途ドリンク代）</>
                  )}
                </span>
                {typeof pairPrice === "number" && (
                  <span className="border border-[#f97316] bg-[#f97316]/10 px-3 py-1 text-[#f5f0e8]">
                    {drinkFee !== null ? (
                      <>
                        ペア割（2名）¥{pairPrice.toLocaleString()}＋1D×2 ＝{" "}
                        <strong className="text-[#f97316]">
                          1名あたり ¥{Math.round(pairPrice / 2 + drinkFee).toLocaleString()}
                        </strong>
                      </>
                    ) : (
                      <>ペア割（2名）¥{pairPrice.toLocaleString()}（別途ドリンク代×2）</>
                    )}
                  </span>
                )}
              </div>
              <p className="mt-3 text-[11px] leading-relaxed text-[#a89880]/80">
                {drinkFee !== null
                  ? `※決済手数料の扱いは各公演の販売ページをご確認ください。入場時に会場でドリンク代 ¥${drinkFee.toLocaleString()} を別途お支払いください。`
                  : "※決済手数料の扱いは各公演の販売ページをご確認ください。入場時に会場所定のドリンク代を別途お支払いください。"}
              </p>
            </div>
          </>
        )}
      </div>

      {/* Ticket / Reserve flow (TIGET unified primary, optional legacy GAS form if enabled) */}
      {live && (
        <ReserveForm
          liveSlug={live.slug}
          liveLabel={liveLabel}
          liveVenue={liveVenue}
          price={price}
          drinkFee={drinkFee}
          pairPrice={pairPrice}
          discount={discount}
          ticketUrl={ticketUrl}
          pairTicketUrl={pairTicketUrl}
          enableReserveForm={live.enableReserveForm}
          lineUrl={lineUrl}
        />
      )}

      {/* Privacy Policy / Tokushoho footer link on /reserve (PND-11) */}
      <div className="mt-16">
        <Footer />
      </div>
    </main>
  );
}
