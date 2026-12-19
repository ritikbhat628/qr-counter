import { Redis } from '@upstash/redis';

const redis = Redis.fromEnv();

export default async function handler(req, res) {
  try {
    const slug = String(req.query.qr || 'perfectwhitetee');
    const rawTarget = String(req.query.to || 'https://perfectwhitetee.com');
    const target = /^https?:\/\//i.test(rawTarget)
      ? rawTarget
      : 'https://perfectwhitetee.com';

    await redis.incr(`qr:${slug}`);
    await redis.lpush(
      `qr:${slug}:logs`,
      JSON.stringify({ ts: Date.now(), ua: req.headers['user-agent'] || '' })
    );

    return res.redirect(302, target);
  } catch (err) {
    console.error('Scan handler error:', err);
    return res.status(500).json({ error: 'Failed to record scan' });
  }
}
