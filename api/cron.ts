import { Redis } from '@upstash/redis'
import { Resend } from 'resend'

const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL || '',
  token: process.env.UPSTASH_REDIS_REST_TOKEN || '',
})

const resend = new Resend(process.env.RESEND_API_KEY || '');

export default async function handler(req: any, res: any) {
  try {
    // Get yesterday's date
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const date = yesterday.toISOString().split('T')[0];

    // PFCOUNT gives the approximate number of unique elements
    const pwaCount = await redis.pfcount(`pwa_users:${date}`);
    const browserCount = await redis.pfcount(`browser_users:${date}`);
    const totalUsers = pwaCount + browserCount;

    const html = `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eee; border-radius: 10px;">
        <h2 style="color: #333; margin-bottom: 5px;">MacroTrack Daily Usage Report</h2>
        <p style="color: #666; margin-top: 0;">For date: <strong>${date}</strong></p>
        
        <div style="background-color: #f8f9fa; padding: 15px; border-radius: 8px; margin: 20px 0;">
          <h3 style="margin: 0 0 10px 0; color: #0ea5e9;">Total Unique Users: ${totalUsers}</h3>
          <ul style="list-style-type: none; padding: 0; margin: 0;">
            <li style="margin-bottom: 8px;">📱 <strong>Installed App (PWA):</strong> ${pwaCount}</li>
            <li>🌐 <strong>Web Browser:</strong> ${browserCount}</li>
          </ul>
        </div>
      </div>
    `;

    await resend.emails.send({
      from: 'MacroTrack Analytics <onboarding@resend.dev>',
      to: 'davidjohnvannoy@gmail.com',
      subject: `MacroTrack Daily Usage: ${totalUsers} Users`,
      html: html,
    });

    return res.status(200).json({ success: true, date, pwaCount, browserCount });
  } catch (error: any) {
    return res.status(500).json({ error: error.message });
  }
}
