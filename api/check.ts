import { GoogleGenAI } from "@google/genai";
   const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
   export default async function handler(req, res) {
     const { query } = req.body;
     const response = await ai.models.generateContent({ ... });
     res.status(200).json(JSON.parse(response.text));
   }