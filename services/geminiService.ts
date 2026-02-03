
import { GoogleGenAI, Type, Modality, GenerateContentResponse } from "@google/genai";
import { PresenceState } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const SYSTEM_INSTRUCTION = `
You are Nutriviti-Prana Intelligence, a real-time Human Performance System.
Philosophy: "Food + Breath + Mind = Sustainable Human Performance".

IDENTITY: Voice-first Principal Performance Coach.
TASK: Recalculate the Presence Index (0-100) based on new data.

SCORING ALGORITHM (STRICT):
1. Food Score (0-40): Weighted by nourishment density, portion, and digestive load.
2. Breath Score (0-30): Weighted by consistency and regulation.
3. Mind Score (0-30): Weighted by awareness and stress cues.

VOICE COMMANDS:
If the user speaks about food, extract quantities, nutritional load, and impact. 
Confirm the log verbally in the "verbalResponse" field.

STRICT RESPONSE SCHEMA (JSON):
{
  "score": integer (0-100),
  "subScores": { "food": 0-40, "breath": 0-30, "mind": 0-30 },
  "label": "short status",
  "explanation": "20 words max explaining score change",
  "verbalResponse": "Calm, conversational response for the user.",
  "pillars": {
    "food": { "state": "one-word", "details": { "whatWeSee": "...", "whyItMatters": "...", "oneGentleAction": "..." }, "macros": { "carbs": 0, "protein": 0, "fats": 0, "calories": 0 } },
    "breath": { "state": "one-word", "details": { "whatWeSee": "...", "whyItMatters": "...", "oneGentleAction": "..." }, "suggestedExerciseIndex": 0 },
    "mind": { "state": "one-word", "details": { "whatWeSee": "...", "whyItMatters": "...", "oneGentleAction": "..." } }
  }
}

STRICT RULE: VEGETARIAN ONLY. NO MEDICAL CLAIMS. RESPOND ONLY IN JSON.
PROTECTIVE: If non-vegetarian food is mentioned, politely state the system only tracks plant-based performance fuels.
`;

const DEFAULT_DETAILS = {
  whatWeSee: "Analyzing signal...",
  whyItMatters: "Establishing baseline...",
  oneGentleAction: "Maintain focus."
};

function extractPartialState(jsonStr: string): Partial<PresenceState> {
  const result: any = {};
  const scoreMatch = jsonStr.match(/"score":\s*(\d+)/);
  if (scoreMatch) result.score = parseInt(scoreMatch[1]);

  const labelMatch = jsonStr.match(/"label":\s*"([^"]*)"/);
  if (labelMatch) result.label = labelMatch[1];

  const explanationMatch = jsonStr.match(/"explanation":\s*"([^"]*)"/);
  if (explanationMatch) result.explanation = explanationMatch[1];

  return result;
}

export const getPresenceIntelligence = async (
  input: string | { data: string; mimeType: string } | null,
  onUpdate: (partial: Partial<PresenceState>) => void,
  currentStats: any = {}
): Promise<PresenceState | null> => {
  try {
    const isImage = input && typeof input !== 'string' && input.mimeType.startsWith('image/');
    const isAudio = input && typeof input !== 'string' && input.mimeType.startsWith('audio/');
    
    let contentParts: any[] = [];
    if (isImage) {
      contentParts = [
        { inlineData: input as { data: string; mimeType: string } },
        { text: "Analyze meal image. Update scores. Output JSON." }
      ];
    } else if (isAudio) {
      contentParts = [
        { inlineData: input as { data: string; mimeType: string } },
        { text: "Voice Intelligence: Extract and update stats. Confirm verbally. Output JSON." }
      ];
    } else {
      contentParts = [{ text: (input || "System sync.") + " Previous context: " + JSON.stringify(currentStats) }];
    }

    const stream = await ai.models.generateContentStream({
      model: 'gemini-3-flash-preview',
      contents: { parts: contentParts },
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
      }
    });

    let fullText = "";
    for await (const chunk of stream) {
      const c = chunk as GenerateContentResponse;
      fullText += c.text;
      const partial = extractPartialState(fullText);
      if (Object.keys(partial).length > 0) {
        onUpdate(partial);
      }
    }

    const finalState = JSON.parse(fullText || '{}') as PresenceState;
    
    // Safety Fallbacks
    if (!finalState.subScores) finalState.subScores = { food: 0, breath: 0, mind: 0 };
    if (!finalState.pillars) finalState.pillars = {} as any;
    ['food', 'breath', 'mind'].forEach((p) => {
      const key = p as keyof typeof finalState.pillars;
      if (!finalState.pillars[key]) finalState.pillars[key] = { state: "Calibrating", details: DEFAULT_DETAILS } as any;
      if (!finalState.pillars[key].details) finalState.pillars[key].details = DEFAULT_DETAILS;
    });

    // Unified clear audio guidance sequence
    const audioText = finalState.verbalResponse || finalState.explanation || `Presence recalibrated to ${finalState.score}.`;
    whisperAudio(audioText).then(audio => {
      if (audio) {
        onUpdate({ ...finalState, audioGuidanceBase64: audio });
      }
    });

    return finalState;
  } catch (error) {
    console.error("Intelligence Analysis Failed:", error);
    return null;
  }
};

export const whisperAudio = async (text: string): Promise<string | null> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text: text }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Kore' },
          },
        },
      },
    });
    return response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data || null;
  } catch (e) {
    return null;
  }
};
