import * as fs from 'fs/promises';
import * as path from 'path';
import * as http from 'http';
import dotenv from 'dotenv';
import { fetchDailyNews } from './ingest.js';
import { generatePodcastScript } from './script.js';
import { generatePodcastAudio } from './tts.js';
import { generateRSSFeed, EpisodeMetadata } from './feed.js';

dotenv.config();

const PORT = process.env.PORT || 3000;
const BASE_URL = process.env.BASE_URL || `http://localhost:${PORT}`;

// Paths
const PUBLIC_DIR = path.resolve('public');
const EPISODES_DIR = path.join(PUBLIC_DIR, 'episodes');
const FEED_PATH = path.join(PUBLIC_DIR, 'feed.xml');

async function ensureDirectories() {
  await fs.mkdir(PUBLIC_DIR, { recursive: true });
  await fs.mkdir(EPISODES_DIR, { recursive: true });
}

async function runDailyGeneration() {
  console.log('--- Starting Daily Audio Generation ---');
  await ensureDirectories();

  // 1. Fetch News
  const newsItems = await fetchDailyNews();
  if (newsItems.length === 0) {
    console.log('No news articles retrieved. Skipping generation.');
    return;
  }

  // 2. Generate script with Gemini
  let script;
  try {
    script = await generatePodcastScript(newsItems);
  } catch (error) {
    console.error('Failed to generate script:', error);
    return;
  }

  // 3. Generate Audio File
  const dateStr = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
  const filename = `briefing-${dateStr}.mp3`;
  const audioOutputPath = path.join(EPISODES_DIR, filename);

  try {
    await generatePodcastAudio(script, audioOutputPath);
  } catch (error) {
    console.error('Audio generation failed:', error);
    return;
  }

  // 4. Update RSS Feed
  await rebuildRSSFeed();
  console.log('--- Daily Audio Generation Completed Successfully ---');
}

async function rebuildRSSFeed() {
  await ensureDirectories();
  const files = await fs.readdir(EPISODES_DIR);
  const mp3Files = files.filter(file => file.endsWith('.mp3'));

  const episodes: EpisodeMetadata[] = [];

  for (const filename of mp3Files) {
    const filePath = path.join(EPISODES_DIR, filename);
    const stats = await fs.stat(filePath);
    
    // Parse date from filename e.g. briefing-2026-06-28.mp3
    const datePart = filename.replace('briefing-', '').replace('.mp3', '');
    const pubDate = isNaN(Date.parse(datePart)) ? stats.birthtime : new Date(datePart);

    episodes.push({
      filename,
      title: `Daily Tech Briefing - ${datePart}`,
      description: `Your custom conversational audio update for ${datePart}. Curated from top news feeds and synthesized with realistic educational voices.`,
      pubDate,
      fileSize: stats.size
    });
  }

  // Sort newest first
  episodes.sort((a, b) => b.pubDate.getTime() - a.pubDate.getTime());

  await generateRSSFeed(episodes, BASE_URL, FEED_PATH);
}

// Simple, zero-dependency static file server to host the feed and MP3s
function startServer() {
  const server = http.createServer(async (req, res) => {
    console.log(`[HTTP] ${req.method} ${req.url}`);
    
    const reqUrl = req.url || '';
    let filePath = '';

    if (reqUrl === '/' || reqUrl === '/feed.xml') {
      filePath = FEED_PATH;
    } else if (reqUrl.startsWith('/episodes/')) {
      const filename = path.basename(reqUrl);
      filePath = path.join(EPISODES_DIR, filename);
    }

    if (!filePath) {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      res.end('404 Not Found');
      return;
    }

    try {
      const stats = await fs.stat(filePath);
      if (!stats.isFile()) {
        res.writeHead(404, { 'Content-Type': 'text/plain' });
        res.end('404 Not Found');
        return;
      }

      // Determine content-type
      let contentType = 'application/octet-stream';
      if (filePath.endsWith('.xml')) contentType = 'application/rss+xml; charset=utf-8';
      else if (filePath.endsWith('.mp3')) contentType = 'audio/mpeg';

      // Support Range request for seamless podcast scrubbing
      const range = req.headers.range;
      if (range) {
        const parts = range.replace(/bytes=/, "").split("-");
        const start = parseInt(parts[0], 10);
        const end = parts[1] ? parseInt(parts[1], 10) : stats.size - 1;
        const chunksize = (end - start) + 1;
        
        const fileHandle = await fs.open(filePath, 'r');
        const buffer = Buffer.alloc(chunksize);
        await fileHandle.read(buffer, 0, chunksize, start);
        await fileHandle.close();

        res.writeHead(206, {
          'Content-Range': `bytes ${start}-${end}/${stats.size}`,
          'Accept-Ranges': 'bytes',
          'Content-Length': chunksize,
          'Content-Type': contentType,
        });
        res.end(buffer);
      } else {
        const data = await fs.readFile(filePath);
        res.writeHead(200, {
          'Content-Type': contentType,
          'Content-Length': stats.size,
          'Accept-Ranges': 'bytes'
        });
        res.end(data);
      }
    } catch (error) {
      console.error(`Error serving file: ${filePath}`, error);
      res.writeHead(500, { 'Content-Type': 'text/plain' });
      res.end('500 Internal Server Error');
    }
  });

  server.listen(PORT, () => {
    console.log(`\n🎙️  AudioDaily Server is running at: ${BASE_URL}`);
    console.log(`👉 Feed URL: ${BASE_URL}/feed.xml`);
    console.log(`Subscribe directly using Apple Podcasts, Overcast, or your favorite client!`);
    console.log(`Press Ctrl+C to stop the server.\n`);
  });
}

async function main() {
  await ensureDirectories();
  
  // Rebuild the RSS feed on startup so any existing local episodes are registered
  await rebuildRSSFeed();

  // Check if a generation run is requested
  const runGen = process.argv.includes('--generate') || process.argv.includes('-g');
  
  if (runGen) {
    try {
      await runDailyGeneration();
    } catch (err) {
      console.error('Error during automatic generation:', err);
    }
  } else {
    console.log('Starting server. Run with "--generate" to trigger a news crawl and new audio synthesis.');
  }

  startServer();
}

main().catch(err => {
  console.error('Startup failed:', err);
});
