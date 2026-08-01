import { GoogleGenerativeAI } from "@google/generative-ai";
import dotenv from "dotenv";
import fetch from "node-fetch";

dotenv.config();

const apiKey = process.env.GEMINI_API_KEY;

async function run() {
  if (!apiKey) {
    console.log("No API key");
    return;
  }
  try {
    const response = await fetch("https://generativelanguage.googleapis.com/v1beta/models?key=" + apiKey);
    const data = await response.json();
    console.log("Available models:");
    if (data.models) {
        data.models.forEach(m => console.log(m.name, " - supported methods:", m.supportedGenerationMethods));
    } else {
        console.log("Response:", data);
    }
  } catch(e) {
    console.log("Failed to list models:", e);
  }
}
run();
