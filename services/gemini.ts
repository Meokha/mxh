
import { GoogleGenAI, Modality } from "@google/genai";

// Fix: Directly use process.env.API_KEY within each function to ensure the latest key is used and follow coding guidelines.
export const getGeminiResponse = async (prompt: string) => {
  // Fix: Always initialize GoogleGenAI with { apiKey: process.env.API_KEY } directly.
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: prompt,
    config: {
      systemInstruction: "You are NexusAI, an enterprise assistant for NexusWork. Help users with work schedules, task summaries, and corporate communications."
    }
  });
  return response.text;
};

// Functions for Live API (Video Call with AI)
export const setupLiveSession = async (callbacks: any) => {
  // Fix: Always initialize GoogleGenAI with { apiKey: process.env.API_KEY } directly before connecting.
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  return ai.live.connect({
    model: 'gemini-2.5-flash-native-audio-preview-12-2025',
    callbacks,
    config: {
      // Fix: Use Modality.AUDIO from @google/genai to ensure correct type safety and compliance.
      responseModalities: [Modality.AUDIO],
      speechConfig: {
        voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } }
      }
    }
  });
};
