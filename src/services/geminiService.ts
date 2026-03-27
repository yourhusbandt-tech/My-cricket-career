import { GoogleGenAI, Type } from "@google/genai";
import { MatchResult, Player, InterviewData } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });

export const generateInterview = async (player: Player, match: MatchResult): Promise<InterviewData> => {
  const prompt = `
    You are a sports journalist interviewing a cricket player after a match.
    Player: ${player.name} (${player.role})
    Match Result: ${match.isWin ? 'Won' : 'Lost'}
    Player Performance: ${match.playerRuns} runs (${match.playerBalls} balls), ${match.playerWickets} wickets.
    
    Generate a post-match interview question and 3 varied response options for the player.
    Each option should have a potential impact on the player's 'form', 'money' (sponsorships), or 'experience'.
    Return the response in JSON format.
  `;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          question: { type: Type.STRING },
          options: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                text: { type: Type.STRING },
                impact: {
                  type: Type.OBJECT,
                  properties: {
                    form: { type: Type.NUMBER },
                    money: { type: Type.NUMBER },
                    experience: { type: Type.NUMBER }
                  }
                }
              },
              required: ["id", "text", "impact"]
            }
          }
        },
        required: ["question", "options"]
      }
    }
  });

  try {
    return JSON.parse(response.text);
  } catch (e) {
    // Fallback if JSON parsing fails
    return {
      question: "Great match today! How are you feeling about your performance?",
      options: [
        { id: '1', text: "I'm just happy we got the win as a team.", impact: { form: 5, experience: 2 } },
        { id: '2', text: "I know I can do better, but it's a start.", impact: { experience: 5 } },
        { id: '3', text: "I'm the best in the business, obviously.", impact: { form: 10, money: 50 } }
      ]
    };
  }
};
