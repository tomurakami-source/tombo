"use client";

export default function LiveDigestSection() {
  return (
    <section className="py-16 md:py-24 px-5 md:px-10 max-w-5xl mx-auto border-t border-[#E6E6EA]">
      <div className="mb-8">
        <p className="text-[11px] font-semibold tracking-[0.22em] text-[#FF5500] uppercase mb-2">
          LIVE DIGEST
        </p>
        <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-[#181A22]">
          ライブ切り抜きダイジェスト（3分35秒）
        </h2>
        <p className="mt-2 text-sm text-[#5A5E6B]">
          高円寺グリーンアップル公演のハイライト10シーンを凝縮。
        </p>
      </div>

      <div className="rounded-2xl overflow-hidden border border-[#E6E6EA] bg-[#121318] shadow-sm">
        <video
          src="/videos/tonbo-live-digest.mp4"
          controls
          playsInline
          preload="metadata"
          className="w-full aspect-video block"
        />
      </div>
    </section>
  );
}
