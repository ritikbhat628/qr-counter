import { Redis } from '@upstash/redis';

const redis = Redis.fromEnv();

export default async function handler(req, res) {
  const slug = req.query.qr || 'perfectwhitetee';
  const count = Number((await redis.get(`qr:${slug}`)) || 0);
  const rawLogs = (await redis.lrange(`qr:${slug}:logs`, 0, 19)) || [];

  const logs = rawLogs.map((entry) => {
    try {
      return typeof entry === 'string' ? JSON.parse(entry) : entry;
    } catch {
      return { ts: Date.now(), ua: String(entry) };
    }
  });

  res.status(200).json({ slug, count, logs });
}
