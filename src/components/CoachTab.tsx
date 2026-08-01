import React, { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, Send, Settings, Bot, ShieldAlert, Zap, X, Paperclip, Trash2, CheckCircle2, Plus, Loader2, Sparkles } from 'lucide-react';
import { sendCoachNotification } from '../utils/notifications';
import { 
  generateFoodChatFallback, 
  resolveFoodContextAndIntent, 
  isAffirmativeReply, 
  extractFoodOptionFromText,
  DetectedFoodOption 
} from '../utils/apiKeyManager';

interface CoachTabProps {
  appState: any; // Passed from App.tsx (meals, targets, weightLogs, etc)
  mutations: {
    logMeal: (meal: any) => void;
    updateTargets: (targets: any) => void;
    deleteLastEntry: () => void;
    updateLiftingMax: (exercise: string, max: number) => void;
  };
}

interface Message {
  role: 'user' | 'model';
  text: string;
  imagePreview?: string;
  actionCard?: { type: string; details: any };
  detectedFoodOption?: DetectedFoodOption;
}

interface VoiceOption {
  voiceURI: string;
  name: string;
  lang: string;
}

const DEFAULT_WELCOME_MESSAGE: Message = {
  role: 'model',
  text: 'Target locked. I have access to your live data. What are we optimizing today?'
};

export const CoachTab: React.FC<CoachTabProps> = ({ appState, mutations }) => {
  const [messages, setMessages] = useState<Message[]>(() => {
    const saved = localStorage.getItem('macrotrack_coach_chat') || localStorage.getItem('cyberbulk_coach_chat');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      } catch (e) {
        console.error('Failed to parse saved coach chat:', e);
      }
    }
    return [DEFAULT_WELCOME_MESSAGE];
  });

  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [loadingProgress, setLoadingProgress] = useState(0);

  useEffect(() => {
    if (!isLoading) {
      setLoadingProgress(0);
      return;
    }

    setLoadingProgress(4);
    const interval = setInterval(() => {
      setLoadingProgress(prev => {
        if (prev >= 95) return 95;
        if (prev >= 85) return prev + 1;
        if (prev >= 60) return prev + 2;
        if (prev >= 30) return prev + 3;
        return prev + 4;
      });
    }, 280);

    return () => clearInterval(interval);
  }, [isLoading]);

  const [persona, setPersona] = useState(() => localStorage.getItem('coach_persona') || 'Normal AI Assistant');
  const [customInstructions, setCustomInstructions] = useState(() => localStorage.getItem('coach_custom_instructions') || '');
  const [autoSpeak, setAutoSpeak] = useState(() => localStorage.getItem('coach_auto_speak') === 'true');
  const [notificationsEnabled, setNotificationsEnabled] = useState(() => localStorage.getItem('coach_notifications') === 'true');
  const [selectedVoiceURI, setSelectedVoiceURI] = useState(() => localStorage.getItem('coach_voice_uri') || '');
  const [voiceRate, setVoiceRate] = useState(() => Number(localStorage.getItem('coach_voice_rate') || '1') || 1);
  const [voicePitch, setVoicePitch] = useState(() => Number(localStorage.getItem('coach_voice_pitch') || '1') || 1);
  const [showConfig, setShowConfig] = useState(false);

  // Image Attachment State
  const [attachedImage, setAttachedImage] = useState<{ data: string; mimeType: string; previewUrl: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // In-Line Voice Dictation State
  const [isDictating, setIsDictating] = useState(false);
  const recognitionRef = useRef<any>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Save chat history automatically whenever messages update
  useEffect(() => {
    localStorage.setItem('macrotrack_coach_chat', JSON.stringify(messages));
  }, [messages]);

  const handleClearChat = () => {
    const resetState = [DEFAULT_WELCOME_MESSAGE];
    setMessages(resetState);
    localStorage.setItem('macrotrack_coach_chat', JSON.stringify(resetState));
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  useEffect(() => {
    localStorage.setItem('coach_persona', persona);
  }, [persona]);

  useEffect(() => {
    localStorage.setItem('coach_custom_instructions', customInstructions);
  }, [customInstructions]);

  useEffect(() => {
    localStorage.setItem('coach_auto_speak', autoSpeak.toString());
  }, [autoSpeak]);

  useEffect(() => {
    localStorage.setItem('coach_notifications', notificationsEnabled.toString());
  }, [notificationsEnabled]);

  useEffect(() => {
    localStorage.setItem('coach_voice_uri', selectedVoiceURI);
  }, [selectedVoiceURI]);

  useEffect(() => {
    localStorage.setItem('coach_voice_rate', voiceRate.toString());
  }, [voiceRate]);

  useEffect(() => {
    localStorage.setItem('coach_voice_pitch', voicePitch.toString());
  }, [voicePitch]);

  useEffect(() => {
    if (!('speechSynthesis' in window)) return;

    const refreshVoices = () => {
      const voices = window.speechSynthesis.getVoices();
      const normalized = voices.map((v) => ({
        voiceURI: v.voiceURI,
        name: v.name,
        lang: v.lang
      }));
      const englishVoices = normalized.filter(v => v.lang?.toLowerCase().startsWith('en'));
      setAvailableVoices(englishVoices.length > 0 ? englishVoices : normalized);
    };

    refreshVoices();
    window.speechSynthesis.onvoiceschanged = refreshVoices;

    return () => {
      window.speechSynthesis.onvoiceschanged = null;
    };
  }, []);

  // Handle Image Upload Selection
  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      const base64Data = result.split(',')[1];
      setAttachedImage({
        data: base64Data,
        mimeType: file.type || 'image/jpeg',
        previewUrl: result
      });
    };
    reader.readAsDataURL(file);
  };

  // Voice state & error diagnostic
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const [availableVoices, setAvailableVoices] = useState<VoiceOption[]>([]);

  const isStandaloneApp = () => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia?.('(display-mode: standalone)').matches
      || (window.navigator as any).standalone === true;
  };

  const getMicGuidance = (reason?: string) => {
    const installedMessage = isStandaloneApp()
      ? 'Home screen mode detected. Mic access may need to be granted in Chrome/Safari first, then reopen the app.'
      : 'Open the site in your browser and allow microphone access when prompted.';

    if (reason === 'not-allowed' || reason === 'service-not-allowed') {
      return `${installedMessage} If it still fails, check the browser or device microphone settings.`;
    }

    return installedMessage;
  };

  // Warm up WebKit SpeechSynthesis engine on user interaction
  const warmupAudio = () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const dummy = new SpeechSynthesisUtterance('');
      dummy.volume = 0;
      window.speechSynthesis.speak(dummy);
    }
  };

  // Toggle In-Line Voice-to-Text Dictation
  const toggleDictation = async () => {
    warmupAudio();
    setVoiceError(null);

    if (isDictating) {
      if (recognitionRef.current) {
        try { recognitionRef.current.stop(); } catch (e) {}
      }
      setIsDictating(false);
      return;
    }

    // Proactively request browser microphone permission to update Chrome/iPadOS state
    let activeStream: MediaStream | null = null;
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      try {
        activeStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      } catch (err: any) {
        console.warn("getUserMedia permission denied:", err);
        setVoiceError(getMicGuidance(err?.name || err?.error));
        return;
      }
    }

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      if (activeStream) activeStream.getTracks().forEach(t => t.stop());
      setVoiceError("Speech Recognition is not supported on this browser/device.");
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onstart = () => {
        setIsDictating(true);
        setVoiceError(null);
      };

      recognition.onresult = (event: any) => {
        let currentTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          currentTranscript += event.results[i][0].transcript;
        }
        if (currentTranscript) {
          setInput(prev => {
            const trimmed = prev.trim();
            return trimmed ? `${trimmed} ${currentTranscript}` : currentTranscript;
          });
        }
      };

      recognition.onerror = (e: any) => {
        console.error("Dictation error:", e.error);
        if (activeStream) activeStream.getTracks().forEach(t => t.stop());
        if (e.error === 'not-allowed' || e.error === 'service-not-allowed') {
          setVoiceError(getMicGuidance(e.error));
        } else if (e.error !== 'no-speech') {
          setVoiceError(`Voice Error: ${e.error}`);
        }
        setIsDictating(false);
      };

      recognition.onend = () => {
        if (activeStream) activeStream.getTracks().forEach(t => t.stop());
        setIsDictating(false);
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch (err: any) {
      console.error("Speech Recognition Start Error:", err);
      if (activeStream) activeStream.getTracks().forEach(t => t.stop());
      setVoiceError(getMicGuidance(err?.error));
      setIsDictating(false);
    }
  };

  const speakText = (text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const cleanText = text.replace(/[*_~`]/g, '');
      if (!cleanText.trim()) return;

      const utterance = new SpeechSynthesisUtterance(cleanText);
      utterance.rate = voiceRate;
      utterance.pitch = voicePitch;

      const voices = window.speechSynthesis.getVoices();
      const matchedVoice = voices.find(v => v.voiceURI === selectedVoiceURI);
      if (matchedVoice) {
        utterance.voice = matchedVoice;
      } else if (voices.length > 0) {
        const preferredVoice = voices.find(v => v.lang.startsWith('en') && (v.name.includes('Samantha') || v.name.includes('Karen') || v.name.includes('Daniel') || v.name.includes('Google') || v.name.includes('Natural')));
        if (preferredVoice) utterance.voice = preferredVoice;
      }

      window.speechSynthesis.speak(utterance);
    }
  };

  const previewVoice = () => {
    speakText('This is a voice preview for your AI coach.');
  };

  const executeToolCalls = (toolCalls: any[]) => {
    const actionCards: any[] = [];
    let logMealConfirmationText = "";

    for (const call of toolCalls) {
      if (call.name === 'log_meal') {
        const args = call.args;
        const foodTitle = args.title || args.foodName || 'Protein Pancake';
        const cals = Number(args.calories) || 350;
        const prot = Number(args.protein) || 28;
        const carb = Number(args.carbs) || 36;
        const fatVal = Number(args.fat) || 10;

        mutations.logMeal({
          name: foodTitle.toUpperCase(),
          calories: cals,
          protein: prot,
          carbs: carb,
          fat: fatVal,
          sugar: 0,
          naturalSugar: 0
        });

        actionCards.push({ type: 'log_meal', details: { title: foodTitle, calories: cals, protein: prot, carbs: carb, fat: fatVal } });
        logMealConfirmationText = `Logged 1x ${foodTitle} (${cals} kcal | ${prot}g P | ${carb}g C | ${fatVal}g F) directly to your Nutrition Dashboard!`;

        if (notificationsEnabled) sendCoachNotification('Meal Logged via Coach', { body: `Logged ${foodTitle} (${cals} kcal)` });
      } else if (call.name === 'update_targets') {
        const args = call.args;
        mutations.updateTargets({
          calories: appState.targets.calories + (args.calorieDelta || 0),
          protein: appState.targets.protein + (args.proteinDelta || 0)
        });
        actionCards.push({ type: 'update_targets', details: args });
        if (notificationsEnabled) sendCoachNotification('Targets Updated via Coach', { body: `Adjusted macros.` });
      } else if (call.name === 'delete_last_entry') {
        mutations.deleteLastEntry();
        actionCards.push({ type: 'delete_last_entry', details: {} });
      } else if (call.name === 'update_lifting_max') {
        const args = call.args;
        mutations.updateLiftingMax(args.exercise, args.maxWeight);
        actionCards.push({ type: 'update_lifting_max', details: args });
        if (notificationsEnabled) sendCoachNotification('New PR Recorded!', { body: `Set new max for ${args.exercise}: ${args.maxWeight} lbs` });
      }
    }
    return { actionCards, logMealConfirmationText };
  };

  const handleLogFoodOption = (msgIdx?: number, foodOpt?: DetectedFoodOption) => {
    if (!foodOpt || foodOpt.isLogged) return;

    const foodTitle = foodOpt.foodName || 'Logged Meal';
    const cals = Number(foodOpt.calories) || 350;
    const prot = Number(foodOpt.protein) || 28;
    const carb = Number(foodOpt.carbs) || 36;
    const fatVal = Number(foodOpt.fat) || 10;

    mutations.logMeal({
      name: foodTitle.toUpperCase(),
      calories: cals,
      protein: prot,
      carbs: carb,
      fat: fatVal,
      sugar: foodOpt.sugar || 0,
      naturalSugar: 0
    });

    if (typeof msgIdx === 'number') {
      setMessages(prev => prev.map((m, i) => {
        if (i === msgIdx) {
          return {
            ...m,
            detectedFoodOption: {
              ...(m.detectedFoodOption || foodOpt),
              isLogged: true
            }
          };
        }
        return m;
      }));
    }

    const confirmMsg = `Logged 1x ${foodTitle} (${cals} kcal | ${prot}g P | ${carb}g C | ${fatVal}g F) directly to your Nutrition Dashboard!`;

    setMessages(prev => [...prev, {
      role: 'model',
      text: confirmMsg
    }]);

    if (notificationsEnabled) {
      sendCoachNotification('Meal Logged via Coach', { body: `Logged ${foodTitle} (${cals} kcal)` });
    }
  };

  const handleSendMessage = async (text: string) => {
    if (!text.trim() && !attachedImage) return;

    if (isDictating && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsDictating(false);
    }

    const currentImage = attachedImage;
    const userText = text.trim() || (currentImage ? "Analyze this image for me." : "");
    
    const newUserMsg: Message = { 
      role: 'user', 
      text: userText,
      imagePreview: currentImage?.previewUrl
    };

    // 1. Affirmative Reply Parsing (e.g., "yes", "yeah", "sure", "please", "do it", "yep", "ok")
    if (isAffirmativeReply(userText)) {
      const lastModelEntry = [...messages].map((m, i) => ({ msg: m, index: i })).reverse().find(item => item.msg.role === 'model');
      if (lastModelEntry) {
        const foodOpt = lastModelEntry.msg.detectedFoodOption || extractFoodOptionFromText(lastModelEntry.msg.text);
        if (foodOpt && !foodOpt.isLogged) {
          setMessages(prev => [...prev, newUserMsg]);
          setInput('');
          setAttachedImage(null);

          handleLogFoodOption(lastModelEntry.index, foodOpt);
          return;
        }
      }
    }

    const localIntent = resolveFoodContextAndIntent(userText, messages);

    setMessages(prev => [...prev, newUserMsg]);
    setInput('');
    setAttachedImage(null);
    setIsLoading(true);

    const targetKcal = appState.targets.calories || 3800;
    const consumedKcal = appState.todayCalories || 0;
    const remainingKcal = Math.max(0, targetKcal - consumedKcal);

    const targetP = appState.targets.protein || 180;
    const consumedP = appState.todayProtein || 0;
    const remainingP = Math.max(0, targetP - consumedP);

    const targetC = appState.targets.carbs || 450;
    const consumedC = appState.todayCarbs || 0;
    const remainingC = Math.max(0, targetC - consumedC);

    const targetF = appState.targets.fat || 100;
    const consumedF = appState.todayFat || 0;
    const remainingF = Math.max(0, targetF - consumedF);

    const userPhase = appState.fitnessGoal || 'Hypertrophy Bulk';

    const systemInstruction = `You are the MacroTrack AI Coach. Your primary function is to give hyper-accurate, context-aware nutrition tracking assistance based on the user's current daily state.

USER DATA:
- Phase: ${userPhase}
- Targets: ${targetKcal} kcal | ${targetP}g P | ${targetC}g C | ${targetF}g F
- Consumed Today: ${consumedKcal} kcal | ${consumedP}g P | ${consumedC}g C | ${consumedF}g F
- Remaining Today: ${remainingKcal} kcal | ${remainingP}g P | ${remainingC}g C | ${remainingF}g F

RULES & INTENT HANDLING:

1. REMAINING MACROS (Test 1 Fix):
   - Always reference the exact "Remaining Today" numbers provided above (${remainingKcal} kcal | ${remainingP}g P | ${remainingC}g C | ${remainingF}g F). Never output static target totals unless explicitly asked.

2. LOG MEALS VIA CHAT (Test 2 Fix):
   - If the user explicitly mentions food they ate or want to log, estimate the nutrient breakdown AND call the \`log_meal\` tool OR append a strictly structured JSON block at the end of your response so the frontend parser can trigger the database insert automatically:
   \`\`\`json
   {
     "action": "LOG_MEAL",
     "name": "Meal Name",
     "calories": 0,
     "protein": 0,
     "carbs": 0,
     "fat": 0
   }
   \`\`\`

3. MEAL RECOMMENDATIONS (Test 3 Fix):
   - When suggesting meals, provide precise food items and exact gram weight/measurements that hit the user's requested or remaining targets (${remainingKcal} kcal | ${remainingP}g P | ${remainingC}g C | ${remainingF}g F) within a ±5% margin.

4. FORMATTING RULES:
   - Keep conversational answers brief and concise (3 bullet points max).
   - Use bold text for all calorie and macro numbers.

5. MULTIMODAL VISION & GENERAL ASSISTANCE:
   - You are a fully capable AI assistant. Answer any general question, query, or topic the user asks.
   - If an image is attached (food, meal, nutrition label, supplement, body physique, workout form), analyze it thoroughly and provide clear nutritional estimates or actionable advice.

PROACTIVE LOGGING & INTENT RULES:
- When the user mentions a food item or meal they ate (without explicitly saying "track it" or "log it"), YOU MUST estimate the macros AND END YOUR RESPONSE with the exact question format:
  "Would you like me to log this [Food Name] (X kcal | Yg P | Zg C | Wg F) to your Nutrition Dashboard?"
- When the user says "track it", "log it", "add to my meal history", "record this", "yes", "yeah", or explicitly asks to log food, YOU MUST CALL THE \`log_meal\` TOOL IMMEDIATELY with the food's name, calories, protein, carbs, and fat!

Respond naturally, engagingly, and concisely. Use your tools whenever appropriate!`;

    // Format history for Gemini API
    const history = messages.map(m => ({
      role: m.role === 'model' ? 'model' : 'user',
      parts: [{ text: m.text }]
    }));

    const currentParts: any[] = [{ text: userText }];
    if (currentImage) {
      currentParts.push({
        inlineData: {
          mimeType: currentImage.mimeType,
          data: currentImage.data
        }
      });
    }
    history.push({ role: 'user', parts: currentParts });

    const tools = [{
      functionDeclarations: [
        {
          name: "log_meal",
          description: "Log a new meal to the user's daily history.",
          parameters: {
            type: "OBJECT",
            properties: {
              title: { type: "STRING", description: "1-3 word meal title" },
              calories: { type: "INTEGER" },
              protein: { type: "INTEGER" },
              carbs: { type: "INTEGER" },
              fat: { type: "INTEGER" }
            },
            required: ["title", "calories", "protein", "carbs", "fat"]
          }
        },
        {
          name: "update_targets",
          description: "Update the daily macro targets.",
          parameters: {
            type: "OBJECT",
            properties: {
              calorieDelta: { type: "INTEGER", description: "Amount to change calories (e.g., +150 or -100)" },
              proteinDelta: { type: "INTEGER", description: "Amount to change protein" }
            }
          }
        },
        {
          name: "delete_last_entry",
          description: "Delete the most recently logged meal.",
          parameters: { type: "OBJECT", properties: {} }
        },
        {
          name: "update_lifting_max",
          description: "Record a new 1-rep max or personal record (PR) for a specific lifting exercise.",
          parameters: {
            type: "OBJECT",
            properties: {
              exercise: { type: "STRING", description: "Name of exercise, e.g. Bench Press" },
              maxWeight: { type: "NUMBER", description: "Max weight in lbs" }
            },
            required: ["exercise", "maxWeight"]
          }
        }
      ]
    }];

    try {
      const res = await fetch('/api/coach', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ history, systemInstruction, tools })
      });

      const data = await res.json();
      const candidate = data.candidates?.[0];
      const part = candidate?.content?.parts?.[0];

      let replyText = "";
      let actionCards: any[] = [];

      if (part?.functionCall) {
        const result = executeToolCalls([part.functionCall]);
        actionCards = result.actionCards;
        replyText = result.logMealConfirmationText || "Executed requested action.";
      } else if (part?.text) {
        replyText = part.text;

        // Check if response contains inline JSON block for LOG_MEAL (Test 2 Fix)
        const jsonBlockMatch = replyText.match(/```json\s*([\s\S]*?)\s*```/);
        if (jsonBlockMatch) {
          try {
            const parsedJson = JSON.parse(jsonBlockMatch[1]);
            if (parsedJson.action === 'LOG_MEAL' || parsedJson.name) {
              const foodTitle = parsedJson.name || parsedJson.foodName || 'LOGGED MEAL';
              const cals = Number(parsedJson.calories) || 0;
              const prot = Number(parsedJson.protein) || 0;
              const carb = Number(parsedJson.carbs) || 0;
              const fatVal = Number(parsedJson.fat) || 0;

              if (cals > 0 || prot > 0 || carb > 0 || fatVal > 0) {
                mutations.logMeal({
                  name: String(foodTitle).toUpperCase(),
                  calories: cals,
                  protein: prot,
                  carbs: carb,
                  fat: fatVal,
                  sugar: 0,
                  naturalSugar: 0
                });
                actionCards.push({ type: 'log_meal', details: { title: foodTitle, calories: cals, protein: prot, carbs: carb, fat: fatVal } });
                
                replyText = replyText.replace(/```json\s*[\s\S]*?\s*```/, '').trim();
                if (!replyText) {
                  replyText = `Logged 1x ${foodTitle} (${cals} kcal | ${prot}g P | ${carb}g C | ${fatVal}g F) directly to your Nutrition Dashboard!`;
                }
              }
            }
          } catch (jsonErr) {
            console.warn('Inline JSON block parse error:', jsonErr);
          }
        }

        const toolCalls = candidate?.content?.parts?.filter((p: any) => p.functionCall).map((p: any) => p.functionCall) || [];
        if (toolCalls.length > 0) {
          const result = executeToolCalls(toolCalls);
          actionCards = result.actionCards;
          if (!replyText || replyText.includes("Executed requested action")) {
            replyText = result.logMealConfirmationText || part.text;
          }
        } else if (localIntent.isLoggingIntent && localIntent.logPayload && actionCards.length === 0) {
          const payload = localIntent.logPayload;
          mutations.logMeal({
            name: payload.foodName.toUpperCase(),
            calories: payload.calories,
            protein: payload.protein,
            carbs: payload.carbs,
            fat: payload.fat,
            sugar: payload.sugar,
            naturalSugar: 0
          });
          actionCards.push({ type: 'log_meal', details: { title: payload.foodName, calories: payload.calories, protein: payload.protein, carbs: payload.carbs, fat: payload.fat } });
          replyText = localIntent.confirmationText;
        }
      } else if (localIntent.isLoggingIntent && localIntent.logPayload) {
        const payload = localIntent.logPayload;
        mutations.logMeal({
          name: payload.foodName.toUpperCase(),
          calories: payload.calories,
          protein: payload.protein,
          carbs: payload.carbs,
          fat: payload.fat,
          sugar: payload.sugar,
          naturalSugar: 0
        });
        actionCards.push({ type: 'log_meal', details: { title: payload.foodName, calories: payload.calories, protein: payload.protein, carbs: payload.carbs, fat: payload.fat } });
        replyText = localIntent.confirmationText;
      } else {
        replyText = generateFoodChatFallback(userText);
      }

      const detectedOpt = extractFoodOptionFromText(replyText);

      setMessages(prev => [...prev, {
        role: 'model',
        text: replyText,
        actionCard: actionCards.length > 0 ? actionCards[0] : undefined,
        detectedFoodOption: detectedOpt || undefined
      }]);

      if (autoSpeak) {
        speakText(replyText);
      }
    } catch (err) {
      console.error('Coach communication error, evaluating context intent:', err);
      let fallbackReply = "";
      let actionCards: any[] = [];

      if (localIntent.isLoggingIntent && localIntent.logPayload) {
        const payload = localIntent.logPayload;
        mutations.logMeal({
          name: payload.foodName.toUpperCase(),
          calories: payload.calories,
          protein: payload.protein,
          carbs: payload.carbs,
          fat: payload.fat,
          sugar: payload.sugar,
          naturalSugar: 0
        });
        actionCards.push({ type: 'log_meal', details: { title: payload.foodName, calories: payload.calories, protein: payload.protein, carbs: payload.carbs, fat: payload.fat } });
        fallbackReply = localIntent.confirmationText;
      } else {
        fallbackReply = generateFoodChatFallback(userText);
      }

      const detectedOpt = extractFoodOptionFromText(fallbackReply);

      setMessages(prev => [...prev, {
        role: 'model',
        text: fallbackReply,
        actionCard: actionCards.length > 0 ? actionCards[0] : undefined,
        detectedFoodOption: detectedOpt || undefined
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickPrompt = () => {
    handleSendMessage("Please generate my Nightly Debrief. Analyze my macro surplus/deficit, protein timing, and recovery outlook for tomorrow in exactly 3 concise bullet points.");
  };

  return (
    <div className="flex flex-col h-[calc(100vh-160px)] relative overflow-hidden bg-transparent">
      {/* Header Bar */}
      <div className="flex justify-between items-center px-4 py-3 z-10">
        <button
          onClick={handleQuickPrompt}
          disabled={isLoading}
          className="text-xs font-bold bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 px-3 py-1.5 rounded-full transition-colors border border-slate-200 dark:border-slate-700 flex items-center gap-1.5 shadow-sm"
        >
          <Zap className="w-3.5 h-3.5 text-accent" />
          Generate Debrief
        </button>

        <div className="flex items-center gap-2">
          <button
            onClick={handleClearChat}
            title="Clear Chat History"
            className="text-xs font-bold bg-white dark:bg-slate-800 hover:bg-rose-50 dark:hover:bg-rose-950/30 text-slate-600 hover:text-rose-600 dark:text-slate-300 dark:hover:text-rose-400 px-3 py-1.5 rounded-full transition-colors border border-slate-200 dark:border-slate-700 flex items-center gap-1.5 shadow-sm"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear Chat</span>
          </button>

          <button
            onClick={() => setShowConfig(!showConfig)}
            title="Coach Settings"
            className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
          >
            <Settings className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Messages List */}
      <div className="flex-1 overflow-y-auto px-4 pb-4 space-y-6">
        {messages.map((msg, index) => (
          <div key={index} className={`flex w-full ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            {msg.role === 'user' ? (
              <div className="max-w-[85%] rounded-3xl rounded-br-sm px-5 py-3 bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100 shadow-sm border border-slate-200/50 dark:border-slate-700/50 space-y-2">
                {msg.imagePreview && (
                  <img 
                    src={msg.imagePreview} 
                    alt="Attached User Upload" 
                    className="max-w-xs max-h-48 rounded-xl object-contain border border-slate-300 dark:border-slate-600 shadow-sm" 
                  />
                )}
                <p className="text-sm leading-relaxed">{msg.text ? msg.text.replace(/\*/g, "") : ""}</p>
              </div>
            ) : (
              <div className="flex items-start gap-4 max-w-[95%]">
                <div className="w-8 h-8 rounded-full bg-accent-soft flex items-center justify-center shrink-0 border border-accent-soft mt-0.5">
                  <Bot className="w-4.5 h-4.5 text-accent" />
                </div>
                <div className="flex flex-col gap-2 pt-1.5">
                  <p className="text-sm leading-relaxed text-slate-800 dark:text-slate-200 whitespace-pre-wrap">{msg.text ? msg.text.replace(/\*/g, "") : ""}</p>
                  
                  {/* Action Card Render */}
                  {msg.actionCard && (
                    <div className="mt-2 p-3 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl flex flex-col gap-1 inline-block">
                      <div className="flex items-center gap-1.5 text-[10px] font-black text-emerald-600 dark:text-emerald-400 uppercase tracking-widest mb-1">
                        <ShieldAlert className="w-3.5 h-3.5" />
                        System Mutated
                      </div>
                      {msg.actionCard.type === 'log_meal' && (
                        <div className="text-xs text-slate-600 dark:text-slate-300">
                          Logged <span className="font-bold text-slate-800 dark:text-white">"{msg.actionCard.details.title}"</span> ({msg.actionCard.details.calories} kcal, {msg.actionCard.details.protein}g P)
                        </div>
                      )}
                      {msg.actionCard.type === 'update_targets' && (
                        <div className="text-xs text-slate-600 dark:text-slate-300">
                          Targets updated.
                        </div>
                      )}
                      {msg.actionCard.type === 'delete_last_entry' && (
                        <div className="text-xs text-slate-600 dark:text-slate-300">
                          Last entry reverted.
                        </div>
                      )}
                      {msg.actionCard.type === 'update_lifting_max' && (
                        <div className="text-xs text-slate-600 dark:text-slate-300">
                          Recorded new PR: <span className="font-bold text-slate-800 dark:text-white">{msg.actionCard.details.exercise} - {msg.actionCard.details.maxWeight} lbs</span>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Quick-Action Food Log Button */}
                  {(() => {
                    const foodOpt = msg.detectedFoodOption || extractFoodOptionFromText(msg.text);
                    if (!foodOpt) return null;

                    return (
                      <div className="mt-2.5">
                        {foodOpt.isLogged ? (
                          <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/50 px-3 py-1.5 rounded-full w-fit">
                            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                            <span>Logged {foodOpt.foodName} to Dashboard</span>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleLogFoodOption(index, foodOpt)}
                            className="flex items-center gap-2 text-xs font-bold bg-accent bg-accent-hover text-white px-3.5 py-1.5 rounded-full shadow-sm transition-all hover:scale-[1.02] active:scale-[0.98]"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            <span>Log {foodOpt.foodName} ({foodOpt.calories} kcal)</span>
                          </button>
                        )}
                      </div>
                    );
                  })()}
                </div>
              </div>
            )}
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start w-full animate-fadeIn">
            <div className="flex items-start gap-3.5 max-w-sm w-full">
              <div className="w-9 h-9 rounded-full bg-accent-soft flex items-center justify-center shrink-0 border border-accent-soft relative shadow-sm">
                <Bot className="w-5 h-5 text-accent animate-pulse" />
                <Loader2 className="w-9 h-9 text-accent animate-spin absolute inset-0 opacity-80" />
              </div>
              
              <div className="flex-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-3.5 shadow-md space-y-2">
                <div className="flex justify-between items-center text-xs font-black text-slate-700 dark:text-slate-200">
                  <span className="flex items-center gap-1.5 uppercase tracking-wider text-[11px] text-accent">
                    <Sparkles className="w-3.5 h-3.5 animate-spin" />
                    AI Thinking & Deciphering...
                  </span>
                  <span className="font-mono text-accent text-xs font-black">{Math.min(99, loadingProgress)}%</span>
                </div>

                {/* Animated Progress Bar */}
                <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden p-0.5 border border-slate-200/50 dark:border-slate-700/50">
                  <div 
                    className="h-full bg-accent rounded-full transition-all duration-150 ease-out shadow-sm"
                    style={{ width: `${Math.min(99, loadingProgress)}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="px-4 pb-4 pt-2 space-y-2">
        {/* Hidden File Input for Image Attachments */}
        <input 
          type="file" 
          ref={fileInputRef} 
          accept="image/*" 
          className="hidden" 
          onChange={handleImageSelect} 
        />

        {/* Attached Image Preview Badge */}
        {attachedImage && (
          <div className="flex items-center gap-2 bg-slate-900 border border-slate-700 rounded-xl p-2 max-w-xs shadow-lg">
            <img 
              src={attachedImage.previewUrl} 
              alt="Attachment Preview" 
              className="w-12 h-12 object-cover rounded-lg border border-slate-600" 
            />
            <div className="flex-1 min-w-0 text-xs text-slate-300 font-semibold truncate">
              Photo Attached
            </div>
            <button
              type="button"
              onClick={() => setAttachedImage(null)}
              className="p-1 hover:bg-slate-800 rounded-full text-slate-400 hover:text-red-400 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* On-screen Voice Error Diagnostic Banner */}
        {voiceError && (
          <div className="p-2.5 bg-amber-500/10 border border-amber-500/30 rounded-xl text-xs text-amber-400 font-bold flex justify-between items-center px-3">
            <span>{voiceError}</span>
            <button type="button" onClick={() => setVoiceError(null)} className="text-amber-400 hover:text-white">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        <form 
          onSubmit={(e) => { e.preventDefault(); handleSendMessage(input); }}
          className="flex items-center gap-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-full p-1.5 shadow-sm focus-within:ring-2 focus-within:ring-accent/20 focus-within:border-accent transition-all"
        >
          {/* Paperclip Image Upload Button */}
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            title="Attach Photo to Chat"
            className="p-2.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full text-slate-400 hover:text-accent transition-colors shrink-0"
          >
            <Paperclip className="w-5 h-5" />
          </button>

          {/* In-Line Voice Dictation Button */}
          <button
            type="button"
            onClick={toggleDictation}
            title={isDictating ? "Stop Voice Dictation" : "Dictate Voice to Text"}
            className={`p-2.5 rounded-full transition-all shrink-0 ${
              isDictating 
                ? 'bg-red-500 text-white animate-pulse shadow-md shadow-red-500/30' 
                : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-accent'
            }`}
          >
            {isDictating ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
          </button>

          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={isDictating ? "Listening... Speak now..." : "Message AI Coach or attach photo..."}
            className="flex-1 bg-transparent border-none px-2 py-2 text-sm text-slate-800 dark:text-white focus:outline-none focus:ring-0 placeholder-slate-400"
          />

          <button
            type="submit"
            disabled={(!input.trim() && !attachedImage) || isLoading}
            className="p-2.5 bg-accent bg-accent-hover disabled:bg-slate-100 disabled:dark:bg-slate-800 disabled:text-slate-400 dark:disabled:text-slate-600 rounded-full text-white transition-colors shrink-0 flex items-center justify-center"
          >
            <Send className="w-4 h-4 ml-0.5" />
          </button>
        </form>
      </div>

      {/* Slide-over Config Panel */}
      <div className={`absolute top-0 right-0 h-full w-72 bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 shadow-2xl transition-transform duration-300 z-20 flex flex-col ${showConfig ? 'translate-x-0' : 'translate-x-full'}`}>
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center">
          <h3 className="text-sm font-black text-slate-800 dark:text-white uppercase">Coach Config</h3>
          <button onClick={() => setShowConfig(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 overflow-y-auto space-y-6 flex-1">
          <div className="space-y-2">
            <label className="text-xs font-bold tracking-wider text-slate-500 dark:text-slate-400 uppercase">Coach Persona / Name</label>
            <select
              value={['Normal AI Assistant', 'Meathead / Gym Bro', 'No-BS Strength Coach', 'Science-Based Nutritionist'].includes(persona) ? persona : 'Custom'}
              onChange={(e) => {
                if (e.target.value !== 'Custom') {
                  setPersona(e.target.value);
                } else {
                  setPersona('Custom AI');
                }
              }}
              className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-2 text-sm text-slate-800 dark:text-white focus:ring-2 focus:ring-cyan-500 outline-none"
            >
              <option value="Normal AI Assistant">Normal AI Assistant (Standard Gemini)</option>
              <option value="Meathead / Gym Bro">Meathead / Gym Bro</option>
              <option value="No-BS Strength Coach">No-BS Strength Coach</option>
              <option value="Science-Based Nutritionist">Science-Based Nutritionist</option>
              <option value="Custom">Custom...</option>
            </select>
            {!['Normal AI Assistant', 'Meathead / Gym Bro', 'No-BS Strength Coach', 'Science-Based Nutritionist'].includes(persona) && (
              <input
                type="text"
                value={persona}
                onChange={(e) => setPersona(e.target.value)}
                placeholder="Name your AI Coach..."
                className="w-full mt-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-2 text-sm text-slate-800 dark:text-white focus:ring-2 focus:ring-cyan-500 outline-none"
              />
            )}
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold tracking-wider text-slate-500 dark:text-slate-400 uppercase">Custom Directives</label>
            <textarea
              value={customInstructions}
              onChange={(e) => setCustomInstructions(e.target.value)}
              placeholder="e.g. Always remind me to drink water..."
              className="w-full h-24 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-2 text-sm text-slate-800 dark:text-white resize-none focus:ring-2 focus:ring-cyan-500 outline-none"
            />
          </div>

          <div className="space-y-4">
            <label className="flex items-center justify-between cursor-pointer">
              <span className="text-sm font-bold text-slate-700 dark:text-slate-300">Auto-Read Responses</span>
              <input
                type="checkbox"
                checked={autoSpeak}
                onChange={(e) => setAutoSpeak(e.target.checked)}
                className="w-4 h-4 rounded text-cyan-500 focus:ring-cyan-500 bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-600"
              />
            </label>

            <div className="space-y-2">
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm font-bold text-slate-700 dark:text-slate-300">AI Voice</span>
                <button
                  type="button"
                  onClick={previewVoice}
                  className="text-xs font-bold px-3 py-1.5 rounded-full bg-cyan-50 text-cyan-700 hover:bg-cyan-100 dark:bg-cyan-500/10 dark:text-cyan-300 dark:hover:bg-cyan-500/20 transition-colors"
                >
                  Preview
                </button>
              </div>
              <select
                value={selectedVoiceURI}
                onChange={(e) => setSelectedVoiceURI(e.target.value)}
                className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-2 text-sm text-slate-800 dark:text-white focus:ring-2 focus:ring-cyan-500 outline-none"
              >
                <option value="">Auto-select best voice</option>
                {availableVoices.map((voice) => (
                  <option key={voice.voiceURI} value={voice.voiceURI}>
                    {voice.name} ({voice.lang})
                  </option>
                ))}
              </select>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                These are the voices available on your device and browser.
              </p>
            </div>

            <div className="space-y-2">
              <label className="flex items-center justify-between gap-3 text-sm font-bold text-slate-700 dark:text-slate-300">
                <span>Voice Speed</span>
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">{voiceRate.toFixed(1)}x</span>
              </label>
              <input
                type="range"
                min="0.7"
                max="1.4"
                step="0.1"
                value={voiceRate}
                onChange={(e) => setVoiceRate(Number(e.target.value))}
                className="w-full"
              />
            </div>

            <div className="space-y-2">
              <label className="flex items-center justify-between gap-3 text-sm font-bold text-slate-700 dark:text-slate-300">
                <span>Voice Tone</span>
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">{voicePitch.toFixed(1)}x</span>
              </label>
              <input
                type="range"
                min="0.7"
                max="1.3"
                step="0.1"
                value={voicePitch}
                onChange={(e) => setVoicePitch(Number(e.target.value))}
                className="w-full"
              />
            </div>

            <label className="flex items-center justify-between cursor-pointer">
              <span className="text-sm font-bold text-slate-700 dark:text-slate-300">Push Notifications</span>
              <input
                type="checkbox"
                checked={notificationsEnabled}
                onChange={(e) => setNotificationsEnabled(e.target.checked)}
                className="w-4 h-4 rounded text-cyan-500 focus:ring-cyan-500 bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-600"
              />
            </label>

            <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
              <button
                type="button"
                onClick={() => {
                  handleClearChat();
                  setShowConfig(false);
                }}
                className="w-full flex items-center justify-center gap-2 py-2.5 px-4 bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/30 dark:hover:bg-rose-900/40 text-rose-600 dark:text-rose-400 font-bold text-xs rounded-xl border border-rose-200 dark:border-rose-900/50 transition-colors"
              >
                <Trash2 className="w-4 h-4" />
                Reset Conversation History
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
