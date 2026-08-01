import * as fs from 'fs/promises';
import * as path from 'path';

export interface EpisodeMetadata {
  filename: string;
  title: string;
  description: string;
  pubDate: Date;
  fileSize: number;
}

export async function generateRSSFeed(episodes: EpisodeMetadata[], baseUrl: string, outputPath: string): Promise<void> {
  console.log('Generating podcast RSS feed XML...');

  const itemsXML = episodes.map(ep => {
    const fileUrl = `${baseUrl}/episodes/${ep.filename}`;
    const pubDateStr = ep.pubDate.toUTCString();
    
    return `
    <item>
      <title>${escapeXml(ep.title)}</title>
      <itunes:episodeType>full</itunes:episodeType>
      <itunes:author>Alex &amp; Sam</itunes:author>
      <itunes:subtitle>${escapeXml(ep.description)}</itunes:subtitle>
      <itunes:summary>${escapeXml(ep.description)}</itunes:summary>
      <description>${escapeXml(ep.description)}</description>
      <enclosure url="${fileUrl}" length="${ep.fileSize}" type="audio/mpeg" />
      <guid isPermaLink="false">${ep.filename}</guid>
      <pubDate>${pubDateStr}</pubDate>
      <itunes:explicit>no</itunes:explicit>
    </item>
    `.trim();
  }).join('\n');

  const fullXML = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:itunes="http://www.itunes.com/dtds/podcast-1.0.dtd" xmlns:content="http://purl.org/rss/1.0/modules/content/">
  <channel>
    <title>AudioDaily - Your Private Daily AI Briefing</title>
    <link>${baseUrl}</link>
    <language>en-us</language>
    <copyright>© 2026 AudioDaily</copyright>
    <itunes:author>AudioDaily</itunes:author>
    <itunes:summary>Your private, customized, daily educational and conversational news briefing.</itunes:summary>
    <description>Your private, customized, daily educational and conversational news briefing.</description>
    <itunes:owner>
      <itunes:name>AudioDaily Admin</itunes:name>
      <itunes:email>admin@audiodaily.local</itunes:email>
    </itunes:owner>
    <itunes:image href="https://images.unsplash.com/photo-1478737270239-2f02b77fc618?q=80&amp;w=600&amp;auto=format&amp;fit=crop" />
    <itunes:category text="Technology" />
    <itunes:explicit>no</itunes:explicit>
    ${itemsXML}
  </channel>
</rss>
`.trim();

  await fs.writeFile(outputPath, fullXML);
  console.log(`Podcast RSS feed successfully updated at: ${outputPath}`);
}

function escapeXml(unsafe: string): string {
  return unsafe.replace(/[<>&'"]/g, (c) => {
    switch (c) {
      case '<': return '&lt;';
      case '>': return '&gt;';
      case '&': return '&amp;';
      case '\'': return '&apos;';
      case '"': return '&quot;';
      default: return c;
    }
  });
}
