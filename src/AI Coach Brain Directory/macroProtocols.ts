export interface MacroPhaseProtocol {
  phaseName: string;
  caloricTarget: string;
  coreGoal: string;
  adjustments: string;
  protein: {
    target: string;
    why: string;
  };
  carbs: {
    target: string;
    strategy: string;
  };
  fats: {
    target: string;
    safetyFloorOrStrategy: string;
  };
  sugarLimit: {
    target: string;
    why: string;
  };
}

export const MACRO_PROTOCOLS: Record<'cutting' | 'bulking' | 'maintenance', MacroPhaseProtocol> = {
  cutting: {
    phaseName: "Cutting Phase (Fat Loss & Muscle Retention)",
    caloricTarget: "Moderate 300–500 kcal deficit below TDEE (~0.5% to 1.0% BW loss/week).",
    coreGoal: "Maximize adipose loss while preserving 100% of lean muscle mass and strength.",
    adjustments: "If weight loss stalls for 2+ consecutive weeks, drop calories by 100–150 kcal. Never drop below fat safety floors.",
    protein: {
      target: "1.0 – 1.2+ g/lb (2.2 – 2.6g/kg).",
      why: "Suppresses muscle catabolism during energy deficits, maximizes satiety, and has highest TEF (20-30%). Never allow protein to drop during a cut."
    },
    carbs: {
      target: "Fill remaining non-protein, non-fat calories (~1.0 – 1.5g/lb).",
      strategy: "Time 60-70% of daily carbs around pre- and post-workout windows to keep strength high. Prioritize high-fiber complex carbs."
    },
    fats: {
      target: "0.25 – 0.35 g/lb (20–25% of total calories).",
      safetyFloorOrStrategy: "SAFETY FLOOR: NEVER drop dietary fats below 0.2g/lb or 15% of total calories. Low fat wrecks testosterone production, hormone regulation, and joint health."
    },
    sugarLimit: {
      target: "N/A",
      why: "Not applicable for this phase"
    }
  },
  bulking: {
    phaseName: "Bulking Phase (Hypertrophy & Strength Gain)",
    caloricTarget: "Controlled 250–500 kcal surplus above TDEE (~0.25% to 0.5% BW gain/week).",
    coreGoal: "Fuel muscle protein synthesis (MPS), maximize progressive overload, and minimize unnecessary fat gain.",
    adjustments: "If weight isn't increasing after 2–3 weeks, increase daily intake by 150–200 kcal (primarily from carbohydrates).",
    protein: {
      target: "0.8 – 1.0 g/lb (1.8 – 2.2g/kg).",
      why: "Extra calories are abundantly available from carbs and fats. Protein above 1.0g/lb yields diminishing returns for hypertrophy in a surplus."
    },
    carbs: {
      target: "High Intake (~2.0 – 3.5+ g/lb).",
      strategy: "Drives glycogen storage, triggers anabolic insulin signaling, and fuels heavy sets. Fast-digesting post-workout, complex throughout day."
    },
    fats: {
      target: "0.35 – 0.5 g/lb (25–30% of total calories).",
      safetyFloorOrStrategy: "Calorie-dense source to hit surplus goals without excessive gut fullness. Focus on unsaturated fats (avocado, nuts, olive oil) + omega-3s."
    },
    sugarLimit: {
      target: "N/A",
      why: "Not applicable for this phase"
    }
  },
  maintenance: {
    phaseName: "Maintenance / Recomposition Phase",
    caloricTarget: "Exact TDEE baseline (±100 kcal).",
    coreGoal: "Body recomposition (simultaneous fat loss & muscle gain) or performance maintenance.",
    adjustments: "Keep energy steady; shift macro timing to prioritize intra- and post-workout nutrition.",
    protein: {
      target: "0.8 – 1.0 g/lb (1.8 – 2.2g/kg).",
      why: "Keeps nitrogen balance positive and maintains lean muscle mass."
    },
    carbs: {
      target: "Moderate Intake (~1.5 – 2.5g/lb).",
      strategy: "Balanced daily energy distribution matching activity level."
    },
    fats: {
      target: "0.3 – 0.4 g/lb (25–30% of total calories).",
      safetyFloorOrStrategy: "Healthy baseline fat for endocrine and cellular function."
    },
    sugarLimit: {
      target: "N/A",
      why: "Not applicable for this phase"
    }
  }
};
