
export enum HealthModality {
  NUTRITION = 'NUTRITION',
  PRANA = 'PRANA',
  MIND = 'MIND'
}

export interface PillarDetails {
  whatWeSee: string;
  whyItMatters: string;
  oneGentleAction: string;
}

// Added NutritionInsight interface to resolve import error in InsightCard.tsx
export interface NutritionInsight {
  foodName: string;
  portion: string;
  digestibility: string;
  macros: {
    carbs: number;
    protein: number;
    fats: number;
    calories: number;
  };
  reasoning: string;
  breathRecommendation: string;
}

export interface PresenceState {
  score: number;
  subScores: {
    food: number;   // 0-40
    breath: number; // 0-30
    mind: number;   // 0-30
  };
  label: string;
  explanation?: string;
  verbalResponse?: string; // Natural language response for TTS
  pillars: {
    food: { 
      state: string;
      details: PillarDetails;
      macros?: { carbs: number; protein: number; fats: number; calories: number };
    };
    breath: { 
      state: string;
      details: PillarDetails;
      suggestedExerciseIndex?: number;
    };
    mind: { 
      state: string;
      details: PillarDetails;
    };
  };
  audioGuidanceBase64?: string;
}

export interface BreathExercise {
  name: string;
  description: string;
  durationSeconds: number;
  benefits: string;
  steps: string[];
  pattern: {
    inhale: number;
    hold?: number;
    exhale: number;
    pause?: number;
  };
}
