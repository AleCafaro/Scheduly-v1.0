import { GoogleGenAI } from "@google/genai";
import { TripData } from "../types";

export async function generateTripWithGemini(prompt: string): Promise<{ response: string, tripData: TripData | null }> {
  const apiKey = process.env.GEMINI_API_KEY;
  
  if (!apiKey) {
    console.warn("Gemini API Key is missing. Falling back to local engine.");
    return { response: "I'm currently in offline mode. Please configure your Gemini API Key in the settings to enable AI planning.", tripData: null };
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    const response = await ai.models.generateContent({
      model: "gemini-2.0-flash",
      contents: prompt,
      config: {
        systemInstruction: "You are Scheduly AI, a professional travel agent. Plan a detailed trip based on user input. Use Google Search to find REAL places, restaurants, and attractions. Return a JSON object with 'response' (string) and 'tripData' (object matching the schema). Ensure 'tripData' includes 'city' (name, country, emoji, coordinates as [lat, lng]), 'days', 'totalCost', and an 'itinerary' array of days. Each day has 'day', 'theme', and 'slots' (morning, afternoon, evening) with activity details (id, name, category, price, duration, coordinates as [lat, lng], description, rating, image emoji). IMPORTANT: coordinates MUST be an array of two numbers [latitude, longitude].",
        responseMimeType: "application/json",
      }
    });

    const text = response.text || "{}";
    const data = JSON.parse(text);
    
    return {
      response: data.response || "I've crafted a perfect itinerary for you!",
      tripData: data.tripData || null
    };
  } catch (error) {
    console.error("Gemini Error:", error);
    return { response: "I'm having trouble connecting to my brain. Using local backup...", tripData: null };
  }
}
