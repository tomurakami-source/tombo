"use client";

import Link from "next/link";
import { useState } from "react";

const NAV_ITEMS = [
  { label: "NEWS", href: "#news" },
  { label: "DISCOGRAPHY", href: "#discography" },
  { label: "LIVE", href: "#live" },
  { label: "COLUMN", href: "/column" },
  { label: "REPORT", href: "/live-report" },
];

export default function PortalHeader() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#121318]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 md:px-6">
        <Link
          href="/"
          className="font-[var(--font-sans-mod)] text-xs font-black tracking-[0.28em] text-[#faf7f2] uppercase transition-colors hover:text-[#f97316] md:text-sm"
        >
          THE TONBO BUNCH
        </Link>

        {/* Desktop Nav */}
        <nav
          aria-label="メインナビゲーション"
          className="hidden items-center gap-6 md:flex"
        >
          {NAV_ITEMS.map((item) =>
            item.href.startsWith("#") ? (
              <a
                key={item.label}
                href={item.href}
                className="font-[var(--font-sans-mod)] text-[11px] font-bold tracking-[0.18em] text-[#d6d3ce] transition-colors hover:text-[#f97316]"
              >
                {item.label}
              </a>
            ) : (
              <Link
                key={item.label}
                href={item.href}
                className="font-[var(--font-sans-mod)] text-[11px] font-bold tracking-[0.18em] text-[#d6d3ce] transition-colors hover:text-[#f97316]"
              >
                {item.label}
              </Link>
            )
          )}
          <a
            href="/ticket"
            target="_blank"
            rel="noopener noreferrer"
            className="bg-[#f97316] px-4 py-1.5 font-[var(--font-sans-mod)] text-[11px] font-black tracking-[0.15em] text-[#121318] transition-colors hover:bg-[#fb923c]"
          >
            TICKET
          </a>
        </nav>

        {/* Mobile Menu Button */}
        <div className="flex items-center gap-3 md:hidden">
          <a
            href="/ticket"
            target="_blank"
            rel="noopener noreferrer"
            className="bg-[#f97316] px-3 py-1 font-[var(--font-sans-mod)] text-[10px] font-black tracking-[0.12em] text-[#121318]"
          >
            TICKET
          </a>
          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label="メニューを開く"
            className="border border-white/20 px-2.5 py-1 font-[var(--font-sans-mod)] text-[10px] font-bold tracking-widest text-[#faf7f2]"
          >
            {menuOpen ? "CLOSE" : "MENU"}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {menuOpen && (
        <nav
          aria-label="モバイルナビゲーション"
          className="border-t border-white/10 bg-[#121318] px-4 py-4 md:hidden"
        >
          <div className="flex flex-col gap-3">
            {NAV_ITEMS.map((item) =>
              item.href.startsWith("#") ? (
                <a
                  key={item.label}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className="font-[var(--font-sans-mod)] text-xs font-bold tracking-[0.2em] text-[#faf7f2]"
                >
                  {item.label}
                </a>
              ) : (
                <Link
                  key={item.label}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className="font-[var(--font-sans-mod)] text-xs font-bold tracking-[0.2em] text-[#faf7f2]"
                >
                  {item.label}
                </Link>
              )
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
