"use client";

import Link from "next/link";
import { useState } from "react";

const NAV_ITEMS = [
  { label: "NEWS", href: "/#news" },
  { label: "DISCOGRAPHY", href: "/#discography" },
  { label: "LIVE", href: "/live-report" },
  { label: "COLUMN", href: "/column" },
  { label: "REPORT", href: "/live-report" },
  { label: "AR特典", href: "/ar-test" },
];

export default function PortalHeader() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-[60] border-b border-black/10 bg-white/95 text-[#181A22] backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 md:px-6">
        <Link
          href="/"
          className="font-[var(--font-sans-mod)] text-xs font-black tracking-[0.26em] text-[#181A22] transition-colors hover:text-[#FF5500] md:text-sm"
        >
          The Tonbo Bunch
        </Link>

        {/* Desktop Nav */}
        <nav
          aria-label="メインナビゲーション"
          className="hidden items-center gap-7 md:flex"
        >
          {NAV_ITEMS.map((item) =>
            item.href.startsWith("#") ? (
              <a
                key={item.label}
                href={item.href}
                className="font-[var(--font-sans-mod)] text-[11px] font-bold tracking-[0.18em] text-[#181A22]/80 transition-colors hover:text-[#FF5500]"
              >
                {item.label}
              </a>
            ) : (
              <Link
                key={item.label}
                href={item.href}
                className="font-[var(--font-sans-mod)] text-[11px] font-bold tracking-[0.18em] text-[#181A22]/80 transition-colors hover:text-[#FF5500]"
              >
                {item.label}
              </Link>
            )
          )}
          <a
            href="/ticket"
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full bg-[#FF5500] px-5 py-2 font-[var(--font-sans-mod)] text-[11px] font-black tracking-[0.14em] text-white transition-colors hover:bg-[#e04a00]"
          >
            TICKET
          </a>
        </nav>

        {/* Mobile Menu Button */}
        <div className="flex items-center gap-2.5 md:hidden">
          <a
            href="/ticket"
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full bg-[#FF5500] px-3.5 py-1.5 font-[var(--font-sans-mod)] text-[10px] font-black tracking-[0.12em] text-white"
          >
            TICKET
          </a>
          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label="メニューを開く"
            className="rounded-full border border-black/20 px-3 py-1.5 font-[var(--font-sans-mod)] text-[10px] font-bold tracking-widest text-[#181A22]"
          >
            {menuOpen ? "CLOSE" : "MENU"}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {menuOpen && (
        <nav
          aria-label="モバイルナビゲーション"
          className="border-t border-black/10 bg-white px-4 py-4 md:hidden"
        >
          <div className="flex flex-col gap-3.5">
            {NAV_ITEMS.map((item) =>
              item.href.startsWith("#") ? (
                <a
                  key={item.label}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className="font-[var(--font-sans-mod)] text-xs font-bold tracking-[0.2em] text-[#181A22]"
                >
                  {item.label}
                </a>
              ) : (
                <Link
                  key={item.label}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className="font-[var(--font-sans-mod)] text-xs font-bold tracking-[0.2em] text-[#181A22]"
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
