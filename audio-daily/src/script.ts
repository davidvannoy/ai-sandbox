import { GoogleGenerativeAI } from "@google/generative-ai";
import dotenv from "dotenv";

dotenv.config();

export interface ScriptLine {
  speaker: "Alex" | "Sarah";
  text: string;
}

export interface PodcastScript {
  title: string;
  dialogue: ScriptLine[];
}

export interface UserPreferences {
  name: string;
  topics: string[];
  tone: string;
  depth: string;
  hostDynamic: string;
  allowExplicit: boolean;
}

export async function generatePodcastScript(content: string, customPrompt: string, prefs: UserPreferences): Promise<PodcastScript> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not defined in the environment variables. Please add it to your .env file.");
  }

  const genAI = new GoogleGenerativeAI(apiKey);
  
  const userName = prefs.name || "our listener";
  
  const cursingInstruction = prefs.allowExplicit 
    ? "EXPLICIT LANGUAGE ENABLED: The hosts MUST use explicit language and curse words (e.g., f*ck, sh*t, damn) naturally throughout the conversation, just like real adults talking casually. Do not censor it." 
    : "STRICT CLEAN LANGUAGE: Keep the conversation entirely PG. Do not use any curse words.";

  const systemInstruction = `You are the lead scriptwriter for a customized, personal podcast.
The podcast is hosted by two AI voices: Alex (warm, narrative, experienced male) and Sarah (curious, modern, highly expressive and funny female).

CRITICAL INSTRUCTIONS FOR THIS EPISODE:
1. THE LISTENER: This podcast is being custom-generated for a specific person named ${userName}. The hosts MUST greet ${userName} by name at the beginning of the show, and occasionally reference them directly.
2. EPISODE FORMAT: Write a highly detailed, engaging script. Explore tangents, debate points, tell funny anecdotes. Aim for 20-40 lines of dialogue.
3. EXTREME HUMAN REALISM: The hosts MUST sound incredibly human and conversational.
   - Use filler words frequently and naturally ("Um,", "Uh,", "Like,", "I mean,", "You know,").
   - Include hesitations, stuttering, and self-corrections (e.g., "I think... I mean, I'm pretty sure that...", "Wait, no, that's not right...").
   - Use ellipses ("...") extensively for natural conversational pauses, trailing off, or taking a breath.
   - Write out laughter naturally ("Haha!", "Hehe", "Oh man").
   - Hosts should occasionally interrupt or speak over each other slightly by finishing each other's sentences or agreeing mid-sentence (e.g., "Right, right, exactly.").
4. ${cursingInstruction}

USER PROFILE & PREFERENCES:
- Core Interests: ${prefs.topics.join(", ") || "General News"}
- Preferred Tone: Highly conversational, funny, joking, and heavily bantering.
- Dive Level: Deep dive with tangents.

The output MUST be a valid JSON object containing two keys: "title" (a snappy, catchy 3-7 word title based on the topics discussed) and "dialogue" (the array of script lines).
Format exactly like this, returning ONLY JSON:
{
  "title": "AI's Next Big Leap and Gym Gains",
  "dialogue": [
    {"speaker": "Alex", "text": "Welcome to your custom daily briefing, ${userName}! Um, I'm Alex."}, 
    {"speaker": "Sarah", "text": "Haha, and I'm Sarah! Today we're diving into some wild stuff, you know?"}
  ]
}`;

  const userInstruction = `
USER'S CUSTOM INSTRUCTIONS FOR THIS EPISODE:
${customPrompt || "Please give me a very long, deep, and funny update based on my core interests."}

SOURCE MATERIAL (Web scraped content to discuss):
${content || "No specific web links provided. Please create a compelling, highly detailed discussion based solely on the User Profile and Custom Instructions."}

Write the JSON script now. Remember: Make it VERY engaging, address ${userName} by name, sound extremely human, full of pauses (...), and very funny. Do not include markdown code block syntax (like \`\`\`json) in your response, just return the raw JSON object.`;

  console.log("Sending prompt to Gemini...");

  const modelsToTry = [
    "gemini-2.5-flash",
    "gemini-2.0-flash", 
    "gemini-flash-latest"
  ];
  
  let responseText = "";
  let lastError = null;

  for (const modelName of modelsToTry) {
    try {
      console.log(`Trying model: ${modelName}`);
      
      const modelOpts: any = { model: modelName };
      modelOpts.generationConfig = { responseMimeType: "application/json" };
      
      const model = genAI.getGenerativeModel(modelOpts);
      const result = await model.generateContent(systemInstruction + "\n\n" + userInstruction);
      responseText = result.response.text();
      console.log(`Successfully generated content using ${modelName}`);
      break; 
    } catch (error: any) {
      console.warn(`Model ${modelName} failed:`, error.message);
      lastError = error;
    }
  }

  if (!responseText) {
    console.error("All model generation attempts failed. Last error:", lastError);
    throw lastError || new Error("Failed to generate content from Gemini API.");
  }

  try {
    let rawJson = responseText.trim();
    if (rawJson.startsWith('```json')) {
       rawJson = rawJson.replace(/^```json\s*/, '');
    }
    if (rawJson.startsWith('```')) {
       rawJson = rawJson.replace(/^```\s*/, '');
    }
    if (rawJson.endsWith('```')) {
       rawJson = rawJson.replace(/```$/, '');
    }
    
    const scriptObj: PodcastScript = JSON.parse(rawJson);
    console.log(`Generated script titled "${scriptObj.title}" with ${scriptObj.dialogue.length} lines of dialogue.`);
    return scriptObj;
  } catch (e) {
    console.error("Failed to parse Gemini response as JSON. Raw response:", responseText);
    throw new Error("Failed to parse Gemini response as JSON. The AI did not return a valid object.");
  }
}
