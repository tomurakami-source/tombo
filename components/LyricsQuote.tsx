"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { useRef, useState, useEffect } from "react";

// 2026年作品『何度目かの始まり』正式歌詞より抜粋（作詞・作曲：カミジョウテツヤ）
const LYRICS = [
  { line: "傷だらけでいいから凛と前を向け", song: "街のあかり" },
  { line: "夜を超えてゆく 痛みも共に連れてゆく", song: "街のあかり" },
  { line: "こんな騒がしい夜に 何かが起きないはずはない", song: "あの月を揺らせ" },
  { line: "でもハートの形が歪んだなんて誰が決めたんだ", song: "シビれる恋の唄歌いながら行こうぜ" },
  { line: "構わず行けばいいさ 胸が騒ぐ方へ", song: "シビれる恋の唄歌いながら行こうぜ" },
];

export default function LyricsQuote() {
  // SSRはindex 0で固定、マウント後にランダム選択してhydrationミスマッチを回避
  const [lyric, setLyric] = useState(LYRICS[0]);
  useEffect(() => {
    setLyric(LYRICS[Math.floor(Math.random() * LYRICS.length)]);
  }, []);
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  // パラレックス：テキストをスクロールに連動してゆっくり浮かせる
  const y = useTransform(scrollYProgress, [0, 1], [60, -60]);
  const opacity = useTransform(scrollYProgress, [0, 0.3, 0.7, 1], [0, 1, 1, 0]);

  return (
    <section
      ref={ref}
      className="relative flex min-h-[60vh] items-center justify-center overflow-hidden bg-[#0e1424] px-6 py-24"
    >
      {/* 背景グラデーション */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#151d30] via-[#0e1424] to-[#151d30]" />

      {/* オレンジの縦ライン装飾 */}
      <div className="absolute left-1/2 top-0 h-24 w-[1px] -translate-x-1/2 bg-gradient-to-b from-transparent to-[#f97316]/40" />
      <div className="absolute left-1/2 bottom-0 h-24 w-[1px] -translate-x-1/2 bg-gradient-to-t from-transparent to-[#f97316]/40" />

      {/* 歌詞テキスト */}
      <motion.div style={{ y, opacity }} className="relative z-10 text-center">
        <p className="mb-6 font-[var(--font-sans-mod)] text-xs tracking-[0.4em] text-[#f97316]">
          LYRICS
        </p>
        <blockquote className="font-[var(--font-serif-ja)] text-3xl font-bold leading-loose text-[#faf7f2] md:text-5xl md:leading-loose">
          {lyric.line}
        </blockquote>
        <p className="mt-6 font-[var(--font-serif-ja)] text-sm text-[#d6cdc0]">
          — {lyric.song}
        </p>
      </motion.div>
    </section>
  );
}
