"use client";

import { useEffect, useState } from "react";

export default function LoadingScreen() {
  const [progress, setProgress] = useState(0);
  const [exiting, setExiting] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const t1 = window.setTimeout(() => setProgress(100), 60);
    const t2 = window.setTimeout(() => setExiting(true), 850);
    const t3 = window.setTimeout(() => setDone(true), 1350);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
    };
  }, []);

  if (done) return null;

  return (
    <div
      aria-hidden="true"
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-white transition-all duration-500 ease-in-out ${
        exiting ? "-translate-y-full opacity-0" : "translate-y-0 opacity-100"
      }`}
    >
      <div className="w-56 text-center">
        <p className="font-[var(--font-sans-mod)] text-xs font-black tracking-[0.32em] text-[#181A22] uppercase">
          The Tonbo Bunch
        </p>
        <div className="mt-4 h-[2px] w-full overflow-hidden bg-black/10">
          <div
            className="h-full bg-[#FF5500] transition-all duration-700 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
    </div>
  );
}
