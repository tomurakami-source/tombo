"use client";

export type AttributionParams = {
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_content?: string;
  ref?: string;
};

const STORAGE_KEY = "ttb_attribution_v1";
const TRACKED_KEYS: (keyof AttributionParams)[] = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_content",
  "ref",
];

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

export function captureAttribution(): AttributionParams {
  if (typeof window === "undefined") return {};

  const search = new URLSearchParams(window.location.search);
  const incoming: AttributionParams = {};
  let hasIncoming = false;

  for (const key of TRACKED_KEYS) {
    const val = search.get(key);
    if (val && val.trim()) {
      incoming[key] = val.trim().slice(0, 64);
      hasIncoming = true;
    }
  }

  try {
    if (hasIncoming) {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(incoming));
      return incoming;
    }
    const saved = sessionStorage.getItem(STORAGE_KEY);
    return saved ? (JSON.parse(saved) as AttributionParams) : {};
  } catch {
    return incoming;
  }
}

export function trackEvent(eventName: string, params: Record<string, string | number | boolean | undefined> = {}) {
  if (typeof window === "undefined") return;
  const attribution = captureAttribution();
  const payload = { ...attribution, ...params };

  if (typeof window.gtag === "function") {
    window.gtag("event", eventName, payload);
  }
}

export function appendAttributionToUrl(baseUrl: string): string {
  if (typeof window === "undefined") return baseUrl;
  const attribution = captureAttribution();
  try {
    const url = new URL(baseUrl);
    for (const [key, value] of Object.entries(attribution)) {
      if (value && !url.searchParams.has(key)) {
        url.searchParams.set(key, value);
      }
    }
    return url.toString();
  } catch {
    return baseUrl;
  }
}
