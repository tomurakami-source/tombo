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
      <section className="relative z-50 border-b border-black/10 bg-[#f8fafc] px-4 py-5 text-[#181A22]">
        <div className="mx-auto max-w-3xl">
          <p className="text-[10px] font-bold tracking-[0.2em] text-[#FF5500] uppercase">
            HOW TO PLAY
          </p>
          <h2 className="mt-1 text-base font-bold text-[#181A22] md:text-lg">
            AR動画の楽しみ方
          </h2>
          <div className="mt-3 grid gap-2.5 text-xs text-[#475569] sm:grid-cols-2">
            <div className="rounded border border-black/10 bg-white px-3.5 py-2.5">
              <span className="font-bold text-[#181A22]">1. 二次元バーコードをスキャン</span>
              <p className="mt-1 text-[11px] leading-relaxed">
                お手持ちのスマートフォンやタブレットで二次元バーコードをスキャンしてください。「ARで見る」を押下してください。
              </p>
            </div>
            <div className="rounded border border-black/10 bg-white px-3.5 py-2.5">
              <span className="font-bold text-[#181A22]">2. サンプル画像を認識</span>
              <p className="mt-1 text-[11px] leading-relaxed">
                カメラが起動して確認画面が出ましたら、ページ内の「サンプル画像」を認識させてください。
              </p>
            </div>
          </div>
        </div>
      </section>
      <ArTestClient />
    </>
  );
}
