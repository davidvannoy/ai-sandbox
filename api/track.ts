import { Redis } from '@upstash/redis'

const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL || '',
  token: process.env.UPSTASH_REDIS_REST_TOKEN || '',
})

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  try {
    const { isPWA, userId } = req.body;
    
    // Use UTC date
    const date = new Date().toISOString().split('T')[0];
    
    if (isPWA) {
      await redis.pfadd(`pwa_users:${date}`, userId);
    } else {
      await redis.pfadd(`browser_users:${date}`, userId);
    }

    return res.status(200).json({ success: true });
  } catch (error: any) {
    return res.status(500).json({ error: error.message });
  }
}
