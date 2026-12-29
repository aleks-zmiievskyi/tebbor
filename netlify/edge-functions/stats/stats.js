// GET /api/stats?days=7 (Authorization: Bearer <STATS_TOKEN>) → воронка по днях (К17).
// Лише list() по днях, паралельно; джерела — з індексу "<день>/src/<джерело>/<sid>".
import { events, EVENTS, kyivDay, json, jsonError } from "../../shared/lib.js";

export default async (req) => {
  const token = Netlify.env.get("STATS_TOKEN") || "";
  const auth = req.headers.get("authorization") || "";
  if (!token || auth !== `Bearer ${token}`) return jsonError("unauthorized", 401);

  const days = Math.min(Math.max(parseInt(new URL(req.url).searchParams.get("days")) || 7, 1), 90);
  const store = events();
  const dayList = Array.from({ length: days }, (_, i) => kyivDay(Date.now() - i * 864e5));
  const lists = await Promise.all(dayList.map((day) => store.list({ prefix: `${day}/` }).then((r) => r.blobs)));

  const out = [], src = {};
  let indexed = 0;
  dayList.forEach((day, i) => {
    const counts = Object.fromEntries(EVENTS.map((e) => [e, 0]));
    let dayIndexed = 0;
    for (const b of lists[i]) {
      const [, e, s] = b.key.split("/");
      if (e in counts) counts[e]++;
      else if (e === "src") { const k = s === "_direct" ? "(direct)" : s; src[k] = (src[k] || 0) + 1; dayIndexed++; }
    }
    indexed += dayIndexed;
    // лендинги без індексу джерела (до 29 груд, доки не прогнано backfill)
    if (counts.land > dayIndexed) src["(не розмічено)"] = (src["(не розмічено)"] || 0) + counts.land - dayIndexed;
    out.push({ day, ...counts });
  });
  return json({ events: EVENTS, days: out, src });
};

export const config = { path: "/api/stats" };
