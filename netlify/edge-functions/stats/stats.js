// GET /api/stats?days=7 (Authorization: Bearer <STATS_TOKEN>) → воронка по днях (К17).
import { events, EVENTS, kyivDay, json, jsonError } from "../../shared/lib.js";

export default async (req) => {
  const token = Netlify.env.get("STATS_TOKEN") || "";
  const auth = req.headers.get("authorization") || "";
  if (!token || auth !== `Bearer ${token}`) return jsonError("unauthorized", 401);

  const days = Math.min(Math.max(parseInt(new URL(req.url).searchParams.get("days")) || 7, 1), 90);
  const store = events();
  const out = [];
  for (let i = 0; i < days; i++) {
    const day = kyivDay(Date.now() - i * 864e5);
    const { blobs } = await store.list({ prefix: `${day}/` });
    const counts = Object.fromEntries(EVENTS.map((e) => [e, 0]));
    for (const b of blobs) {
      const e = b.key.split("/")[1];
      if (e in counts) counts[e]++;
    }
    out.push({ day, ...counts });
  }
  // джерела трафіку для лендингу за весь період
  const src = {};
  for (const d of out) {
    if (!d.land) continue;
    const { blobs } = await store.list({ prefix: `${d.day}/land/` });
    for (const b of blobs) {
      const v = await store.get(b.key, { type: "json" }).catch(() => null);
      const k = v?.src || "(direct)";
      src[k] = (src[k] || 0) + 1;
    }
  }
  return json({ events: EVENTS, days: out, src });
};

export const config = { path: "/api/stats" };
