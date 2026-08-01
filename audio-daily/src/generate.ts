import * as fs from 'fs/promises';
import * as path from 'path';
import { fetchCustomContent } from './ingest.js';
import { generatePodcastScript, UserPreferences } from './script.js';
import { generatePodcastAudio } from './tts.js';
import { generateRSSFeed, EpisodeMetadata } from './feed.js';
import dotenv from 'dotenv';

dotenv.config();

const PORT = process.env.PORT || 3000;
const BASE_URL = process.env.BASE_URL || "http://localhost:" + PORT;

const PUBLIC_DIR = path.resolve('public');
export const EPISODES_DIR = path.join(PUBLIC_DIR, 'episodes');
const FEED_PATH = path.join(PUBLIC_DIR, 'feed.xml');

export async function ensureDirectories() {
  await fs.mkdir(PUBLIC_DIR, { recursive: true });
  await fs.mkdir(EPISODES_DIR, { recursive: true });
}

export interface GenerationOptions {
  urls?: string[];
  prompt?: string;
  preferences?: UserPreferences;
}

export async function runDailyGeneration(options: GenerationOptions = {}) {
  console.log('--- Starting Custom Audio Generation ---');
  await ensureDirectories();

  const urls = options.urls || [];
  const customPrompt = options.prompt || '';
  const prefs = options.preferences || { topics: [], tone: '', depth: '', hostDynamic: '' };

  const scrapedContent = await fetchCustomContent(urls);

  const { title, dialogue } = await generatePodcastScript(scrapedContent, customPrompt, prefs);

  if (!dialogue || dialogue.length === 0) {
     throw new Error("Failed to generate a valid script dialogue.");
  }

  const timestamp = Date.now();
  // Create a URL-safe, filename-safe title by stripping weird characters and replacing spaces with underscores
  const safeTitle = (title || 'Custom Podcast').replace(/[^a-zA-Z0-9\s]/g, '').trim().replace(/\s+/g, '_');
  
  // Format: Title_Goes_Here___TIMESTAMP.mp3
  const filename = `${safeTitle}___${timestamp}.mp3`;
  const audioOutputPath = path.join(EPISODES_DIR, filename);

  await generatePodcastAudio(dialogue, audioOutputPath);
  await rebuildRSSFeed();
  console.log('--- Custom Audio Generation Completed Successfully ---');
}

export async function rebuildRSSFeed() {
  await ensureDirectories();
  const files = await fs.readdir(EPISODES_DIR);
  const mp3Files = files.filter(file => file.endsWith('.mp3'));

  const episodes: EpisodeMetadata[] = [];

  for (const filename of mp3Files) {
    const filePath = path.join(EPISODES_DIR, filename);
    const stats = await fs.stat(filePath);
    
    let displayTitle = "Custom Podcast";
    let pubDate = stats.birthtime;

    // Support for the new format: Title___Timestamp.mp3
    if (filename.includes('___')) {
       const parts = filename.split('___');
       displayTitle = parts[0].replace(/_/g, ' ');
       const ts = parseInt(parts[1].replace('.mp3', ''), 10);
       if (!isNaN(ts)) {
           pubDate = new Date(ts);
       }
    } else {
       // Fallback for old formatting: briefing-YYYY-MM-DD-TIMESTAMP.mp3
       const parts = filename.replace('.mp3', '').split('-');
       const datePart = parts.length >= 4 ? parts[1] + '-' + parts[2] + '-' + parts[3] : parts[1];
       if (!isNaN(Date.parse(datePart))) {
           pubDate = new Date(datePart);
       }
    }

    episodes.push({
      filename,
      title: displayTitle,
      description: "Your custom conversational audio update.",
      pubDate,
      fileSize: stats.size
    });
  }

  episodes.sort((a, b) => b.pubDate.getTime() - a.pubDate.getTime());
  await generateRSSFeed(episodes, BASE_URL, FEED_PATH);
}
