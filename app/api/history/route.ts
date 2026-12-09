import { connection } from "next/server";
import { forDay, slot } from "@/lib/history";
import { recentHistory } from "@/lib/history-store";
import { SENSORS } from "@/lib/occupancy";

// recentHistory is cached for everyone, and `day` only filters its result afterwards, so no
// request can reach the database. The CDN header also lets Vercel answer repeats without running this.
export async function GET(req: Request) {
  await connection();
  const q = new URL(req.url).searchParams;
  const library = q.get("library") ?? "hunt";
  if (!Object.hasOwn(SENSORS, library)) return Response.json({ error: "unknown library" }, { status: 404 });
  try {
    const h = await recentHistory(library as keyof typeof SENSORS);
    const days = Array.from({ length: 8 }, (_, i) => slot(new Date(h.readAt - i * 86_400_000).toISOString()).day);
    const day = q.get("day") ?? days[0];
    if (!days.includes(day)) return Response.json({ error: `day must be one of ${days.join(", ")}` }, { status: 400 });
    return Response.json(
      { library, day, timezone: "America/New_York", since: h.since, readings: forDay(h, day) },
      { headers: { "cache-control": "public, s-maxage=300, stale-while-revalidate=600" } },
    );
  } catch (err) {
    console.error(err);
    return Response.json({ error: "unavailable" }, { status: 503 });
  }
}
