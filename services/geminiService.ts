import { GoogleGenAI } from "@google/genai";
import { PitchResult } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getCommentary = async (result: PitchResult, distance: number): Promise<string> => {
  try {
    let prompt = "";
    const distStr = Math.floor(distance);
    
    switch (result) {
      case PitchResult.HOMERUN:
        prompt = `You are an energetic baseball announcer. A batter just hit a massive HOME RUN traveling ${distStr} meters! Give a short, one-sentence exciting shout about the power of the hit.`;
        break;
      case PitchResult.HIT:
        prompt = `You are a baseball announcer. The batter just hit a solid single or double. Distance: ${distStr} meters. Give a short, one-sentence compliment on the contact.`;
        break;
      case PitchResult.FOUL:
        prompt = `You are a baseball announcer. The batter just fouled the ball off. Give a very short, 5-word remark about timing.`;
        break;
      case PitchResult.STRIKE:
        prompt = `You are a baseball announcer. The batter swung and missed (Strike). Give a very short, slightly snarky or encouraging 5-word remark.`;
        break;
      default:
        return "";
    }

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        maxOutputTokens: 50,
        temperature: 0.8,
      }
    });

    return response.text || "What a play!";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Unbelievable play!";
  }
};