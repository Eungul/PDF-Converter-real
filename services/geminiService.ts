
import { GoogleGenAI, Type } from "@google/genai";
import { AIAnalysis } from "../types";

export const analyzePDFContent = async (base64Image: string): Promise<AIAnalysis> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: [
      {
        role: 'user',
        parts: [
          { text: "Analyze this PDF page and provide a short summary, a suggested file name for a converted image (no extension), and 3-5 keywords. Return as JSON." },
          {
            inlineData: {
              mimeType: 'image/png',
              data: base64Image.split(',')[1]
            }
          }
        ]
      }
    ],
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          summary: { type: Type.STRING },
          suggestedFileName: { type: Type.STRING },
          keywords: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
          }
        },
        required: ["summary", "suggestedFileName", "keywords"]
      }
    }
  });

  return JSON.parse(response.text || '{}') as AIAnalysis;
};
