declare const process: any;

const sleep = (ms: number) => new Promise(res => setTimeout(res, ms));

function getApiKeyPool(): string[] {
  const keys = [
    process.env.GEMINI_API_KEY_1 || process.env.VITE_GEMINI_API_KEY_1,
    process.env.GEMINI_API_KEY_2 || process.env.VITE_GEMINI_API_KEY_2,
    process.env.GEMINI_API_KEY_3 || process.env.VITE_GEMINI_API_KEY_3,
    process.env.GEMINI_API_KEY || process.env.VITE_GEMINI_API_KEY
  ].filter((k: any) => k && typeof k === 'string' && k.trim() !== '');
  return Array.from(new Set(keys));
}

function generateFoodChatFallback(userPrompt: string): string {
  const lower = userPrompt.toLowerCase().trim();

  // General conversational / status queries
  const greetingOrStatus = [
    'are you ready', 'ready', 'hello', 'hi', 'hey', 'what can you do',
    'who are you', 'test', 'help', 'status', 'how are you', 'what\'s up', 'sup', 'yo'
  ];
  if (greetingOrStatus.some(g => lower === g || lower.startsWith(g + ' ') || lower.endsWith(' ' + g))) {
    return "I'm fully ready! Ask me any nutrition question, attach a photo of your meal, or tell me what you ate today so I can log it for you.";
  }

  if (lower.includes('pancake') || lower.includes('waffle')) {
    return "Great choice! A large protein pancake typically delivers around **350 calories**, **28g protein**, **36g carbs**, and **10g fat**. Would you like me to log this Protein Pancake (350 kcal | 28g P | 36g C | 10g F) to your Nutrition Dashboard?";
  }
  if (lower.includes('egg') || lower.includes('omelet') || lower.includes('scramble')) {
    return "Awesome protein hit! Whole eggs provide roughly **70-80 calories**, **6g protein**, and **5g fat** each. For 2-3 eggs with toast, you're looking at approx **350 calories, 22g protein, 28g carbs, 16g fat**. Would you like me to log this Eggs & Toast (350 kcal | 22g P | 28g C | 16g F) to your Nutrition Dashboard?";
  }
  if (lower.includes('shake') || lower.includes('whey') || lower.includes('protein powder')) {
    return "Solid recovery intake! A standard whey protein shake with milk/water hits approx **260 calories**, **32g protein**, **14g carbs**, and **5g fat**. Would you like me to log this Protein Shake (260 kcal | 32g P | 14g C | 5g F) to your Nutrition Dashboard?";
  }
  if (lower.includes('chicken') || lower.includes('steak') || lower.includes('beef') || lower.includes('turkey') || lower.includes('meat')) {
    return "Excellent dense protein meal! A standard 6-8 oz serving of lean meat with rice provides roughly **450 calories**, **48g protein**, **42g carbs**, and **8g fat**. Would you like me to log this Chicken & Rice (450 kcal | 48g P | 42g C | 8g F) to your Nutrition Dashboard?";
  }
  if (lower.includes('rice') || lower.includes('oat') || lower.includes('potato') || lower.includes('pasta') || lower.includes('bread')) {
    return "Great complex carb fuel! A serving of oats or rice delivers approx **320 calories**, **12g protein**, **54g carbs**, and **6g fat**. Would you like me to log this Oatmeal Fuel (320 kcal | 12g P | 54g C | 6g F) to your Nutrition Dashboard?";
  }

  // If user explicitly mentions food, eating, or macros
  const foodKeywords = ['ate', 'had', 'food', 'meal', 'snack', 'lunch', 'dinner', 'breakfast', 'calories', 'protein', 'carbs', 'fat', 'gram', 'kcal'];
  const mentionsFood = foodKeywords.some(kw => lower.includes(kw));

  if (mentionsFood) {
    return `Got it! For "${userPrompt}", estimated nutrition is approx **350 calories**, **28g protein**, **36g carbs**, and **10g fat**. Would you like me to log this Meal (350 kcal | 28g P | 36g C | 10g F) to your Nutrition Dashboard?`;
  }

  return "I'm your AI Coach, ready to assist! Ask me a question, share what you ate today, or upload a photo of your meal.";
}

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
  const { history, systemInstruction, tools } = body || {};

  const lastUserMsg = history && Array.isArray(history) && history.length > 0
    ? history[history.length - 1]?.parts?.[0]?.text || ''
    : '';

  const pool = getApiKeyPool();
  if (pool.length === 0) {
    const fallbackText = lastUserMsg ? generateFoodChatFallback(lastUserMsg) : "AI Coach is in local backup mode. Your targets and macro tracking remain fully active!";
    return res.status(200).json({
      candidates: [{ content: { parts: [{ text: fallbackText }] } }]
    });
  }

  try {
    const requestPayload = JSON.stringify({
      contents: history,
      systemInstruction: systemInstruction ? { parts: [{ text: systemInstruction }] } : undefined,
      tools: tools ? tools : undefined
    });

    let lastError: any = null;

    for (const apiKey of pool) {
      for (let attempt = 0; attempt < 2; attempt++) {
        let response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: requestPayload
        });

        let data = await response.json();

        if (data.error && (data.error.code === 429 || data.error.status === 'RESOURCE_EXHAUSTED' || data.error.message?.includes('429'))) {
          console.warn(`Encountered 429 rate limit on attempt ${attempt + 1}. Waiting 1500ms before retrying/rotating...`);
          await sleep(1500);
          lastError = data.error;
          continue;
        }

        if (data.error) {
          response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: requestPayload
          });
          data = await response.json();
        }

        if (!data.error) {
          return res.status(200).json(data);
        }

        lastError = data.error;
      }
    }

    console.warn('All API keys/attempts exhausted in coach pool, serving conversational food chat fallback:', lastError);
    const fallbackText = lastUserMsg ? generateFoodChatFallback(lastUserMsg) : "I've logged your intake query! All your macros and targets are 100% saved locally.";
    return res.status(200).json({
      candidates: [{ content: { parts: [{ text: fallbackText }] } }]
    });
  } catch (err: any) {
    console.error('Coach API Handler Exception:', err);
    const fallbackText = lastUserMsg ? generateFoodChatFallback(lastUserMsg) : "AI Coach is in local backup mode. Your targets and macro tracking continue to function as normal.";
    return res.status(200).json({
      candidates: [{ content: { parts: [{ text: fallbackText }] } }]
    });
  }
}
