# Deploying InsureTrust to Vercel

### 1. Live Preview vs. Production
In this AI Studio preview, we call the Gemini API directly from the frontend because the platform manages the API key for us securely.

**For your Resume / Production:**
Always use a **Backend Proxy**. This prevents users from stealing your API key. I have included instructions below on how to do this for Vercel.

### 2. Deployment Steps
1. **Push to GitHub**: Upload your code to a repository.
2. **Vercel Project**: Import your repo in Vercel.
3. **Environment Variable**: Add `GEMINI_API_KEY` to Vercel's "Environment Variables" settings.

### 3. Recommended Resume Architecture (Backend)
To impress recruiters, you should move the AI logic to a **Vercel Serverless Function**.

1. Create `api/check.ts`:
   ```ts
   import { GoogleGenAI } from "@google/genai";
   const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
   export default async function handler(req, res) {
     const { query } = req.body;
     const response = await ai.models.generateContent({ ... });
     res.status(200).json(JSON.parse(response.text));
   }
   ```
2. Update `App.tsx`:
   ```ts
   const response = await fetch('/api/check', { ... });
   ```

### 4. Tech Highlights for Resume
- **Model**: Google Gemini 3 Flash (AI-Powered reasoning).
- **Tool Grounding**: Real-time Google Search integration for accurate insurance data.
- **Frontend**: React 19, Tailwind CSS 4, Framer Motion for smooth UI/UX.
- **Logic**: Automated trust scoring based on regulatory, claim, and user data.
