"use client";

import { useEffect, useState } from "react";
import { trackEvent } from "@/lib/analytics";

type ModalType = "tokushoho" | "privacy" | null;

export default function LegalModal() {
  const [openType, setOpenType] = useState<ModalType>(null);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setOpenType(null);
    }
    if (openType) {
      document.body.style.overflow = "hidden";
      window.addEventListener("keydown", onKeyDown);
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [openType]);

  function handleOpen(type: Exclude<ModalType, null>) {
    setOpenType(type);
    trackEvent("open_legal_modal", { modal_type: type });
  }

  return (
    <>
      <div className="mt-6 flex flex-wrap justify-center gap-6">
        <button
          type="button"
          onClick={() => handleOpen("tokushoho")}
          className="font-[var(--font-serif-ja)] text-xs text-[#d6cdc0]/70 underline underline-offset-4 transition-colors hover:text-[#f97316]"
        >
          特定商取引法に基づく表記
        </button>
        <button
          type="button"
          onClick={() => handleOpen("privacy")}
          className="font-[var(--font-serif-ja)] text-xs text-[#d6cdc0]/70 underline underline-offset-4 transition-colors hover:text-[#f97316]"
        >
          プライバシーポリシー
        </button>
      </div>

      {openType && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="legal-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setOpenType(null);
          }}
        >
          <div className="max-h-[85vh] w-full max-w-2xl overflow-y-auto border border-[#f97316]/40 bg-[#1c263d] p-6 text-left md:p-8">
            <div className="mb-6 flex items-center justify-between border-b border-[#fb923c]/30 pb-4">
              <h2
                id="legal-modal-title"
                className="font-[var(--font-serif-ja)] text-lg font-bold text-[#faf7f2]"
              >
                {openType === "tokushoho"
                  ? "特定商取引法に基づく表記"
                  : "プライバシーポリシー"}
              </h2>
              <button
                type="button"
                onClick={() => setOpenType(null)}
                aria-label="閉じる"
                className="flex h-9 w-9 items-center justify-center border border-[#fb923c]/40 text-lg text-[#faf7f2] transition-colors hover:border-[#f97316] hover:text-[#f97316]"
              >
                ×
              </button>
            </div>

            {openType === "tokushoho" ? (
              <div className="space-y-4 font-[var(--font-serif-ja)] text-xs leading-relaxed text-[#d6cdc0]">
                <p className="border border-[#fb923c]/40 bg-[#f97316]/10 p-3 text-[#faf7f2]">
                  ※現在、当日受付精算（無料取り置き）および事前オンライン決済（TIGET等）への対応を順次整備中です。事前オンライン決済の対象公演においては、販売開始時にTIGET販売ページおよび本表記へ確定の事業者名義・連絡先を表示いたします。
                </p>
                <dl className="space-y-3">
                  <div>
                    <dt className="font-bold text-[#f97316]">主催・販売主体</dt>
                    <dd className="mt-1">
                      The Tonbo Bunch（代表者名義および所在地・電話番号は、事前オンライン決済開始時に確定表示／ご請求があった場合は遅滞なく開示いたします）
                    </dd>
                  </div>
                  <div>
                    <dt className="font-bold text-[#f97316]">販売価格・必要料金</dt>
                    <dd className="mt-1">
                      各公演ページに表示されたチケット価格（税込・決済手数料の負担区分は各公演ページに記載）。入場時に各会場所定のドリンク代（新大久保 CLUB Voice は600円）が別途必要です。
                    </dd>
                  </div>
                  <div>
                    <dt className="font-bold text-[#f97316]">お支払い方法・時期</dt>
                    <dd className="mt-1">
                      【事前オンライン決済公演】外部チケットサービス（TIGET等）所定の決済方法にて購入確定時にお支払い。<br />
                      【当日取り置き公演】公演当日、会場受付にて現金でお支払い。
                    </dd>
                  </div>
                  <div>
                    <dt className="font-bold text-[#f97316]">キャンセル・返金について</dt>
                    <dd className="mt-1">
                      【当日取り置き予約】公演前日までに公式X（@the_tonbo_bunch）のDMへ「お名前・公演日」をご連絡ください。<br />
                      【事前オンライン決済チケット】商品の性質上、お客様都合のキャンセル・返金はお受けできません。公演中止・延期時は主催者より払い戻し方法をご案内いたします。
                    </dd>
                  </div>
                </dl>
              </div>
            ) : (
              <div className="space-y-4 font-[var(--font-serif-ja)] text-xs leading-relaxed text-[#d6cdc0]">
                <div>
                  <h3 className="font-bold text-[#f97316]">1. 取得する情報</h3>
                  <p className="mt-1">
                    ライブ予約フォーム、お知らせメール登録フォーム、外部チケットサービス（TIGET等）を通じて、お名前、メールアドレス、予約内容、アンケート回答（知ったきっかけ・紹介者名等）、およびCookie等を用いたアクセス解析情報（Google Analytics 4）を取得する場合があります。
                  </p>
                </div>
                <div>
                  <h3 className="font-bold text-[#f97316]">2. 利用目的</h3>
                  <ul className="mt-1 list-disc space-y-1 pl-5">
                    <li>ライブ当日の入場受付および開催変更・中止等の緊急連絡</li>
                    <li>次回公演の先行予約案内・最新情報のお届け（配信登録・許諾者のみ、月1回以下）</li>
                    <li>集客経路の把握およびイベント体験向上のための統計分析</li>
                  </ul>
                </div>
                <div>
                  <h3 className="font-bold text-[#f97316]">3. 第三者提供の禁止</h3>
                  <p className="mt-1">
                    法令に基づく場合を除き、ご本人の同意なく個人情報を第三者へ提供いたしません。予約通知・お知らせ配信の管理にはGoogle LLC のクラウドサービス（Google スプレッドシート／Apps Script 等）、事前決済には外部チケットサービスを利用し、適切に管理します。
                  </p>
                </div>
                <div>
                  <h3 className="font-bold text-[#f97316]">4. 配信解除・お問い合わせ</h3>
                  <p className="mt-1">
                    お知らせメールの配信解除、個人情報の確認・削除、および予約内容の変更は、届いたメールへの返信または公式SNS（X: @the_tonbo_bunch）のDMよりいつでもご連絡ください。
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
