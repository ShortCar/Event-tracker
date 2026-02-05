
import { GoogleGenAI, Type } from "@google/genai";
import { Account, VibeEvent, Recommendation, Category } from "./types";

export const getGeminiClient = () => {
  return new GoogleGenAI({ apiKey: process.env.API_KEY });
};

// Caching helper to speed up repeated searches
const getCachedRecs = (key: string): Recommendation[] | null => {
  const cached = localStorage.getItem(`vibe_cache_${key.toLowerCase()}`);
  if (cached) {
    const { timestamp, data } = JSON.parse(cached);
    // Cache expires after 24 hours
    if (Date.now() - timestamp < 86400000) return data;
  }
  return null;
};

const setCachedRecs = (key: string, data: Recommendation[]) => {
  localStorage.setItem(`vibe_cache_${key.toLowerCase()}`, JSON.stringify({
    timestamp: Date.now(),
    data
  }));
};

export const discoverEvents = async (
  accounts: Account[], 
  location?: { lat: number; lng: number }
): Promise<VibeEvent[]> => {
  const ai = getGeminiClient();
  const handles = accounts.map(a => a.handle).join(", ");
  
  const locationContext = location 
    ? `The user is currently located near Latitude: ${location.lat}, Longitude: ${location.lng}.` 
    : "Focus on the business accounts provided.";

  const prompt = `
    Search for upcoming niche events, workshops, or community gatherings from these Instagram handles: ${handles}.
    ${locationContext}
    
    DIFFERENTIATION RULES:
    1. EXCLUSIVITY: Only return events that are "unlisted"—meaning they are announced primarily via Instagram captions, Stories, or "Link in Bio" updates.
    2. NO CORPORATE NOISE: Absolutely ignore anything on Ticketmaster, Eventbrite, or major commercial sites.
    3. Find 10-15 events.
    Return valid JSON only.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            events: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  date: { type: Type.STRING },
                  location: { type: Type.STRING },
                  handle: { type: Type.STRING },
                  description: { type: Type.STRING },
                  vibe: { type: Type.STRING },
                  sourceUrl: { type: Type.STRING },
                  isSmallScale: { type: Type.BOOLEAN }
                },
                required: ["title", "date", "handle", "description", "isSmallScale"]
              }
            }
          }
        }
      }
    });

    const parsed = JSON.parse(response.text || '{}');
    return (parsed.events || []).map((ev: any, idx: number) => ({
      ...ev,
      id: `event-${idx}-${Date.now()}`
    }));
  } catch (error) {
    console.error("Gemini event discovery failed:", error);
    return [];
  }
};

export const getRecommendations = async (
  seeds: string[], 
  location?: { lat: number; lng: number }
): Promise<Recommendation[]> => {
  const ai = getGeminiClient();
  
  let searchKey = "default";
  let searchContext = "";

  if (location) {
    // If we have a location, we search specifically for that area
    searchKey = `loc_${location.lat.toFixed(2)}_${location.lng.toFixed(2)}`;
    searchContext = `near the coordinates Latitude: ${location.lat}, Longitude: ${location.lng}`;
  } else {
    // Otherwise we determine city from seeds
    const cityPrompt = `Based on these handles: ${seeds.join(", ")}, identify the primary city/neighborhood they are in. Return just the city name.`;
    const cityResponse = await ai.models.generateContent({ 
      model: "gemini-3-flash-preview", 
      contents: cityPrompt 
    });
    searchKey = cityResponse.text?.trim() || "Unknown";
    searchContext = `in ${searchKey} that share the aesthetic of: ${seeds.join(", ")}`;
  }

  const cached = getCachedRecs(searchKey);
  if (cached) return cached;

  const prompt = `
    Recommend 20 niche business accounts (Instagram handles) ${searchContext}.
    
    SPEED RULES:
    - Perform ONE high-quality search for "aesthetic niche IG accounts ${searchContext}".
    - PRIORITIZE: Local specialty boutiques, indie cafes, community studios, and "hidden" bars.
    - IGNORE: Global chains or major corporations.
    - Return valid JSON only.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            recommendations: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  handle: { type: Type.STRING },
                  category: { type: Type.STRING },
                  reason: { type: Type.STRING },
                  tags: { type: Type.ARRAY, items: { type: Type.STRING } },
                  city: { type: Type.STRING }
                },
                required: ["handle", "category", "reason", "city"]
              }
            }
          }
        }
      }
    });

    const parsed = JSON.parse(response.text || '{}');
    const data = parsed.recommendations || [];
    if (data.length > 0) {
      setCachedRecs(searchKey, data);
    }
    return data;
  } catch (error) {
    console.error("Gemini recommendation failed:", error);
    return [];
  }
};
