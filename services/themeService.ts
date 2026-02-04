import { GoogleGenAI, Type } from "@google/genai";
import { GameTheme } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const DEFAULT_THEME: GameTheme = {
  name: "Classic Neon",
  description: "The classic arcade aesthetics.",
  skyColor: "#0f172a", // Slate 900
  groundColor: "#334155", // Slate 700
  playerColor: "#38bdf8", // Sky 400
  obstacleColor: "#f472b6", // Pink 400
  accentColor: "#22d3ee", // Cyan 400
};

export const generateTheme = async (prompt: string): Promise<GameTheme> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Generate a visually cohesive color palette and theme name for a 2D endless runner game based on this concept: "${prompt}". 
      Ensure high contrast between player/obstacles and the background. 
      Colors should be valid CSS hex codes.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING, description: "A creative short name for the theme" },
            description: { type: Type.STRING, description: "A very short flavorful description (max 10 words)" },
            skyColor: { type: Type.STRING, description: "Hex color for the background sky" },
            groundColor: { type: Type.STRING, description: "Hex color for the ground" },
            playerColor: { type: Type.STRING, description: "Hex color for the player character" },
            obstacleColor: { type: Type.STRING, description: "Hex color for the obstacles" },
            accentColor: { type: Type.STRING, description: "Hex color for UI elements and effects" },
          },
          required: ["name", "description", "skyColor", "groundColor", "playerColor", "obstacleColor", "accentColor"],
        },
      },
    });

    if (response.text) {
      const theme = JSON.parse(response.text) as GameTheme;
      return theme;
    }
    return DEFAULT_THEME;
  } catch (error) {
    console.error("Failed to generate theme:", error);
    // Return a fallback or the default theme on error
    return DEFAULT_THEME;
  }
};

export const getDefaultTheme = (): GameTheme => DEFAULT_THEME;
