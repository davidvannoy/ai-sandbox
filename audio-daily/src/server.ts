import express from 'express';
import cors from 'cors';
import * as path from 'path';
import * as fs from 'fs/promises';
import { runDailyGeneration, rebuildRSSFeed, EPISODES_DIR } from './generate.js';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Serve static files from the public directory (for mp3s)
app.use('/public', express.static(path.resolve('public')));

app.post('/api/generate', async (req, res) => {
  try {
    const { urls, prompt, preferences } = req.body;
    await runDailyGeneration({ urls, prompt, preferences });
    res.json({ success: true, message: 'Generation complete' });
  } catch (error: any) {
    console.error('Generation error:', error);
    res.status(500).json({ success: false, error: error.message || 'Unknown error occurred during generation' });
  }
});

app.get('/api/episodes', async (req, res) => {
  try {
    const files = await fs.readdir(EPISODES_DIR);
    const mp3Files = files.filter(file => file.endsWith('.mp3'));
    
    const episodes = await Promise.all(mp3Files.map(async (filename) => {
      const filePath = path.join(EPISODES_DIR, filename);
      const stats = await fs.stat(filePath);
      
      let displayTitle = "Podcast Episode";
      let dateStr = "Unknown Date";
      let timestampForSorting = stats.birthtime.getTime();

      // Support for new format: Title___Timestamp.mp3
      if (filename.includes('___')) {
         const parts = filename.split('___');
         displayTitle = parts[0].replace(/_/g, ' ');
         const ts = parseInt(parts[1].replace('.mp3', ''), 10);
         if (!isNaN(ts)) {
             dateStr = new Date(ts).toLocaleDateString();
             timestampForSorting = ts;
         }
      } else {
         // Fallback for old formatting: briefing-YYYY-MM-DD-TIMESTAMP.mp3
         const parts = filename.replace('.mp3', '').split('-');
         const datePart = parts.length >= 4 ? parts[1] + '-' + parts[2] + '-' + parts[3] : parts[1] || 'Unknown Date';
         displayTitle = "Podcast Episode - " + datePart;
         dateStr = datePart;
      }
      
      return {
        id: filename,
        title: displayTitle,
        url: "/public/episodes/" + filename,
        date: dateStr,
        size: stats.size,
        _sortTs: timestampForSorting
      };
    }));
    
    // Sort by newest first based on the actual timestamp
    episodes.sort((a, b) => b._sortTs - a._sortTs);
    
    // Clean up internal sort property before sending to client
    const cleanEpisodes = episodes.map(ep => {
      const { _sortTs, ...rest } = ep;
      return rest;
    });

    res.json(cleanEpisodes);
  } catch (error: any) {
    if (error.code === 'ENOENT') {
       res.json([]);
    } else {
       res.status(500).json({ error: 'Failed to fetch episodes' });
    }
  }
});

app.listen(PORT, () => {
  console.log("API Server running on port " + PORT);
});
