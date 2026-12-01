// POST /api/event { e, sid, src } — крок воронки з браузера (К17). Нічого особистого:
// лише назва кроку, випадковий id браузера і джерело трафіку (utm_source).
import { track } from "../../shared/lib.js";

export default async (req) => {
  if (req.method !== "POST") return new Response(null, { status: 405 });
  try {
    const b = JSON.parse(await req.text());
    await track(String(b?.e || ""), String(b?.sid || ""), String(b?.src || ""));
  } catch (e) { console.log("event failed", String(e)); }
  return new Response(null, { status: 204 });
};

export const config = { path: "/api/event" };
