import { EdgeTTS } from "edge-tts-universal";
import { ScriptLine } from "./script.js";
import * as fs from "fs/promises";
import * as path from "path";

const VOICES: Record<string, string> = {
  Alex: "en-US-GuyNeural",
  Sarah: "en-US-AriaNeural"
};

export async function generatePodcastAudio(script: ScriptLine[], outputPath: string): Promise<void> {
  console.log(`Starting audio generation for ${script.length} dialogue lines sequentially to avoid rate limits...`);

  try {
    const validBuffers: Buffer[] = [];

    // Process sequentially to prevent Microsoft Edge TTS WebSocket rate limits (No audio received errors)
    for (let index = 0; index < script.length; index++) {
      const line = script[index];
      
      // Clean up text that might break SSML or TTS
      const cleanText = line.text.replace(/[<>]/g, '');
      if (!cleanText.trim()) continue;

      const voice = VOICES[line.speaker] || VOICES.Alex;
      
      try {
        const tts = new EdgeTTS(cleanText, voice);
        const result = await tts.synthesize();
        
        const arrayBuffer = await result.audio.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);
        
        if (buffer.length > 0) {
          validBuffers.push(buffer);
          console.log(`[Line ${index + 1}/${script.length}] Synthesized speech for ${line.speaker}.`);
        }
      } catch (error) {
        console.error(`Error synthesizing line ${index + 1} for ${line.speaker}:`, error);
        throw error;
      }
      
      // Small delay between requests to be extra safe
      await new Promise(resolve => setTimeout(resolve, 300));
    }

    if (validBuffers.length === 0) {
      throw new Error("All audio synthesis attempts failed; no audio buffers to stitch.");
    }

    console.log("Stitching dialogue audio buffers...");
    const combinedBuffer = Buffer.concat(validBuffers);

    const dir = path.dirname(outputPath);
    await fs.mkdir(dir, { recursive: true });
    await fs.writeFile(outputPath, combinedBuffer);

    console.log("Podcast audio successfully generated and written to: " + outputPath);
  } catch (error) {
    console.error("Failed to generate podcast audio:", error);
    throw error;
  }
}
