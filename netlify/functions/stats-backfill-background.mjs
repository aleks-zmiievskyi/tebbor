// Разовий backfill індексу джерел для старих лендингів (фонова функція, до 15 хв).
// POST /.netlify/functions/stats-backfill-background  з заголовком Authorization: Bearer <STATS_TOKEN>
import { events, kyivDay, srcKey } from "../shared/lib.js";

export default async (req) => {
  const token = Netlify.env.get("STATS_TOKEN") || "";
  if (!token || req.headers.get("authorization") !== `Bearer ${token}`) return;
  const store = events();
  let done = 0;
  for (let i = 0; i < 60; i++) {
    const day = kyivDay(Date.now() - i * 864e5);
    const { blobs } = await store.list({ prefix: `${day}/land/` });
    for (let j = 0; j < blobs.length; j += 20) {
      await Promise.all(blobs.slice(j, j + 20).map(async (b) => {
        const sid = b.key.split("/")[2];
        const v = await store.get(b.key, { type: "json" }).catch(() => null);
        await store.setJSON(`${day}/src/${srcKey(v?.src)}/${sid}`, { t: v?.t || Date.now() });
        done++;
      }));
    }
  }
  console.log("stats backfill done", done);
};
