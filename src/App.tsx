import React, { useState, useEffect, } from 'react';
import { 
  Camera, Flame, Settings, 
  Plus, Moon, Sun, RefreshCw,
  Scale, Trash2, HelpCircle, Dumbbell, Fish, Wheat, Zap, Cpu, Sparkles, ShieldAlert, CheckCircle2, Palette,
  Activity, Droplets, Trophy, ChevronRight, ChevronLeft, Lock
} from 'lucide-react';
import { CoachTab } from "./components/CoachTab";
import { LiftingTab } from "./components/LiftingTab";
import { SplashScreen } from "./components/SplashScreen";
import { Footer } from "./components/Footer";
import { ACCENT_PRESETS, getSavedAccentId, applyAccentColor } from "./utils/themeManager";
interface Meal {
  id: string;
  date: string; // YYYY-MM-DD
  timestamp: string; // HH:MM
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  sugar: number; // Normal/added sugar
  naturalSugar: number; // Natural sugar
}

interface WaterConfig {
  [dateStr: string]: number;
}

interface PresetMeal {
  id: string;
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  sugar: number;
  naturalSugar: number;
}

interface Supplement {
  id: string;
  name: string;
  dose: string;
  logAsMeal: boolean;
}

interface SupplementLogs {
  [dateStr: string]: string[];
}

interface WeightLogs {
  [dateStr: string]: number;
}

interface MacroTargets {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  sugar: number;
  water: number;
}

interface BuilderItem {
  id: string;
  foodId: string;
  name: string;
  amount: number;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  sugar: number;
  naturalSugar: number;
}

interface GenericFood {
  id: string;
  name: string;
  unit: string;
  caloriesPerUnit: number;
  proteinPerUnit: number;
  carbsPerUnit: number;
  fatPerUnit: number;
  sugarPerUnit: number;
  naturalSugarPerUnit: number;
  defaultAmount: number;
  category: 'protein' | 'bulk' | 'lean' | 'fat';
}

interface PhysiquePhoto {
  id: string;
  date: string;
  image: string; // base64
  weight: number | null;
  notes: string;
}

const defaultTargets: MacroTargets = {
  calories: 2500,
  protein: 150,
  carbs: 300,
  fat: 100,
  sugar: 50,
  water: 112 // Assuming water stays the same
};

const defaultPresets: PresetMeal[] = [];

const defaultSupplements: Supplement[] = [];

const genericFoods: GenericFood[] = [
  // High Protein
  { id: 'gf-1', name: 'Chicken Breast (Cooked)', unit: 'g', caloriesPerUnit: 1.65, proteinPerUnit: 0.31, carbsPerUnit: 0, fatPerUnit: 0.036, sugarPerUnit: 0, naturalSugarPerUnit: 0, defaultAmount: 150, category: 'protein' },
  { id: 'gf-9', name: 'Beef (Lean Ground 93/7, Cooked)', unit: 'g', caloriesPerUnit: 1.72, proteinPerUnit: 0.26, carbsPerUnit: 0, fatPerUnit: 0.076, sugarPerUnit: 0, naturalSugarPerUnit: 0, defaultAmount: 150, category: 'protein' },
  { id: 'gf-10', name: 'Salmon Filet (Cooked)', unit: 'g', caloriesPerUnit: 2.06, proteinPerUnit: 0.22, carbsPerUnit: 0, fatPerUnit: 0.12, sugarPerUnit: 0, naturalSugarPerUnit: 0, defaultAmount: 150, category: 'protein' },
  { id: 'gf-14', name: 'Greek Yogurt (0% Plain)', unit: 'g', caloriesPerUnit: 0.59, proteinPerUnit: 0.1, carbsPerUnit: 0.036, fatPerUnit: 0, sugarPerUnit: 0.032, naturalSugarPerUnit: 0.01, defaultAmount: 170, category: 'protein' },
  { id: 'gf-16', name: 'Turkey Breast (Cooked)', unit: 'g', caloriesPerUnit: 1.35, proteinPerUnit: 0.3, carbsPerUnit: 0, fatPerUnit: 0.015, sugarPerUnit: 0, naturalSugarPerUnit: 0, defaultAmount: 150, category: 'protein' },
  { id: 'gf-17', name: 'Canned Tuna (In Water)', unit: 'g', caloriesPerUnit: 1.16, proteinPerUnit: 0.26, carbsPerUnit: 0, fatPerUnit: 0.01, sugarPerUnit: 0, naturalSugarPerUnit: 0, defaultAmount: 120, category: 'protein' },
  { id: 'gf-18', name: 'Cottage Cheese (Low Fat)', unit: 'g', caloriesPerUnit: 0.8, proteinPerUnit: 0.11, carbsPerUnit: 0.04, fatPerUnit: 0.02, sugarPerUnit: 0.04, naturalSugarPerUnit: 0, defaultAmount: 150, category: 'protein' },
  
  // Clean Bulking
  { id: 'gf-2', name: 'White Rice (Cooked)', unit: 'g', caloriesPerUnit: 1.3, proteinPerUnit: 0.027, carbsPerUnit: 0.28, fatPerUnit: 0.003, sugarPerUnit: 0, naturalSugarPerUnit: 0, defaultAmount: 200, category: 'bulk' },
  { id: 'gf-3', name: 'Brown Rice (Cooked)', unit: 'g', caloriesPerUnit: 1.11, proteinPerUnit: 0.026, carbsPerUnit: 0.23, fatPerUnit: 0.009, sugarPerUnit: 0, naturalSugarPerUnit: 0, defaultAmount: 200, category: 'bulk' },
  { id: 'gf-8', name: 'Oats (Raw)', unit: 'g', caloriesPerUnit: 3.89, proteinPerUnit: 0.169, carbsPerUnit: 0.66, fatPerUnit: 0.069, sugarPerUnit: 0, naturalSugarPerUnit: 0.01, defaultAmount: 80, category: 'bulk' },
  { id: 'gf-11', name: 'Sweet Potato (Baked)', unit: 'g', caloriesPerUnit: 0.9, proteinPerUnit: 0.02, carbsPerUnit: 0.21, fatPerUnit: 0.001, sugarPerUnit: 0.042, naturalSugarPerUnit: 0.01, defaultAmount: 150, category: 'bulk' },
  { id: 'gf-12', name: 'Banana', unit: 'piece', caloriesPerUnit: 105, proteinPerUnit: 1.3, carbsPerUnit: 27, fatPerUnit: 0.3, sugarPerUnit: 0, naturalSugarPerUnit: 14, defaultAmount: 1, category: 'bulk' },
  { id: 'gf-19', name: 'Pasta (Cooked)', unit: 'g', caloriesPerUnit: 1.31, proteinPerUnit: 0.05, carbsPerUnit: 0.25, fatPerUnit: 0.011, sugarPerUnit: 0, naturalSugarPerUnit: 0, defaultAmount: 200, category: 'bulk' },
  { id: 'gf-20', name: 'Whole Wheat Bread', unit: 'slice', caloriesPerUnit: 70, proteinPerUnit: 3.5, carbsPerUnit: 12, fatPerUnit: 1, sugarPerUnit: 1.5, naturalSugarPerUnit: 0, defaultAmount: 2, category: 'bulk' },
  { id: 'gf-21', name: 'Honey', unit: 'tbsp', caloriesPerUnit: 64, proteinPerUnit: 0, carbsPerUnit: 17, fatPerUnit: 0, sugarPerUnit: 16, naturalSugarPerUnit: 0, defaultAmount: 1, category: 'bulk' },

  // Lean & Green
  { id: 'gf-5', name: 'Egg White (Large)', unit: 'piece', caloriesPerUnit: 17, proteinPerUnit: 3.6, carbsPerUnit: 0.24, fatPerUnit: 0.06, sugarPerUnit: 0.24, naturalSugarPerUnit: 0, defaultAmount: 5, category: 'lean' },
  { id: 'gf-22', name: 'Broccoli (Steamed)', unit: 'g', caloriesPerUnit: 0.35, proteinPerUnit: 0.028, carbsPerUnit: 0.07, fatPerUnit: 0.004, sugarPerUnit: 0.015, naturalSugarPerUnit: 0, defaultAmount: 100, category: 'lean' },
  { id: 'gf-23', name: 'Spinach (Raw)', unit: 'g', caloriesPerUnit: 0.23, proteinPerUnit: 0.029, carbsPerUnit: 0.036, fatPerUnit: 0.004, sugarPerUnit: 0.004, naturalSugarPerUnit: 0, defaultAmount: 100, category: 'lean' },
  { id: 'gf-24', name: 'Blueberries', unit: 'g', caloriesPerUnit: 0.57, proteinPerUnit: 0.007, carbsPerUnit: 0.14, fatPerUnit: 0.003, sugarPerUnit: 0.1, naturalSugarPerUnit: 0, defaultAmount: 100, category: 'lean' },

  // Healthy Fats
  { id: 'gf-4', name: 'Whole Egg (Large)', unit: 'piece', caloriesPerUnit: 74, proteinPerUnit: 6.3, carbsPerUnit: 0.38, fatPerUnit: 4.97, sugarPerUnit: 0.38, naturalSugarPerUnit: 0, defaultAmount: 3, category: 'fat' },
  { id: 'gf-7', name: 'Peanut Butter', unit: 'g', caloriesPerUnit: 5.88, proteinPerUnit: 0.25, carbsPerUnit: 0.2, fatPerUnit: 0.5, sugarPerUnit: 0.09, naturalSugarPerUnit: 0, defaultAmount: 32, category: 'fat' },
  { id: 'gf-13', name: 'Olive Oil', unit: 'tbsp', caloriesPerUnit: 119, proteinPerUnit: 0, carbsPerUnit: 0, fatPerUnit: 13.5, sugarPerUnit: 0, naturalSugarPerUnit: 0, defaultAmount: 1, category: 'fat' },
  { id: 'gf-15', name: 'Almonds', unit: 'g', caloriesPerUnit: 5.79, proteinPerUnit: 0.21, carbsPerUnit: 0.22, fatPerUnit: 0.49, sugarPerUnit: 0.04, naturalSugarPerUnit: 0, defaultAmount: 30, category: 'fat' },
  { id: 'gf-25', name: 'Avocado', unit: 'g', caloriesPerUnit: 1.6, proteinPerUnit: 0.02, carbsPerUnit: 0.09, fatPerUnit: 0.15, sugarPerUnit: 0.007, naturalSugarPerUnit: 0, defaultAmount: 100, category: 'fat' }
];

const BottleIcon = ({ filled }: { filled: boolean }) => (
  <svg
    className={`w-8 h-12 transition-all ${filled ? 'text-cyan-600 fill-cyan-100' : 'text-slate-400 fill-none'}`}
    viewBox="0 0 24 24"
    strokeWidth="2"
    stroke="currentColor"
  >
    <path strokeLinecap="round" strokeLinejoin="round" d="M9 3h6v2H9z" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M5 5h14v2H5z" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M6 7l1.5 13A2 2 0 009.5 22h5a2 2 0 002-1.8L18 7H6z" />
    {filled && (
      <path
        d="M7.7 20L7.4 17h9.2l-.3 3a1 1 0 01-1-.9H8.7a1 1 0 01-1-.9z"
        className="fill-cyan-500 stroke-none"
      />
    )}
  </svg>
);

const getLocalDateString = (d: Date): string => {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const getClientKeyPool = (): string[] => {
  const env1 = (import.meta.env ? import.meta.env.VITE_GEMINI_API_KEY_1 : '') || '';
  const env2 = (import.meta.env ? import.meta.env.VITE_GEMINI_API_KEY_2 : '') || '';
  const env3 = (import.meta.env ? import.meta.env.VITE_GEMINI_API_KEY_3 : '') || '';
  const envDefault = (import.meta.env ? import.meta.env.VITE_GEMINI_API_KEY : '') || '';
  const localCustom = localStorage.getItem('macrotrack_key') || localStorage.getItem('cyberbulk_key') || '';

  const pool = [env1, env2, env3, envDefault, localCustom].filter(k => k && typeof k === 'string' && k.trim() !== '');
  return Array.from(new Set(pool));
};

export default function App() {
  const [keyPool] = useState<string[]>(getClientKeyPool);
  const [keyIndex, setKeyIndex] = useState<number>(() => {
    const savedIndex = localStorage.getItem('macrotrack_key_index');
    const pool = getClientKeyPool();
    if (savedIndex !== null && !isNaN(Number(savedIndex))) {
      const idx = Number(savedIndex);
      if (idx >= 0 && idx < pool.length) return idx;
    }
    return 0;
  });

  const apiKey = keyPool[keyIndex] || keyPool[0] || '';

  const rotateKeyIndex = () => {
    if (keyPool.length <= 1) return;
    const nextIndex = (keyIndex + 1) % keyPool.length;
    setKeyIndex(nextIndex);
    localStorage.setItem('macrotrack_key_index', String(nextIndex));
    console.log(`Rotated to next Gemini key in pool (Index: ${nextIndex})`);
  };

  const setApiKey = (newKey: string) => {
    localStorage.setItem('macrotrack_key', newKey);
  };
  const [meals, setMeals] = useState<Meal[]>(() => {
    const saved = localStorage.getItem('macrotrack_meals') || localStorage.getItem('cyberbulk_meals');
    if (!saved) return [];
    try {
      const parsed = JSON.parse(saved);
      return parsed.map((m: any) => ({
        ...m,
        sugar: typeof m.sugar === 'number' ? m.sugar : 0,
        naturalSugar: typeof m.naturalSugar === 'number' ? m.naturalSugar : 0
      }));
    } catch (e) {
      return [];
    }
  });

  const [selectedDate, setSelectedDate] = useState(() => getLocalDateString(new Date()));

  const [water, setWater] = useState<WaterConfig>(() => {
    const saved = localStorage.getItem('macrotrack_water') || localStorage.getItem('cyberbulk_water');
    return saved ? JSON.parse(saved) : {};
  });

  // Custom targets
  const [targets, setTargets] = useState<MacroTargets>(() => {
    const saved = localStorage.getItem('macrotrack_targets');
    if (!saved) return defaultTargets;
    try {
      return JSON.parse(saved);
    } catch (e) {
      return defaultTargets;
    }
  });

  // Custom presets
  const [presets, setPresets] = useState<PresetMeal[]>(() => {
    const saved = localStorage.getItem('macrotrack_presets');
    if (!saved) return defaultPresets;
    try {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) {
        return parsed.filter((p: any) => {
          const name = (p.name || '').toLowerCase();
          return !name.includes('nanny') && 
                 !name.includes('nanies') && 
                 !name.includes('afternoon shake') && 
                 !name.includes('nighttime mega shake');
        });
      }
      return defaultPresets;
    } catch (e) {
      return defaultPresets;
    }
  });

  // Custom supplements
  const [supplements, setSupplements] = useState<Supplement[]>(() => {
    const saved = localStorage.getItem('macrotrack_supplements');
    if (!saved) return defaultSupplements;
    try {
      const parsed: Supplement[] = JSON.parse(saved);
      return parsed.map(s => ({ ...s, logAsMeal: true }));
    } catch (e) {
      return defaultSupplements;
    }
  });

  // Supplement Logs
  const [supplementLogs, setSupplementLogs] = useState<SupplementLogs>(() => {
    const saved = localStorage.getItem('macrotrack_supplogs');
    if (saved) return JSON.parse(saved);

    // Fallback to old creatine logs if they exist
    const oldCreatine = localStorage.getItem('macrotrack_creatine') || localStorage.getItem('cyberbulk_creatine');
    if (oldCreatine) {
      try {
        const parsed = JSON.parse(oldCreatine);
        const logs: SupplementLogs = {};
        Object.keys(parsed).forEach(date => {
          if (parsed[date]) {
            logs[date] = ['supp-1']; // default creatine ID
          }
        });
        return logs;
      } catch (e) {}
    }
    return {};
  });

  // Daily Weight logs
  const [weightLogs, setWeightLogs] = useState<WeightLogs>(() => {
    const saved = localStorage.getItem('macrotrack_weightlogs');
    if (!saved) return {};
    try {
      return JSON.parse(saved);
    } catch (e) {
      return {};
    }
  });

  const [username, setUsername] = useState(() => localStorage.getItem('macrotrack_username') || '');
  const [fitnessGoal, setFitnessGoal] = useState(() => localStorage.getItem('macrotrack_goal') || '');
  const [targetWeight, setTargetWeight] = useState(() => localStorage.getItem('macrotrack_target_weight') || '');
  const [setupCompleted, setSetupCompleted] = useState(() => localStorage.getItem('macrotrack_setup_completed') === 'true');
  const [isOnboardCalibrating, setIsOnboardCalibrating] = useState(false);

  const [gymDays, setGymDays] = useState<number[]>(() => {
    const saved = localStorage.getItem('macrotrack_lifting_days');
    return saved ? JSON.parse(saved) : [1, 3, 5];
  });

  const [liftingLogs, setLiftingLogs] = useState<Record<string, { warmUp: boolean, workout: boolean, shake: boolean }>>(() => {
    const saved = localStorage.getItem('macrotrack_lifting_logs');
    return saved ? JSON.parse(saved) : {};
  });
  
  const [liftingMaxes, setLiftingMaxes] = useState<Record<string, number>>(() => {
    const saved = localStorage.getItem('macrotrack_lifting_maxes');
    return saved ? JSON.parse(saved) : {};
  });

  const [showSplashScreen, setShowSplashScreen] = useState(true);
  const [isUpdatingSplash, setIsUpdatingSplash] = useState(true);

  // BEGIN_IOS_PWA_RESUME_HOOK
  React.useEffect(() => {
    let lastActive = Date.now();

    const triggerUpdateSplash = () => {
      setIsUpdatingSplash(false);
      setShowSplashScreen(true);
    };

    const handleAppResume = () => {
      const now = Date.now();
      // If returning after more than 1 second in background/another app
      if (now - lastActive > 1000) {
        triggerUpdateSplash();
      }
      lastActive = now;
    };

    const handleAppHide = () => {
      lastActive = Date.now();
    };

    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible") {
        handleAppResume();
      } else {
        handleAppHide();
      }
    });

    window.addEventListener("pageshow", handleAppResume);
    window.addEventListener("pagehide", handleAppHide);
    window.addEventListener("focus", handleAppResume);
    window.addEventListener("blur", handleAppHide);

    return () => {
      window.removeEventListener("pageshow", handleAppResume);
      window.removeEventListener("pagehide", handleAppHide);
      window.removeEventListener("focus", handleAppResume);
      window.removeEventListener("blur", handleAppHide);
    };
  }, []);
  // END_IOS_PWA_RESUME_HOOK
  
  const [currentAppTab, setCurrentAppTab] = useState<'dashboard' | 'analytics' | 'lifting' | 'coach'>('dashboard');

  const [physiquePhotos, setPhysiquePhotos] = useState<PhysiquePhoto[]>(() => {
    const saved = localStorage.getItem('macrotrack_physique_photos');
    return saved ? JSON.parse(saved) : [];
  });

  
  // Force App Update & Cache Purge Helper
  const forceAppUpdate = async () => {
    try {
      if ('serviceWorker' in navigator) {
        const registrations = await navigator.serviceWorker.getRegistrations();
        for (const registration of registrations) {
          await registration.unregister();
        }
      }
      if ('caches' in window) {
        const keys = await caches.keys();
        for (const key of keys) {
          await caches.delete(key);
        }
      }
    } catch (e) {
      console.error('Error purging PWA cache:', e);
    }
    window.location.href = window.location.origin + window.location.pathname + '?v=' + Date.now();
  };

  const handleDevTestingAccess = () => {
    const code = prompt("Enter Developer Passcode:");
    if (code === "dvn") {
      localStorage.setItem('macrotrack_setup_completed', 'true');
      localStorage.setItem('macrotrack_username', 'Developer (DVN)');
      localStorage.setItem('macrotrack_goal', 'bulk');
      localStorage.setItem('macrotrack_target_weight', '185');
      localStorage.setItem('macrotrack_program_name', 'Hypertrophy Bulk');
      localStorage.setItem('macrotrack_program_duration', '12');
      localStorage.setItem('macrotrack_program_current_week', '1');
      setUsername('Developer (DVN)');
      setFitnessGoal('bulk');
      setTargetWeight('185');
      setProgramName('Hypertrophy Bulk');
      setProgramDuration(12);
      setProgramCurrentWeek(1);
      setSetupCompleted(true);
      setCurrentAppTab('dashboard');
    } else if (code !== null) {
      alert("Access Denied: Invalid Passcode");
    }
  };

  // PWA Service Worker & Notification Setup
  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.ready.then((reg) => {
        reg.update(); // Auto-check for updates on app boot
      });

      // Listen for new service worker taking over
      const handleControllerChange = () => {
        console.log('New app version installed. Reloading...');
      };
      navigator.serviceWorker.addEventListener('controllerchange', handleControllerChange);
      return () => navigator.serviceWorker.removeEventListener('controllerchange', handleControllerChange);
    }

    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }, []);

const [isDarkMode, setIsDarkMode] = useState(() => {
    return localStorage.getItem('theme') === 'dark';
  });

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [isDarkMode]);

  const [recipeCategory, setRecipeCategory] = useState<'all' | 'protein' | 'bulk' | 'lean' | 'fat'>('all');

  const [showInlinePresetForm, setShowInlinePresetForm] = useState(false);
  const [inlinePresetName, setInlinePresetName] = useState('');
  const [inlinePresetCalories, setInlinePresetCalories] = useState('');
  const [inlinePresetProtein, setInlinePresetProtein] = useState('');
  const [inlinePresetCarbs, setInlinePresetCarbs] = useState('');
  const [inlinePresetFat, setInlinePresetFat] = useState('');
  const [inlinePresetSugar, setInlinePresetSugar] = useState('');
  const [inlinePresetNaturalSugar, setInlinePresetNaturalSugar] = useState('');

  // User program customization states
  const [programName, setProgramName] = useState(() => {
    const saved = localStorage.getItem('macrotrack_program_name');
    if (saved) return saved;
    const goal = localStorage.getItem('macrotrack_goal') || 'bulk';
    if (goal === 'bulk') return 'Hypertrophy Bulk';
    if (goal === 'cut') return 'Shred & Cut';
    if (goal === 'maintain') return 'Lean Maintenance & Recomp';
    return 'Nutrition Program';
  });

  const [programDuration, setProgramDuration] = useState<number>(() => {
    const saved = localStorage.getItem('macrotrack_program_duration');
    if (saved) return parseInt(saved, 10);
    const goal = localStorage.getItem('macrotrack_goal') || 'bulk';
    if (goal === 'bulk') return 12;
    if (goal === 'cut') return 8;
    if (goal === 'maintain') return 10;
    return 12;
  });

  const [programCurrentWeek, setProgramCurrentWeek] = useState<number>(() => {
    const saved = localStorage.getItem('macrotrack_program_current_week');
    return saved ? parseInt(saved, 10) : 1;
  });

  // Onboarding Wizard Step & Adaptation Loading Screen States
  const [onboardStep, setOnboardStep] = useState(1);
  const [isAdapting, setIsAdapting] = useState(false);
  const [adaptationMessage, setAdaptationMessage] = useState('');
  const [adaptationProgress, setAdaptationProgress] = useState(0);

  // New Training & Diet Preference States
  const [onboardTrainingStyle, setOnboardTrainingStyle] = useState<string[]>(['hypertrophy']);
  const [onboardExperience, setOnboardExperience] = useState<'beginner' | 'intermediate' | 'advanced'>('intermediate');
  const [onboardDietType, setOnboardDietType] = useState<string[]>(['high_protein']);

  const [onboardCoachRole, setOnboardCoachRole] = useState<'tracking' | 'nutrition' | 'motivation' | 'general'>('tracking');
  const [validationError, setValidationError] = useState('');

  const advanceOnboardStep = (targetStep: number, message: string) => {
    setIsAdapting(true);
    setAdaptationMessage(message);
    setAdaptationProgress(0);

    const totalDuration = 4600; // 4.6s (1 second longer)
    const intervalTime = 50;
    const steps = totalDuration / intervalTime;
    let currentStepCount = 0;

    const interval = setInterval(() => {
      currentStepCount++;
      // Smoothly increment to 99%
      const progress = Math.min(99, Math.floor((currentStepCount / steps) * 100));
      setAdaptationProgress(progress);
      
      if (currentStepCount === Math.floor(steps * 0.33)) {
        setAdaptationMessage("Recalibrating metabolic engines & customized baseline margins...");
      } else if (currentStepCount === Math.floor(steps * 0.66)) {
        setAdaptationMessage("Finalizing AI Coach strategy & dynamic interface configuration...");
      }

      if (currentStepCount >= steps) {
        clearInterval(interval);
        setAdaptationProgress(100);
        setTimeout(() => {
          setOnboardStep(targetStep);
          setIsAdapting(false);
          setAdaptationProgress(0);
        }, 150); // Small delay to show 100% before transition
      }
    }, intervalTime);
  };

  const validateAndAdvance = (currentStep: number, targetStep: number, message: string) => {
    if (currentStep === 1) {
      if (!onboardName.trim()) { setValidationError('Please enter your name.'); return; }
      if (!onboardWeight || Number(onboardWeight) <= 0) { setValidationError('Please enter a valid current weight.'); return; }
      if (!onboardTargetWeight || Number(onboardTargetWeight) <= 0) { setValidationError('Please enter a valid target weight.'); return; }
    }
    if (currentStep === 2) {
      if (!onboardProgramName.trim()) { setValidationError('Please enter your program phase focus name.'); return; }
      if (!onboardProgramDuration || Number(onboardProgramDuration) <= 0) { setValidationError('Please enter a valid program duration in weeks.'); return; }
      if (!onboardProgramCurrentWeek || Number(onboardProgramCurrentWeek) <= 0) { setValidationError('Please enter a valid current week.'); return; }
    }
    if (currentStep === 4) {
      if (!onboardCalories || Number(onboardCalories) <= 0) { setValidationError('Please enter valid target calories.'); return; }
      if (!onboardProtein || Number(onboardProtein) <= 0) { setValidationError('Please enter valid target protein.'); return; }
      if (!onboardCarbs || Number(onboardCarbs) <= 0) { setValidationError('Please enter valid target carbs.'); return; }
      if (!onboardFat || Number(onboardFat) <= 0) { setValidationError('Please enter valid target fat.'); return; }
      if (!onboardSugarLimit || Number(onboardSugarLimit) < 0) { setValidationError('Please enter a valid sugar limit.'); return; }
      if (!onboardWaterTarget || Number(onboardWaterTarget) <= 0) { setValidationError('Please enter a valid water target.'); return; }
    }
    setValidationError('');
    advanceOnboardStep(targetStep, message);
  };

  // Local state for onboarding program details
  const [onboardProgramName, setOnboardProgramName] = useState('Hypertrophy Bulk');
  const [onboardProgramDuration, setOnboardProgramDuration] = useState('12');
  const [onboardProgramCurrentWeek, setOnboardProgramCurrentWeek] = useState('1');
  const [hasManuallyEditedProgram, setHasManuallyEditedProgram] = useState(false);

  // Local state for onboarding
  const [onboardName, setOnboardName] = useState('');
  const [onboardGoal, setOnboardGoal] = useState<'bulk' | 'cut' | 'maintain'>('bulk');
  const [onboardWeight, setOnboardWeight] = useState('');
  const [onboardTargetWeight, setOnboardTargetWeight] = useState('');
  const [onboardLiftingDays, setOnboardLiftingDays] = useState<number[]>([1, 3, 5]); // default Mon, Wed, Fri (1, 3, 5)
  const [onboardSupps, setOnboardSupps] = useState<string[]>(['creatine', 'fish_oil', 'multi']);

  // Custom user objectives and custom supplements during onboarding
  const [onboardCalories, setOnboardCalories] = useState('2500');
  const [onboardProtein, setOnboardProtein] = useState('150');
  const [onboardCarbs, setOnboardCarbs] = useState('300');
  const [onboardFat, setOnboardFat] = useState('100');
  const [onboardWaterTarget, setOnboardWaterTarget] = useState('112');
  const [onboardSugarLimit, setOnboardSugarLimit] = useState('50');

  const [onboardCustomSupps, setOnboardCustomSupps] = useState<Supplement[]>([]);
  const [onboardNewSuppName, setOnboardNewSuppName] = useState('');
  const [onboardNewSuppDose, setOnboardNewSuppDose] = useState('');

  const [textInput, setTextInput] = useState('');
  const [imageFiles, setImageFiles] = useState<FileList | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Active tabs state: default is 'manual'
  const [activeTab, setActiveTab] = useState<'manual' | 'ai' | 'builder'>('manual');
  const [manualName, setManualName] = useState('');
  const [manualCalories, setManualCalories] = useState('');
  const [manualProtein, setManualProtein] = useState('');
  const [manualCarbs, setManualCarbs] = useState('');
  const [manualFat, setManualFat] = useState('');
  const [manualSugar, setManualSugar] = useState('');
  const [manualNaturalSugar, setManualNaturalSugar] = useState('');

  // Custom configuration panel states
  const [showCustomizePanel, setShowCustomizePanel] = useState(false);
  const [activeSettingsTab, setActiveSettingsTab] = useState<'goals' | 'presets' | 'supps' | 'colors' | 'profile'>('goals');

  // 2nd Accent Color State
  const [activeAccentId, setActiveAccentId] = useState(() => getSavedAccentId());

  useEffect(() => {
    applyAccentColor(activeAccentId);
  }, [activeAccentId]);

  // Analytics Tracking
  useEffect(() => {
    let userId = localStorage.getItem('macrotrack_user_id');
    if (!userId) {
      userId = crypto.randomUUID();
      localStorage.setItem('macrotrack_user_id', userId);
    }
    const isPWA = window.matchMedia('(display-mode: standalone)').matches || (window.navigator as any).standalone;
    fetch('/api/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId, isPWA })
    }).catch(() => {}); // silent fail
  }, []);

  const handleSelectAccent = (presetId: string) => {
    setActiveAccentId(presetId);
    applyAccentColor(presetId);
  };

  // Input states for setting edits
  const [editCalories, setEditCalories] = useState(targets.calories.toString());
  const [editProtein, setEditProtein] = useState(targets.protein.toString());
  const [editCarbs, setEditCarbs] = useState(targets.carbs.toString());
  const [editFat, setEditFat] = useState(targets.fat.toString());
  const [editSugar, setEditSugar] = useState(targets.sugar.toString());
  const [editWater, setEditWater] = useState(targets.water.toString());

  // Input states for creating a preset
  const [newPresetName, setNewPresetName] = useState('');
  const [newPresetCalories, setNewPresetCalories] = useState('');
  const [newPresetProtein, setNewPresetProtein] = useState('');
  const [newPresetCarbs, setNewPresetCarbs] = useState('');
  const [newPresetFat, setNewPresetFat] = useState('');
  const [newPresetSugar, setNewPresetSugar] = useState('');
  const [newPresetNaturalSugar, setNewPresetNaturalSugar] = useState('');

  // Input states for creating a supplement
  const [newSuppName, setNewSuppName] = useState('');
  const [newSuppDose, setNewSuppDose] = useState('');
  const [newSuppLogAsMeal, setNewSuppLogAsMeal] = useState(true);

  // Custom confirmation modal state
  const [confirmConfig, setConfirmConfig] = useState<{
    isOpen: boolean;
    message: string;
    resolve: (value: boolean) => void;
  } | null>(null);

  const showConfirm = (message: string): Promise<boolean> => {
    return new Promise((resolve) => {
      setConfirmConfig({
        isOpen: true,
        message,
        resolve,
      });
    });
  };

  // Weight tracker input
  const [inputWeight, setInputWeight] = useState('');
  const [customWaterInput, setCustomWaterInput] = useState('');

  // Sleep tracker states
  const [sleepLogs, setSleepLogs] = useState<Record<string, { bedTime: string; wakeTime: string; duration: number }>>(() => {
    const saved = localStorage.getItem('macrotrack_sleeplogs');
    if (!saved) return {};
    try {
      return JSON.parse(saved);
    } catch (e) {
      return {};
    }
  });
  const [inputBedTime, setInputBedTime] = useState('');
  const [inputWakeTime, setInputWakeTime] = useState('');

  const calculateSleepDuration = (bed: string, wake: string): number => {
    if (!bed || !wake) return 0;
    const [bHour, bMin] = bed.split(':').map(Number);
    const [wHour, wMin] = wake.split(':').map(Number);

    const bedDate = new Date(2026, 0, 1, bHour, bMin);
    let wakeDate = new Date(2026, 0, 1, wHour, wMin);

    if (wakeDate < bedDate) {
      wakeDate.setDate(wakeDate.getDate() + 1);
    }

    const diffMs = wakeDate.getTime() - bedDate.getTime();
    return Math.round((diffMs / (1000 * 60 * 60)) * 10) / 10;
  };

  const formatTime12h = (timeStr: string) => {
    if (!timeStr) return '';
    const [h, m] = timeStr.split(':').map(Number);
    const ampm = h >= 12 ? 'PM' : 'AM';
    const hour = h % 12 || 12;
    const min = m < 10 ? `0${m}` : m;
    return `${hour}:${min} ${ampm}`;
  };

  const logSleep = () => {
    if (!inputBedTime || !inputWakeTime) {
      alert('Please select both bedtime and wake time.');
      return;
    }
    const duration = calculateSleepDuration(inputBedTime, inputWakeTime);
    setSleepLogs(prev => ({
      ...prev,
      [selectedDate]: {
        bedTime: inputBedTime,
        wakeTime: inputWakeTime,
        duration
      }
    }));
    setInputBedTime('');
    setInputWakeTime('');
  };

  // Meal builder states
  const [builderItems, setBuilderItems] = useState<BuilderItem[]>([]);
  const [selectedFoodId, setSelectedFoodId] = useState(genericFoods[0].id);
  const [foodAmount, setFoodAmount] = useState(genericFoods[0].defaultAmount.toString());
  const [builderMealName, setBuilderMealName] = useState('');

  // Update edit goal inputs when targets change
  useEffect(() => {
    setEditCalories(targets.calories.toString());
    setEditProtein(targets.protein.toString());
    setEditCarbs(targets.carbs.toString());
    setEditFat(targets.fat.toString());
    setEditSugar(targets.sugar.toString());
    setEditWater(targets.water.toString());
  }, [targets]);

  // Persist States to LocalStorage
  useEffect(() => {
    localStorage.setItem('macrotrack_meals', JSON.stringify(meals));
  }, [meals]);

  useEffect(() => {
    localStorage.setItem('macrotrack_water', JSON.stringify(water));
  }, [water]);

  useEffect(() => {
    localStorage.setItem('macrotrack_targets', JSON.stringify(targets));
  }, [targets]);

  useEffect(() => {
    localStorage.setItem('macrotrack_presets', JSON.stringify(presets));
  }, [presets]);

  useEffect(() => {
    localStorage.setItem('macrotrack_supplements', JSON.stringify(supplements));
  }, [supplements]);

  useEffect(() => {
    localStorage.setItem('macrotrack_supplogs', JSON.stringify(supplementLogs));
  }, [supplementLogs]);

  useEffect(() => {
    localStorage.setItem('macrotrack_weightlogs', JSON.stringify(weightLogs));
  }, [weightLogs]);

  useEffect(() => {
    localStorage.setItem('macrotrack_physique_photos', JSON.stringify(physiquePhotos));
  }, [physiquePhotos]);

  useEffect(() => {
    localStorage.setItem('macrotrack_sleeplogs', JSON.stringify(sleepLogs));
  }, [sleepLogs]);

  useEffect(() => {
    const filtered = recipeCategory === 'all' 
      ? genericFoods 
      : genericFoods.filter(f => f.category === recipeCategory);
    if (filtered.length > 0) {
      if (!filtered.some(f => f.id === selectedFoodId)) {
        setSelectedFoodId(filtered[0].id);
        setFoodAmount(filtered[0].defaultAmount.toString());
      }
    }
  }, [recipeCategory, selectedFoodId]);

  useEffect(() => {
    localStorage.setItem('macrotrack_lifting_logs', JSON.stringify(liftingLogs));
  }, [liftingLogs]);
  
  useEffect(() => {
    localStorage.setItem('macrotrack_lifting_maxes', JSON.stringify(liftingMaxes));
  }, [liftingMaxes]);

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const keyParam = urlParams.get('key');
    if (keyParam) {
      localStorage.setItem('macrotrack_key', keyParam);
      setApiKey(keyParam);
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }, []);

  // Dynamic calibration of recommended targets during onboarding, allowing overrides
  useEffect(() => {
    if (onboardGoal === 'bulk') {
      setOnboardCalories('3800');
      setOnboardProtein('180');
      setOnboardCarbs('500');
      setOnboardFat('120');
      setOnboardWaterTarget('112');
      setOnboardSugarLimit('50');
      if (!hasManuallyEditedProgram) {
        setOnboardProgramName('Hypertrophy Bulk');
        setOnboardProgramDuration('12');
        setOnboardProgramCurrentWeek('1');
      }
    } else if (onboardGoal === 'cut') {
      setOnboardCalories('2200');
      setOnboardProtein('170');
      setOnboardCarbs('200');
      setOnboardFat('75');
      setOnboardWaterTarget('96');
      setOnboardSugarLimit('40');
      if (!hasManuallyEditedProgram) {
        setOnboardProgramName('Shred & Cut');
        setOnboardProgramDuration('8');
        setOnboardProgramCurrentWeek('1');
      }
    } else if (onboardGoal === 'maintain') {
      setOnboardCalories('2800');
      setOnboardProtein('160');
      setOnboardCarbs('320');
      setOnboardFat('90');
      setOnboardWaterTarget('100');
      setOnboardSugarLimit('50');
      if (!hasManuallyEditedProgram) {
        setOnboardProgramName('Lean Maintenance & Recomp');
        setOnboardProgramDuration('10');
        setOnboardProgramCurrentWeek('1');
      }
    }
  }, [onboardGoal]);

  // Check if selected date is a lifting day (uses user's custom schedule or defaults to Mon, Wed, Fri)
  const isLiftingDay = (dateStr: string) => {
    const parts = dateStr.split('-');
    if (parts.length === 3) {
      const year = parseInt(parts[0], 10);
      const month = parseInt(parts[1], 10) - 1;
      const day = parseInt(parts[2], 10);
      const d = new Date(year, month, day);
      const dayOfWeek = d.getDay(); // 0 = Sun, 1 = Mon, ..., 6 = Sat
      return gymDays.includes(dayOfWeek);
    }
    return false;
  };

  // Water Ingestion Handlers
  const currentWater = water[selectedDate] || 0;
  const updateWater = (amount: number) => {
    setWater(prev => {
      const current = prev[selectedDate] || 0;
      const next = Math.max(current + amount, 0);
      
      // Automatically log "Hydration Goal Completed" to history (Appended to bottom)
      const targetWater = targets.water;
      if (next >= targetWater && current < targetWater) {
        const alreadyLogged = meals.some(m => m.date === selectedDate && m.name.includes('Hydration Goal Completed'));
        if (!alreadyLogged) {
          const waterLog: Meal = {
            id: crypto.randomUUID(),
            date: selectedDate,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            name: `Hydration Goal Completed (${targetWater} oz)`,
            calories: 0,
            protein: 0,
            carbs: 0,
            fat: 0,
            sugar: 0,
            naturalSugar: 0
          };
          setMeals(mPrev => [...mPrev, waterLog]);
        }
      } else if (next < targetWater && current >= targetWater) {
        setMeals(mPrev => mPrev.filter(m => !(m.date === selectedDate && m.name.includes('Hydration Goal Completed'))));
      }

      return {
        ...prev,
        [selectedDate]: next
      };
    });
  };

  // Toggle Custom Supplement Ingestion
  const toggleSupplement = (suppId: string) => {
    const supp = supplements.find(s => s.id === suppId);
    if (!supp) return;

    const currentTaken = supplementLogs[selectedDate] || [];
    const isLogged = currentTaken.includes(suppId);
    
    let nextTaken: string[];
    const shouldLog = true;

    if (isLogged) {
      nextTaken = currentTaken.filter(id => id !== suppId);
      if (shouldLog) {
        setMeals(prev => prev.filter(m => !(m.date === selectedDate && m.name === `${supp.name} Dose (${supp.dose})`)));
      }
    } else {
      nextTaken = [...currentTaken, suppId];
      if (shouldLog) {
        const suppLog: Meal = {
          id: crypto.randomUUID(),
          date: selectedDate,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          name: `${supp.name} Dose (${supp.dose})`,
          calories: 0,
          protein: 0,
          carbs: 0,
          fat: 0,
          sugar: 0,
          naturalSugar: 0
        };
        setMeals(prev => [...prev, suppLog]);
      }
    }
    
    setSupplementLogs(prev => ({
      ...prev,
      [selectedDate]: nextTaken
    }));
  };

  // Log Daily Weight
  const logWeight = () => {
    const w = parseFloat(inputWeight);
    if (isNaN(w) || w <= 0) {
      alert('Please enter a valid weight (e.g. 185.4)');
      return;
    }
    setWeightLogs(prev => ({
      ...prev,
      [selectedDate]: w
    }));
    setInputWeight('');
  };

  // Add Item to Recipe Builder
  const addFoodToBuilder = () => {
    const food = genericFoods.find(f => f.id === selectedFoodId);
    if (!food) return;
    const amount = parseFloat(foodAmount);
    if (isNaN(amount) || amount <= 0) {
      alert('Please enter a valid amount.');
      return;
    }
    
    const newItem: BuilderItem = {
      id: crypto.randomUUID(),
      foodId: food.id,
      name: `${food.name} (${amount} ${food.unit})`,
      amount,
      calories: Math.round(food.caloriesPerUnit * amount),
      protein: Math.round(food.proteinPerUnit * amount * 10) / 10,
      carbs: Math.round(food.carbsPerUnit * amount * 10) / 10,
      fat: Math.round(food.fatPerUnit * amount * 10) / 10,
      sugar: Math.round(food.sugarPerUnit * amount * 10) / 10,
      naturalSugar: Math.round(food.naturalSugarPerUnit * amount * 10) / 10
    };
    
    setBuilderItems(prev => [...prev, newItem]);
    if (!builderMealName) {
      setBuilderMealName('Custom Built Meal');
    }
  };

  // Log Recipe Builder meal into history
  const logBuilderMeal = () => {
    if (builderItems.length === 0) return;
    const mealName = builderMealName.trim() || 'Custom Built Meal';
    
    const totalMacros = builderItems.reduce((acc, item) => {
      acc.calories += item.calories;
      acc.protein += item.protein;
      acc.carbs += item.carbs;
      acc.fat += item.fat;
      acc.sugar += item.sugar;
      acc.naturalSugar += item.naturalSugar;
      return acc;
    }, { calories: 0, protein: 0, carbs: 0, fat: 0, sugar: 0, naturalSugar: 0 });
    
    const newMeal: Meal = {
      id: crypto.randomUUID(),
      date: selectedDate,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      name: mealName.toUpperCase(),
      calories: Math.round(totalMacros.calories),
      protein: Math.round(totalMacros.protein * 10) / 10,
      carbs: Math.round(totalMacros.carbs * 10) / 10,
      fat: Math.round(totalMacros.fat * 10) / 10,
      sugar: Math.round(totalMacros.sugar * 10) / 10,
      naturalSugar: Math.round(totalMacros.naturalSugar * 10) / 10
    };
    
    setMeals(prev => [...prev, newMeal]);
    setBuilderItems([]);
    setBuilderMealName('');

    setTimeout(async () => {
      const saveAsPreset = await showConfirm(`Would you like to save "${newMeal.name}" as a preset meal for quick logging?`);
      if (saveAsPreset) {
        const newPreset: PresetMeal = {
          id: crypto.randomUUID(),
          name: newMeal.name,
          calories: newMeal.calories,
          protein: newMeal.protein,
          carbs: newMeal.carbs,
          fat: newMeal.fat,
          sugar: newMeal.sugar,
          naturalSugar: newMeal.naturalSugar
        };
        setPresets(prev => [...prev, newPreset]);
      }
    }, 100);
  };

  // Create custom preset meal
  const createPreset = () => {
    if (!newPresetName) {
      alert('Please enter a meal name.');
      return;
    }
    const item: PresetMeal = {
      id: crypto.randomUUID(),
      name: newPresetName.toUpperCase(),
      calories: parseInt(newPresetCalories) || 0,
      protein: parseInt(newPresetProtein) || 0,
      carbs: parseInt(newPresetCarbs) || 0,
      fat: parseInt(newPresetFat) || 0,
      sugar: parseInt(newPresetSugar) || 0,
      naturalSugar: parseInt(newPresetNaturalSugar) || 0
    };
    setPresets(prev => [...prev, item]);
    
    setNewPresetName('');
    setNewPresetCalories('');
    setNewPresetProtein('');
    setNewPresetCarbs('');
    setNewPresetFat('');
    setNewPresetSugar('');
    setNewPresetNaturalSugar('');
  };

  // Create custom supplement
  const createSupplement = () => {
    if (!newSuppName) {
      alert('Please enter a supplement name.');
      return;
    }
    const item: Supplement = {
      id: crypto.randomUUID(),
      name: newSuppName,
      dose: newSuppDose || '1 dose',
      logAsMeal: newSuppLogAsMeal
    };
    setSupplements(prev => [...prev, item]);
    
    setNewSuppName('');
    setNewSuppDose('');
    setNewSuppLogAsMeal(true);
  };

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        const base64String = (reader.result as string).split(',')[1];
        resolve(base64String);
      };
      reader.onerror = error => reject(error);
    });
  };

  const handleClearDay = async () => {
    if (await showConfirm(`Are you sure you want to clear all tracked items for ${selectedDate}?`)) {
      setMeals(prev => prev.filter(m => m.date !== selectedDate));
      setWater(prev => {
        const next = { ...prev };
        delete next[selectedDate];
        return next;
      });
      setSupplementLogs(prev => {
        const next = { ...prev };
        delete next[selectedDate];
        return next;
      });
      setWeightLogs(prev => {
        const next = { ...prev };
        delete next[selectedDate];
        return next;
      });
    }
  };

  const handleClearWeek = async () => {
    if (await showConfirm('Are you sure you want to clear all tracked items for the entire week?')) {
      const days = getDaysList().map(d => d.dateStr);
      setMeals(prev => prev.filter(m => !days.includes(m.date)));
      setWater(prev => {
        const next = { ...prev };
        days.forEach(d => delete next[d]);
        return next;
      });
      setSupplementLogs(prev => {
        const next = { ...prev };
        days.forEach(d => delete next[d]);
        return next;
      });
      setWeightLogs(prev => {
        const next = { ...prev };
        days.forEach(d => delete next[d]);
        return next;
      });
    }
  };

  // Filter and compute meal totals
  const filteredMeals = meals.filter(m => m.date === selectedDate);
  const totals = filteredMeals.reduce((acc, m) => {
    acc.calories += m.calories;
    acc.protein += m.protein;
    acc.carbs += m.carbs;
    acc.fat += m.fat;
    acc.sugar += m.sugar || 0;
    acc.naturalSugar += m.naturalSugar || 0;
    return acc;
  }, { calories: 0, protein: 0, carbs: 0, fat: 0, sugar: 0, naturalSugar: 0 });

  // Generate list of the current calendar week starting on Sunday
  const getDaysList = () => {
    const list = [];
    const base = new Date();
    const dayOfWeek = base.getDay(); // 0 = Sun, 1 = Mon, etc.
    
    // Start at Sunday of the current week
    const sunday = new Date(base);
    sunday.setDate(base.getDate() - dayOfWeek);

    for (let i = 0; i < 7; i++) {
      const d = new Date(sunday);
      d.setDate(sunday.getDate() + i);
      const dateStr = getLocalDateString(d);
      const dayName = d.toLocaleDateString([], { weekday: 'short' });
      const dayNum = d.getDate();
      list.push({ dateStr, dayName, dayNum });
    }
    return list;
  };

  const localHeuristicDecoder = (text: string): {
    name: string;
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
    sugar: number;
    naturalSugar: number;
  } => {
    const normalized = text.toLowerCase();
    
    // Custom definitions for common ingredients that might not be in genericFoods
    const commonAdditions = [
      { keywords: ['whey', 'protein powder', 'protein shake', 'scoop'], name: 'Protein Powder', calories: 120, protein: 24, carbs: 3, fat: 1.5, sugar: 1, naturalSugar: 0 },
      { keywords: ['milk'], name: 'Milk', calories: 120, protein: 8, carbs: 12, fat: 5, sugar: 12, naturalSugar: 0 }, 
      { keywords: ['steak', 'beef steak', 'sirloin'], name: 'Beef Steak', calories: 250, protein: 26, carbs: 0, fat: 15, sugar: 0, naturalSugar: 0 },
      { keywords: ['apple'], name: 'Apple', calories: 95, protein: 0.5, carbs: 25, fat: 0.3, sugar: 19, naturalSugar: 0 }
    ];

    let totalCal = 0;
    let totalProt = 0;
    let totalCarb = 0;
    let totalFat = 0;
    let totalSugar = 0;
    let totalNatSugar = 0;
    const ingredientsMatched: string[] = [];

    // Split into sentences/clauses by punctuation or the word 'and' with word boundaries
    const clauses = normalized.split(/,|\.|\+|\n|\band\b/).map(c => c.trim()).filter(Boolean);

    clauses.forEach(clause => {
      // Try to find a number in this clause
      const numMatch = clause.match(/\d+(\.\d+)?/);
      const quantity = numMatch ? parseFloat(numMatch[0]) : null;

      const clauseNormalized = clause.toLowerCase();

      // Check generic foods first
      let matched = false;
      for (const food of genericFoods) {
        const foodNameLower = food.name.toLowerCase();
        const baseName = foodNameLower.replace(/\(.*\)/, '').trim();
        
        let isMatch = false;
        
        // Exact / Specific checks for trickier words
        if (food.id === 'gf-5' && (clauseNormalized.includes('egg white') || clauseNormalized.includes('eggwhite'))) {
          isMatch = true;
        } else if (food.id === 'gf-4' && !clauseNormalized.includes('egg white') && !clauseNormalized.includes('eggwhite') && (clauseNormalized.includes('egg') || clauseNormalized.includes('eggs'))) {
          isMatch = true;
        } else if (food.id === 'gf-2' && clauseNormalized.includes('white rice')) {
          isMatch = true;
        } else if (food.id === 'gf-3' && clauseNormalized.includes('brown rice')) {
          isMatch = true;
        } else if (food.id === 'gf-2' && clauseNormalized.includes('rice') && !clauseNormalized.includes('brown')) {
          isMatch = true;
        } else if (food.id === 'gf-11' && (clauseNormalized.includes('sweet potato') || clauseNormalized.includes('sweetpotato'))) {
          isMatch = true;
        } else if (food.id === 'gf-11' && clauseNormalized.includes('potato') && !clauseNormalized.includes('sweet')) {
          isMatch = true;
        } else if (food.id === 'gf-1' && clauseNormalized.includes('chicken')) {
          isMatch = true;
        } else if (food.id === 'gf-9' && clauseNormalized.includes('beef')) {
          isMatch = true;
        } else if (food.id === 'gf-10' && clauseNormalized.includes('salmon')) {
          isMatch = true;
        } else if (food.id === 'gf-14' && clauseNormalized.includes('yogurt')) {
          isMatch = true;
        } else if (food.id === 'gf-16' && clauseNormalized.includes('turkey')) {
          isMatch = true;
        } else if (food.id === 'gf-17' && clauseNormalized.includes('tuna')) {
          isMatch = true;
        } else if (food.id === 'gf-18' && clauseNormalized.includes('cottage cheese')) {
          isMatch = true;
        } else if (food.id === 'gf-8' && (clauseNormalized.includes('oats') || clauseNormalized.includes('oatmeal'))) {
          isMatch = true;
        } else if (food.id === 'gf-12' && clauseNormalized.includes('banana')) {
          isMatch = true;
        } else if (food.id === 'gf-19' && clauseNormalized.includes('pasta')) {
          isMatch = true;
        } else if (food.id === 'gf-20' && (clauseNormalized.includes('bread') || clauseNormalized.includes('toast'))) {
          isMatch = true;
        } else if (food.id === 'gf-21' && clauseNormalized.includes('honey')) {
          isMatch = true;
        } else if (food.id === 'gf-22' && clauseNormalized.includes('broccoli')) {
          isMatch = true;
        } else if (food.id === 'gf-23' && clauseNormalized.includes('spinach')) {
          isMatch = true;
        } else if (food.id === 'gf-24' && (clauseNormalized.includes('blueberries') || clauseNormalized.includes('blueberry') || clauseNormalized.includes('berries') || clauseNormalized.includes('berry'))) {
          isMatch = true;
        } else if (food.id === 'gf-7' && (clauseNormalized.includes('peanut butter') || clauseNormalized.includes('pb'))) {
          isMatch = true;
        } else if (food.id === 'gf-13' && clauseNormalized.includes('olive oil')) {
          isMatch = true;
        } else if (food.id === 'gf-15' && (clauseNormalized.includes('almond') || clauseNormalized.includes('nuts') || clauseNormalized.includes('nut'))) {
          isMatch = true;
        } else if (food.id === 'gf-25' && clauseNormalized.includes('avocado')) {
          isMatch = true;
        } else {
          // Broad fallback matching
          const simpleName = baseName.replace('cooked', '').replace('raw', '').trim().toLowerCase();
          const words = simpleName.split(' ');
          isMatch = words.some(w => w.length > 3 && clauseNormalized.includes(w));
        }

        if (isMatch) {
          let multiplier = food.defaultAmount;
          if (quantity !== null) {
            if (food.unit === 'g' && quantity < 15) {
              multiplier = quantity * food.defaultAmount;
            } else {
              multiplier = quantity;
            }
          }
          
          totalCal += food.caloriesPerUnit * multiplier;
          totalProt += food.proteinPerUnit * multiplier;
          totalCarb += food.carbsPerUnit * multiplier;
          totalFat += food.fatPerUnit * multiplier;
          totalSugar += food.sugarPerUnit * multiplier;
          totalNatSugar += food.naturalSugarPerUnit * multiplier;
          ingredientsMatched.push(`${quantity !== null ? quantity : ''} ${food.name}`.trim());
          matched = true;
          break;
        }
      }

      if (!matched) {
        for (const addition of commonAdditions) {
          if (addition.keywords.some(k => clauseNormalized.includes(k))) {
            const mult = quantity !== null ? quantity : 1;
            totalCal += addition.calories * mult;
            totalProt += addition.protein * mult;
            totalCarb += addition.carbs * mult;
            totalFat += addition.fat * mult;
            totalSugar += addition.sugar * mult;
            totalNatSugar += addition.naturalSugar * mult;
            ingredientsMatched.push(`${mult}x ${addition.name}`);
            matched = true;
            break;
          }
        }
      }
    });

    if (ingredientsMatched.length === 0) {
      totalCal = 550;
      totalProt = 35;
      totalCarb = 60;
      totalFat = 15;
      totalSugar = 3;
      totalNatSugar = 5;
      ingredientsMatched.push('Estimated Healthy Meal');
    }

    const name = ingredientsMatched.join(' + ');

    return {
      name: name.length > 50 ? name.slice(0, 47) + '...' : name,
      calories: Math.round(totalCal),
      protein: Math.round(totalProt * 10) / 10,
      carbs: Math.round(totalCarb * 10) / 10,
      fat: Math.round(totalFat * 10) / 10,
      sugar: Math.round(totalSugar * 10) / 10,
      naturalSugar: Math.round(totalNatSugar * 10) / 10
    };
  };

  const handleDecode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!textInput && (!imageFiles || imageFiles.length === 0)) {
      setError('Please provide a text description or upload a photo.');
      return;
    }

    setLoading(true);
    setError('');

    const hasValidKey = apiKey && apiKey !== 'undefined' && apiKey !== 'null' && apiKey.trim() !== '';

    // If there is no client-side API key configured, use our local heuristic engine immediately!
    // This allows it to work standalone on localhost / anywhere with just the coding.
    if (!hasValidKey) {
      const fallbackMeal = localHeuristicDecoder(textInput || (imageFiles && imageFiles[0] ? "Photo Meal" : "Custom Meal"));
      const newMeal: Meal = {
        id: crypto.randomUUID(),
        date: selectedDate,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        name: fallbackMeal.name,
        calories: fallbackMeal.calories,
        protein: fallbackMeal.protein,
        carbs: fallbackMeal.carbs,
        fat: fallbackMeal.fat,
        sugar: fallbackMeal.sugar,
        naturalSugar: fallbackMeal.naturalSugar
      };

      setMeals(prev => [...prev, newMeal]);
      setTextInput('');
      setImageFiles(null);
      const inputEl = document.getElementById('file-upload') as HTMLInputElement | null;
      if (inputEl) inputEl.value = '';
      setLoading(false);
      return;
    }

    try {
      let imagePart = null;
      if (imageFiles && imageFiles[0]) {
        const base64Data = await fileToBase64(imageFiles[0]);
        imagePart = {
          inlineData: {
            data: base64Data,
            mimeType: imageFiles[0].type
          }
        };
      }

      const userQueryInput = textInput || (imageFiles && imageFiles[0] ? "food in uploaded photo" : "logged food item");
      const promptText = `Analyze the following food item: '${userQueryInput}'. Estimate reasonable macronutrients for the specified portion size. Return ONLY a raw JSON object with keys: foodName, calories, protein, carbs, fat, sugar. Do not include markdown code blocks or additional conversational text.`;

      const contents = [{
        parts: [
          { text: promptText },
          ...(imagePart ? [imagePart] : [])
        ]
      }];

      const generationConfig = {
        responseMimeType: "application/json",
        responseSchema: {
          type: "OBJECT",
          properties: {
            foodName: { type: "STRING" },
            calories: { type: "NUMBER" },
            protein: { type: "NUMBER" },
            carbs: { type: "NUMBER" },
            fat: { type: "NUMBER" },
            sugar: { type: "NUMBER" }
          },
          required: ["foodName", "calories", "protein", "carbs", "fat", "sugar"]
        }
      };

      let response;
      let data;
      
      // Try serverless decode function first
      try {
        response = await fetch('/api/decode', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents,
            generationConfig
          })
        });
        
        if (response.status === 404 || response.status === 500) {
          const errData = await response.json().catch(() => ({}));
          if (response.status === 404 || errData.error?.includes('API Key is not configured')) {
            throw new Error('use_fallback');
          }
        }
        
        data = await response.json();
      } catch (err) {
        if (err instanceof Error && (err.message === 'use_fallback' || err.message.includes('Failed to fetch') || err.message.includes('fetch failed') || err.message.includes('error'))) {
          if (!hasValidKey) {
            const fallbackMeal = localHeuristicDecoder(textInput || (imageFiles && imageFiles[0] ? "Photo Meal" : "Custom Meal"));
            const newMeal: Meal = {
              id: crypto.randomUUID(),
              date: selectedDate,
              timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
              name: fallbackMeal.name,
              calories: fallbackMeal.calories,
              protein: fallbackMeal.protein,
              carbs: fallbackMeal.carbs,
              fat: fallbackMeal.fat,
              sugar: fallbackMeal.sugar,
              naturalSugar: fallbackMeal.naturalSugar
            };

            setMeals(prev => [...prev, newMeal]);
            setTextInput('');
            setImageFiles(null);
            const inputEl = document.getElementById('file-upload') as HTMLInputElement | null;
            if (inputEl) inputEl.value = '';
            setLoading(false);
            return;
          }
          for (let attempt = 0; attempt < 2; attempt++) {
            response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                contents,
                generationConfig
              })
            });
            data = await response.json();

            if (data.error && (data.error.code === 429 || data.error.status === 'RESOURCE_EXHAUSTED' || data.error.message?.includes('429'))) {
              console.warn(`Direct client fetch hit 429 rate limit (Attempt ${attempt + 1}). Waiting 1500ms...`);
              await new Promise(r => setTimeout(r, 1500));
              continue;
            }
            if (!data.error) break;
          }

          if (data?.error) {
            console.warn(`Direct client fetch failed after retries (Code: ${data.error.code}), rotating key...`);
            rotateKeyIndex();
          }
        } else {
          throw err;
        }
      }

      let parsedData: any = null;
      try {
        if (data?.error) {
          rotateKeyIndex();
          throw new Error(data.error.message || 'API Quota Exceeded');
        }
        let rawText = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
        // Clean markdown code blocks (e.g. stripping ```json wrappers)
        rawText = rawText.replace(/```json\s*/gi, '').replace(/```\s*/g, '').trim();
        parsedData = JSON.parse(rawText);
        if (Array.isArray(parsedData)) {
          parsedData = parsedData[0] || {};
        }
      } catch (parseErr) {
        console.warn('Gemini response parsing error, applying local heuristic estimate fallback:', parseErr);
        parsedData = null;
      }

      let foodName = parsedData?.foodName || parsedData?.name || textInput || (imageFiles && imageFiles[0] ? "Photo Meal" : "Decoded Meal");
      let calories = Number(parsedData?.calories) || 0;
      let protein = Number(parsedData?.protein) || 0;
      let carbs = Number(parsedData?.carbs) || 0;
      let fat = Number(parsedData?.fat) || 0;
      let sugar = Number(parsedData?.sugar) || 0;

      // Validate that calories/macros are greater than 0 before updating meal history state
      if (calories <= 0 || (protein <= 0 && carbs <= 0 && fat <= 0)) {
        const fallback = localHeuristicDecoder(textInput || foodName);
        foodName = fallback.name;
        calories = fallback.calories;
        protein = fallback.protein;
        carbs = fallback.carbs;
        fat = fallback.fat;
        sugar = fallback.sugar;
      }

      const newMeal: Meal = {
        id: crypto.randomUUID(),
        date: selectedDate,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        name: foodName,
        calories: calories,
        protein: protein,
        carbs: carbs,
        fat: fat,
        sugar: sugar,
        naturalSugar: Number(parsedData?.naturalSugar) || 0
      };

      setMeals(prev => [...prev, newMeal]);
      setTextInput('');
      setImageFiles(null);
      
      const fileInput = document.getElementById('file-upload') as HTMLInputElement;
      if (fileInput) fileInput.value = '';

    } catch (err: any) {
      setError(err.message || 'Could not parse meal data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleAddManual = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualName.trim()) {
      setError('Please provide a meal name.');
      return;
    }
    const newMeal: Meal = {
      id: crypto.randomUUID(),
      date: selectedDate,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      name: manualName,
      calories: Number(manualCalories) || 0,
      protein: Number(manualProtein) || 0,
      carbs: Number(manualCarbs) || 0,
      fat: Number(manualFat) || 0,
      sugar: Number(manualSugar) || 0,
      naturalSugar: Number(manualNaturalSugar) || 0
    };
    setMeals(prev => [...prev, newMeal]);
    
    // Clear form
    setManualName('');
    setManualCalories('');
    setManualProtein('');
    setManualCarbs('');
    setManualFat('');
    setManualSugar('');
    setManualNaturalSugar('');
    setError('');
  };

  const deleteMeal = (id: string) => {
    setMeals(prev => prev.filter(m => m.id !== id));
  };

  const getPercent = (current: number, target: number) => Math.min(Math.round((current / target) * 100), 100);

  // Dynamic progress bar coloring based on percentage zones
  // Standard targets: 0-49% is red, 50-74% is yellow, 75-100% is green
  // Limit blocks (e.g. sugar): 0-49% is green, 50-74% is yellow, 75-100% is red
  const getProgressBarColor = (current: number, target: number, isLimit: boolean = false) => {
    const percentage = target > 0 ? (current / target) * 100 : 0;
    if (isLimit) {
      if (percentage < 50) return 'bg-emerald-500';
      if (percentage < 75) return 'bg-yellow-500';
      return 'bg-red-500';
    } else {
      if (percentage < 50) return 'bg-red-500';
      if (percentage < 75) return 'bg-yellow-500';
      return 'bg-emerald-500';
    }
  };

  const getSelectedDateDisplay = () => {
    const today = getLocalDateString(new Date());
    if (selectedDate === today) return 'Today';
    
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    if (selectedDate === getLocalDateString(yesterday)) return 'Yesterday';

    return new Date(selectedDate).toLocaleDateString([], { month: 'short', day: 'numeric', weekday: 'long' });
  };

  const renderDailyWeightCheck = () => {
    const today = getLocalDateString(new Date());
    if (weightLogs[today] !== undefined || !setupCompleted) return null;
    
    return (
      <div className="bg-gradient-to-r from-cyan-500/15 via-cyan-600/5 to-transparent p-5 rounded-2xl border border-cyan-500/25 shadow-md flex flex-col md:flex-row justify-between items-start md:items-center gap-4 transition-all duration-300">
        <div className="space-y-1">
          <h3 className="text-sm font-black uppercase tracking-wider text-slate-800 dark:text-slate-100 flex items-center gap-2">
            <Scale className="w-5 h-5 text-cyan-650 animate-pulse" />
            Daily Weight Check-in
          </h3>
          <p className="text-xs text-slate-655 font-semibold">
            Hey {username || 'Athlete'}, keep your 7-day weight trend accurate by logging today's body weight!
          </p>
        </div>
        <div className="flex flex-col sm:flex-row w-full md:w-auto gap-2">
          <input
            type="number"
            step="1"
            placeholder="Weight (lbs)"
            id="quick-weight-input"
            className="bg-white dark:bg-black border border-cyan-500/30 rounded-xl px-3 py-2 text-sm font-bold focus:outline-none focus:border-cyan-500 text-slate-800 dark:text-slate-100 w-full md:w-32 shadow-inner"
          />
          <button
            onClick={() => {
              const inputEl = document.getElementById('quick-weight-input') as HTMLInputElement | null;
              const w = parseFloat(inputEl?.value || '');
              if (!isNaN(w) && w > 0) {
                setWeightLogs(prev => {
                  const next = { ...prev, [today]: w };
                  localStorage.setItem('macrotrack_weightlogs', JSON.stringify(next));
                  return next;
                });
                if (inputEl) inputEl.value = '';
              } else {
                alert('Please enter a valid weight in lbs.');
              }
            }}
            className="bg-cyan-500 hover:bg-cyan-600 text-white font-black px-5 py-2 rounded-xl text-xs uppercase tracking-wider transition-all shadow-sm"
          >
            Check In
          </button>
        </div>
      </div>
    );
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX_WIDTH = 500;
        const scale = MAX_WIDTH / img.width;
        canvas.width = MAX_WIDTH;
        canvas.height = img.height * scale;
        const ctx = canvas.getContext('2d');
        ctx?.drawImage(img, 0, 0, canvas.width, canvas.height);
        
        // Compress to JPEG with 0.6 quality
        const compressedBase64 = canvas.toDataURL('image/jpeg', 0.6);
        
        const today = getLocalDateString(new Date());
        const newPhoto: PhysiquePhoto = {
          id: crypto.randomUUID(),
          date: today,
          image: compressedBase64,
          weight: weightLogs[today] || null,
          notes: ''
        };
        
        setPhysiquePhotos(prev => [newPhoto, ...prev]);
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
  };
  
  const updatePhotoNotes = (id: string, notes: string) => {
    setPhysiquePhotos(prev => prev.map(p => p.id === id ? { ...p, notes } : p));
  };
  
  const deletePhoto = (id: string) => {
    setPhysiquePhotos(prev => prev.filter(p => p.id !== id));
  };

  const getWeeklyDigest = () => {
    const today = new Date(selectedDate);
    let liftCompleted = 0;
    let liftScheduled = 0;
    let caloriesMet = 0;
    let waterMet = 0;
    let weightsLogged = 0;
    let weightSum = 0;
    
    for (let i = 0; i < 7; i++) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const dateStr = getLocalDateString(d);
      
      const dayMeals = meals.filter(m => m.date === dateStr);
      const dayCalories = dayMeals.reduce((sum, m) => sum + m.calories, 0);
      if (dayCalories >= targets.calories * 0.85 && dayCalories <= targets.calories * 1.15) {
        caloriesMet++;
      }
      
      const dayWater = water[dateStr] || 0;
      if (dayWater >= targets.water) {
        waterMet++;
      }
      
      if (isLiftingDay(dateStr)) {
        liftScheduled++;
        const logs = liftingLogs[dateStr];
        if (logs?.workout) {
          liftCompleted++;
        }
      }
      
      if (weightLogs[dateStr] !== undefined) {
        weightsLogged++;
        weightSum += weightLogs[dateStr];
      }
    }
    
    let weightTrendStr = 'No weight logged recently';
    const datesSorted = Object.keys(weightLogs).sort();
    if (datesSorted.length >= 2) {
      const firstW = weightLogs[datesSorted[0]];
      const lastW = weightLogs[datesSorted[datesSorted.length - 1]];
      const diff = lastW - firstW;
      weightTrendStr = diff === 0 
        ? 'Weight is maintaining' 
        : `${diff > 0 ? '+' : ''}${diff.toFixed(1)} lbs overall trend`;
    }
    
    return {
      liftCompleted,
      liftScheduled,
      caloriesMet,
      waterMet,
      weightsLogged,
      weightTrendStr,
      avgWeight: weightsLogged > 0 ? (weightSum / weightsLogged).toFixed(1) : null
    };
  };

  const saveInlinePreset = () => {
    if (!inlinePresetName.trim()) {
      alert('Please enter a preset name.');
      return;
    }
    const newPreset: PresetMeal = {
      id: crypto.randomUUID(),
      name: inlinePresetName.toUpperCase(),
      calories: parseInt(inlinePresetCalories) || 0,
      protein: parseInt(inlinePresetProtein) || 0,
      carbs: parseInt(inlinePresetCarbs) || 0,
      fat: parseInt(inlinePresetFat) || 0,
      sugar: parseInt(inlinePresetSugar) || 0,
      naturalSugar: parseInt(inlinePresetNaturalSugar) || 0
    };
    setPresets(prev => [...prev, newPreset]);
    setInlinePresetName('');
    setInlinePresetCalories('');
    setInlinePresetProtein('');
    setInlinePresetCarbs('');
    setInlinePresetFat('');
    setInlinePresetSugar('');
    setInlinePresetNaturalSugar('');
    setShowInlinePresetForm(false);
    alert(`Preset "${newPreset.name}" created!`);
  };

  const renderAnalyticsPage = () => {
    const digest = getWeeklyDigest();
    
    return (
      <div className="space-y-6">
        
        {/* Weekly Digest HUD */}
        <section className="bg-white dark:bg-black p-6 rounded-xl border border-slate-200/80 shadow-sm space-y-4 dark:border-slate-800">
          <h2 className="text-base font-black tracking-wider text-slate-700 dark:text-slate-100 border-b border-slate-100 dark:border-slate-800 pb-2 flex items-center gap-1.5 uppercase">
            <Zap className="w-4.5 h-4.5 text-cyan-500" />
            WEEKLY DIGEST & ANALYTICS
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Digest Narrative */}
            <div className="md:col-span-2 space-y-3.5 bg-slate-50 dark:bg-slate-800/50 p-6 rounded-xl border border-slate-200 dark:border-slate-700">
              <h3 className="text-sm uppercase font-black tracking-wider text-slate-450 dark:text-slate-400">Systems Report</h3>
              <p className="text-base font-bold text-slate-850 dark:text-slate-100 leading-relaxed">
                Hello, <span className="text-cyan-600 font-black">{username || 'Athlete'}</span>. Here is your macro telemetry and progress digest for the last 7 days:
              </p>
              <div className="text-sm font-bold text-slate-700 dark:text-slate-300 space-y-3 border-t border-slate-200 dark:border-slate-700 pt-4">
                <p>
                  • Your average body weight was <span className="font-black text-slate-900 dark:text-white">{digest.avgWeight || '—'} lbs</span>. {digest.weightTrendStr && `(${digest.weightTrendStr})`}
                </p>
                <p>
                  • Calorie Target Consistency: You met your daily macro calorie target on <span className="font-black text-slate-900 dark:text-white">{digest.caloriesMet} out of 7 days</span>.
                </p>
                <p>
                  • Hydration Compliance: You hit your daily water limit of <span className="font-black text-slate-900 dark:text-white">{targets.water} oz</span> on <span className="font-black text-slate-900 dark:text-white">{digest.waterMet} out of 7 days</span>.
                </p>
                <p>
                  • Gym Training Compliance: You completed <span className="font-black text-slate-900 dark:text-white">{digest.liftCompleted} out of {digest.liftScheduled}</span> lifting sessions scheduled for this week.
                </p>
              </div>
              <div className="bg-cyan-50/25 dark:bg-cyan-900/20 border border-cyan-200/50 dark:border-cyan-800 p-3 rounded-lg text-xs text-cyan-800 dark:text-cyan-400 font-extrabold uppercase tracking-wide mt-3">
                {fitnessGoal === 'bulk' && "💡 Bulk Directive: Stay in a calorie surplus and keep gym intensities high to maximize hypertrophy."}
                {fitnessGoal === 'cut' && "💡 Shred Directive: Maintain a calorie deficit, drink extra water, and hit your protein target daily."}
                {fitnessGoal === 'maintain' && "💡 Recomp Directive: Focus on protein ingestion and workout intensity to replace body fat with lean tissue."}
              </div>
            </div>
            
            {/* Quick Metrics Progress Bars */}
            <div className="space-y-5 flex flex-col justify-center p-2">
              <div>
                <div className="flex justify-between text-sm font-extrabold uppercase text-slate-505 mb-2">
                  <span>Calorie Target Compliance</span>
                  <span className="font-black text-slate-800 dark:text-slate-100">{Math.round((digest.caloriesMet / 7) * 100)}%</span>
                </div>
                <div className="w-full bg-slate-100 h-3.5 rounded-full overflow-hidden">
                  <div className="h-full bg-orange-400" style={{ width: `${(digest.caloriesMet / 7) * 100}%` }}></div>
                </div>
              </div>
              
              <div>
                <div className="flex justify-between text-sm font-extrabold uppercase text-slate-505 mb-2">
                  <span>Hydration Target Compliance</span>
                  <span className="font-black text-slate-800 dark:text-slate-100">{Math.round((digest.waterMet / 7) * 100)}%</span>
                </div>
                <div className="w-full bg-slate-100 h-3.5 rounded-full overflow-hidden">
                  <div className="h-full bg-cyan-505" style={{ width: `${(digest.waterMet / 7) * 100}%` }}></div>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-sm font-extrabold uppercase text-slate-505 mb-2">
                  <span>Gym Lifting Compliance</span>
                  <span className="font-black text-slate-800 dark:text-slate-100">{digest.liftScheduled > 0 ? Math.round((digest.liftCompleted / digest.liftScheduled) * 100) : 0}%</span>
                </div>
                <div className="w-full bg-slate-100 h-3.5 rounded-full overflow-hidden">
                  <div className="h-full bg-emerald-555" style={{ width: `${digest.liftScheduled > 0 ? (digest.liftCompleted / digest.liftScheduled) * 100 : 0}%` }}></div>
                </div>
              </div>
            </div>

          </div>
        </section>

        {/* Daily Weight Check-in Widget */}
        {renderDailyWeightCheck()}

        {/* Progress SVG Charts Grid */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {renderWeightChart()}
          {renderSleepChart()}
          {renderCalorieChart()}
          {renderHydrationChart()}
        </section>

        {/* Active Streak HUD */}
        <section className="p-5 bg-white dark:bg-black rounded-xl border border-slate-200/80 shadow-sm flex flex-col md:flex-row justify-between items-center gap-4 dark:border-slate-800">
          <div>
            <span className="text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400 font-extrabold flex items-center gap-1.5">
              <Flame className="w-4 h-4 text-orange-500" />
              Active Streak & Consistency HUD
            </span>
            <h3 className="text-2xl font-black text-slate-800 dark:text-slate-100 mt-1">{getStreak()} Days Continuous Logging!</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-semibold mt-1">
              You've consistently logged nutrition, sleep, hydration, or body weight. Keep the chain going!
            </p>
          </div>
          <div className="bg-orange-50/50 dark:bg-orange-950/40 border border-orange-200 dark:border-orange-900/60 rounded-xl px-5 py-3 flex items-center gap-3 shrink-0">
            <Flame className="w-8 h-8 text-orange-500 fill-orange-500 animate-pulse" />
            <div>
              <div className="text-[10px] font-bold text-orange-700 dark:text-orange-400 uppercase">Current Tier</div>
              <div className="text-xs font-black text-orange-900 dark:text-orange-300 uppercase">
                {getStreak() >= 30 ? '🔥 Giga-Consistency Elite' : getStreak() >= 14 ? '🔥 Consistency Warrior' : getStreak() >= 7 ? '🔥 Weekly Streak Master' : '🔥 Calibrating Streak'}
              </div>
            </div>
          </div>
        </section>

        {/* Progress Photo Gallery */}
        <section className="bg-white dark:bg-black p-6 rounded-xl border border-slate-200/80 shadow-sm space-y-4 dark:border-slate-800">
          <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-2">
            <h2 className="text-base font-black tracking-wider text-slate-700 dark:text-slate-200 flex items-center gap-1.5 uppercase">
              <Camera className="w-4.5 h-4.5 text-cyan-500" />
              PHYSIQUE PROGRESS PHOTO TIMELINE
            </h2>
            <span className="text-[10px] bg-slate-150 dark:bg-slate-800 text-slate-600 dark:text-slate-300 px-2 py-0.5 rounded font-black uppercase">
              {physiquePhotos.length} photos logged
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            
            {/* Upload progress photo Card */}
            <div className="relative group border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-cyan-500/40 rounded-xl bg-slate-50 dark:bg-slate-800/50 flex flex-col items-center justify-center p-6 text-center cursor-pointer min-h-[220px]">
              <input
                type="file"
                accept="image/*"
                onChange={handlePhotoUpload}
                className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
              />
              <Camera className="w-8 h-8 text-slate-400 group-hover:text-cyan-500 mb-2 transition-colors" />
              <span className="text-xs font-extrabold text-slate-700 dark:text-slate-300">Add Progress Photo</span>
              <span className="text-[10px] text-slate-405 font-medium mt-1">Automatic resize & compression</span>
            </div>

            {/* Photo Cards list */}
            {physiquePhotos.map(p => (
              <div key={p.id} className="bg-white dark:bg-black border border-slate-200 rounded-xl overflow-hidden shadow-sm flex flex-col group relative dark:border-slate-800">
                
                {/* Delete button */}
                <button
                  onClick={() => deletePhoto(p.id)}
                  className="absolute top-2 right-2 bg-black/60 hover:bg-red-655 text-white rounded-lg p-1.5 opacity-0 group-hover:opacity-100 transition-opacity z-10"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
                
                {/* Photo container */}
                <div className="w-full h-44 bg-slate-100 relative">
                  <img src={p.image} alt={`Physique ${p.date}`} className="w-full h-full object-cover" />
                  <div className="absolute bottom-2 left-2 bg-black/50 backdrop-blur-sm text-white text-[10px] font-extrabold uppercase px-2 py-0.5 rounded">
                    {p.date}
                  </div>
                </div>
                
                {/* Notes and Weight */}
                <div className="p-3 space-y-2 flex-1 flex flex-col justify-between">
                  <div className="flex justify-between items-center text-[10px] font-extrabold text-slate-500 uppercase">
                    <span>Logged Weight:</span>
                    <span className="text-slate-800 dark:text-slate-100">{p.weight ? `${p.weight} lbs` : 'Not recorded'}</span>
                  </div>
                  <input
                    type="text"
                    value={p.notes}
                    onChange={e => updatePhotoNotes(p.id, e.target.value)}
                    placeholder="Write a progress note..."
                    className="w-full bg-slate-55 border-b border-transparent focus:border-cyan-500 focus:outline-none p-1 text-xs font-medium text-slate-700 placeholder:text-slate-400 dark:bg-slate-800 dark:text-slate-300"
                  />
                </div>
              </div>
            ))}

          </div>
        </section>

      </div>
    );
  };

  const getStreak = () => {
    let streak = 0;
    
    const hasActivity = (dateStr: string) => {
      const hasMeals = meals.some(m => m.date === dateStr);
      const hasWater = (water[dateStr] || 0) > 0;
      const hasWeight = weightLogs[dateStr] !== undefined;
      const hasSupps = (supplementLogs[dateStr] || []).length > 0;
      return hasMeals || hasWater || hasWeight || hasSupps;
    };

    let checkDate = new Date();
    let dateStr = getLocalDateString(checkDate);
    
    if (!hasActivity(dateStr)) {
      checkDate.setDate(checkDate.getDate() - 1);
      dateStr = getLocalDateString(checkDate);
    }
    
    while (hasActivity(dateStr)) {
      streak++;
      checkDate.setDate(checkDate.getDate() - 1);
      dateStr = getLocalDateString(checkDate);
      if (streak > 365) break;
    }
    
    return streak;
  };

  const getWeightChartData = () => {
    const daysList = getDaysList(); // Sunday through Saturday
    return daysList.map(d => ({
      dateLabel: d.dayName + ' ' + d.dayNum,
      dayName: d.dayName,
      dateStr: d.dateStr,
      weight: weightLogs[d.dateStr] !== undefined && weightLogs[d.dateStr] !== null ? weightLogs[d.dateStr] : null
    }));
  };

  const renderWeightChart = () => {
    const data = getWeightChartData(); // 7 days: Sun to Sat
    const loggedPoints = data.filter(d => d.weight !== null);
    const allLoggedWeights = Object.values(weightLogs).filter((w): w is number => typeof w === 'number' && w > 0);
    const defaultBaseline = targetWeight ? parseFloat(targetWeight) : 180;
    
    const currentWeekWeights = loggedPoints.map(d => d.weight as number);
    const activeWeights = currentWeekWeights.length > 0 ? currentWeekWeights : (allLoggedWeights.length > 0 ? allLoggedWeights : [defaultBaseline]);
    const minW = Math.min(...activeWeights) - 2;
    const maxW = Math.max(...activeWeights) + 2;
    const range = (maxW - minW) <= 0 ? 4 : (maxW - minW);

    const width = 500;
    const height = 150;
    const paddingLeft = 40;
    const paddingRight = 20;
    const paddingTop = 20;
    const paddingBottom = 30;

    const chartWidth = width - paddingLeft - paddingRight;
    const chartHeight = height - paddingTop - paddingBottom;

    const sortedAllDates = Object.keys(weightLogs).sort();

    const resolvedPoints = data.map((d, idx) => {
      const isReal = d.weight !== null;
      let displayWeight: number;

      if (isReal) {
        displayWeight = d.weight as number;
      } else {
        const priorDates = sortedAllDates.filter(dateKey => dateKey < d.dateStr);
        if (priorDates.length > 0) {
          const lastPriorDate = priorDates[priorDates.length - 1];
          displayWeight = weightLogs[lastPriorDate];
        } else {
          const firstReal = data.find(p => p.weight !== null);
          displayWeight = firstReal ? (firstReal.weight as number) : (allLoggedWeights[0] || (targetWeight ? parseFloat(targetWeight) : 180));
        }
      }

      const x = paddingLeft + (idx / 6) * chartWidth;
      const y = paddingTop + chartHeight - ((displayWeight - minW) / range) * chartHeight;

      return {
        x,
        y,
        dateLabel: d.dayName,
        dateStr: d.dateStr,
        weight: d.weight,
        displayWeight,
        isReal
      };
    });

    let pathD = '';
    resolvedPoints.forEach((p, idx) => {
      if (idx === 0) {
        pathD = `M ${p.x} ${p.y}`;
      } else {
        pathD += ` L ${p.x} ${p.y}`;
      }
    });

    const areaD = `${pathD} L ${resolvedPoints[6].x} ${height - paddingBottom} L ${resolvedPoints[0].x} ${height - paddingBottom} Z`;
    const lastLoggedWeight = loggedPoints.length > 0 ? loggedPoints[loggedPoints.length - 1].weight : (allLoggedWeights[allLoggedWeights.length - 1] || '—');

    return (
      <div className="space-y-2 p-5 bg-white dark:bg-black rounded-xl border border-slate-200/80 shadow-sm dark:border-slate-800">
        <div className="flex justify-between items-center mb-1">
          <span className="text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400 font-extrabold flex items-center gap-1.5">
            <Scale className="w-4 h-4 text-cyan-500" />
            7-Day Weight Trend Line (Sun - Sat)
          </span>
          <div className="flex gap-2 items-center text-[10px] font-extrabold">
            <span className="bg-cyan-50 dark:bg-cyan-950/50 text-cyan-700 dark:text-cyan-400 px-2 py-0.5 rounded border border-cyan-200 dark:border-cyan-800">
              Latest: {lastLoggedWeight} lbs
            </span>
            <span className="bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 px-2 py-0.5 rounded">
              Target: {targetWeight || '—'} lbs
            </span>
          </div>
        </div>

        <div className="relative overflow-hidden">
          <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto overflow-visible">
            <defs>
              <linearGradient id="weightAreaGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#06b6d4" stopOpacity="0.25" />
                <stop offset="100%" stopColor="#06b6d4" stopOpacity="0.0" />
              </linearGradient>
              <linearGradient id="weightLineGrad" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#06b6d4" />
                <stop offset="100%" stopColor="#3b82f6" />
              </linearGradient>
            </defs>

            <line x1={paddingLeft} y1={paddingTop} x2={width - paddingRight} y2={paddingTop} stroke="#e2e8f0" strokeDasharray="3 3" />
            <line x1={paddingLeft} y1={paddingTop + chartHeight / 2} x2={width - paddingRight} y2={paddingTop + chartHeight / 2} stroke="#e2e8f0" strokeDasharray="3 3" />
            <line x1={paddingLeft} y1={paddingTop + chartHeight} x2={width - paddingRight} y2={paddingTop + chartHeight} stroke="#cbd5e1" strokeWidth="1" />

            <text x={paddingLeft - 8} y={paddingTop + 4} textAnchor="end" className="text-[9px] fill-slate-400 font-extrabold">{maxW.toFixed(0)}</text>
            <text x={paddingLeft - 8} y={paddingTop + chartHeight / 2 + 4} textAnchor="end" className="text-[9px] fill-slate-400 font-extrabold">{((maxW + minW) / 2).toFixed(0)}</text>
            <text x={paddingLeft - 8} y={paddingTop + chartHeight + 4} textAnchor="end" className="text-[9px] fill-slate-400 font-extrabold">{minW.toFixed(0)}</text>

            <path d={areaD} fill="url(#weightAreaGrad)" />
            <path d={pathD} fill="none" stroke="url(#weightLineGrad)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />

            {resolvedPoints.map((p, idx) => (
              <g key={idx}>
                <circle
                  cx={p.x}
                  cy={p.y}
                  r={p.isReal ? 5 : 2.5}
                  className={p.isReal ? 'fill-cyan-500 stroke-white stroke-2' : 'fill-slate-400/40 stroke-transparent'}
                />
                {p.isReal && (
                  <text
                    x={p.x}
                    y={p.y - 8}
                    textAnchor="middle"
                    className="text-[9px] font-black fill-slate-800 dark:fill-slate-100"
                  >
                    {p.weight?.toFixed(1)}
                  </text>
                )}
                <text
                  x={p.x}
                  y={height - 8}
                  textAnchor="middle"
                  className="text-[9px] fill-slate-500 font-extrabold uppercase"
                >
                  {p.dateLabel}
                </text>
              </g>
            ))}
          </svg>
        </div>
      </div>
    );
  };

  const renderSleepChart = () => {
    const data = getWeightChartData();
    const sleepPoints = data.map(d => {
      const log = sleepLogs[d.dateStr];
      return {
        dateStr: d.dateStr,
        dayName: d.dayName,
        duration: log ? log.duration : 0,
        bedTime: log ? log.bedTime : null,
        wakeTime: log ? log.wakeTime : null
      };
    });

    const loggedSleeps = sleepPoints.filter(s => s.duration > 0);
    const avgSleep = loggedSleeps.length > 0
      ? (loggedSleeps.reduce((sum, s) => sum + s.duration, 0) / loggedSleeps.length).toFixed(1)
      : '0.0';

    const width = 500;
    const height = 160;
    const paddingLeft = 35;
    const paddingRight = 20;
    const paddingTop = 20;
    const paddingBottom = 30;
    const chartWidth = width - paddingLeft - paddingRight;
    const chartHeight = height - paddingTop - paddingBottom;

    const targetHrs = 8.0;
    const maxHrs = 12.0;

    return (
      <div className="space-y-3 p-5 bg-white dark:bg-black rounded-xl border border-slate-200/80 shadow-sm dark:border-slate-800">
        <div className="flex justify-between items-center mb-1">
          <span className="text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400 font-extrabold flex items-center gap-1.5">
            <Moon className="w-4 h-4 text-indigo-500" />
            7-Day Sleep & Recovery Hours
          </span>
          <div className="flex gap-2 items-center text-[10px] font-extrabold">
            <span className="bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-400 px-2 py-0.5 rounded border border-indigo-200 dark:border-indigo-800">
              Avg: {avgSleep} hrs/night
            </span>
            <span className="bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 px-2 py-0.5 rounded">
              Goal: {targetHrs} hrs
            </span>
          </div>
        </div>

        <div className="relative overflow-hidden">
          <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto overflow-visible">
            <line x1={paddingLeft} y1={paddingTop} x2={width - paddingRight} y2={paddingTop} stroke="#e2e8f0" strokeDasharray="3 3" />
            <line 
              x1={paddingLeft} 
              y1={paddingTop + chartHeight - (targetHrs / maxHrs) * chartHeight} 
              x2={width - paddingRight} 
              y2={paddingTop + chartHeight - (targetHrs / maxHrs) * chartHeight} 
              stroke="#6366f1" 
              strokeDasharray="4 4" 
              strokeWidth="1.5"
            />
            <line x1={paddingLeft} y1={paddingTop + chartHeight} x2={width - paddingRight} y2={paddingTop + chartHeight} stroke="#cbd5e1" strokeWidth="1" />

            <text x={paddingLeft - 6} y={paddingTop + 4} textAnchor="end" className="text-[9px] fill-slate-400 font-extrabold">12h</text>
            <text x={paddingLeft - 6} y={paddingTop + chartHeight - (targetHrs / maxHrs) * chartHeight + 3} textAnchor="end" className="text-[9px] fill-indigo-500 font-extrabold">8h</text>
            <text x={paddingLeft - 6} y={paddingTop + chartHeight + 4} textAnchor="end" className="text-[9px] fill-slate-400 font-extrabold">0h</text>

            {sleepPoints.map((s, idx) => {
              const barWidth = 24;
              const x = paddingLeft + (idx / 6) * chartWidth - barWidth / 2;
              const barH = (s.duration / maxHrs) * chartHeight;
              const y = paddingTop + chartHeight - barH;
              const isMet = s.duration >= targetHrs;

              return (
                <g key={idx}>
                  {s.duration > 0 ? (
                    <rect
                      x={x}
                      y={y}
                      width={barWidth}
                      height={barH}
                      rx={5}
                      className={isMet ? 'fill-indigo-500 hover:fill-indigo-400' : 'fill-indigo-400/60 hover:fill-indigo-400'}
                    />
                  ) : (
                    <rect
                      x={x}
                      y={paddingTop + chartHeight - 4}
                      width={barWidth}
                      height={4}
                      rx={2}
                      className="fill-slate-300 dark:fill-slate-700"
                    />
                  )}
                  {s.duration > 0 && (
                    <text
                      x={x + barWidth / 2}
                      y={y - 5}
                      textAnchor="middle"
                      className="text-[9px] font-black fill-slate-800 dark:fill-slate-100"
                    >
                      {s.duration.toFixed(1)}h
                    </text>
                  )}
                  <text
                    x={x + barWidth / 2}
                    y={height - 8}
                    textAnchor="middle"
                    className="text-[9px] fill-slate-500 font-extrabold uppercase"
                  >
                    {s.dayName}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>
    );
  };

  const renderCalorieChart = () => {
    const data = getWeightChartData();
    const caloriePoints = data.map(d => {
      const dayMeals = meals.filter(m => m.date === d.dateStr);
      const dayCals = dayMeals.reduce((sum, m) => sum + m.calories, 0);
      return {
        dateStr: d.dateStr,
        dayName: d.dayName,
        calories: dayCals
      };
    });

    const targetKcal = targets.calories || 3000;
    const maxKcal = Math.max(targetKcal * 1.3, ...caloriePoints.map(c => c.calories) || [3500]);

    const width = 500;
    const height = 160;
    const paddingLeft = 40;
    const paddingRight = 20;
    const paddingTop = 20;
    const paddingBottom = 30;
    const chartWidth = width - paddingLeft - paddingRight;
    const chartHeight = height - paddingTop - paddingBottom;

    return (
      <div className="space-y-3 p-5 bg-white dark:bg-black rounded-xl border border-slate-200/80 shadow-sm dark:border-slate-800">
        <div className="flex justify-between items-center mb-1">
          <span className="text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400 font-extrabold flex items-center gap-1.5">
            <Flame className="w-4 h-4 text-orange-500" />
            7-Day Calorie Target History
          </span>
          <span className="bg-orange-50 dark:bg-orange-950/50 text-orange-700 dark:text-orange-400 px-2 py-0.5 rounded border border-orange-200 dark:border-orange-800 text-[10px] font-extrabold">
            Target: {targetKcal} kcal
          </span>
        </div>

        <div className="relative overflow-hidden">
          <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto overflow-visible">
            <line 
              x1={paddingLeft} 
              y1={paddingTop + chartHeight - (targetKcal / maxKcal) * chartHeight} 
              x2={width - paddingRight} 
              y2={paddingTop + chartHeight - (targetKcal / maxKcal) * chartHeight} 
              stroke="#f97316" 
              strokeDasharray="4 4" 
              strokeWidth="1.5"
            />
            <line x1={paddingLeft} y1={paddingTop + chartHeight} x2={width - paddingRight} y2={paddingTop + chartHeight} stroke="#cbd5e1" strokeWidth="1" />

            <text x={paddingLeft - 6} y={paddingTop + chartHeight - (targetKcal / maxKcal) * chartHeight + 3} textAnchor="end" className="text-[9px] fill-orange-500 font-extrabold">Goal</text>
            <text x={paddingLeft - 6} y={paddingTop + chartHeight + 4} textAnchor="end" className="text-[9px] fill-slate-400 font-extrabold">0</text>

            {caloriePoints.map((c, idx) => {
              const barWidth = 24;
              const x = paddingLeft + (idx / 6) * chartWidth - barWidth / 2;
              const barH = (c.calories / maxKcal) * chartHeight;
              const y = paddingTop + chartHeight - barH;
              const isMet = c.calories >= targetKcal * 0.85 && c.calories <= targetKcal * 1.15;

              return (
                <g key={idx}>
                  {c.calories > 0 ? (
                    <rect
                      x={x}
                      y={y}
                      width={barWidth}
                      height={barH}
                      rx={5}
                      className={isMet ? 'fill-emerald-500' : c.calories > targetKcal ? 'fill-orange-500' : 'fill-amber-400'}
                    />
                  ) : (
                    <rect
                      x={x}
                      y={paddingTop + chartHeight - 4}
                      width={barWidth}
                      height={4}
                      rx={2}
                      className="fill-slate-300 dark:fill-slate-700"
                    />
                  )}
                  {c.calories > 0 && (
                    <text
                      x={x + barWidth / 2}
                      y={y - 5}
                      textAnchor="middle"
                      className="text-[8px] font-black fill-slate-800 dark:fill-slate-100"
                    >
                      {c.calories}
                    </text>
                  )}
                  <text
                    x={x + barWidth / 2}
                    y={height - 8}
                    textAnchor="middle"
                    className="text-[9px] fill-slate-500 font-extrabold uppercase"
                  >
                    {c.dayName}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>
    );
  };

  const renderHydrationChart = () => {
    const data = getWeightChartData();
    const waterPoints = data.map(d => {
      return {
        dateStr: d.dateStr,
        dayName: d.dayName,
        oz: water[d.dateStr] || 0
      };
    });

    const targetWater = targets.water || 120;
    const maxWater = Math.max(targetWater * 1.25, ...waterPoints.map(w => w.oz) || [140]);

    const width = 500;
    const height = 160;
    const paddingLeft = 35;
    const paddingRight = 20;
    const paddingTop = 20;
    const paddingBottom = 30;
    const chartWidth = width - paddingLeft - paddingRight;
    const chartHeight = height - paddingTop - paddingBottom;

    return (
      <div className="space-y-3 p-5 bg-white dark:bg-black rounded-xl border border-slate-200/80 shadow-sm dark:border-slate-800">
        <div className="flex justify-between items-center mb-1">
          <span className="text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400 font-extrabold flex items-center gap-1.5">
            <Droplets className="w-4 h-4 text-cyan-500" />
            7-Day Hydration Tracking
          </span>
          <span className="bg-cyan-50 dark:bg-cyan-950/50 text-cyan-700 dark:text-cyan-400 px-2 py-0.5 rounded border border-cyan-200 dark:border-cyan-800 text-[10px] font-extrabold">
            Goal: {targetWater} oz
          </span>
        </div>

        <div className="relative overflow-hidden">
          <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto overflow-visible">
            <line 
              x1={paddingLeft} 
              y1={paddingTop + chartHeight - (targetWater / maxWater) * chartHeight} 
              x2={width - paddingRight} 
              y2={paddingTop + chartHeight - (targetWater / maxWater) * chartHeight} 
              stroke="#06b6d4" 
              strokeDasharray="4 4" 
              strokeWidth="1.5"
            />
            <line x1={paddingLeft} y1={paddingTop + chartHeight} x2={width - paddingRight} y2={paddingTop + chartHeight} stroke="#cbd5e1" strokeWidth="1" />

            <text x={paddingLeft - 6} y={paddingTop + chartHeight - (targetWater / maxWater) * chartHeight + 3} textAnchor="end" className="text-[9px] fill-cyan-500 font-extrabold">{targetWater}oz</text>
            <text x={paddingLeft - 6} y={paddingTop + chartHeight + 4} textAnchor="end" className="text-[9px] fill-slate-400 font-extrabold">0oz</text>

            {waterPoints.map((w, idx) => {
              const barWidth = 24;
              const x = paddingLeft + (idx / 6) * chartWidth - barWidth / 2;
              const barH = (w.oz / maxWater) * chartHeight;
              const y = paddingTop + chartHeight - barH;
              const isMet = w.oz >= targetWater;

              return (
                <g key={idx}>
                  {w.oz > 0 ? (
                    <rect
                      x={x}
                      y={y}
                      width={barWidth}
                      height={barH}
                      rx={5}
                      className={isMet ? 'fill-cyan-500' : 'fill-cyan-400/60'}
                    />
                  ) : (
                    <rect
                      x={x}
                      y={paddingTop + chartHeight - 4}
                      width={barWidth}
                      height={4}
                      rx={2}
                      className="fill-slate-300 dark:fill-slate-700"
                    />
                  )}
                  {w.oz > 0 && (
                    <text
                      x={x + barWidth / 2}
                      y={y - 5}
                      textAnchor="middle"
                      className="text-[9px] font-black fill-slate-800 dark:fill-slate-100"
                    >
                      {w.oz}oz
                    </text>
                  )}
                  <text
                    x={x + barWidth / 2}
                    y={height - 8}
                    textAnchor="middle"
                    className="text-[9px] fill-slate-500 font-extrabold uppercase"
                  >
                    {w.dayName}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>
    );
  };

  const renderLiftingCard = () => {
    const todayLogs = liftingLogs[selectedDate] || { warmUp: false, workout: false, shake: false };
    
    const toggleLog = (key: 'warmUp' | 'workout' | 'shake') => {
      setLiftingLogs(prev => {
        const current = prev[selectedDate] || { warmUp: false, workout: false, shake: false };
        const next = { ...current, [key]: !current[key] };
        return { ...prev, [selectedDate]: next };
      });
    };
    
    const completedCount = Object.values(todayLogs).filter(Boolean).length;
    
    return (
      <div className="p-5 bg-white dark:bg-black rounded-xl border border-slate-200/80 shadow-sm relative overflow-hidden group dark:border-slate-800">
        <div className="absolute top-0 left-0 w-full h-1 bg-cyan-500"></div>
        <div className="flex justify-between items-start mb-2">
          <div className="flex flex-col">
            <span className="text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400 font-extrabold flex items-center gap-1.5">
              <Dumbbell className="w-4 h-4 text-cyan-500" />
              Lifting Day Routine
            </span>
            <span className="text-xs text-slate-655 dark:text-slate-400 font-medium mt-0.5">
              Today is a scheduled workout day!
            </span>
          </div>
          <span className="text-xs font-black text-cyan-600 dark:text-cyan-400 bg-cyan-50 dark:bg-cyan-900/30 dark:border-cyan-800 px-2 py-0.5 rounded">
            {completedCount}/3 Done
          </span>
        </div>
        
        <div className="space-y-2 mt-4">
          <label className="flex items-center gap-2.5 p-2 bg-slate-50 border border-slate-200 rounded-lg hover:bg-slate-100 transition-all cursor-pointer dark:bg-slate-800 dark:border-slate-800">
            <input 
              type="checkbox" 
              checked={todayLogs.warmUp} 
              onChange={() => toggleLog('warmUp')}
              className="rounded text-cyan-600 focus:ring-cyan-500 w-4 h-4" 
            />
            <span className="text-xs font-bold text-slate-700 dark:text-slate-300">Warm-up & Mobility Work</span>
          </label>
          <label className="flex items-center gap-2.5 p-2 bg-slate-50 border border-slate-200 rounded-lg hover:bg-slate-100 transition-all cursor-pointer dark:bg-slate-800 dark:border-slate-800">
            <input 
              type="checkbox" 
              checked={todayLogs.workout} 
              onChange={() => toggleLog('workout')}
              className="rounded text-cyan-600 focus:ring-cyan-500 w-4 h-4" 
            />
            <span className="text-xs font-bold text-slate-700 dark:text-slate-300">Main Lift Protocol Completed</span>
          </label>
          <label className="flex items-center gap-2.5 p-2 bg-slate-50 border border-slate-200 rounded-lg hover:bg-slate-100 transition-all cursor-pointer dark:bg-slate-800 dark:border-slate-800">
            <input 
              type="checkbox" 
              checked={todayLogs.shake} 
              onChange={() => toggleLog('shake')}
              className="rounded text-cyan-600 focus:ring-cyan-500 w-4 h-4" 
            />
            <span className="text-xs font-bold text-slate-700 dark:text-slate-300">Post-Workout Recovery Fuel</span>
          </label>
        </div>
      </div>
    );
  };

  const renderLiftingOrRecoveryCard = () => {
    const isLift = isLiftingDay(selectedDate);
    if (isLift) {
      return renderLiftingCard();
    }
    
    return (
      <div className="p-5 bg-white dark:bg-black rounded-xl border border-slate-200/80 shadow-sm relative overflow-hidden group dark:border-slate-800">
        <div className="absolute top-0 left-0 w-full h-1 bg-emerald-500"></div>
        <div className="flex justify-between items-start mb-2">
          <div className="flex flex-col">
            <span className="text-xs uppercase tracking-wider text-slate-505 dark:text-slate-400 font-extrabold flex items-center gap-1.5">
              <Zap className="w-4 h-4 text-emerald-500" />
              Active Recovery Protocol
            </span>
            <span className="text-xs text-slate-655 dark:text-slate-400 font-medium mt-0.5">
              Today is a scheduled Rest & Recovery day.
            </span>
          </div>
          <span className="text-xs font-black text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/30 px-2 py-0.5 rounded">
            Recovery Phase
          </span>
        </div>
        <div className="mt-4 p-4 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl space-y-2">
          <p className="text-xs text-slate-655 dark:text-slate-300 leading-relaxed font-semibold">
            Rest is when muscles rebuild and grow. Focus on high quality sleep, optimal hydration, and meeting your protein targets today.
          </p>
          <div className="grid grid-cols-2 gap-2 mt-2">
            <div className="p-2 bg-white dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-lg text-center">
              <div className="text-[10px] uppercase font-bold text-slate-400">Sleep Goal</div>
              <div className="text-xs font-black text-slate-700 dark:text-slate-300">8+ Hours</div>
            </div>
            <div className="p-2 bg-white dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-lg text-center">
              <div className="text-[10px] uppercase font-bold text-slate-400">Hydration Target</div>
              <div className="text-xs font-black text-slate-700 dark:text-slate-300">{targets.water} oz</div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const handleOnboardSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!onboardName.trim()) return;
    
    setIsOnboardCalibrating(true);

    setUsername(onboardName);
    setFitnessGoal(onboardGoal);
    setTargetWeight(onboardTargetWeight);
    setGymDays(onboardLiftingDays);
    localStorage.setItem('macrotrack_username', onboardName);
    localStorage.setItem('macrotrack_goal', onboardGoal);
    localStorage.setItem('macrotrack_target_weight', onboardTargetWeight);
    localStorage.setItem('macrotrack_lifting_days', JSON.stringify(onboardLiftingDays));
    localStorage.setItem('macrotrack_setup_completed', 'true');

    const finalProgramName = onboardProgramName.trim() || (onboardGoal === 'bulk' ? 'Hypertrophy Bulk' : onboardGoal === 'cut' ? 'Shred & Cut' : 'Lean Maintenance & Recomp');
    const finalProgramDuration = parseInt(onboardProgramDuration, 10) || (onboardGoal === 'bulk' ? 12 : onboardGoal === 'cut' ? 8 : 10);
    const finalProgramCurrentWeek = parseInt(onboardProgramCurrentWeek, 10) || 1;

    setProgramName(finalProgramName);
    setProgramDuration(finalProgramDuration);
    setProgramCurrentWeek(finalProgramCurrentWeek);
    localStorage.setItem('macrotrack_program_name', finalProgramName);
    localStorage.setItem('macrotrack_program_duration', finalProgramDuration.toString());
    localStorage.setItem('macrotrack_program_current_week', finalProgramCurrentWeek.toString());
    
    const customCal = parseInt(onboardCalories) || 2800;
    const customProt = parseInt(onboardProtein) || 160;
    const customCarbs = parseInt(onboardCarbs) || 320;
    const customFat = parseInt(onboardFat) || 90;
    const customWater = parseInt(onboardWaterTarget) || 100;
    const customSugar = parseInt(onboardSugarLimit) || 50;
    
    const newTargets = {
      calories: customCal,
      protein: customProt,
      carbs: customCarbs,
      fat: customFat,
      sugar: customSugar,
      water: customWater
    };
    setTargets(newTargets);
    localStorage.setItem('macrotrack_targets', JSON.stringify(newTargets));
    localStorage.setItem('macrotrack_training_style', JSON.stringify(onboardTrainingStyle));
    localStorage.setItem('macrotrack_training_freq', onboardLiftingDays.length.toString());
    localStorage.setItem('macrotrack_experience', onboardExperience);
    localStorage.setItem('macrotrack_diet_type', JSON.stringify(onboardDietType));

    const w = parseFloat(onboardWeight);
    if (!isNaN(w) && w > 0) {
      const today = getLocalDateString(new Date());
      setWeightLogs(prev => {
        const next = { ...prev, [today]: w };
        localStorage.setItem('macrotrack_weightlogs', JSON.stringify(next));
        return next;
      });
    }

    const selectedSupps: Supplement[] = [];
    if (onboardSupps.includes('creatine')) {
      selectedSupps.push({ id: 'supp-1', name: 'Creatine Monohydrate', dose: '5g', logAsMeal: true });
    }
    if (onboardSupps.includes('fish_oil')) {
      selectedSupps.push({ id: 'supp-3', name: 'Omega-3 Fish Oil', dose: '2000mg', logAsMeal: true });
    }
    if (onboardSupps.includes('multi')) {
      selectedSupps.push({ id: 'supp-4', name: 'Daily Multivitamin', dose: '1 tablet', logAsMeal: true });
    }
    
    onboardCustomSupps.forEach(cs => {
      selectedSupps.push(cs);
    });

    setSupplements(selectedSupps);
    localStorage.setItem('macrotrack_supplements', JSON.stringify(selectedSupps));

    setTimeout(() => {
      setIsOnboardCalibrating(false);
      setSetupCompleted(true);
    }, 3000);
  };

  const handleSignOut = async () => {
    if (await showConfirm("Are you sure you want to sign out? This will reset the app setup.")) {
      localStorage.removeItem('macrotrack_setup_completed');
      localStorage.removeItem('macrotrack_username');
      localStorage.removeItem('macrotrack_goal');
      localStorage.removeItem('macrotrack_target_weight');
      localStorage.removeItem('macrotrack_program_name');
      localStorage.removeItem('macrotrack_program_duration');
      localStorage.removeItem('macrotrack_program_current_week');
      setSetupCompleted(false);
      setUsername('');
      setFitnessGoal('');
      setTargetWeight('');
      setProgramName('Hypertrophy Bulk');
      setProgramDuration(12);
      setProgramCurrentWeek(1);
    }
  };

  const handleCreateNewProfile = async () => {
    if (await showConfirm("Are you sure you want to create a new profile? This will clear all data (meals, weight logs, progress photos) and reset the app.")) {
      localStorage.clear();
      setSetupCompleted(false);
      setUsername('');
      setFitnessGoal('');
      setTargetWeight('');
      setProgramName('Hypertrophy Bulk');
      setProgramDuration(12);
      setProgramCurrentWeek(1);
      setMeals([]);
      setWater({});
      setTargets(defaultTargets);
      setPresets([]);
      setSupplements([]);
      setSupplementLogs({});
      setWeightLogs({});
      setPhysiquePhotos([]);
      setCurrentAppTab('dashboard');
      alert("Profile and all data cleared. Resetting...");
    }
  };

  if (isOnboardCalibrating) {
    return (
      <div className="min-h-screen p-4 md:p-8 flex items-center justify-center tech-grid text-slate-900 dark:text-white bg-white dark:bg-black">
        <div className="w-full max-w-xl bg-white dark:bg-black border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl p-6 md:p-10 space-y-8 relative overflow-hidden text-center">
          {/* Futuristic grid background overlay */}
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] opacity-20"></div>
          
          <div className="relative space-y-4">
            <div className="flex justify-center animate-bounce">
              <div className="p-4 bg-cyan-950/40 border border-cyan-500/30 rounded-full text-cyan-400 relative">
                <Cpu className="w-12 h-12 animate-spin duration-[4000ms]" />
                <span className="absolute inset-0 border border-dashed border-cyan-500 rounded-full animate-ping opacity-20"></span>
              </div>
            </div>

            <div className="space-y-2">
              <h1 className="text-3xl font-black tracking-widest uppercase text-slate-800 dark:text-slate-100 flex items-center justify-center gap-1">
                <span>Calibrating</span> <span className="text-cyan-400 animate-pulse">Macros</span>
              </h1>
              <p className="text-xs text-cyan-500 font-extrabold uppercase tracking-widest">
                Optimizing customized profile margins
              </p>
            </div>
          </div>

          {/* Calibrating animation dashboard HUD */}
          <div className="relative border border-slate-200 dark:border-slate-800 rounded-xl p-5 bg-slate-50 dark:bg-black/60 backdrop-blur-sm space-y-4 text-left">
            <div className="flex items-center justify-between text-[10px] uppercase font-bold tracking-widest text-slate-400">
              <span className="flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
                SECURE ATHLETE DEPLOYMENT
              </span>
              <span className="text-cyan-400 animate-pulse">STATUS: DEPLOYING</span>
            </div>

            <div className="space-y-2.5">
              <div className="flex items-center gap-2.5 text-xs font-semibold text-slate-600 dark:text-slate-300">
                <div className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-ping"></div>
                <span>Allocating local indexedDB storage...</span>
              </div>
              <div className="flex items-center gap-2.5 text-xs font-semibold text-slate-600 dark:text-slate-300 animate-pulse [animation-delay:600ms]">
                <div className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-ping"></div>
                <span>Calibrating BMR & customized athletic margins...</span>
              </div>
              <div className="flex items-center gap-2.5 text-xs font-semibold text-slate-600 dark:text-slate-300 animate-pulse [animation-delay:1200ms]">
                <div className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-ping"></div>
                <span>Compiling micronutrient protocols...</span>
              </div>
              <div className="flex items-center gap-2.5 text-xs font-semibold text-slate-600 dark:text-slate-300 animate-pulse [animation-delay:1800ms]">
                <div className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-ping"></div>
                <span>Structuring customized dashboard HUD...</span>
              </div>
            </div>

            <div className="pt-2">
              <div className="w-full bg-slate-200 dark:bg-slate-800 rounded-full h-1.5 overflow-hidden">
                <div className="bg-gradient-to-r from-cyan-500 to-cyan-400 h-1.5 rounded-full animate-loading-bar"></div>
              </div>
            </div>
          </div>

          <div className="text-[10px] text-slate-500 uppercase tracking-widest font-black">
            Powered by DVN AI
          </div>
        </div>
      </div>
    );
  }

  if (!setupCompleted) {
    return (
      <div className="min-h-screen p-3 md:p-6 flex items-center justify-center tech-grid text-slate-900 dark:text-white bg-white dark:bg-black">
        <div className="w-full max-w-4xl min-h-[85vh] bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden p-6 md:p-12 space-y-8 relative flex flex-col justify-between transition-all">
          
          <div className="space-y-6">
            {/* Top Progress Bar Header */}
            <div className="flex justify-between items-center border-b border-slate-150 dark:border-slate-800 pb-4">
              <div className="flex items-center gap-3">
                <span className="text-xl font-black tracking-wider text-slate-900 dark:text-white">Macro<span className="text-accent">Track</span></span>
                <span className="text-[10px] font-black uppercase px-3 py-1 rounded-full bg-accent-soft text-accent border border-accent-soft">
                  Step {onboardStep} of 6
                </span>
              </div>
              <span className="text-xs font-black uppercase tracking-widest text-slate-400">
                Profile Setup & Calibration
              </span>
            </div>

            {/* Stepper Indicator */}
            <div className="grid grid-cols-6 gap-2">
              {[
                { num: 1, label: 'Identity' },
                { num: 2, label: 'Goals' },
                { num: 3, label: 'Training' },
                { num: 4, label: 'Diet' },
                { num: 5, label: 'Supplements' },
                { num: 6, label: 'Coach & Theme' }
              ].map(s => (
                <div key={s.num} className="space-y-1.5">
                  <div className={`h-2 rounded-full transition-all duration-300 ${
                    onboardStep >= s.num ? 'bg-accent' : 'bg-slate-200 dark:bg-slate-800'
                  }`} />
                  <div className="text-[10px] font-black uppercase tracking-widest text-center text-slate-400 truncate">
                    {s.label}
                  </div>
                </div>
              ))}
            </div>

            {/* Global Validation Error Alert */}
            {validationError && (
              <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-2xl text-red-600 dark:text-red-400 font-extrabold text-xs flex items-center justify-between animate-bounce">
                <div className="flex items-center gap-2.5">
                  <ShieldAlert className="w-5 h-5 text-red-500" />
                  <span>{validationError}</span>
                </div>
                <span className="text-[10px] uppercase font-black tracking-widest text-red-500">* REQUIRED FIELD ERROR</span>
              </div>
            )}

            {/* Interstitial Adaptation Loading Screen */}
            {isAdapting ? (
              <div className="py-20 space-y-8 text-center animate-fadeIn my-auto">
                <div className="flex justify-center">
                  <div className="w-20 h-20 rounded-full bg-accent-soft border-2 border-accent-soft flex items-center justify-center relative shadow-xl">
                    <Cpu className="w-10 h-10 text-accent animate-spin duration-[4000ms]" />
                    <Sparkles className="w-6 h-6 text-accent animate-pulse absolute -top-1 -right-1" />
                  </div>
                </div>

                <div className="space-y-3">
                  <h3 className="text-2xl font-black uppercase tracking-wider text-slate-800 dark:text-slate-100 flex items-center justify-center gap-3">
                    <Activity className="w-6 h-6 text-accent animate-bounce" />
                    AI Neural Engine Adapting
                  </h3>
                  <p className="text-sm text-accent font-black tracking-wider uppercase max-w-lg mx-auto leading-relaxed">
                    {adaptationMessage || "Analyzing inputs & calibrating customized margins..."}
                  </p>
                </div>

                {/* Progress Bar */}
                <div className="max-w-md mx-auto space-y-2">
                  <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-3 overflow-hidden p-0.5 border border-slate-200 dark:border-slate-800 shadow-inner">
                    <div 
                      className="h-full bg-accent rounded-full transition-all duration-500 ease-out"
                      style={{ width: `${adaptationProgress}%` }}
                    />
                  </div>
                  <div className="text-xs font-mono font-black text-slate-400 text-right">
                    {adaptationProgress}%
                  </div>
                </div>
              </div>
            ) : (
              <form onSubmit={handleOnboardSubmit} className="space-y-6">
                
                {/* STEP 1: IDENTITY & PHYSIQUE BASELINE */}
                {onboardStep === 1 && (
                  <div className="space-y-6 animate-fadeIn">
                    <div className="space-y-1">
                      <h2 className="text-2xl font-black uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-2.5">
                        <Scale className="w-6 h-6 text-accent" />
                        Step 1: Personal Profile & Weight Baseline
                      </h2>
                      <p className="text-xs text-slate-500">Tell us about yourself so MacroTrack can calculate your baseline BMR and energy requirements.</p>
                    </div>

                    <div className="space-y-5">
                      <div className="space-y-1.5">
                        <div className="flex justify-between items-center">
                          <label className="block text-xs uppercase tracking-wider font-extrabold text-slate-600 dark:text-slate-300">
                            What is your name?
                          </label>
                          {!onboardName.trim() && validationError && <span className="text-[10px] font-black text-red-500 uppercase tracking-widest animate-pulse">* REQUIRED</span>}
                        </div>
                        <input
                          type="text"
                          required
                          placeholder="e.g. John Doe"
                          value={onboardName}
                          onChange={e => {
                            setOnboardName(e.target.value);
                            if (validationError) setValidationError('');
                          }}
                          className={`w-full bg-slate-50 dark:bg-slate-800 border rounded-2xl p-4 text-base font-black focus:outline-none text-slate-800 dark:text-slate-100 ${
                            !onboardName.trim() && validationError ? 'border-red-500 ring-2 ring-red-500/20 bg-red-500/5' : 'border-slate-200 dark:border-slate-700 focus:border-accent'
                          }`}
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-5">
                        <div className="space-y-1.5">
                          <div className="flex justify-between items-center">
                            <label className="block text-xs uppercase tracking-wider font-extrabold text-slate-600 dark:text-slate-300">
                              Current Weight (lbs)
                            </label>
                            {!onboardWeight && validationError && <span className="text-[10px] font-black text-red-500 uppercase tracking-widest animate-pulse">* REQUIRED</span>}
                          </div>
                          <input
                            type="number"
                            step="1"
                            required
                            placeholder="e.g. 175"
                            value={onboardWeight}
                            onChange={e => {
                              setOnboardWeight(e.target.value);
                              if (validationError) setValidationError('');
                            }}
                            className={`w-full bg-slate-50 dark:bg-slate-800 border rounded-2xl p-4 text-base font-black focus:outline-none text-slate-800 dark:text-slate-100 ${
                              !onboardWeight && validationError ? 'border-red-500 ring-2 ring-red-500/20 bg-red-500/5' : 'border-slate-200 dark:border-slate-700 focus:border-accent'
                            }`}
                          />
                        </div>

                        <div className="space-y-1.5">
                          <div className="flex justify-between items-center">
                            <label className="block text-xs uppercase tracking-wider font-extrabold text-slate-600 dark:text-slate-300">
                              Target Weight (lbs)
                            </label>
                            {!onboardTargetWeight && validationError && <span className="text-[10px] font-black text-red-500 uppercase tracking-widest animate-pulse">* REQUIRED</span>}
                          </div>
                          <input
                            type="number"
                            step="1"
                            required
                            placeholder="e.g. 190"
                            value={onboardTargetWeight}
                            onChange={e => {
                              setOnboardTargetWeight(e.target.value);
                              if (validationError) setValidationError('');
                            }}
                            className={`w-full bg-slate-50 dark:bg-slate-800 border rounded-2xl p-4 text-base font-black focus:outline-none text-slate-800 dark:text-slate-100 ${
                              !onboardTargetWeight && validationError ? 'border-red-500 ring-2 ring-red-500/20 bg-red-500/5' : 'border-slate-200 dark:border-slate-700 focus:border-accent'
                            }`}
                          />
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => validateAndAdvance(1, 2, `Analyzing BMR & baseline caloric needs for ${onboardName || 'Athlete'}...`)}
                      className="w-full py-4 bg-accent bg-accent-hover text-white font-black uppercase tracking-wider rounded-2xl transition-all text-sm flex items-center justify-center gap-2 shadow-lg"
                    >
                      <span>Continue to Goals & Program</span>
                      <ChevronRight className="w-5 h-5" />
                    </button>

                    <div className="pt-2 flex justify-end">
                      <button
                        type="button"
                        onClick={handleDevTestingAccess}
                        className="text-xs font-black text-slate-400 hover:text-amber-500 flex items-center gap-1.5 transition-colors tracking-wider uppercase bg-slate-50 dark:bg-slate-800/80 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm"
                      >
                        <span>Developer Testing Access</span>
                        <Lock className="w-3.5 h-3.5 text-amber-500 ml-0.5" />
                      </button>
                    </div>
                  </div>
                )}

                {/* STEP 2: NUTRITION GOAL & PROGRAM TIMELINE */}
                {onboardStep === 2 && (
                  <div className="space-y-6 animate-fadeIn">
                    <div className="space-y-1">
                      <h2 className="text-2xl font-black uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-2.5">
                        <Flame className="w-6 h-6 text-accent" />
                        Step 2: Nutrition Goal & Phase Timeline
                      </h2>
                      <p className="text-xs text-slate-500">Choose your current fitness objective and customize your program timeframe.</p>
                    </div>

                    {/* Goal Cards */}
                    <div className="grid grid-cols-3 gap-4">
                      <button
                        type="button"
                        onClick={() => {
                          setOnboardGoal('bulk');
                          if (!hasManuallyEditedProgram) setOnboardProgramName('Hypertrophy Bulk');
                        }}
                        className={`p-6 rounded-3xl border flex flex-col items-center justify-center text-center transition-all ${
                          onboardGoal === 'bulk'
                            ? 'border-accent bg-accent-soft text-slate-900 dark:text-white ring-2 ring-accent/20 scale-[1.02]'
                            : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        <Dumbbell className={`w-8 h-8 mb-2 ${onboardGoal === 'bulk' ? 'text-accent' : 'text-slate-400'}`} />
                        <span className="text-sm font-black uppercase tracking-wider">Bulk</span>
                        <span className="text-xs font-bold text-slate-500 mt-1">Gain Muscle</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setOnboardGoal('cut');
                          if (!hasManuallyEditedProgram) setOnboardProgramName('Summer Cut & Shred');
                        }}
                        className={`p-6 rounded-3xl border flex flex-col items-center justify-center text-center transition-all ${
                          onboardGoal === 'cut'
                            ? 'border-accent bg-accent-soft text-slate-900 dark:text-white ring-2 ring-accent/20 scale-[1.02]'
                            : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        <Flame className={`w-8 h-8 mb-2 ${onboardGoal === 'cut' ? 'text-orange-500' : 'text-slate-400'}`} />
                        <span className="text-sm font-black uppercase tracking-wider">Cut</span>
                        <span className="text-xs font-bold text-slate-500 mt-1">Lose Fat</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setOnboardGoal('maintain');
                          if (!hasManuallyEditedProgram) setOnboardProgramName('Recomp & Maintain');
                        }}
                        className={`p-6 rounded-3xl border flex flex-col items-center justify-center text-center transition-all ${
                          onboardGoal === 'maintain'
                            ? 'border-accent bg-accent-soft text-slate-900 dark:text-white ring-2 ring-accent/20 scale-[1.02]'
                            : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        <Wheat className={`w-8 h-8 mb-2 ${onboardGoal === 'maintain' ? 'text-emerald-500' : 'text-slate-400'}`} />
                        <span className="text-sm font-black uppercase tracking-wider">Maintain</span>
                        <span className="text-xs font-bold text-slate-500 mt-1">Body Recomp</span>
                      </button>
                    </div>

                    <div className="space-y-4 p-5 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 rounded-3xl">
                      <div>
                        <div className="flex justify-between items-center mb-1">
                          <label className="block text-xs uppercase font-bold text-slate-500">Custom Phase Name / Focus</label>
                          {!onboardProgramName.trim() && validationError && <span className="text-[10px] font-black text-red-500 uppercase tracking-widest animate-pulse">* REQUIRED</span>}
                        </div>
                        <input
                          type="text"
                          required
                          value={onboardProgramName}
                          onChange={e => {
                            setOnboardProgramName(e.target.value);
                            setHasManuallyEditedProgram(true);
                            if (validationError) setValidationError('');
                          }}
                          className={`w-full bg-white dark:bg-slate-900 border rounded-2xl p-3 text-sm font-black focus:outline-none text-slate-800 dark:text-white ${
                            !onboardProgramName.trim() && validationError ? 'border-red-500 ring-2 ring-red-500/20 bg-red-500/5' : 'border-slate-200 dark:border-slate-700 focus:border-accent'
                          }`}
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs uppercase font-bold text-slate-500 mb-1">Duration (Weeks)</label>
                          <input
                            type="number"
                            required
                            min="1"
                            value={onboardProgramDuration}
                            onChange={e => setOnboardProgramDuration(e.target.value)}
                            className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl p-3 text-sm font-black focus:outline-none focus:border-accent text-slate-800 dark:text-white"
                          />
                        </div>
                        <div>
                          <label className="block text-xs uppercase font-bold text-slate-500 mb-1">Current Week</label>
                          <input
                            type="number"
                            required
                            min="1"
                            value={onboardProgramCurrentWeek}
                            onChange={e => setOnboardProgramCurrentWeek(e.target.value)}
                            className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl p-3 text-sm font-black focus:outline-none focus:border-accent text-slate-800 dark:text-white"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="flex gap-4">
                      <button
                        type="button"
                        onClick={() => setOnboardStep(1)}
                        className="px-6 py-4 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-bold text-xs rounded-2xl uppercase tracking-wider flex items-center gap-1.5"
                      >
                        <ChevronLeft className="w-4 h-4" />
                        <span>Back</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => validateAndAdvance(2, 3, `Optimizing ${onboardGoal.toUpperCase()} protocol & caloric distribution...`)}
                        className="flex-1 py-4 bg-accent bg-accent-hover text-white font-black uppercase tracking-wider rounded-2xl transition-all text-xs flex items-center justify-center gap-2 shadow-lg"
                      >
                        <span>Continue to Training Discipline</span>
                        <ChevronRight className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                )}

                {/* STEP 3: TRAINING DISCIPLINE & FREQUENCY */}
                {onboardStep === 3 && (
                  <div className="space-y-6 animate-fadeIn">
                    <div className="space-y-1">
                      <h2 className="text-2xl font-black uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-2.5">
                        <Dumbbell className="w-6 h-6 text-accent" />
                        Step 3: Training Discipline & Frequency
                      </h2>
                      <p className="text-xs text-slate-500">What style of training do you perform? MacroTrack adapts nutrient timing accordingly.</p>
                    </div>

                    {/* Training Discipline Options */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {[
                        { id: 'hypertrophy', name: 'Hypertrophy / Bodybuilding', desc: 'Focus on high volume & muscle hypertrophy' },
                        { id: 'powerlifting', name: 'Powerlifting / Max Strength', desc: 'Focus on heavy Big 3 1RM strength' },
                        { id: 'crossfit', name: 'Cross-Training & Functional', desc: 'High intensity conditioning & work capacity' },
                        { id: 'endurance', name: 'Endurance & Athletics', desc: 'Focus on stamina, running, & glycogen reload' }
                      ].map(t => (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => {
                            setOnboardTrainingStyle(prev => 
                              prev.includes(t.id) ? prev.filter(style => style !== t.id) : [...prev, t.id]
                            );
                          }}
                          className={`p-4 rounded-3xl border text-left transition-all ${
                            onboardTrainingStyle.includes(t.id)
                              ? 'border-accent bg-accent-soft ring-2 ring-accent/20 shadow-sm'
                              : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 hover:border-slate-300'
                          }`}
                        >
                          <div className="text-sm font-black text-slate-900 dark:text-white uppercase flex items-center gap-2">
                            <Trophy className="w-4 h-4 text-accent" />
                            {t.name}
                          </div>
                          <div className="text-xs text-slate-500 mt-1">{t.desc}</div>
                        </button>
                      ))}
                    </div>

                    {/* Experience Level */}
                    <div className="p-5 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 rounded-3xl">
                      <label className="block text-xs uppercase tracking-wider font-extrabold text-slate-600 dark:text-slate-300 mb-3">
                        Experience Level
                      </label>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        {[
                          { id: 'beginner', label: 'Beginner', desc: '< 1 Year' },
                          { id: 'intermediate', label: 'Intermediate', desc: '1-3 Years' },
                          { id: 'advanced', label: 'Advanced', desc: '3+ Years' }
                        ].map(exp => (
                          <button
                            key={exp.id}
                            type="button"
                            onClick={() => setOnboardExperience(exp.id as any)}
                            className={`p-3 rounded-2xl border text-center transition-all ${
                              onboardExperience === exp.id
                                ? 'border-accent bg-accent text-white shadow-sm'
                                : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-100'
                            }`}
                          >
                            <div className="text-sm font-black">{exp.label}</div>
                            <div className={`text-[10px] mt-0.5 uppercase ${onboardExperience === exp.id ? 'text-white/80' : 'text-slate-400'}`}>
                              {exp.desc}
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-2 p-5 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 rounded-3xl">
                      <label className="block text-xs uppercase tracking-wider font-extrabold text-slate-600 dark:text-slate-300">
                        Scheduled Workout Days
                      </label>
                      <div className="grid grid-cols-7 gap-2">
                        {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((day, idx) => {
                          const isSelected = onboardLiftingDays.includes(idx);
                          return (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => {
                                setOnboardLiftingDays(prev => 
                                  prev.includes(idx) ? prev.filter(d => d !== idx) : [...prev, idx]
                                );
                              }}
                              className={`py-3 rounded-xl border font-black text-sm transition-all ${
                                isSelected
                                  ? 'border-accent bg-accent text-white shadow-sm'
                                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-100'
                              }`}
                            >
                              {day}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="flex gap-4">
                      <button
                        type="button"
                        onClick={() => setOnboardStep(2)}
                        className="px-6 py-4 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-bold text-xs rounded-2xl uppercase tracking-wider flex items-center gap-1.5"
                      >
                        <ChevronLeft className="w-4 h-4" />
                        <span>Back</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => validateAndAdvance(3, 4, `Synthesizing ${onboardTrainingStyle.length > 0 ? onboardTrainingStyle[0].toUpperCase() : 'TRAINING'} glycogen & recovery parameters...`)}
                        className="flex-1 py-4 bg-accent bg-accent-hover text-white font-black uppercase tracking-wider rounded-2xl transition-all text-xs flex items-center justify-center gap-2 shadow-lg"
                      >
                        <span>Continue to Diet Strategy</span>
                        <ChevronRight className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                )}

                {/* STEP 4: DIETARY STRATEGY & MACRO TARGETS */}
                {onboardStep === 4 && (
                  <div className="space-y-6 animate-fadeIn">
                    <div className="space-y-1">
                      <h2 className="text-2xl font-black uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-2.5">
                        <Droplets className="w-6 h-6 text-accent" />
                        Step 4: Dietary Strategy & Macro Ratios
                      </h2>
                      <p className="text-xs text-slate-500">Fine-tune your daily calorie, protein, carb, and hydration targets.</p>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                      {[
                        { id: 'high_protein', label: 'High Protein', desc: 'Focus on muscle building' },
                        { id: 'balanced', label: 'Balanced Diet', desc: 'Even mix of nutrients' },
                        { id: 'carb_cycling', label: 'Flexible Carbs', desc: 'More carbs on workout days' },
                        { id: 'keto', label: 'Low Carb', desc: 'Mostly fats & proteins' }
                      ].map(d => (
                        <button
                          key={d.id}
                          type="button"
                          onClick={() => {
                            setOnboardDietType(prev => 
                              prev.includes(d.id) ? prev.filter(style => style !== d.id) : [...prev, d.id]
                            );
                          }}
                          className={`p-4 rounded-3xl border text-left transition-all ${
                            onboardDietType.includes(d.id)
                              ? 'border-accent bg-accent-soft ring-2 ring-accent/20 shadow-sm'
                              : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40'
                          }`}
                        >
                          <div className="text-sm font-black text-slate-900 dark:text-white">{d.label}</div>
                          <div className="text-xs text-slate-400 mt-1">{d.desc}</div>
                        </button>
                      ))}
                    </div>

                    <div className="space-y-4 p-5 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 rounded-3xl">
                      <h3 className="text-xs uppercase tracking-wider font-extrabold text-slate-700 dark:text-slate-300">
                        Personalized Macro Targets
                      </h3>
                      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
                        <div>
                          <div className="flex justify-between items-center mb-1">
                            <label className="block text-xs uppercase font-bold text-slate-500">Calories (kcal)</label>
                            {!onboardCalories && validationError && <span className="text-[9px] font-black text-red-500 animate-pulse">* REQ</span>}
                          </div>
                          <input
                            type="number"
                            value={onboardCalories}
                            onChange={e => {
                              setOnboardCalories(e.target.value);
                              if (validationError) setValidationError('');
                            }}
                            className={`w-full bg-white dark:bg-slate-900 border rounded-2xl p-3 text-sm font-black focus:outline-none text-slate-800 dark:text-white ${
                              !onboardCalories && validationError ? 'border-red-500 ring-2 ring-red-500/20 bg-red-500/5' : 'border-slate-200 dark:border-slate-700 focus:border-accent'
                            }`}
                          />
                        </div>
                        <div>
                          <div className="flex justify-between items-center mb-1">
                            <label className="block text-xs uppercase font-bold text-slate-500">Protein (g)</label>
                            {!onboardProtein && validationError && <span className="text-[9px] font-black text-red-500 animate-pulse">* REQ</span>}
                          </div>
                          <input
                            type="number"
                            value={onboardProtein}
                            onChange={e => {
                              setOnboardProtein(e.target.value);
                              if (validationError) setValidationError('');
                            }}
                            className={`w-full bg-white dark:bg-slate-900 border rounded-2xl p-3 text-sm font-black focus:outline-none text-slate-800 dark:text-white ${
                              !onboardProtein && validationError ? 'border-red-500 ring-2 ring-red-500/20 bg-red-500/5' : 'border-slate-200 dark:border-slate-700 focus:border-accent'
                            }`}
                          />
                        </div>
                        <div>
                          <div className="flex justify-between items-center mb-1">
                            <label className="block text-xs uppercase font-bold text-slate-500">Carbs (g)</label>
                            {!onboardCarbs && validationError && <span className="text-[9px] font-black text-red-500 animate-pulse">* REQ</span>}
                          </div>
                          <input
                            type="number"
                            value={onboardCarbs}
                            onChange={e => {
                              setOnboardCarbs(e.target.value);
                              if (validationError) setValidationError('');
                            }}
                            className={`w-full bg-white dark:bg-slate-900 border rounded-2xl p-3 text-sm font-black focus:outline-none text-slate-800 dark:text-white ${
                              !onboardCarbs && validationError ? 'border-red-500 ring-2 ring-red-500/20 bg-red-500/5' : 'border-slate-200 dark:border-slate-700 focus:border-accent'
                            }`}
                          />
                        </div>
                        <div>
                          <div className="flex justify-between items-center mb-1">
                            <label className="block text-xs uppercase font-bold text-slate-500">Fat (g)</label>
                            {!onboardFat && validationError && <span className="text-[9px] font-black text-red-500 animate-pulse">* REQ</span>}
                          </div>
                          <input
                            type="number"
                            value={onboardFat}
                            onChange={e => {
                              setOnboardFat(e.target.value);
                              if (validationError) setValidationError('');
                            }}
                            className={`w-full bg-white dark:bg-slate-900 border rounded-2xl p-3 text-sm font-black focus:outline-none text-slate-800 dark:text-white ${
                              !onboardFat && validationError ? 'border-red-500 ring-2 ring-red-500/20 bg-red-500/5' : 'border-slate-200 dark:border-slate-700 focus:border-accent'
                            }`}
                          />
                        </div>
                        <div>
                          <div className="flex justify-between items-center mb-1">
                            <label className="block text-xs uppercase font-bold text-slate-500">Sugar Limit (g)</label>
                            {!onboardSugarLimit && validationError && <span className="text-[9px] font-black text-red-500 animate-pulse">* REQ</span>}
                          </div>
                          <input
                            type="number"
                            value={onboardSugarLimit}
                            onChange={e => {
                              setOnboardSugarLimit(e.target.value);
                              if (validationError) setValidationError('');
                            }}
                            className={`w-full bg-white dark:bg-slate-900 border rounded-2xl p-3 text-sm font-black focus:outline-none text-slate-800 dark:text-white ${
                              !onboardSugarLimit && validationError ? 'border-red-500 ring-2 ring-red-500/20 bg-red-500/5' : 'border-slate-200 dark:border-slate-700 focus:border-accent'
                            }`}
                          />
                        </div>
                        <div>
                          <div className="flex justify-between items-center mb-1">
                            <label className="block text-xs uppercase font-bold text-slate-500">Water Target (oz)</label>
                            {!onboardWaterTarget && validationError && <span className="text-[9px] font-black text-red-500 animate-pulse">* REQ</span>}
                          </div>
                          <input
                            type="number"
                            value={onboardWaterTarget}
                            onChange={e => {
                              setOnboardWaterTarget(e.target.value);
                              if (validationError) setValidationError('');
                            }}
                            className={`w-full bg-white dark:bg-slate-900 border rounded-2xl p-3 text-sm font-black focus:outline-none text-slate-800 dark:text-white ${
                              !onboardWaterTarget && validationError ? 'border-red-500 ring-2 ring-red-500/20 bg-red-500/5' : 'border-slate-200 dark:border-slate-700 focus:border-accent'
                            }`}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="flex gap-4">
                      <button
                        type="button"
                        onClick={() => setOnboardStep(3)}
                        className="px-6 py-4 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-bold text-xs rounded-2xl uppercase tracking-wider flex items-center gap-1.5"
                      >
                        <ChevronLeft className="w-4 h-4" />
                        <span>Back</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => validateAndAdvance(4, 5, `Structuring supplement protocol & micronutrient stacks...`)}
                        className="flex-1 py-4 bg-accent bg-accent-hover text-white font-black uppercase tracking-wider rounded-2xl transition-all text-xs flex items-center justify-center gap-2 shadow-lg"
                      >
                        <span>Continue to Supplement Protocol</span>
                        <ChevronRight className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                )}

                {/* STEP 5: SUPPLEMENT PROTOCOL */}
                {onboardStep === 5 && (
                  <div className="space-y-6 animate-fadeIn">
                    <div className="space-y-1">
                      <h2 className="text-2xl font-black uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-2.5">
                        <Zap className="w-6 h-6 text-accent" />
                        Step 5: Supplement Protocol & Stacks
                      </h2>
                      <p className="text-xs text-slate-500">Select standard supplements or add custom daily doses to your tracking dashboard.</p>
                    </div>

                    {/* Standard Supplement Toggles */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs font-bold">
                      {[
                        { id: 'creatine', name: 'Creatine Monohydrate', dose: '5g' },
                        { id: 'fish_oil', name: 'Omega-3 Fish Oil', dose: '2000mg' },
                        { id: 'multi', name: 'Daily Multivitamin', dose: '1 Tab' }
                      ].map(supp => (
                        <label key={supp.id} className="flex items-center gap-3 p-4 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl cursor-pointer hover:border-accent transition-all">
                          <input
                            type="checkbox"
                            checked={onboardSupps.includes(supp.id)}
                            onChange={e => {
                              setOnboardSupps(prev =>
                                e.target.checked ? [...prev, supp.id] : prev.filter(x => x !== supp.id)
                              );
                            }}
                            className="rounded text-accent focus:ring-accent w-5 h-5"
                          />
                          <div>
                            <div className="text-sm font-black text-slate-800 dark:text-white">{supp.name}</div>
                            <div className="text-xs text-slate-400">{supp.dose}</div>
                          </div>
                        </label>
                      ))}
                    </div>

                    {/* Add Custom Supp */}
                    <div className="space-y-3 p-5 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 rounded-3xl">
                      <label className="block text-xs uppercase tracking-wider font-extrabold text-slate-600 dark:text-slate-300">
                        Add Custom Supplement
                      </label>
                      <div className="flex gap-3">
                        <input
                          type="text"
                          placeholder="Name (e.g. Ashwagandha)"
                          value={onboardNewSuppName}
                          onChange={e => setOnboardNewSuppName(e.target.value)}
                          className="flex-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl p-3 text-sm font-bold text-slate-800 dark:text-white"
                        />
                        <input
                          type="text"
                          placeholder="Dose (e.g. 600mg)"
                          value={onboardNewSuppDose}
                          onChange={e => setOnboardNewSuppDose(e.target.value)}
                          className="w-36 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl p-3 text-sm font-bold text-slate-800 dark:text-white"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            if (!onboardNewSuppName.trim()) return;
                            const nextSupp: Supplement = {
                              id: 'supp-custom-' + crypto.randomUUID(),
                              name: onboardNewSuppName,
                              dose: onboardNewSuppDose || '1 dose',
                              logAsMeal: true
                            };
                            setOnboardCustomSupps(prev => [...prev, nextSupp]);
                            setOnboardNewSuppName('');
                            setOnboardNewSuppDose('');
                          }}
                          className="bg-accent bg-accent-hover text-white font-black text-xs px-5 rounded-2xl uppercase tracking-wider transition-all"
                        >
                          + Add
                        </button>
                      </div>

                      {onboardCustomSupps.length > 0 && (
                        <div className="flex flex-wrap gap-2 pt-2">
                          {onboardCustomSupps.map(cs => (
                            <span key={cs.id} className="text-xs font-extrabold bg-accent-soft text-accent px-3 py-1.5 rounded-full border border-accent-soft">
                              {cs.name} ({cs.dose})
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="flex gap-4">
                      <button
                        type="button"
                        onClick={() => setOnboardStep(4)}
                        className="px-6 py-4 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-bold text-xs rounded-2xl uppercase tracking-wider flex items-center gap-1.5"
                      >
                        <ChevronLeft className="w-4 h-4" />
                        <span>Back</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => validateAndAdvance(5, 6, `Configuring AI Coach & App visual theme...`)}
                        className="flex-1 py-4 bg-accent bg-accent-hover text-white font-black uppercase tracking-wider rounded-2xl transition-all text-xs flex items-center justify-center gap-2 shadow-lg"
                      >
                        <span>Continue to AI Coach & Theme (Final Step)</span>
                        <ChevronRight className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                )}

                {/* STEP 6: AI COACH ROLE & THEME ACCENT CUSTOMIZER (FINAL STEP) */}
                {onboardStep === 6 && (
                  <div className="space-y-6 animate-fadeIn">
                    <div className="space-y-1">
                      <h2 className="text-2xl font-black uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-2.5">
                        <Palette className="w-6 h-6 text-accent" />
                        Step 6: AI Coach Role & App Color Theme
                      </h2>
                      <p className="text-xs text-slate-500">Tailor what you want your AI Coach to focus on and select your favorite secondary accent color.</p>
                    </div>

                    {/* AI Coach Role Picker */}
                    <div className="space-y-2">
                      <label className="block text-xs uppercase tracking-wider font-extrabold text-slate-600 dark:text-slate-300">
                        What should your AI Coach focus on most?
                      </label>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {[
                          { id: 'tracking', title: 'Macro Tracking & Log Auditing', desc: 'Analyzes food inputs and verifies remaining macros' },
                          { id: 'nutrition', title: 'Meal Prep & Recipe Advice', desc: 'Suggests high-protein meals & macro-friendly recipes' },
                          { id: 'motivation', title: 'Motivational & Performance', desc: 'Keeps you accountable to daily streak & workout goals' },
                          { id: 'general', title: 'Casual Fitness & General Q&A', desc: 'Answers questions about lifting, supplements, & diet' }
                        ].map(role => (
                          <button
                            key={role.id}
                            type="button"
                            onClick={() => setOnboardCoachRole(role.id as any)}
                            className={`p-4 rounded-3xl border text-left transition-all ${
                              onboardCoachRole === role.id
                                ? 'border-accent bg-accent-soft ring-2 ring-accent/20 shadow-sm'
                                : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 hover:border-slate-300'
                            }`}
                          >
                            <div className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2">
                              <Sparkles className="w-4 h-4 text-accent" />
                              {role.title}
                            </div>
                            <div className="text-xs text-slate-500 mt-1">{role.desc}</div>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* App Secondary Accent Color Picker */}
                    <div className="space-y-3 p-5 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 rounded-3xl">
                      <label className="block text-xs uppercase tracking-wider font-extrabold text-slate-600 dark:text-slate-300">
                        Select 2nd Accent Color Theme
                      </label>
                      <div className="grid grid-cols-5 sm:grid-cols-10 gap-3">
                        {ACCENT_PRESETS.map(preset => (
                          <button
                            key={preset.id}
                            type="button"
                            onClick={() => applyAccentColor(preset.id)}
                            className="flex flex-col items-center gap-1.5 group"
                          >
                            <div 
                              className="w-9 h-9 rounded-full border-2 border-white dark:border-slate-900 shadow-md transition-transform group-hover:scale-110 flex items-center justify-center cursor-pointer"
                              style={{ backgroundColor: preset.color }}
                            />
                            <span className="text-[10px] font-extrabold text-slate-500 truncate w-full text-center">{preset.name}</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="flex gap-4">
                      <button
                        type="button"
                        onClick={() => setOnboardStep(5)}
                        className="px-6 py-4 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-bold text-xs rounded-2xl uppercase tracking-wider flex items-center gap-1.5"
                      >
                        <ChevronLeft className="w-4 h-4" />
                        <span>Back</span>
                      </button>
                      <button
                        type="submit"
                        className="flex-1 py-4 bg-accent bg-accent-hover text-white font-black uppercase tracking-wider rounded-2xl transition-all duration-200 text-base flex items-center justify-center gap-2 shadow-xl"
                      >
                        <Zap className="w-6 h-6" />
                        <span>Complete Calibration & Enter Dashboard</span>
                      </button>
                    </div>
                  </div>
                )}

              </form>
            )}

          </div>

          <div className="text-xs text-slate-400 uppercase tracking-widest font-black text-center border-t border-slate-100 dark:border-slate-800/80 pt-4">
            Powered by DVN AI
          </div>

        </div>
      </div>
    );
  }

  return (
    <>
      {showSplashScreen && <SplashScreen isUpdating={isUpdatingSplash} onComplete={() => setShowSplashScreen(false)} />}
      <div className="min-h-screen p-4 md:p-8 max-w-7xl mx-auto space-y-6 tech-grid text-slate-900 dark:text-white bg-white dark:bg-black">
      
      {/* Header Matrix */}
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center py-5 border-b border-slate-200 dark:border-slate-800 gap-4">
        <div>
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-3xl font-black tracking-wider text-slate-900 dark:text-white flex items-center gap-0.5">
              <span className="text-slate-900 dark:text-white">Macro</span>
              <span className="text-cyan-600">Track</span>
            </h1>
            <span className="text-xs font-extrabold uppercase border border-slate-200 dark:border-slate-800 rounded-full px-3 py-1 bg-slate-50 dark:bg-slate-900/90 flex items-center gap-1.5 shadow-sm shrink-0 select-none">
              <span className="text-slate-900 dark:text-white">POWERED BY</span>
              <span className="inline-flex items-center gap-1">
                <span className="font-black text-xs" style={{ color: '#FF2800', fontWeight: 900 }}>DVN</span>{" "}
                <span className="text-slate-900 dark:text-white text-xs font-black">AI</span>
              </span>
              <span className="text-base font-black text-slate-900 dark:text-white -mt-0.5 ml-0.5">™</span>
            </span>
          </div>
          <p className="text-sm text-slate-655 dark:text-slate-400 tracking-wider font-extrabold uppercase mt-1">
            Personal Nutrition & Calorie Dashboard
          </p>
        </div>
        
        {/* Header Controls */}
        <div className="flex items-center gap-4">
          <button
            onClick={() => setIsDarkMode(!isDarkMode)}
            title="Toggle Dark Mode"
            className="p-2.5 bg-white hover:bg-slate-50 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-xl transition-all shadow-sm border border-slate-700/30 dark:border-slate-600"
          >
            {isDarkMode ? (
              <Sun className="w-5 h-5 text-amber-400" />
            ) : (
              <Moon className="w-5 h-5 text-cyan-600 dark:text-cyan-400" />
            )}
          </button>

          <button
            onClick={forceAppUpdate}
            title="Force Update App & Fetch Latest Build"
            className="px-3 py-2 bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 rounded-xl transition-all font-mono text-xs font-black flex items-center gap-1.5 uppercase tracking-wider"
          >
            <RefreshCw className="w-4 h-4 text-cyan-400 animate-spin-slow" />
            <span className="hidden sm:inline">Update App</span>
          </button>
          
          <div className="bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2 flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-cyan-100 dark:bg-cyan-900 flex items-center justify-center text-cyan-650 dark:text-cyan-300 font-black">
              {username ? username.charAt(0).toUpperCase() : 'U'}
            </div>
            <div>
              <div className="text-[10px] text-slate-505 dark:text-slate-400 font-extrabold uppercase leading-none">User</div>
              <div className="text-sm font-black text-slate-800 dark:text-slate-100 leading-tight mt-0.5">{username || 'Guest'}</div>
            </div>
          </div>
          <div className="bg-orange-50 dark:bg-orange-950/30 border border-orange-200 dark:border-orange-900 text-orange-700 dark:text-orange-400 rounded-xl px-4 py-2 flex items-center gap-2">
            <Flame className="w-5 h-5 fill-orange-500 stroke-none" />
            <div>
              <div className="text-[10px] text-orange-600 dark:text-orange-400 font-extrabold uppercase leading-none">Streak</div>
              <div className="text-sm font-black leading-tight mt-0.5">{getStreak()} days</div>
            </div>
          </div>
        </div>
      </header>

      {/* Program Tracker Banner */}
      <section className="bg-white dark:bg-black p-5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2">
            {fitnessGoal === 'bulk' && <Dumbbell className="w-6 h-6 text-cyan-500" />}
            {fitnessGoal === 'cut' && <Flame className="w-6 h-6 text-orange-550" />}
            {fitnessGoal === 'maintain' && <Wheat className="w-6 h-6 text-emerald-500" />}
            {programName || 'Nutrition & Calorie Program'}
          </h2>
          <p className="text-xs text-slate-550 dark:text-slate-400 font-extrabold mt-1">
            Target Weight: <span className="text-cyan-600 font-black">{targetWeight || '—'} lbs</span>
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-300 dark:border-emerald-800 text-emerald-900 dark:text-emerald-400 rounded-lg px-3 py-1.5 text-xs font-black tracking-wider uppercase shadow-sm">
            Week {programCurrentWeek}/{programDuration}
          </div>
          <button
            onClick={() => setShowCustomizePanel(!showCustomizePanel)}
            className="bg-slate-105 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-1.5 text-xs font-black tracking-wider uppercase transition-all flex items-center gap-1.5"
          >
            <Settings className="w-3.5 h-3.5 text-slate-500" />
            {showCustomizePanel ? 'Hide Customization' : 'Customization & Goals'}
          </button>
        </div>
      </section>

      {/* App Navigation Tabs */}
      <div className="flex border-b border-slate-200 dark:border-slate-800">
        <button
          onClick={() => setCurrentAppTab('dashboard')}
          className={`flex-1 py-3 text-center text-sm font-black uppercase tracking-wider transition-all border-b-2 ${
            currentAppTab === 'dashboard'
              ? 'border-accent text-accent font-black'
              : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:border-slate-300 dark:hover:border-slate-600'
          }`}
        >
          Nutrition Dashboard
        </button>
        <button
          onClick={() => setCurrentAppTab('analytics')}
          className={`flex-1 py-3 text-center text-sm font-black uppercase tracking-wider transition-all border-b-2 ${
            currentAppTab === 'analytics'
              ? 'border-accent text-accent font-black'
              : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:border-slate-300 dark:hover:border-slate-600'
          }`}
        >
          Progress & Physique
        </button>
        <button
          onClick={() => setCurrentAppTab('lifting')}
          className={`flex-1 py-3 text-center text-sm font-black uppercase tracking-wider transition-all border-b-2 ${
            currentAppTab === 'lifting'
              ? 'border-accent text-accent font-black'
              : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:border-slate-300 dark:hover:border-slate-600'
          }`}
        >
          Strength & Maxes
        </button>
        <button
          onClick={() => setCurrentAppTab('coach')}
          className={`flex-1 py-3 text-center text-sm font-black uppercase tracking-wider transition-all border-b-2 ${
            currentAppTab === 'coach'
              ? 'border-accent text-accent font-black'
              : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:border-slate-300 dark:hover:border-slate-600'
          }`}
        >
          AI Coach
        </button>
      </div>

      {currentAppTab === 'dashboard' ? (
        <>
          {/* Custom Configuration Settings Panel Modal */}
          {showCustomizePanel && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-xl space-y-6 animate-fadeIn transition-all mb-8">
              <div className="flex justify-between items-center border-b border-slate-150 pb-4 dark:border-slate-800">
                <div className="flex items-center gap-2.5">
                  <Settings className="w-5 h-5 text-slate-400" />
                  <h2 className="text-lg font-black tracking-tight text-slate-800 dark:text-slate-100 uppercase">App Settings & Customizer</h2>
                </div>
                <button
                  type="button"
                  onClick={() => setShowCustomizePanel(false)}
                  className="p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600 transition-colors"
                >
                  ✕
                </button>
              </div>

              {/* Settings Sub-Navigation Tabs */}
              <div className="flex border-b border-slate-200 dark:border-slate-800 overflow-x-auto pb-1 gap-2">
                <button
                  onClick={() => setActiveSettingsTab('goals')}
                  className={`pb-2 px-4 text-xs font-black tracking-wider uppercase transition-all whitespace-nowrap ${
                    activeSettingsTab === 'goals'
                      ? 'border-b-2 border-accent text-accent font-extrabold'
                      : 'text-slate-400 hover:text-slate-600'
                  }`}
                >
                  Macro Goals
                </button>
                <button
                  onClick={() => setActiveSettingsTab('presets')}
                  className={`pb-2 px-4 text-xs font-black tracking-wider uppercase transition-all whitespace-nowrap ${
                    activeSettingsTab === 'presets'
                      ? 'border-b-2 border-accent text-accent font-extrabold'
                      : 'text-slate-400 hover:text-slate-600'
                  }`}
                >
                  Preset Meals
                </button>
                <button
                  onClick={() => setActiveSettingsTab('supps')}
                  className={`pb-2 px-4 text-xs font-black tracking-wider uppercase transition-all whitespace-nowrap ${
                    activeSettingsTab === 'supps'
                      ? 'border-b-2 border-accent text-accent font-extrabold'
                      : 'text-slate-400 hover:text-slate-600'
                  }`}
                >
                  Supplements
                </button>
                <button
                  onClick={() => setActiveSettingsTab('colors')}
                  className={`pb-2 px-4 text-xs font-black tracking-wider uppercase transition-all whitespace-nowrap ${
                    activeSettingsTab === 'colors'
                      ? 'border-b-2 border-accent text-accent font-extrabold'
                      : 'text-slate-400 hover:text-slate-600'
                  }`}
                >
                  Colors
                </button>
                <button
                  onClick={() => setActiveSettingsTab('profile')}
                  className={`pb-2 px-4 text-xs font-black tracking-wider uppercase transition-all whitespace-nowrap ${
                    activeSettingsTab === 'profile'
                      ? 'border-b-2 border-accent text-accent font-extrabold'
                      : 'text-slate-400 hover:text-slate-600'
                  }`}
                >
                  Profile Settings
                </button>
              </div>

          {/* Goal tab */}
          {activeSettingsTab === 'goals' && (
            <div className="space-y-4">
              <h3 className="text-sm font-black uppercase tracking-wider text-slate-700 dark:text-slate-300">Set Custom Macro & Ingestion Goals</h3>
              <div className="grid grid-cols-2 sm:grid-cols-6 gap-3">
                <div>
                  <label className="block text-[10px] uppercase font-bold tracking-wider text-slate-500 mb-1">Calories (kcal)</label>
                  <input type="number" value={editCalories} onChange={e => setEditCalories(e.target.value)} className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-2 text-sm font-bold focus:outline-none focus:border-cyan-500 text-slate-800 dark:text-slate-100" />
                </div>
                <div>
                  <label className="block text-[10px] uppercase font-bold tracking-wider text-slate-500 mb-1">Protein (g)</label>
                  <input type="number" value={editProtein} onChange={e => setEditProtein(e.target.value)} className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-2 text-sm font-bold focus:outline-none focus:border-cyan-500 text-slate-800 dark:text-slate-100" />
                </div>
                <div>
                  <label className="block text-[10px] uppercase font-bold tracking-wider text-slate-500 mb-1">Carbs (g)</label>
                  <input type="number" value={editCarbs} onChange={e => setEditCarbs(e.target.value)} className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-2 text-sm font-bold focus:outline-none focus:border-cyan-500 text-slate-800 dark:text-slate-100" />
                </div>
                <div>
                  <label className="block text-[10px] uppercase font-bold tracking-wider text-slate-500 mb-1">Fat (g)</label>
                  <input type="number" value={editFat} onChange={e => setEditFat(e.target.value)} className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-2 text-sm font-bold focus:outline-none focus:border-cyan-500 text-slate-800 dark:text-slate-100" />
                </div>
                <div>
                  <label className="block text-[10px] uppercase font-bold tracking-wider text-slate-500 mb-1">Sugar Limit (g)</label>
                  <input type="number" value={editSugar} onChange={e => setEditSugar(e.target.value)} className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-2 text-sm font-bold focus:outline-none focus:border-cyan-500 text-slate-800 dark:text-slate-100" />
                </div>
                <div>
                  <label className="block text-[10px] uppercase font-bold tracking-wider text-slate-500 mb-1">Water Target (oz)</label>
                  <input type="number" value={editWater} onChange={e => setEditWater(e.target.value)} className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-2 text-sm font-bold focus:outline-none focus:border-cyan-500 text-slate-800 dark:text-slate-100" />
                </div>
              </div>
              <button
                onClick={() => {
                  setTargets({
                    calories: parseInt(editCalories) || defaultTargets.calories,
                    protein: parseInt(editProtein) || defaultTargets.protein,
                    carbs: parseInt(editCarbs) || defaultTargets.carbs,
                    fat: parseInt(editFat) || defaultTargets.fat,
                    sugar: parseInt(editSugar) || defaultTargets.sugar,
                    water: parseInt(editWater) || defaultTargets.water
                  });
                  alert('Goals updated successfully!');
                }}
                className="py-2 px-5 bg-cyan-500 hover:bg-cyan-600 text-white font-bold uppercase tracking-wider text-xs rounded-lg transition-all shadow-sm"
              >
                Save Goals
              </button>
            </div>
          )}

          {/* Preset Manager tab */}
          {activeSettingsTab === 'presets' && (
            <div className="space-y-4">
              <h3 className="text-sm font-black uppercase tracking-wider text-slate-700 dark:text-slate-300">Manage Preset Meals</h3>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                
                {/* Create Preset Form */}
                <div className="space-y-3 p-4 bg-slate-50 rounded-xl border border-slate-200 dark:bg-slate-800 dark:border-slate-800">
                  <h4 className="text-xs uppercase font-extrabold tracking-wider text-slate-600 font-extrabold">Create Preset</h4>
                  <div>
                    <label className="block text-[10px] uppercase font-bold tracking-wider text-slate-500 mb-1">Preset Name</label>
                    <input type="text" placeholder="e.g. DOUBLE WHEY SCOOP" value={newPresetName} onChange={e => setNewPresetName(e.target.value)} className="w-full bg-white dark:bg-black border border-slate-200 rounded-lg p-2 text-sm font-bold focus:outline-none focus:border-cyan-500 text-slate-800 dark:text-slate-100 dark:border-slate-800" />
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <label className="block text-[9px] uppercase font-bold tracking-wider text-slate-500 mb-1">Calories</label>
                      <input type="number" placeholder="0" value={newPresetCalories} onChange={e => setNewPresetCalories(e.target.value)} className="w-full bg-white dark:bg-black border border-slate-200 rounded-lg p-2 text-sm font-bold focus:outline-none focus:border-cyan-500 text-slate-800 dark:text-slate-100 dark:border-slate-800" />
                    </div>
                    <div>
                      <label className="block text-[9px] uppercase font-bold tracking-wider text-slate-500 mb-1">Protein</label>
                      <input type="number" placeholder="0" value={newPresetProtein} onChange={e => setNewPresetProtein(e.target.value)} className="w-full bg-white dark:bg-black border border-slate-200 rounded-lg p-2 text-sm font-bold focus:outline-none focus:border-cyan-500 text-slate-800 dark:text-slate-100 dark:border-slate-800" />
                    </div>
                    <div>
                      <label className="block text-[9px] uppercase font-bold tracking-wider text-slate-500 mb-1">Carbs</label>
                      <input type="number" placeholder="0" value={newPresetCarbs} onChange={e => setNewPresetCarbs(e.target.value)} className="w-full bg-white dark:bg-black border border-slate-200 rounded-lg p-2 text-sm font-bold focus:outline-none focus:border-cyan-500 text-slate-800 dark:text-slate-100 dark:border-slate-800" />
                    </div>
                    <div>
                      <label className="block text-[9px] uppercase font-bold tracking-wider text-slate-500 mb-1">Fat</label>
                      <input type="number" placeholder="0" value={newPresetFat} onChange={e => setNewPresetFat(e.target.value)} className="w-full bg-white dark:bg-black border border-slate-200 rounded-lg p-2 text-sm font-bold focus:outline-none focus:border-cyan-500 text-slate-800 dark:text-slate-100 dark:border-slate-800" />
                    </div>
                    <div>
                      <label className="block text-[9px] uppercase font-bold tracking-wider text-slate-500 mb-1">Added Sugar</label>
                      <input type="number" placeholder="0" value={newPresetSugar} onChange={e => setNewPresetSugar(e.target.value)} className="w-full bg-white dark:bg-black border border-slate-200 rounded-lg p-2 text-sm font-bold focus:outline-none focus:border-cyan-500 text-slate-800 dark:text-slate-100 dark:border-slate-800" />
                    </div>
                    <div>
                      <label className="block text-[9px] uppercase font-bold tracking-wider text-slate-500 mb-1">Nat. Sugar</label>
                      <input type="number" placeholder="0" value={newPresetNaturalSugar} onChange={e => setNewPresetNaturalSugar(e.target.value)} className="w-full bg-white dark:bg-black border border-slate-200 rounded-lg p-2 text-sm font-bold focus:outline-none focus:border-cyan-500 text-slate-800 dark:text-slate-100 dark:border-slate-800" />
                    </div>
                  </div>
                  <button onClick={createPreset} className="w-full py-2 bg-cyan-500 hover:bg-cyan-600 text-white font-bold uppercase tracking-wider text-xs rounded-lg transition-all shadow-sm">
                    Create Preset Meal
                  </button>
                </div>

                {/* Preset List */}
                <div className="space-y-2 border border-slate-200 rounded-xl p-4 max-h-[300px] overflow-y-auto dark:border-slate-800">
                  <h4 className="text-xs uppercase font-extrabold tracking-wider text-slate-600 border-b border-slate-100 pb-1.5 font-extrabold">Preset List</h4>
                  {presets.length === 0 ? (
                    <div className="text-center py-8 text-slate-400 text-xs">No preset meals saved.</div>
                  ) : (
                    presets.map(p => (
                      <div key={p.id} className="flex justify-between items-center bg-slate-50 p-2.5 rounded-lg border border-slate-200/80 text-xs dark:bg-slate-800 dark:border-slate-800">
                        <div>
                          <div className="font-extrabold text-slate-800 dark:text-slate-100">{p.name}</div>
                          <div className="text-[10px] text-slate-600 mt-0.5">
                            {p.calories} kcal • P: {p.protein}g • C: {p.carbs}g • F: {p.fat}g
                          </div>
                        </div>
                        <button
                          onClick={() => setPresets(prev => prev.filter(x => x.id !== p.id))}
                          className="text-red-400 hover:text-red-650 p-1 hover:bg-red-50 rounded"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Supplement Manager tab */}
          {activeSettingsTab === 'supps' && (
            <div className="space-y-4">
              <h3 className="text-sm font-black uppercase tracking-wider text-slate-700 dark:text-slate-300">Manage Supplement Protocol</h3>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                
                {/* Create Supp Form */}
                <div className="space-y-3.5 p-4 bg-slate-50 rounded-xl border border-slate-200 dark:bg-slate-800 dark:border-slate-800">
                  <h4 className="text-xs uppercase font-extrabold tracking-wider text-slate-600 font-extrabold">Add Supplement</h4>
                  <div>
                    <label className="block text-[10px] uppercase font-bold tracking-wider text-slate-500 mb-1">Supplement Name</label>
                    <input type="text" placeholder="e.g. Whey Protein" value={newSuppName} onChange={e => setNewSuppName(e.target.value)} className="w-full bg-white dark:bg-black border border-slate-200 rounded-lg p-2.5 text-sm font-bold focus:outline-none focus:border-cyan-500 text-slate-800 dark:text-slate-100 dark:border-slate-800" />
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase font-bold tracking-wider text-slate-500 mb-1">Dosage / Label</label>
                    <input type="text" placeholder="e.g. 5g or 2 capsules" value={newSuppDose} onChange={e => setNewSuppDose(e.target.value)} className="w-full bg-white dark:bg-black border border-slate-200 rounded-lg p-2.5 text-sm font-bold focus:outline-none focus:border-cyan-500 text-slate-800 dark:text-slate-100 dark:border-slate-800" />
                  </div>
                  <div className="flex items-center gap-2 py-1">
                    <input type="checkbox" id="logasmeal" checked={newSuppLogAsMeal} onChange={e => setNewSuppLogAsMeal(e.target.checked)} className="rounded text-cyan-600 focus:ring-cyan-500 w-4 h-4" />
                    <label htmlFor="logasmeal" className="text-xs font-bold text-slate-600">
                      Append to Daily Meal History when taken
                    </label>
                  </div>
                  <button onClick={createSupplement} className="w-full py-2.5 bg-cyan-500 hover:bg-cyan-600 text-white font-bold uppercase tracking-wider text-xs rounded-lg transition-all shadow-sm">
                    Add Supplement
                  </button>
                </div>

                {/* Supplement List */}
                <div className="space-y-2 border border-slate-200 rounded-xl p-4 max-h-[300px] overflow-y-auto dark:border-slate-800">
                  <h4 className="text-xs uppercase font-extrabold tracking-wider text-slate-600 border-b border-slate-100 pb-1.5 font-extrabold">Active Supplements</h4>
                  {supplements.length === 0 ? (
                    <div className="text-center py-8 text-slate-400 text-xs">No supplements tracked.</div>
                  ) : (
                    supplements.map(supp => (
                      <div key={supp.id} className="flex justify-between items-center bg-slate-50 p-3 rounded-lg border border-slate-200/80 text-xs dark:bg-slate-800 dark:border-slate-800">
                        <div>
                          <div className="font-extrabold text-slate-800 dark:text-slate-100">{supp.name}</div>
                          <div className="text-[10px] text-slate-600 mt-0.5">
                            Dose: {supp.dose} {supp.logAsMeal ? '• Logs to History' : ''}
                          </div>
                        </div>
                        <button
                          onClick={() => setSupplements(prev => prev.filter(x => x.id !== supp.id))}
                          className="text-red-400 hover:text-red-650 p-1 hover:bg-red-50 rounded"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Colors and Themes Customizer tab */}
          {activeSettingsTab === 'colors' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center border-b border-slate-200 dark:border-slate-800 pb-3">
                <div>
                  <h3 className="text-base font-black uppercase tracking-wider text-slate-800 dark:text-slate-100 flex items-center gap-2">
                    <Palette className="w-5 h-5 text-accent" />
                    App Theme & 2nd Accent Color
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Customize your secondary accent color. Replaces default blue/cyan across all buttons, tabs, rings & highlights.
                  </p>
                </div>
              </div>

              {/* Mode Switcher */}
              <div className="p-4 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl space-y-2">
                <label className="block text-xs font-black uppercase tracking-wider text-slate-500">Appearance Mode</label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setIsDarkMode(false)}
                    className={`py-3 px-4 rounded-xl font-bold text-xs flex items-center justify-center gap-2 border transition-all ${
                      !isDarkMode
                        ? 'border-accent bg-white text-slate-900 shadow-md ring-2 ring-accent/20'
                        : 'border-slate-300 dark:border-slate-800 bg-white/50 dark:bg-slate-800/50 text-slate-600 dark:text-slate-400 hover:bg-white dark:hover:bg-slate-800'
                    }`}
                  >
                    <Sun className="w-4 h-4 text-amber-500" />
                    <span>Light Mode</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsDarkMode(true)}
                    className={`py-3 px-4 rounded-xl font-bold text-xs flex items-center justify-center gap-2 border transition-all ${
                      isDarkMode
                        ? 'border-accent bg-slate-900 text-white shadow-md ring-2 ring-accent/20'
                        : 'border-slate-300 dark:border-slate-800 bg-white/50 dark:bg-slate-800/50 text-slate-600 dark:text-slate-400 hover:bg-white dark:hover:bg-slate-800'
                    }`}
                  >
                    <Moon className="w-4 h-4 text-indigo-400" />
                    <span>Dark Mode</span>
                  </button>
                </div>
              </div>

              {/* Secondary Accent Color Selector */}
              <div className="space-y-3">
                <label className="block text-xs font-black uppercase tracking-wider text-slate-500">
                  Select 2nd Color (Replaces Blue/Cyan)
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                  {ACCENT_PRESETS.map(preset => {
                    const isSelected = activeAccentId === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => handleSelectAccent(preset.id)}
                        className={`p-3 rounded-2xl border text-left transition-all relative flex flex-col justify-between h-20 ${
                          isSelected
                            ? 'border-slate-800 dark:border-white ring-2 ring-slate-400/40 bg-slate-100 dark:bg-slate-800/90 shadow-md scale-[1.02]'
                            : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 hover:border-slate-400 dark:hover:border-slate-700'
                        }`}
                      >
                        <div className="flex justify-between items-center">
                          <span
                            className="w-4 h-4 rounded-full shadow-md border border-white/20 inline-block"
                            style={{ backgroundColor: preset.color }}
                          />
                          {isSelected && (
                            <CheckCircle2 className="w-4 h-4 text-emerald-500 dark:text-emerald-400" />
                          )}
                        </div>
                        <div className="text-xs font-extrabold text-slate-800 dark:text-slate-100 truncate">
                          {preset.name}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Live Accent Preview Card */}
              <div className="p-4 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl space-y-3">
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Live 2nd Color Preview</span>
                <div className="flex flex-wrap items-center gap-3">
                  <button type="button" className="px-4 py-2 bg-accent bg-accent-hover text-white font-bold text-xs rounded-xl shadow-sm">
                    Primary Button
                  </button>
                  <div className="px-3 py-1.5 bg-accent-soft text-accent border border-accent-soft text-xs font-bold rounded-lg">
                    Active Badge
                  </div>
                  <div className="border-b-2 border-accent text-accent font-black text-xs px-2 py-1">
                    Active Tab
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeSettingsTab === 'profile' && (
            <div className="space-y-5">
              <h3 className="text-sm font-black uppercase tracking-wider text-slate-700 dark:text-slate-300">Update User Profile</h3>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                  <label className="block text-[10px] uppercase font-bold tracking-wider text-slate-500 mb-1">Your Name</label>
                  <input
                    type="text"
                    value={username}
                    onChange={e => {
                      setUsername(e.target.value);
                      localStorage.setItem('macrotrack_username', e.target.value);
                    }}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-2 text-sm font-bold focus:outline-none focus:border-cyan-500 text-slate-800 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase font-bold tracking-wider text-slate-500 mb-1">Fitness Goal</label>
                  <select
                    value={fitnessGoal}
                    onChange={e => {
                      const goal = e.target.value;
                      setFitnessGoal(goal);
                      localStorage.setItem('macrotrack_goal', goal);
                      let newTargets = targets;
                      let newName = programName;
                      let newDuration = programDuration;
                      if (goal === 'bulk') {
                        newTargets = { ...targets, calories: 3800, protein: 180, carbs: 500, fat: 120, water: 112 };
                        newName = 'Hypertrophy Bulk';
                        newDuration = 12;
                      } else if (goal === 'cut') {
                        newTargets = { ...targets, calories: 2200, protein: 170, carbs: 200, fat: 75, water: 96 };
                        newName = 'Shred & Cut';
                        newDuration = 8;
                      } else if (goal === 'maintain') {
                        newTargets = { ...targets, calories: 2800, protein: 160, carbs: 320, fat: 90, water: 100 };
                        newName = 'Lean Maintenance & Recomp';
                        newDuration = 10;
                      }
                      setTargets(newTargets);
                      localStorage.setItem('macrotrack_targets', JSON.stringify(newTargets));
                      setProgramName(newName);
                      localStorage.setItem('macrotrack_program_name', newName);
                      setProgramDuration(newDuration);
                      localStorage.setItem('macrotrack_program_duration', newDuration.toString());
                      setProgramCurrentWeek(1);
                      localStorage.setItem('macrotrack_program_current_week', '1');
                    }}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-2 text-sm font-bold focus:outline-none focus:border-cyan-500 text-slate-800 dark:text-slate-100"
                  >
                    <option value="bulk">Bulk (Gain Weight)</option>
                    <option value="cut">Cut (Lose Weight)</option>
                    <option value="maintain">Maintain (Stay Healthy)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] uppercase font-bold tracking-wider text-slate-500 mb-1">Target Weight (lbs)</label>
                  <input
                    type="number"
                    step="1"
                    value={targetWeight}
                    onChange={e => {
                      setTargetWeight(e.target.value);
                      localStorage.setItem('macrotrack_target_weight', e.target.value);
                    }}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-2 text-sm font-bold focus:outline-none focus:border-cyan-500 text-slate-800 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase font-bold tracking-wider text-slate-500 mb-1">Gym Days Schedule</label>
                  <div className="flex gap-1 mt-0.5">
                    {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((day, idx) => {
                      const isSelected = gymDays.includes(idx);
                      const toggleGymDay = () => {
                        const newGymDays = isSelected 
                          ? gymDays.filter(d => d !== idx)
                          : [...gymDays, idx];
                        setGymDays(newGymDays);
                        localStorage.setItem('macrotrack_lifting_days', JSON.stringify(newGymDays));
                      };
                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={toggleGymDay}
                          className={`flex-1 py-1 rounded text-[10px] font-black text-center border transition-all ${
                            isSelected
                              ? 'bg-cyan-500 border-cyan-500 text-white'
                              : 'bg-slate-50 border-slate-200 text-slate-505'
                          }`}
                        >
                          {day}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="border-t border-slate-100 pt-4 space-y-4">
                <h4 className="text-xs uppercase font-extrabold tracking-wider text-slate-600 font-extrabold">Active Program Customization</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-[10px] uppercase font-bold tracking-wider text-slate-500 mb-1">Program Name / Focus</label>
                    <input
                      type="text"
                      value={programName}
                      onChange={e => {
                        setProgramName(e.target.value);
                        localStorage.setItem('macrotrack_program_name', e.target.value);
                      }}
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-2 text-sm font-bold focus:outline-none focus:border-cyan-500 text-slate-800 dark:text-slate-100"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase font-bold tracking-wider text-slate-500 mb-1">Program Duration (Weeks)</label>
                    <input
                      type="number"
                      min="1"
                      value={programDuration}
                      onChange={e => {
                        const val = parseInt(e.target.value, 10) || 12;
                        setProgramDuration(val);
                        localStorage.setItem('macrotrack_program_duration', val.toString());
                      }}
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-2 text-sm font-bold focus:outline-none focus:border-cyan-500 text-slate-800 dark:text-slate-100"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase font-bold tracking-wider text-slate-500 mb-1">Current Progress Week</label>
                    <input
                      type="number"
                      min="1"
                      value={programCurrentWeek}
                      onChange={e => {
                        const val = parseInt(e.target.value, 10) || 1;
                        setProgramCurrentWeek(val);
                        localStorage.setItem('macrotrack_program_current_week', val.toString());
                      }}
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-2 text-sm font-bold focus:outline-none focus:border-cyan-500 text-slate-800 dark:text-slate-100"
                    />
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-extrabold text-xs rounded-lg uppercase tracking-wider transition-all dark:text-slate-300"
                >
                  Sign Out
                </button>
                <button
                  type="button"
                  onClick={handleCreateNewProfile}
                  className="px-4 py-2 bg-red-50 hover:bg-red-100 border border-red-200 text-red-700 font-extrabold text-xs rounded-lg uppercase tracking-wider transition-all"
                >
                  Create New Profile
                </button>
                <button
                  type="button"
                  onClick={forceAppUpdate}
                  className="px-4 py-2 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-amber-600 dark:text-amber-400 font-extrabold text-xs rounded-lg uppercase tracking-wider transition-all flex items-center gap-1.5 shadow-sm"
                >
                  <RefreshCw className="w-3.5 h-3.5 text-amber-500 animate-spin" />
                  Dev Testing: Purge Cache & Fetch Update
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-xl flex items-center gap-3 text-red-700 text-base shadow-sm">
          <ShieldAlert className="w-5 h-5 text-red-500 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Calendar Header */}
      <section className="flex flex-col gap-4 bg-white dark:bg-black p-5 rounded-xl border border-slate-200/80 shadow-sm dark:border-slate-800">
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-2 pb-2 border-b border-slate-100/60">
          <div className="text-sm font-black uppercase tracking-wider text-slate-700 dark:text-slate-300">
            Calendar Day // {getSelectedDateDisplay()}
          </div>
          <div className="flex gap-2">
            <button 
              onClick={handleClearDay}
              className="bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 text-xs font-black tracking-wider uppercase px-3 py-1.5 rounded-lg shadow-sm transition-all"
            >
              Clear Day
            </button>
            <button 
              onClick={handleClearWeek}
              className="bg-red-100 hover:bg-red-200 text-red-800 border border-red-300 text-xs font-black tracking-wider uppercase px-3 py-1.5 rounded-lg shadow-sm transition-all"
            >
              Clear Week
            </button>
          </div>
        </div>

        {/* Days Slider */}
        <div className="flex gap-2.5 overflow-x-auto pb-1 scrollbar-thin">
          {getDaysList().map(day => {
            const isActive = selectedDate === day.dateStr;
            const hasLift = isLiftingDay(day.dateStr);
            const dayCalories = meals
              .filter(m => m.date === day.dateStr)
              .reduce((sum, m) => sum + m.calories, 0);

            let buttonStyles = 'border-slate-200 bg-white dark:bg-black text-slate-800 dark:text-slate-100';
            if (isActive) {
              buttonStyles = 'border-cyan-600 bg-cyan-50/20 text-slate-900 dark:text-white ring-2 ring-cyan-600/20';
            } else if (hasLift) {
              buttonStyles = 'border-emerald-300 bg-emerald-50/15 text-slate-800 dark:text-slate-100 hover:bg-emerald-50/25';
            }
            
            return (
              <button
                key={day.dateStr}
                onClick={() => setSelectedDate(day.dateStr)}
                className={`flex-shrink-0 flex flex-col items-center p-3.5 w-24 rounded-xl border transition-all ${buttonStyles}`}
              >
                <span className="text-[10px] uppercase font-bold tracking-wider text-slate-500">
                  {day.dayName} {hasLift ? '(Lift)' : ''}
                </span>
                <span className="text-2xl font-black mt-1">{day.dayNum}</span>
                <span className="text-xs mt-1 font-extrabold text-cyan-600 truncate w-full text-center">
                  {dayCalories} kcal
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Main HUD Metrics */}
      <section className="grid grid-cols-2 md:grid-cols-5 gap-4">
        
        {/* Calories Card */}
        <div className="p-5 bg-white dark:bg-black rounded-xl border border-slate-200/80 shadow-sm hover:shadow-md transition-all duration-300 relative overflow-hidden group dark:border-slate-800">
          <div className="absolute top-0 left-0 w-full h-1 bg-orange-400"></div>
          <div className="flex justify-between items-start mb-2">
            <span className="text-xs font-bold tracking-wider text-slate-500 uppercase">Calories</span>
            <Flame className="w-5 h-5 text-orange-500" />
          </div>
          <div className="text-4xl font-extrabold text-slate-900 dark:text-white mt-2">
            {totals.calories} <span className="text-base font-extrabold text-slate-650">/ {targets.calories} kcal</span>
          </div>
          <div className="w-full bg-slate-100 h-2 rounded-full mt-4 overflow-hidden">
            <div 
              className={`h-full transition-all duration-500 ${getProgressBarColor(totals.calories, targets.calories)}`}
              style={{ width: `${getPercent(totals.calories, targets.calories)}%` }}
            ></div>
          </div>
        </div>

        {/* Protein Card */}
        <div className="p-5 bg-white dark:bg-black rounded-xl border border-slate-200/80 shadow-sm hover:shadow-md transition-all duration-300 relative overflow-hidden group dark:border-slate-800">
          <div className="absolute top-0 left-0 w-full h-1 bg-emerald-500"></div>
          <div className="flex justify-between items-start mb-2">
            <span className="text-xs font-bold tracking-wider text-slate-500 uppercase">Protein</span>
            <Dumbbell className="w-5 h-5 text-emerald-500" />
          </div>
          <div className="text-4xl font-extrabold text-slate-900 dark:text-white mt-2">
            {totals.protein}g <span className="text-base font-extrabold text-slate-650">/ {targets.protein}g</span>
          </div>
          <div className="w-full bg-slate-100 h-2 rounded-full mt-4 overflow-hidden">
            <div 
              className={`h-full transition-all duration-500 ${getProgressBarColor(totals.protein, targets.protein)}`}
              style={{ width: `${getPercent(totals.protein, targets.protein)}%` }}
            ></div>
          </div>
        </div>

        {/* Carbs Card */}
        <div className="p-5 bg-white dark:bg-black rounded-xl border border-slate-200/80 shadow-sm hover:shadow-md transition-all duration-300 relative overflow-hidden group dark:border-slate-800">
          <div className="absolute top-0 left-0 w-full h-1 bg-cyan-500"></div>
          <div className="flex justify-between items-start mb-2">
            <span className="text-xs font-bold tracking-wider text-slate-500 uppercase">Carbohydrates</span>
            <Wheat className="w-5 h-5 text-cyan-500" />
          </div>
          <div className="text-4xl font-extrabold text-slate-900 dark:text-white mt-2">
            {totals.carbs}g <span className="text-base font-extrabold text-slate-650">/ {targets.carbs}g</span>
          </div>
          <div className="w-full bg-slate-100 h-2 rounded-full mt-4 overflow-hidden">
            <div 
              className={`h-full transition-all duration-500 ${getProgressBarColor(totals.carbs, targets.carbs)}`}
              style={{ width: `${getPercent(totals.carbs, targets.carbs)}%` }}
            ></div>
          </div>
        </div>

        {/* Fat Card */}
        <div className="p-5 bg-white dark:bg-black rounded-xl border border-slate-200/80 shadow-sm hover:shadow-md transition-all duration-300 relative overflow-hidden group dark:border-slate-800">
          <div className="absolute top-0 left-0 w-full h-1 bg-pink-400"></div>
          <div className="flex justify-between items-start mb-2">
            <span className="text-xs font-bold tracking-wider text-slate-500 uppercase">Fat</span>
            <Fish className="w-5 h-5 text-pink-500" />
          </div>
          <div className="text-4xl font-extrabold text-slate-900 dark:text-white mt-2">
            {totals.fat}g <span className="text-base font-extrabold text-slate-650">/ {targets.fat}g</span>
          </div>
          <div className="w-full bg-slate-100 h-2 rounded-full mt-4 overflow-hidden">
            <div 
              className={`h-full transition-all duration-500 ${getProgressBarColor(totals.fat, targets.fat)}`}
              style={{ width: `${getPercent(totals.fat, targets.fat)}%` }}
            ></div>
          </div>
        </div>

        {/* Sugar Card */}
        <div className={`p-5 bg-white dark:bg-black rounded-xl border transition-all duration-300 relative overflow-hidden group ${
          totals.sugar > targets.sugar 
            ? 'border-red-400 bg-red-50/15 shadow-md' 
            : 'border-slate-200/80 shadow-sm hover:shadow-md'
        }`}>
          <div className="absolute top-0 left-0 w-full h-1 bg-red-500"></div>
          <div className="flex justify-between items-start mb-2">
            <span className="text-xs font-bold tracking-wider text-slate-500 uppercase flex items-center gap-1.5">
              <span>Sugar Limit</span>
              {totals.sugar > targets.sugar && (
                <span className="text-[8px] font-black text-red-600 bg-red-100 px-1 rounded">
                  [LIMIT!]
                </span>
              )}
            </span>
            <ShieldAlert className="w-5 h-5 text-red-500" />
          </div>
          <div className="text-4xl font-extrabold text-slate-900 dark:text-white mt-2">
            {totals.sugar}g <span className="text-base font-extrabold text-slate-650">/ {targets.sugar}g max</span>
          </div>
          <div className="w-full bg-slate-100 h-2 rounded-full mt-4 overflow-hidden">
            <div 
              className={`h-full transition-all duration-500 ${getProgressBarColor(totals.sugar, targets.sugar, true)}`} 
              style={{ width: `${getPercent(totals.sugar, targets.sugar)}%` }}
            ></div>
          </div>
        </div>
      </section>

      {/* Daily Training & Recovery HUD */}
      <section className="w-full">
        {renderLiftingOrRecoveryCard()}
      </section>

      {/* Balanced 2-Column Dashboard Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Left column */}
        <div className="space-y-6">
          
          {/* Add Meal Form Card */}
          <div className="p-6 bg-white dark:bg-black rounded-xl border border-slate-200/80 shadow-sm space-y-4 dark:border-slate-800">
            <h2 className="text-base font-black tracking-wider text-slate-700 dark:text-slate-100 border-b border-slate-100 dark:border-slate-800 pb-2 flex items-center gap-1.5 uppercase">
              <Plus className="w-4.5 h-4.5 text-cyan-500" />
              ADD / DECODE MEAL
            </h2>

            {/* Tab Selector */}
            <div className="flex border-b border-slate-150">
              <button
                type="button"
                onClick={() => { setActiveTab('manual'); setError(''); }}
                className={`flex-1 pb-2 text-xs font-black tracking-wider uppercase text-center transition-all ${
                  activeTab === 'manual' 
                    ? 'border-b-2 border-cyan-500 text-cyan-600 font-extrabold' 
                    : 'text-slate-400 hover:text-slate-600'
                }`}
              >
                Manual Input
              </button>
              <button
                type="button"
                onClick={() => { setActiveTab('ai'); setError(''); }}
                className={`flex-1 pb-2 text-xs font-black tracking-wider uppercase text-center transition-all ${
                  activeTab === 'ai' 
                    ? 'border-b-2 border-cyan-500 text-cyan-600 font-extrabold' 
                    : 'text-slate-400 hover:text-slate-600'
                }`}
              >
                AI Scan
              </button>
              <button
                type="button"
                onClick={() => { setActiveTab('builder'); setError(''); }}
                className={`flex-1 pb-2 text-xs font-black tracking-wider uppercase text-center transition-all ${
                  activeTab === 'builder' 
                    ? 'border-b-2 border-cyan-500 text-cyan-600 font-extrabold' 
                    : 'text-slate-400 hover:text-slate-600'
                }`}
              >
                Recipe Builder
              </button>
            </div>
            
            {activeTab === 'ai' && (
              <form onSubmit={handleDecode} className="space-y-4">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-slate-500 font-bold mb-1.5">
                    Describe what you are eating
                  </label>
                  <textarea 
                    value={textInput}
                    onChange={(e) => setTextInput(e.target.value)}
                    placeholder="Example: 3 scrambled eggs, 2 slices of whole wheat toast, and a glass of milk..."
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-3 text-base focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/20 text-slate-800 dark:text-slate-100 h-24 resize-none placeholder:text-slate-400 dark:bg-slate-800 dark:border-slate-800"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider text-slate-500 font-bold mb-1.5">
                    Or upload a picture
                  </label>
                  <div className="relative group flex flex-col items-center justify-center border border-dashed border-slate-300 hover:border-cyan-500/40 rounded-lg p-4 bg-slate-50 transition-colors duration-200 cursor-pointer dark:bg-slate-800">
                    <input 
                      type="file" 
                      id="file-upload"
                      accept="image/*"
                      onChange={(e) => setImageFiles(e.target.files)}
                      className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                    />
                    <Camera className="w-7 h-7 text-slate-400 group-hover:text-cyan-500 mb-1.5 transition-colors" />
                    <span className="text-xs font-semibold text-slate-400 group-hover:text-cyan-600 truncate max-w-full">
                      {imageFiles && imageFiles[0] ? imageFiles[0].name : "Select Meal Photo"}
                    </span>
                  </div>
                </div>

                <button 
                  type="submit" 
                  disabled={loading}
                  className="w-full py-3.5 bg-gradient-to-r from-cyan-500 to-cyan-600 hover:from-cyan-600 hover:to-cyan-700 text-white font-bold uppercase tracking-wider rounded-lg transition-all duration-200 text-sm disabled:opacity-40 flex items-center justify-center gap-2 shadow-sm shadow-cyan-500/10"
                >
                  {loading ? (
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  ) : (
                    <>
                      <Plus className="w-4.5 h-4.5 stroke-[3]" />
                      Add Meal / Analyze Photo
                    </>
                  )}
                </button>
              </form>
            )}

            {activeTab === 'manual' && (
              <form onSubmit={handleAddManual} className="space-y-4">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-slate-500 font-bold mb-1.5">
                    Meal Name
                  </label>
                  <input 
                    type="text"
                    required
                    value={manualName}
                    onChange={(e) => setManualName(e.target.value)}
                    placeholder="e.g. Grilled Chicken Breast with Brown Rice"
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-3 text-base focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/20 text-slate-800 dark:text-slate-100 placeholder:text-slate-400 font-bold dark:bg-slate-800 dark:border-slate-800"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-slate-500 font-bold mb-1.5">
                      Calories (kcal)
                    </label>
                    <input 
                      type="number"
                      min="0"
                      value={manualCalories}
                      onChange={(e) => setManualCalories(e.target.value)}
                      placeholder="e.g. 650"
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg p-3 text-base focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/20 text-slate-800 dark:text-slate-100 placeholder:text-slate-400 font-bold dark:bg-slate-800 dark:border-slate-800"
                    />
                  </div>
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-slate-500 font-bold mb-1.5">
                      Protein (g)
                    </label>
                    <input 
                      type="number"
                      min="0"
                      value={manualProtein}
                      onChange={(e) => setManualProtein(e.target.value)}
                      placeholder="e.g. 45"
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg p-3 text-base focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/20 text-slate-800 dark:text-slate-100 placeholder:text-slate-400 font-bold dark:bg-slate-800 dark:border-slate-800"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-slate-500 font-bold mb-1.5">
                      Carbohydrates (g)
                    </label>
                    <input 
                      type="number"
                      min="0"
                      value={manualCarbs}
                      onChange={(e) => setManualCarbs(e.target.value)}
                      placeholder="e.g. 60"
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg p-3 text-base focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/20 text-slate-800 dark:text-slate-100 placeholder:text-slate-400 font-bold dark:bg-slate-800 dark:border-slate-800"
                    />
                  </div>
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-slate-500 font-bold mb-1.5">
                      Fat (g)
                    </label>
                    <input 
                      type="number"
                      min="0"
                      value={manualFat}
                      onChange={(e) => setManualFat(e.target.value)}
                      placeholder="e.g. 12"
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg p-3 text-base focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/20 text-slate-800 dark:text-slate-100 placeholder:text-slate-400 font-bold dark:bg-slate-800 dark:border-slate-800"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-slate-500 font-bold mb-1.5">
                      Normal Sugar (g)
                    </label>
                    <input 
                      type="number"
                      min="0"
                      value={manualSugar}
                      onChange={(e) => setManualSugar(e.target.value)}
                      placeholder="e.g. 4"
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg p-3 text-base focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/20 text-slate-800 dark:text-slate-100 placeholder:text-slate-400 font-bold dark:bg-slate-800 dark:border-slate-800"
                    />
                  </div>
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-slate-500 font-bold mb-1.5">
                      Natural Sugar (g)
                    </label>
                    <input 
                      type="number"
                      min="0"
                      value={manualNaturalSugar}
                      onChange={(e) => setManualNaturalSugar(e.target.value)}
                      placeholder="e.g. 10"
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg p-3 text-base focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/20 text-slate-800 dark:text-slate-100 placeholder:text-slate-400 font-bold dark:bg-slate-800 dark:border-slate-800"
                    />
                  </div>
                </div>

                <button 
                  type="submit" 
                  className="w-full py-3.5 bg-gradient-to-r from-cyan-500 to-cyan-600 hover:from-cyan-600 hover:to-cyan-700 text-white font-bold uppercase tracking-wider rounded-lg transition-all duration-200 text-sm flex items-center justify-center gap-2 shadow-sm shadow-cyan-500/10"
                >
                  <Plus className="w-4.5 h-4.5 stroke-[3]" />
                  Add Meal Manually
                </button>
              </form>
            )}

            {activeTab === 'builder' && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-slate-500 font-bold mb-1">
                      Food Category
                    </label>
                    <div className="flex flex-wrap gap-1 mb-2">
                      {(['all', 'protein', 'bulk', 'lean', 'fat'] as const).map(cat => (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => setRecipeCategory(cat)}
                          className={`text-[9px] px-1.5 py-0.5 rounded font-extrabold uppercase border transition-all ${
                            recipeCategory === cat
                              ? 'bg-cyan-500 border-cyan-400 text-white shadow-sm shadow-cyan-500/10'
                              : 'bg-slate-50 border-slate-200 text-slate-655 hover:bg-slate-100 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-700'
                          }`}
                        >
                          {cat === 'all' && 'All'}
                          {cat === 'protein' && 'Protein'}
                          {cat === 'bulk' && 'Bulk'}
                          {cat === 'lean' && 'Lean'}
                          {cat === 'fat' && 'Fat'}
                        </button>
                      ))}
                    </div>
                    <label className="block text-[10px] uppercase tracking-wider text-slate-450 dark:text-slate-400 font-bold mb-1">
                      Select Ingredient
                    </label>
                    <select
                      value={selectedFoodId}
                      onChange={(e) => {
                        setSelectedFoodId(e.target.value);
                        const food = genericFoods.find(f => f.id === e.target.value);
                        if (food) setFoodAmount(food.defaultAmount.toString());
                      }}
                      className="w-full bg-white dark:bg-black border border-slate-200 rounded-lg p-3 text-sm focus:outline-none focus:border-cyan-500 text-slate-800 dark:text-slate-100 font-bold cursor-pointer transition-all shadow-sm dark:border-slate-800"
                    >
                      {(recipeCategory === 'all' ? genericFoods : genericFoods.filter(f => f.category === recipeCategory)).map(f => (
                        <option key={f.id} value={f.id} className="bg-white dark:bg-black text-slate-800 dark:text-slate-100 font-bold">
                          {f.name} ({f.unit})
                        </option>
                      ))}
                    </select>

                    {/* Recommendations grid */}
                    <div className="mt-3">
                      <span className="block text-[9px] uppercase font-black tracking-wider text-slate-400 mb-1.5">
                        💡 QUICK-ADD RECOMMENDATION
                      </span>
                      <div className="grid grid-cols-2 gap-2">
                        {(recipeCategory === 'all' ? genericFoods : genericFoods.filter(f => f.category === recipeCategory)).slice(0, 4).map(food => (
                          <button
                            key={`rec-${food.id}`}
                            type="button"
                            onClick={() => {
                              const amount = food.defaultAmount;
                              const newItem: BuilderItem = {
                                id: crypto.randomUUID(),
                                foodId: food.id,
                                name: food.name,
                                amount: amount,
                                calories: Math.round(food.caloriesPerUnit * amount),
                                protein: Math.round(food.proteinPerUnit * amount * 10) / 10,
                                carbs: Math.round(food.carbsPerUnit * amount * 10) / 10,
                                fat: Math.round(food.fatPerUnit * amount * 10) / 10,
                                sugar: Math.round(food.sugarPerUnit * amount * 10) / 10,
                                naturalSugar: Math.round(food.naturalSugarPerUnit * amount * 10) / 10
                              };
                              setBuilderItems(prev => [...prev, newItem]);
                              if (!builderMealName) {
                                setBuilderMealName('Custom Built Meal');
                              }
                            }}
                            className="text-left bg-cyan-50/30 hover:bg-cyan-50 border border-cyan-100 hover:border-cyan-200 rounded-lg p-2.5 transition-all flex flex-col shadow-sm"
                          >
                            <span className="text-[10px] font-black text-slate-800 dark:text-slate-100 truncate w-full">{food.name}</span>
                            <span className="text-[9px] text-slate-505 font-bold mt-0.5 truncate w-full">
                              + {food.defaultAmount} {food.unit} • {Math.round(food.caloriesPerUnit * food.defaultAmount)} kcal
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-slate-500 font-bold mb-1.5 flex justify-between">
                      <span>Amount</span>
                      <span className="text-[10px] text-slate-400 font-normal normal-case">
                        Unit: {genericFoods.find(f => f.id === selectedFoodId)?.unit}
                      </span>
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="number"
                        min="0"
                        value={foodAmount}
                        onChange={(e) => setFoodAmount(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg p-3 text-base focus:outline-none focus:border-cyan-500 text-slate-800 dark:text-slate-100 placeholder:text-slate-400 font-bold dark:bg-slate-800 dark:border-slate-800"
                      />
                      <button
                        type="button"
                        onClick={addFoodToBuilder}
                        className="bg-cyan-500 hover:bg-cyan-600 text-white font-bold px-4 rounded-lg uppercase text-xs tracking-wider transition-all flex items-center justify-center shrink-0"
                      >
                        + Add
                      </button>
                    </div>
                  </div>
                </div>

                {builderItems.length > 0 && (
                  <div className="border border-slate-200 rounded-xl p-4 bg-slate-50/50 dark:bg-slate-800/50 space-y-3.5 dark:border-slate-800">
                    <div className="flex justify-between items-center border-b border-slate-200 pb-2 dark:border-slate-800">
                      <span className="text-xs uppercase font-black text-slate-600 tracking-wider">
                        Current Recipe Ingredients
                      </span>
                      <span className="text-[10px] bg-slate-200 text-slate-700 px-2 py-0.5 rounded font-extrabold uppercase dark:text-slate-300">
                        {builderItems.length} items
                      </span>
                    </div>

                    <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                      {builderItems.map(item => (
                        <div key={item.id} className="flex justify-between items-center bg-white dark:bg-black border border-slate-200/85 dark:border-slate-800 p-2.5 rounded-lg text-xs">
                          <div>
                            <div className="font-extrabold text-slate-800 dark:text-slate-100">{item.name}</div>
                            <div className="text-[10px] text-slate-600 mt-0.5">
                              {item.calories} kcal • P: {item.protein}g • C: {item.carbs}g • F: {item.fat}g
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => setBuilderItems(prev => prev.filter(i => i.id !== item.id))}
                            className="p-1 text-slate-400 hover:text-red-500 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>

                    {/* Compiled totals */}
                    <div className="bg-slate-100 p-3 rounded-lg flex flex-col gap-1.5">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                        Recipe Macro Summary
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-black">
                        <div className="text-orange-700">
                          {Math.round(builderItems.reduce((sum, i) => sum + i.calories, 0))} kcal
                        </div>
                        <div className="text-emerald-700">
                          {Math.round(builderItems.reduce((sum, i) => sum + i.protein, 0) * 10) / 10}g Prot
                        </div>
                        <div className="text-cyan-700">
                          {Math.round(builderItems.reduce((sum, i) => sum + i.carbs, 0) * 10) / 10}g Carb
                        </div>
                        <div className="text-pink-700">
                          {Math.round(builderItems.reduce((sum, i) => sum + i.fat, 0) * 10) / 10}g Fat
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="block text-xs uppercase tracking-wider text-slate-500 font-bold mb-1">
                        Meal Name / Label
                      </label>
                      <input
                        type="text"
                        value={builderMealName}
                        onChange={(e) => setBuilderMealName(e.target.value)}
                        placeholder="e.g. Bulk Rice & Chicken Bowl"
                        className="w-full bg-white dark:bg-black border border-slate-200 rounded-lg p-2.5 text-sm focus:outline-none focus:border-cyan-500 text-slate-800 dark:text-slate-100 placeholder:text-slate-400 font-bold dark:border-slate-800"
                      />
                    </div>

                    <button
                      type="button"
                      onClick={logBuilderMeal}
                      className="w-full py-3 bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white font-bold uppercase tracking-wider rounded-lg transition-all text-xs flex items-center justify-center gap-1.5 shadow-sm"
                    >
                      <Plus className="w-4 h-4 stroke-[3]" />
                      Log Built Meal to History
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Quick Presets Card */}
          <div className="p-6 bg-white dark:bg-black rounded-xl border border-slate-200/80 shadow-sm space-y-4 dark:border-slate-800">
            <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-2">
              <h2 className="text-base font-black tracking-wider text-slate-700 dark:text-slate-200 flex items-center gap-1.5 uppercase">
                <Plus className="w-4.5 h-4.5 text-cyan-500" />
                DAILY INGESTION PRESETS
              </h2>
              <button
                type="button"
                onClick={() => setShowInlinePresetForm(!showInlinePresetForm)}
                className="text-xs bg-cyan-50 hover:bg-cyan-100 border border-cyan-200 text-cyan-600 rounded px-2.5 py-1 font-black uppercase tracking-wider transition-all dark:bg-cyan-500/10 dark:text-cyan-400 dark:border-cyan-500/20 dark:hover:bg-cyan-500/20"
              >
                {showInlinePresetForm ? 'Cancel' : '+ Add Preset'}
              </button>
            </div>

            {showInlinePresetForm && (
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3 dark:bg-slate-800 dark:border-slate-800">
                <h3 className="text-xs uppercase font-extrabold tracking-wider text-slate-600">Create Custom Preset</h3>
                <div className="space-y-2.5">
                  <div>
                    <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1">Preset Name</label>
                    <input
                      type="text"
                      placeholder="e.g. Oats & Peanut Butter"
                      value={inlinePresetName}
                      onChange={e => setInlinePresetName(e.target.value)}
                      className="w-full bg-white dark:bg-black border border-slate-200 rounded-lg p-2 text-xs font-bold text-slate-800 dark:text-slate-100 focus:outline-none focus:border-cyan-500 dark:border-slate-800"
                    />
                  </div>
                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                    <div>
                      <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1">Cal</label>
                      <input
                        type="number"
                        placeholder="kcal"
                        value={inlinePresetCalories}
                        onChange={e => setInlinePresetCalories(e.target.value)}
                        className="w-full bg-white dark:bg-black border border-slate-200 rounded-lg p-2 text-xs font-bold text-slate-800 dark:text-slate-100 focus:outline-none focus:border-cyan-500 dark:border-slate-800"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1">Prot</label>
                      <input
                        type="number"
                        placeholder="g"
                        value={inlinePresetProtein}
                        onChange={e => setInlinePresetProtein(e.target.value)}
                        className="w-full bg-white dark:bg-black border border-slate-200 rounded-lg p-2 text-xs font-bold text-slate-800 dark:text-slate-100 focus:outline-none focus:border-cyan-500 dark:border-slate-800"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1">Carb</label>
                      <input
                        type="number"
                        placeholder="g"
                        value={inlinePresetCarbs}
                        onChange={e => setInlinePresetCarbs(e.target.value)}
                        className="w-full bg-white dark:bg-black border border-slate-200 rounded-lg p-2 text-xs font-bold text-slate-800 dark:text-slate-100 focus:outline-none focus:border-cyan-500 dark:border-slate-800"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1">Fat</label>
                      <input
                        type="number"
                        placeholder="g"
                        value={inlinePresetFat}
                        onChange={e => setInlinePresetFat(e.target.value)}
                        className="w-full bg-white dark:bg-black border border-slate-200 rounded-lg p-2 text-xs font-bold text-slate-800 dark:text-slate-100 focus:outline-none focus:border-cyan-500 dark:border-slate-800"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1">Added Sugar</label>
                      <input
                        type="number"
                        placeholder="g"
                        value={inlinePresetSugar}
                        onChange={e => setInlinePresetSugar(e.target.value)}
                        className="w-full bg-white dark:bg-black border border-slate-200 rounded-lg p-2 text-xs font-bold text-slate-800 dark:text-slate-100 focus:outline-none focus:border-cyan-500 dark:border-slate-800"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1">Nat. Sugar</label>
                      <input
                        type="number"
                        placeholder="g"
                        value={inlinePresetNaturalSugar}
                        onChange={e => setInlinePresetNaturalSugar(e.target.value)}
                        className="w-full bg-white dark:bg-black border border-slate-200 rounded-lg p-2 text-xs font-bold text-slate-800 dark:text-slate-100 focus:outline-none focus:border-cyan-500 dark:border-slate-800"
                      />
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={saveInlinePreset}
                  className="w-full py-2 bg-cyan-500 hover:bg-cyan-600 text-white font-bold uppercase tracking-wider text-xs rounded-lg transition-all"
                >
                  Save Preset
                </button>
              </div>
            )}

            <div className="space-y-3">
              {presets.length === 0 ? (
                <div className="text-center py-8 text-slate-400 text-sm">
                  No preset meals created. Click Customization to add.
                </div>
              ) : (
                presets.map(p => (
                  <button
                    key={p.id}
                    onClick={() => {
                      const newMeal: Meal = {
                        id: crypto.randomUUID(),
                        date: selectedDate,
                        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                        name: p.name,
                        calories: p.calories,
                        protein: p.protein,
                        carbs: p.carbs,
                        fat: p.fat,
                        sugar: p.sugar,
                        naturalSugar: p.naturalSugar
                      };
                      setMeals(prev => [...prev, newMeal]);
                    }}
                    className="w-full text-left p-3.5 rounded-lg border border-slate-200 hover:border-cyan-300 bg-slate-50 hover:bg-slate-100/50 transition-all group flex justify-between items-center dark:bg-slate-800 dark:border-slate-800"
                  >
                    <div>
                      <h4 className="font-extrabold text-sm text-slate-800 dark:text-slate-100 group-hover:text-cyan-600 transition-colors">
                        {p.name}
                      </h4>
                      <div className="text-sm font-bold text-slate-700 mt-1 flex flex-wrap gap-x-2.5 dark:text-slate-300">
                        <span className="text-orange-700">{p.calories} kcal</span>
                        <span>•</span>
                        <span className="text-emerald-700 font-extrabold">{p.protein}g Protein</span>
                        <span>•</span>
                        <span className="text-cyan-700">{p.carbs}g Carbs</span>
                        <span>•</span>
                        <span className="text-pink-700">{p.fat}g Fat</span>
                        {p.sugar > 0 && (
                          <>
                            <span>•</span>
                            <span className="text-red-700">{p.sugar}g Sugar</span>
                          </>
                        )}
                        {p.naturalSugar > 0 && (
                          <>
                            <span>•</span>
                            <span className="text-amber-700">{p.naturalSugar}g Nat. Sugar</span>
                          </>
                        )}
                      </div>
                    </div>
                    <Plus className="w-5 h-5 text-slate-400 group-hover:text-cyan-600 transition-colors" />
                  </button>
                ))
              )}
            </div>
          </div>

          {/* Hydration & Supplement Log Card */}
          <div className="p-6 bg-white dark:bg-black rounded-xl border border-slate-200/80 shadow-sm space-y-5 dark:border-slate-800">
            <h2 className="text-base font-black tracking-wider text-slate-700 dark:text-slate-100 border-b border-slate-100 dark:border-slate-800 pb-2 flex items-center gap-1.5 uppercase">
              <Zap className="w-4.5 h-4.5 text-cyan-500" />
              HYDRATION & SUPPLEMENT LOG
            </h2>

            {/* Custom Supplements checklist */}
            <div className="space-y-3.5">
              <div className="flex justify-between items-center">
                <span className="text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400 font-extrabold">
                  Supplement Protocol
                </span>
                <span className="text-xs text-slate-650 dark:text-slate-400 font-semibold italic">
                  Daily supplement logs
                </span>
              </div>
              
              {supplements.length === 0 ? (
                <div className="text-center py-4 border border-slate-200 dark:border-slate-800 border-dashed rounded-xl text-slate-400 text-xs">
                  No supplements defined. Use Customization to add.
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-2">
                  {supplements.map(supp => {
                    const isTaken = (supplementLogs[selectedDate] || []).includes(supp.id);
                    return (
                      <button
                        key={supp.id}
                        onClick={() => toggleSupplement(supp.id)}
                        className={`w-full py-3 px-4 rounded-xl border font-black uppercase tracking-wider text-xs transition-all flex items-center justify-between gap-2 ${
                          isTaken
                            ? 'bg-emerald-500 border-emerald-500 text-white shadow-sm'
                            : 'bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:text-slate-800 dark:hover:text-slate-100'
                        }`}
                      >
                        <span className="flex items-center gap-2">
                          <Zap className={`w-4 h-4 ${isTaken ? 'fill-white animate-pulse' : ''}`} />
                          <span>{supp.name} ({supp.dose})</span>
                        </span>
                        <span className={`text-[10px] bg-white dark:bg-slate-700 px-2 py-0.5 rounded font-extrabold ${isTaken ? 'text-emerald-600 dark:text-slate-200' : 'text-slate-600 dark:text-slate-200'}`}>
                          {isTaken ? 'TAKEN' : 'LOG'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="border-t border-slate-200 my-3 dark:border-slate-800"></div>

            {/* Hydration tracker */}
            <div className="space-y-3.5">
              <div className="flex justify-between items-center">
                <div className="flex flex-col">
                  <span className="text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400 font-extrabold">
                    Hydration Counter
                  </span>
                  <span className="text-xs text-slate-600 dark:text-slate-400 font-medium mt-0.5">
                    Target: {targets.water} oz
                  </span>
                </div>
                <span className={`text-base font-black ${currentWater >= targets.water ? 'text-emerald-600' : 'text-cyan-700'}`}>
                  {currentWater} <span className="text-xs font-bold text-slate-500">/ {targets.water} oz</span>
                </span>
              </div>

              {/* Shaker bottles visual */}
              <div className="flex justify-between bg-slate-100/50 dark:bg-slate-800/50 p-3 rounded-xl border border-slate-200 dark:border-slate-700 items-center">
                <span className="text-sm uppercase font-bold tracking-wider text-slate-700 dark:text-slate-300">
                  Daily Progress:
                </span>
                <div className="flex gap-2">
                  <BottleIcon filled={currentWater >= targets.water * 0.25} />
                  <BottleIcon filled={currentWater >= targets.water * 0.50} />
                  <BottleIcon filled={currentWater >= targets.water * 0.75} />
                  <BottleIcon filled={currentWater >= targets.water} />
                </div>
              </div>

              {/* Progress bar */}
              <div className="w-full bg-slate-150 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                <div 
                  className={`h-full transition-all duration-300 ${
                    currentWater >= targets.water ? 'bg-emerald-500' : 'bg-cyan-500'
                  }`}
                  style={{ width: `${getPercent(currentWater, targets.water)}%` }}
                ></div>
              </div>

              {/* Hydration buttons (dynamic shaker size) */}
              {(() => {
                const shakerSize = Math.max(Math.round(targets.water / 4), 8);
                return (
                  <div className="flex gap-2">
                    <button
                      onClick={() => updateWater(shakerSize)}
                      className="flex-1 py-3 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 font-extrabold text-xs rounded-xl transition-all flex items-center justify-center gap-1.5"
                    >
                      <Plus className="w-4 h-4" />
                      +{shakerSize} oz Shaker
                    </button>
                    <div className="grid grid-cols-2 gap-1.5 flex-1">
                      <button
                        onClick={() => updateWater(8)}
                        className="py-1.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 font-bold text-xs rounded-lg transition-all"
                      >
                        +8 oz
                      </button>
                      <button
                        onClick={() => updateWater(16)}
                        className="py-1.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 font-bold text-xs rounded-lg transition-all"
                      >
                        +16 oz
                      </button>
                      <button
                        onClick={() => updateWater(-shakerSize)}
                        className="col-span-2 py-1 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 font-bold text-[10px] rounded-lg transition-all"
                      >
                        -{shakerSize} oz (1 Bottle)
                      </button>
                    </div>
                  </div>
                );
              })()}

              {/* Custom Hydration Logger */}
              <div className="flex gap-2">
                <input
                  type="number"
                  step="1"
                  min="1"
                  value={customWaterInput}
                  onChange={e => setCustomWaterInput(e.target.value)}
                  placeholder="Custom oz (e.g. 3, 11)"
                  className="flex-1 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-2 text-xs font-bold focus:outline-none focus:border-cyan-500 text-slate-800 dark:text-slate-100"
                />
                <button
                  type="button"
                  onClick={() => {
                    const oz = parseInt(customWaterInput);
                    if (!isNaN(oz) && oz > 0) {
                      updateWater(oz);
                      setCustomWaterInput('');
                    } else {
                      alert('Please enter a valid amount of water in oz.');
                    }
                  }}
                  className="bg-cyan-500 hover:bg-cyan-600 text-white font-bold px-4 rounded-lg uppercase text-[10px] tracking-wider transition-all"
                >
                  Add
                </button>
              </div>
            </div>

            <div className="border-t border-slate-200 my-3 dark:border-slate-800"></div>

            {/* Weight Tracker */}
            <div className="space-y-3.5">
              <div className="flex justify-between items-center">
                <div className="flex flex-col">
                  <span className="text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400 font-extrabold flex items-center gap-1">
                    <Scale className="w-3.5 h-3.5 text-cyan-500" />
                    Weight Logger
                  </span>
                  <span className="text-xs text-slate-600 dark:text-slate-400 font-medium mt-0.5">
                    Track your body weight
                  </span>
                </div>
                <span className="text-sm font-black text-slate-900 dark:text-white">
                  {weightLogs[selectedDate] ? `${weightLogs[selectedDate]} lbs` : 'Not logged'}
                </span>
              </div>

              <div className="flex gap-2">
                <input
                  type="number"
                  step="1"
                  value={inputWeight}
                  onChange={e => setInputWeight(e.target.value)}
                  placeholder="Weight (lbs)"
                  className="flex-1 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-2 text-xs font-bold focus:outline-none focus:border-cyan-500 text-slate-800 dark:text-slate-100"
                />
                <button
                  type="button"
                  onClick={logWeight}
                  className="bg-cyan-500 hover:bg-cyan-600 text-white font-bold px-4 rounded-lg uppercase text-[10px] tracking-wider transition-all"
                >
                  Log
                </button>
              </div>
            </div>

            <div className="border-t border-slate-200 my-3 dark:border-slate-800"></div>

            {/* Sleep Tracker */}
            <div className="space-y-3.5">
              <div className="flex justify-between items-center">
                <div className="flex flex-col">
                  <span className="text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400 font-extrabold flex items-center gap-1">
                    <Moon className="w-3.5 h-3.5 text-cyan-500 animate-pulse" />
                    Sleep & Recovery Tracker
                  </span>
                  <span className="text-xs text-slate-600 dark:text-slate-400 font-medium mt-0.5">
                    Track rest duration and schedule
                  </span>
                </div>
                <span className="text-xs font-black text-slate-800 dark:text-slate-100 bg-slate-50 dark:bg-slate-800 px-2.5 py-1 rounded-lg border border-slate-100 dark:border-slate-700">
                  {sleepLogs[selectedDate] ? (
                    <span className="text-cyan-600 font-extrabold text-sm">
                      {sleepLogs[selectedDate].duration} hrs
                    </span>
                  ) : (
                    'No sleep logged'
                  )}
                </span>
              </div>

              {sleepLogs[selectedDate] && (
                <div className="text-[11px] text-slate-600 font-bold bg-cyan-500/5 border border-cyan-500/10 p-2.5 rounded-xl flex items-center justify-between">
                  <span>Bed: {formatTime12h(sleepLogs[selectedDate].bedTime)}</span>
                  <span>Wake: {formatTime12h(sleepLogs[selectedDate].wakeTime)}</span>
                  <button
                    onClick={() => {
                      setSleepLogs(prev => {
                        const next = { ...prev };
                        delete next[selectedDate];
                        return next;
                      });
                    }}
                    className="text-red-500 hover:text-red-700 text-[10px] uppercase font-black tracking-wider transition-all ml-1.5"
                  >
                    Clear
                  </button>
                </div>
              )}

              <div className="space-y-2">
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[9px] uppercase font-black text-slate-500 mb-0.5">Bedtime</label>
                    <input
                      type="time"
                      value={inputBedTime}
                      onChange={e => setInputBedTime(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-2 text-xs font-bold focus:outline-none focus:border-cyan-500 text-slate-800 dark:text-slate-100"
                    />
                  </div>
                  <div>
                    <label className="block text-[9px] uppercase font-black text-slate-500 mb-0.5">Wake Time</label>
                    <input
                      type="time"
                      value={inputWakeTime}
                      onChange={e => setInputWakeTime(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-2 text-xs font-bold focus:outline-none focus:border-cyan-500 text-slate-800 dark:text-slate-100"
                    />
                  </div>
                </div>
                <button
                  type="button"
                  onClick={logSleep}
                  className="w-full bg-cyan-500 hover:bg-cyan-600 text-white font-extrabold py-2 rounded-lg uppercase text-xs tracking-wider transition-all"
                >
                  Log Sleep Rest
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Right column: Ingestion Log Feed */}
        <div className="p-6 bg-white dark:bg-black rounded-xl border border-slate-200/80 shadow-sm flex flex-col space-y-4 dark:border-slate-800">
          <h2 className="text-base font-black tracking-wider text-slate-700 dark:text-slate-100 border-b border-slate-100 dark:border-slate-800 pb-2 uppercase">
            Meal History
          </h2>
          
          <div className="space-y-3 flex-1 overflow-y-auto max-h-[750px] pr-1">
            {filteredMeals.length === 0 ? (
              <div className="text-center py-20 text-slate-400 text-sm">
                No meals recorded for this day.
              </div>
            ) : (
              filteredMeals.map((meal) => {
                const isSystemLog = meal.name.includes('Dose') || meal.name.includes('Hydration Goal Completed');
                
                return (
                  <div 
                    key={meal.id} 
                    className={`p-4.5 rounded-xl flex flex-col sm:flex-row justify-between sm:items-center gap-4 transition-all duration-200 border ${
                      isSystemLog 
                        ? 'bg-slate-50/50 dark:bg-slate-800/50 border-slate-200/40 dark:border-slate-700/40' 
                        : 'bg-slate-50/80 dark:bg-slate-800/50 hover:bg-slate-50 dark:hover:bg-slate-700 border-slate-200/60 dark:border-slate-700/60'
                    }`}
                  >
                    <div className="space-y-1 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold border border-cyan-200 p-0.5 px-2 rounded-full text-cyan-600 dark:text-cyan-400 bg-cyan-50 dark:bg-cyan-900/30 dark:border-cyan-800">
                          {meal.timestamp}
                        </span>
                        <h3 className={`font-black text-base ${isSystemLog ? 'text-slate-600 dark:text-slate-400 italic' : 'text-slate-800 dark:text-slate-100'}`}>
                          {meal.name}
                        </h3>
                      </div>
                      
                      {!isSystemLog && (
                        <div className="flex flex-wrap gap-2 text-sm font-bold mt-1.5">
                          <span className="bg-white dark:bg-black border border-slate-200 px-2 py-0.5 rounded text-orange-700 dark:border-slate-800">{meal.calories} kcal</span>
                          <span className="bg-white dark:bg-black border border-slate-200 px-2 py-0.5 rounded text-emerald-700 dark:border-slate-800">Protein: {meal.protein}g</span>
                          <span className="bg-white dark:bg-black border border-slate-200 px-2 py-0.5 rounded text-cyan-700 dark:border-slate-800">Carbs: {meal.carbs}g</span>
                          <span className="bg-white dark:bg-black border border-slate-200 px-2 py-0.5 rounded text-pink-700 dark:border-slate-800">Fat: {meal.fat}g</span>
                          {meal.sugar > 0 && (
                            <span className="bg-white dark:bg-black border border-slate-200 px-2 py-0.5 rounded text-red-700 dark:border-slate-800">Normal Sugar: {meal.sugar}g</span>
                          )}
                          {meal.naturalSugar > 0 && (
                            <span className="bg-white dark:bg-black border border-slate-200 px-2 py-0.5 rounded text-amber-700 dark:border-slate-800">Natural Sugar: {meal.naturalSugar}g</span>
                          )}
                        </div>
                      )}
                    </div>
                    
                    <button 
                      onClick={() => deleteMeal(meal.id)}
                      className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 border border-transparent hover:border-red-250 rounded-lg transition-all self-end sm:self-auto"
                    >
                      <Trash2 className="w-4.5 h-4.5" />
                    </button>
                  </div>
                );
              })
            )}
          </div>

        </div>
      </div>
      </>
      ) : currentAppTab === 'analytics' ? (
        renderAnalyticsPage()
      ) : currentAppTab === 'lifting' ? (
        <LiftingTab 
          liftingMaxes={liftingMaxes} 
          onUpdateMax={(exercise, weight) => setLiftingMaxes(prev => ({ ...prev, [exercise]: weight }))} 
          userWeight={weightLogs[selectedDate] || 180}
        />
      ) : (
        <CoachTab 
          appState={{
            targets,
            todayCalories: totals.calories,
            todayProtein: totals.protein,
            todayCarbs: totals.carbs,
            todayFat: totals.fat,
            isWorkoutDay: isLiftingDay(selectedDate),
            workoutCompleted: (liftingLogs[selectedDate] || { workout: false }).workout,
            fitnessGoal,
            weightLogs,
            liftingMaxes
          }}
          mutations={{
            logMeal: (mealObj) => {
              const safeNum = (v: any) => {
                const n = Number(v);
                return Number.isFinite(n) && n >= 0 ? Math.round(n) : 0;
              };
              const rawName = mealObj?.title || mealObj?.name || 'LOGGED MEAL';
              const newMeal = {
                id: 'meal-' + Date.now().toString(36) + '-' + Math.random().toString(36).substring(2, 7),
                date: selectedDate,
                timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                name: String(rawName).toUpperCase(),
                calories: safeNum(mealObj?.calories),
                protein: safeNum(mealObj?.protein),
                carbs: safeNum(mealObj?.carbs),
                fat: safeNum(mealObj?.fat),
                sugar: 0,
                naturalSugar: 0
              };
              setMeals(prev => [...prev, newMeal]);
            },
            updateTargets: (updates) => {
              setTargets(prev => ({
                ...prev,
                calories: prev.calories + (updates.calorieDelta || 0),
                protein: prev.protein + (updates.proteinDelta || 0)
              }));
            },
            deleteLastEntry: () => {
              setMeals(prev => {
                if (prev.length === 0) return prev;
                const newMeals = [...prev];
                newMeals.pop();
                return newMeals;
              });
            },
            updateLiftingMax: (exercise: string, max: number) => {
              setLiftingMaxes(prev => ({ ...prev, [exercise]: max }));
            }
          }}
        />
      )}

      {confirmConfig && confirmConfig.isOpen && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white dark:bg-black rounded-2xl border border-slate-200 shadow-2xl p-6 max-w-sm w-full space-y-4 dark:border-slate-800">
            <div className="flex items-start gap-3">
              <div className="p-2 bg-amber-50 rounded-lg text-amber-500 shrink-0">
                <HelpCircle className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h3 className="text-sm font-black uppercase tracking-wider text-slate-900 dark:text-white">Confirmation Required</h3>
                <p className="text-xs font-bold text-slate-550 leading-relaxed">{confirmConfig.message}</p>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => {
                  confirmConfig.resolve(false);
                  setConfirmConfig(null);
                }}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-extrabold text-xs rounded-lg uppercase tracking-wider transition-all dark:text-slate-300"
              >
                NO
              </button>
              <button
                onClick={() => {
                  confirmConfig.resolve(true);
                  setConfirmConfig(null);
                }}
                className="px-4 py-2 bg-cyan-500 hover:bg-cyan-600 text-white font-extrabold text-xs rounded-lg uppercase tracking-wider transition-all shadow-sm shadow-cyan-500/10"
              >
                YES
              </button>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
    </>
  );
}
