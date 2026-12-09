"use client";

import HorizontalCarousel from "./HorizontalCarousel";

const PHOTO_GALLERY = [
  {
    src: "/images/band/band-group-studio.webp",
    alt: "The Tonbo Bunch 3ピース正面バンドフォト（カラー）",
    tag: "3-PIECE BAND",
    caption: "Vo/Gt カミジョウ・B. ヨネ助・Dr. ヨースケ",
  },
  {
    src: "/images/band/hero-poster.webp",
    alt: "The Tonbo Bunch 3ピース演奏シーン（カラー）",
    tag: "LIVE ACTION",
    caption: "2026年撮影・最新3ピース演奏カット",
  },
  {
    src: "/images/band/gallery-live-bw.webp",
    alt: "The Tonbo Bunch 演奏フォト（モノクロ）",
    tag: "LIVE ENERGY",
    caption: "平成のロック×ソウルの生音グルーヴ",
  },
  {
    src: "/images/band/gallery-stage-bw.webp",
    alt: "The Tonbo Bunch 3ピースセッション（モノクロ）",
    tag: "SESSION",
    caption: "東京・新大久保 CLUB Voice を軸に活動中",
  },
  {
    src: "/images/band/member-kamijo.webp",
    alt: "カミジョウ（Vo / Gt）",
    tag: "Vo / Gt",
    caption: "カミジョウ — 全オリジナル曲の作詞・作曲",
  },
  {
    src: "/images/band/member-yonesuke.webp",
    alt: "ヨネ助（B.）",
    tag: "B.",
    caption: "ヨネ助",
  },
  {
    src: "/images/band/member-yohsuke.webp",
    alt: "ヨースケ（Dr.）",
    tag: "Dr.",
    caption: "ヨースケ",
  },
];

export default function Bio() {
  const gallerySlides = PHOTO_GALLERY.map((item) => (
    <figure
      key={item.src}
      className="h-full overflow-hidden border border-[#fb923c]/30 bg-[#20232e]"
    >
      <div className="aspect-[4/3] w-full overflow-hidden bg-[#121318]">
        <img
          src={item.src}
          alt={item.alt}
          width={1200}
          height={900}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover object-top"
        />
      </div>
      <figcaption className="p-3">
        <p className="font-[var(--font-sans-mod)] text-[10px] font-bold tracking-[0.22em] text-[#fb923c] uppercase">
          {item.tag}
        </p>
        <p className="mt-0.5 font-[var(--font-serif-ja)] text-xs font-bold text-[#faf7f2]">
          {item.caption}
        </p>
      </figcaption>
    </figure>
  ));

  return (
    <section
      id="about"
      className="relative scroll-mt-4 border-t border-[#fb923c]/20 bg-[#181a22] px-4 py-10 md:py-14"
    >
      <div className="mx-auto max-w-4xl">
        <div className="mb-4 flex items-end justify-between gap-3">
          <div>
            <p className="font-[var(--font-sans-mod)] text-[11px] font-bold tracking-[0.3em] text-[#fb923c] uppercase">
              PHOTO &amp; MEMBERS
            </p>
            <h2 className="mt-1 font-[var(--font-serif-ja)] text-lg font-bold text-[#faf7f2] md:text-2xl">
              バンド実写フォト・メンバー
            </h2>
          </div>
        </div>

        {/* TOP4 & TOP5-②: Horizontal swipe real band photo gallery (6 WebP photos, EXIF=0) */}
        <HorizontalCarousel
          items={gallerySlides}
          ariaLabel="バンド実写フォトギャラリー"
          slideWidthClass="w-[80%] sm:w-[46%] md:w-[32%]"
          showDesktopArrows
        />

        {/* Compact 2-line concept + collapsible full bio */}
        <div className="mt-5 border-l-2 border-[#f97316] bg-[#20232e] px-4 py-3.5">
          <p className="font-[var(--font-serif-ja)] text-sm font-bold text-[#faf7f2]">
            「平成×ロック×ソウル」— 2021年結成、東京拠点の3ピース・ロックバンド。
          </p>
          <p className="mt-1 font-[var(--font-serif-ja)] text-xs leading-relaxed text-[#d6d3ce]">
            古き良き日本のロックとソウルを土台に、大人が肩肘張らずに楽しめるライブを続けています。
          </p>
        </div>

        <details className="mt-3 border border-[#fb923c]/25 bg-[#121318]/80">
          <summary className="cursor-pointer px-4 py-3 font-[var(--font-serif-ja)] text-xs font-bold text-[#d6d3ce] hover:text-[#fb923c]">
            詳しいプロフィール・過去所属バンドを見る
          </summary>
          <div className="space-y-3 border-t border-[#fb923c]/20 p-4 font-[var(--font-serif-ja)] text-xs leading-loose text-[#d6d3ce]">
            <p>
              ボーカル・カミジョウとドラマー・トッティがバーで偶然隣同士になり、音楽談義で意気投合し2021年結成。
              サポートメンバーを含む3ピース・ロックバンドとして2022年から東京を拠点に活動開始。
              2023年夏、1st EP「The Great Escape」を配信リリース。
            </p>
            <p className="text-[#faf7f2]">
              <span className="mr-2 font-[var(--font-sans-mod)] text-[10px] font-bold tracking-[0.2em] text-[#fb923c]">
                PAST BANDS
              </span>
              CRACK BANQUET ／ C.メアリー&amp;15 ／ その他多数
            </p>
          </div>
        </details>
      </div>
    </section>
  );
}
