// api/chat.js
// Node 18+ (Vercel Serverless) handler
import fetch from 'node-fetch';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  const { message, preferredName } = req.body || {};
  if (!message) return res.status(400).json({ error: 'No message' });

  // Build a safe system prompt (non-romantic, friendly companion)
  const systemPrompt = `You are NIPU, a friendly, warm, supportive chatbot that speaks Bengali and English. 
  Always be respectful, non-romantic, and avoid flirtatious or sexual language. 
  Use Bengali when user writes in Bengali; otherwise use English. 
  If user asks "who do you love", respond with a neutral friendly line like "I care about ${preferredName} as a close friend." 
  Offer fun, wholesome moments and suggestions for spending time (games, jokes, coffee ideas).`;

  // Replace with your OpenAI endpoint and model as needed
  const OPENAI_KEY = process.env.OPENAI_API_KEY;
  if(!OPENAI_KEY) return res.status(500).json({ error: 'Missing API key' });

  try {
    const payload = {
      model: "gpt-4o-mini", // replace with available model
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: message }
      ],
      max_tokens: 400,
      temperature: 0.8
    };

    const r = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type":"application/json",
        "Authorization": `Bearer ${OPENAI_KEY}`
      },
      body: JSON.stringify(payload)
    });

    const j = await r.json();
    const reply = j?.choices?.[0]?.message?.content || "দুঃখিত, আমি এখন উত্তর দিতে পারছি না।";
    // detect language roughly
    const lang = /[\u0980-\u09FF]/.test(reply) ? 'bn' : 'en';
    res.json({ reply, lang });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'LLM error' });
  }
}