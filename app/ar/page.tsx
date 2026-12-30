import type { Metadata } from "next";
import PortalHeader from "@/components/PortalHeader";
import ArTestClient from "@/app/ar-test/ArTestClient";

export const metadata: Metadata = {
  title: "AR特典体験 | The Tonbo Bunch",
  description:
    "アプリ不要・スマホカメラをかざすだけで楽しめる The Tonbo Bunch 公式WebAR特典。",
  openGraph: {
    title: "AR特典体験 | The Tonbo Bunch",
    description:
      "アプリ不要・スマホカメラをかざすだけで楽しめる The Tonbo Bunch 公式WebAR特典。",
    images: ["/images/hero-main.jpg"],
  },
  twitter: {
    card: "summary_large_image",
    title: "AR特典体験 | The Tonbo Bunch",
    description:
      "アプリ不要・スマホカメラをかざすだけで楽しめる The Tonbo Bunch 公式WebAR特典。",
    images: ["/images/hero-main.jpg"],
  },
};

export default function ArProductionPage() {
  return (
    <>
      <PortalHeader />
      <section className="border-b border-black/10 bg-[#f8fafc] px-4 py-4 text-[#181A22]">
        <div className="mx-auto max-w-3xl">
          <p className="text-[10px] font-bold tracking-[0.2em] text-[#FF5500] uppercase">
            HOW TO PLAY / はじめてのAR体験
          </p>
          <div className="mt-2 grid gap-2 text-xs text-[#475569] sm:grid-cols-3">
            <div className="rounded border border-black/10 bg-white px-3 py-2">
              <span className="font-bold text-[#181A22]">1. カメラを起動</span>
              <p className="mt-0.5 text-[11px]">下の「ARを開始」ボタンをタップ</p>
            </div>
            <div className="rounded border border-black/10 bg-white px-3 py-2">
              <span className="font-bold text-[#181A22]">2. カメラを許可</span>
              <p className="mt-0.5 text-[11px]">表示された確認で「許可」を選択</p>
            </div>
            <div className="rounded border border-black/10 bg-white px-3 py-2">
              <span className="font-bold text-[#181A22]">3. カードをかざす</span>
              <p className="mt-0.5 text-[11px]">明るい場所で枠内に映すと再生</p>
            </div>
          </div>
        </div>
      </section>
      <ArTestClient />
    </>
  );
}
