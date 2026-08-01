export const getApiKeyPool = (): string[] => {
  const env1 = (import.meta.env ? import.meta.env.VITE_GEMINI_API_KEY_1 : '') || '';
  const env2 = (import.meta.env ? import.meta.env.VITE_GEMINI_API_KEY_2 : '') || '';
  const env3 = (import.meta.env ? import.meta.env.VITE_GEMINI_API_KEY_3 : '') || '';
  const envDefault = (import.meta.env ? import.meta.env.VITE_GEMINI_API_KEY : '') || '';
  const localCustom = localStorage.getItem('macrotrack_key') || localStorage.getItem('cyberbulk_key') || '';

  const pool = [env1, env2, env3, envDefault, localCustom].filter(k => k && typeof k === 'string' && k.trim() !== '');
  return Array.from(new Set(pool));
};

export const getActiveKeyIndex = (): number => {
  const pool = getApiKeyPool();
  const saved = localStorage.getItem('macrotrack_key_index');
  if (saved !== null && !isNaN(Number(saved))) {
    const idx = Number(saved);
    if (idx >= 0 && idx < pool.length) return idx;
  }
  return 0;
};

export const rotateKeyIndex = (): number => {
  const pool = getApiKeyPool();
  if (pool.length === 0) return 0;
  const currentIdx = getActiveKeyIndex();
  const nextIdx = (currentIdx + 1) % pool.length;
  localStorage.setItem('macrotrack_key_index', String(nextIdx));
  return nextIdx;
};

export const getActiveApiKey = (): string => {
  const pool = getApiKeyPool();
  const idx = getActiveKeyIndex();
  return pool[idx] || pool[0] || '';
};

export const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export interface ResolvedFoodIntent {
  isLoggingIntent: boolean;
  logPayload?: {
    action: "LOG_MEAL";
    foodName: string;
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
    sugar: number;
  };
  confirmationText: string;
}

export interface DetectedFoodOption {
  foodName: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  sugar?: number;
  isLogged?: boolean;
}

export const resolveFoodContextAndIntent = (
  userPrompt: string,
  history: Array<{ role: string; text: string }> = []
): ResolvedFoodIntent => {
  const lower = userPrompt.toLowerCase().trim();
  const intentKeywords = [
    'track it', 'log it', 'add to meal history', 'add to my meal history',
    'log that', 'track that', 'record it', 'record that', 'log this', 'track this',
    'add it', 'save it', 'track meal', 'log meal', 'add meal'
  ];

  const isExplicitIntent = intentKeywords.some(kw => lower.includes(kw));
  const isDirectLogCommand = lower.startsWith('log ') || lower.startsWith('track ') || lower.startsWith('record ') || lower.startsWith('add ');

  if (!isExplicitIntent && !isDirectLogCommand) {
    return {
      isLoggingIntent: false,
      confirmationText: ''
    };
  }

  let detectedFoodName = "Protein Pancake";
  let calories = 350;
  let protein = 28;
  let carbs = 36;
  let fat = 10;
  let sugar = 4;

  const reversedHistory = [...history].reverse();
  for (const msg of reversedHistory) {
    const textLower = msg.text.toLowerCase();
    
    if (textLower.includes('pancake') || textLower.includes('waffle')) {
      detectedFoodName = "Protein Pancake";
      calories = 350; protein = 28; carbs = 36; fat = 10; sugar = 4;
      break;
    }
    if (textLower.includes('egg') || textLower.includes('omelet') || textLower.includes('scramble')) {
      detectedFoodName = "Scrambled Eggs & Toast";
      calories = 350; protein = 22; carbs = 28; fat = 16; sugar = 2;
      break;
    }
    if (textLower.includes('shake') || textLower.includes('whey') || textLower.includes('protein powder')) {
      detectedFoodName = "Whey Protein Shake";
      calories = 260; protein = 32; carbs = 14; fat = 5; sugar = 3;
      break;
    }
    if (textLower.includes('chicken') || textLower.includes('steak') || textLower.includes('beef') || textLower.includes('turkey')) {
      detectedFoodName = "Chicken Breast & Rice";
      calories = 450; protein = 48; carbs = 42; fat = 8; sugar = 1;
      break;
    }
    if (textLower.includes('rice') || textLower.includes('oat') || textLower.includes('potato') || textLower.includes('pasta')) {
      detectedFoodName = "Oatmeal Fuel";
      calories = 320; protein = 12; carbs = 54; fat = 6; sugar = 5;
      break;
    }
  }

  if (lower.includes('pancake') || lower.includes('waffle')) detectedFoodName = "Protein Pancake";
  else if (lower.includes('egg')) detectedFoodName = "Eggs & Toast";
  else if (lower.includes('shake')) detectedFoodName = "Protein Shake";
  else if (lower.includes('chicken')) detectedFoodName = "Chicken Breast";

  const confirmationText = `Logged 1x ${detectedFoodName} (${calories} kcal | ${protein}g P | ${carbs}g C | ${fat}g F) directly to your Nutrition Dashboard!`;

  return {
    isLoggingIntent: true,
    logPayload: {
      action: "LOG_MEAL",
      foodName: detectedFoodName,
      calories,
      protein,
      carbs,
      fat,
      sugar
    },
    confirmationText
  };
};

export const isAffirmativeReply = (text: string): boolean => {
  const clean = text.toLowerCase().trim().replace(/[^a-z0-9\s]/g, '');
  const affirmativeWords = [
    'yes', 'yeah', 'sure', 'please', 'do it', 'yep', 'yup', 'ok', 'okay',
    'yes please', 'sounds good', 'log it', 'do that', 'please log it', 'go ahead'
  ];
  return affirmativeWords.includes(clean);
};

export const extractFoodOptionFromText = (text: string): DetectedFoodOption | null => {
  if (!text) return null;
  
  const promptMatch = text.match(/(?:log this|track this|log|track)\s+\*?\*?([A-Za-z0-9\s&'-]+?)\*?\*?\s*\((?:approx\s*)?(\d+)\s*kcal\s*\|\s*(\d+)g\s*P\s*\|\s*(\d+)g\s*C\s*\|\s*(\d+)g\s*F\)/i);
  if (promptMatch) {
    return {
      foodName: promptMatch[1].trim(),
      calories: Number(promptMatch[2]),
      protein: Number(promptMatch[3]),
      carbs: Number(promptMatch[4]),
      fat: Number(promptMatch[5]),
      isLogged: false
    };
  }

  const lower = text.toLowerCase();
  const hasLogQuestion = lower.includes('would you like me to log') || lower.includes('like me to log') || lower.includes('shall i log') || lower.includes('log this');

  const calMatch = text.match(/(\d+)\s*(?:calories|kcal)/i);
  const protMatch = text.match(/(\d+)g?\s*(?:protein|g P)/i);
  const carbMatch = text.match(/(\d+)g?\s*(?:carbs|g C)/i);
  const fatMatch = text.match(/(\d+)g?\s*(?:fat|g F)/i);

  if (hasLogQuestion && calMatch && (protMatch || carbMatch || fatMatch)) {
    let foodName = "Logged Meal";
    if (lower.includes('pancake')) foodName = "Protein Pancake";
    else if (lower.includes('egg')) foodName = "Eggs & Toast";
    else if (lower.includes('shake')) foodName = "Protein Shake";
    else if (lower.includes('chicken')) foodName = "Chicken & Rice";
    else if (lower.includes('oat')) foodName = "Oatmeal";

    return {
      foodName,
      calories: Number(calMatch[1]),
      protein: protMatch ? Number(protMatch[1]) : 25,
      carbs: carbMatch ? Number(carbMatch[1]) : 30,
      fat: fatMatch ? Number(fatMatch[1]) : 10,
      isLogged: false
    };
  }

  return null;
};

export const generateFoodChatFallback = (userPrompt: string): string => {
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
};
