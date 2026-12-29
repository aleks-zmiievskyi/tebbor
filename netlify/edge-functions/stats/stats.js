// GET /api/stats?days=7 (Authorization: Bearer <STATS_TOKEN>) → воронка по днях (К17).
// Усі запити до Blobs ідуть паралельно (пачками), інакше на сотнях лендингів функція не вкладалась у час.
import { events, EVENTS, kyivDay, json, jsonError } from "../../shared/lib.js";

const BATCH = 40;
async function inBatches(items, fn) {
  const out = [];
  for (let i = 0; i < items.length; i += BATCH) out.push(...(await Promise.all(items.slice(i, i + BATCH).map(fn))));
  return out;
}

export default async (req) => {
  const token = Netlify.env.get("STATS_TOKEN") || "";
  const auth = req.headers.get("authorization") || "";
  if (!token || auth !== `Bearer ${token}`) return jsonError("unauthorized", 401);

  const days = Math.min(Math.max(parseInt(new URL(req.url).searchParams.get("days")) || 7, 1), 90);
  const store = events();
  const dayList = Array.from({ length: days }, (_, i) => kyivDay(Date.now() - i * 864e5));

  const lists = await inBatches(dayList, (day) => store.list({ prefix: `${day}/` }).then((r) => r.blobs));
  const out = [], landKeys = [];
  dayList.forEach((day, i) => {
    const counts = Object.fromEntries(EVENTS.map((e) => [e, 0]));
    for (const b of lists[i]) {
      const e = b.key.split("/")[1];
      if (e in counts) counts[e]++;
      if (e === "land") landKeys.push(b.key);
    }
    out.push({ day, ...counts });
  });

  // джерела трафіку для лендингу за весь період
  const src = {};
  const vals = await inBatches(landKeys, (k) => store.get(k, { type: "json" }).catch(() => null));
  for (const v of vals) {
    const k = v?.src || "(direct)";
    src[k] = (src[k] || 0) + 1;
  }
  return json({ events: EVENTS, days: out, src });
};

export const config = { path: "/api/stats" };
