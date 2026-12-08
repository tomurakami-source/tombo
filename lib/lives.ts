import fs from "fs";
import path from "path";
import matter from "gray-matter";

export const DEFAULT_VENUE_NAME = "新大久保 CLUB Voice";
export const DEFAULT_VENUE_ADDRESS = "東京都新宿区百人町1-10-7 一番街ビル B1F";
export const DEFAULT_DRINK_FEE = 600;

export type LiveStatus = "upcoming" | "soldout" | "past";

export type LivePost = {
  slug: string;
  date: string;
  label: string;
  title?: string;
  venue: string;
  address: string;
  access?: string;
  lineup?: string[];
  openTime?: string;
  startTime?: string | null;
  price: number;
  drinkFee: number | null;
  pairPrice?: number;
  discount?: number;
  ticketUrl?: string;
  pairTicketUrl?: string;
  enableReserveForm?: boolean;
  lineUrl?: string;
  status: LiveStatus;
  isPast: boolean;
  photos: string[];
  content: string;
};

const LIVES_DIR = path.join(process.cwd(), "content/lives");

function getTodayJstYmd(): string {
  const now = new Date();
  const jst = new Date(now.getTime() + 9 * 60 * 60 * 1000);
  return jst.toISOString().slice(0, 10);
}

function normalizeStatus(rawStatus: unknown, dateStr: string): { status: LiveStatus; isPast: boolean } {
  const today = getTodayJstYmd();
  const isValidYmd = /^\d{4}-\d{2}-\d{2}$/.test(dateStr);
  const dateIsPast = isValidYmd ? dateStr < today : false;

  if (rawStatus === "past") {
    return { status: "past", isPast: true };
  }
  if (rawStatus === "soldout") {
    return { status: "soldout", isPast: dateIsPast };
  }
  if (rawStatus === "upcoming") {
    return { status: dateIsPast ? "past" : "upcoming", isPast: dateIsPast };
  }
  return { status: dateIsPast ? "past" : "upcoming", isPast: dateIsPast };
}

function normalizeDateString(rawDate: unknown, fallbackSlug: string): string {
  if (rawDate instanceof Date && !Number.isNaN(rawDate.getTime())) {
    const jst = new Date(rawDate.getTime() + 9 * 60 * 60 * 1000);
    return jst.toISOString().slice(0, 10);
  }
  if (typeof rawDate === "string" && rawDate.trim()) {
    return rawDate.trim();
  }
  return fallbackSlug;
}

function loadAllLives(): LivePost[] {
  if (!fs.existsSync(LIVES_DIR)) return [];

  return fs
    .readdirSync(LIVES_DIR)
    .filter((f) => f.endsWith(".md") && !f.startsWith("_"))
    .map((filename) => {
      const slug = filename.replace(/\.md$/, "");
      const raw = fs.readFileSync(path.join(LIVES_DIR, filename), "utf-8");
      const { data, content } = matter(raw);
      const dateStr = normalizeDateString(data.date, slug);
      const { status, isPast } = normalizeStatus(data.status, dateStr);
      const venue = String(data.venue ?? DEFAULT_VENUE_NAME);
      const rawAddress = typeof data.address === "string" && data.address.trim() ? data.address.trim() : "";
      const address = rawAddress || (venue.includes("CLUB Voice") ? DEFAULT_VENUE_ADDRESS : "");

      const hasExplicitNullDrink = data.drinkFee === null;
      const resolvedDrinkFee =
        typeof data.drinkFee === "number"
          ? data.drinkFee
          : hasExplicitNullDrink || !venue.includes("CLUB Voice")
            ? null
            : DEFAULT_DRINK_FEE;

      return {
        slug,
        date: dateStr,
        label: String(data.label ?? slug),
        title: typeof data.title === "string" && data.title.trim() ? data.title.trim() : undefined,
        venue,
        address,
        access: typeof data.access === "string" && data.access.trim() ? data.access.trim() : undefined,
        lineup: Array.isArray(data.lineup) ? data.lineup.map((v: unknown) => String(v)).filter(Boolean) : undefined,
        openTime: data.openTime ? String(data.openTime) : undefined,
        startTime: data.startTime ? String(data.startTime) : null,
        price: typeof data.price === "number" ? data.price : 3000,
        drinkFee: resolvedDrinkFee,
        pairPrice: typeof data.pairPrice === "number" ? data.pairPrice : undefined,
        discount: typeof data.discount === "number" ? data.discount : undefined,
        ticketUrl: typeof data.ticketUrl === "string" && data.ticketUrl.trim() ? data.ticketUrl.trim() : undefined,
        pairTicketUrl:
          typeof data.pairTicketUrl === "string" && data.pairTicketUrl.trim()
            ? data.pairTicketUrl.trim()
            : undefined,
        enableReserveForm: data.enableReserveForm === true,
        lineUrl: typeof data.lineUrl === "string" && data.lineUrl.trim() ? data.lineUrl.trim() : undefined,
        status,
        isPast,
        photos: Array.isArray(data.photos) ? data.photos : [],
        content: content.trim(),
      };
    })
    .sort((a, b) => {
      if (a.date !== b.date) return a.date > b.date ? -1 : 1;
      return b.slug.localeCompare(a.slug);
    });
}

function extractSortableClock(live: LivePost): string {
  const raw = live.startTime || live.openTime || "";
  const m = raw.match(/(\d{1,2}):(\d{2})/);
  if (!m) return "99:99";
  return `${m[1].padStart(2, "0")}:${m[2]}`;
}

/** これから開催される全ライブ（開催日昇順→同日は開演/開場時刻昇順→slug昇順） */
export function getUpcomingLives(): LivePost[] {
  return loadAllLives()
    .filter((l) => !l.isPast)
    .sort((a, b) => {
      if (a.date !== b.date) return a.date < b.date ? -1 : 1;
      const clockA = extractSortableClock(a);
      const clockB = extractSortableClock(b);
      if (clockA !== clockB) return clockA < clockB ? -1 : 1;
      return a.slug.localeCompare(b.slug);
    });
}

/** これから開催される直近のライブ（存在しない場合は null） */
export function getUpcomingLive(): LivePost | null {
  const upcoming = getUpcomingLives();
  return upcoming.length > 0 ? upcoming[0] : null;
}

/** 後方互換：今後の直近ライブを優先し、なければ null を返す */
export function getCurrentLive(): LivePost | null {
  return getUpcomingLive();
}

/** アーカイブ一覧（本当に終了した過去公演のみを返し、2公演目以降の未来公演を混入させない） */
export function getArchivedLives(): LivePost[] {
  return loadAllLives().filter((l) => l.isPast);
}

export function getAllLives(): LivePost[] {
  return loadAllLives();
}
