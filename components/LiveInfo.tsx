import { getUpcomingLives } from "@/lib/lives";
import LiveInfoClient from "./LiveInfoClient";

const LINE_URL = process.env.NEXT_PUBLIC_LINE_URL ?? "";

export default function LiveInfo() {
  const upcomingLives = getUpcomingLives();
  return <LiveInfoClient initialLives={upcomingLives} envLineUrl={LINE_URL} />;
}
