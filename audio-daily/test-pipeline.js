import { GoogleGenerativeAI } from "@google/generative-ai";
import { EdgeTTS } from "edge-tts-universal";
import dotenv from "dotenv";

dotenv.config();

async function testPipeline() {
  console.log("--- Testing Gemini ---");
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error("No API key");
  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash", generationConfig: { responseMimeType: "application/json" } });
  
  try {
    const res = await model.generateContent('{"test": "hello"} - just return this exact json back');
    console.log("Gemini Success! Output:", res.response.text());
  } catch(e) {
    console.error("Gemini failed:", e);
  }

  console.log("--- Testing Edge-TTS ---");
  try {
    const tts = new EdgeTTS("Testing audio generation.", "en-US-AndrewNeural");
    // Let's inspect what synthesize() actually returns
    const result = await tts.synthesize();
    console.log("TTS Synthesize result keys:", Object.keys(result));
    
    // Let's see if we can get a buffer
    // edge-tts-universal normally returns a NodeJS.ReadableStream or an ArrayBuffer?
    // Looking at common issues, it might return a Blob or something else if not in a browser.
  } catch (e) {
    console.error("Edge-TTS failed:", e);
  }
}

testPipeline();
