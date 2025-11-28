import OpenAI from "openai";

const allowedOrigins = [
  "http://localhost:3000",      // Next.js local
  "http://localhost:5173",      // React local
  "https://ingreedyent.creativetract.com", // Live frontend
  "https://ingreedyents-api.vercel.app",   // Backend deployment
];

export async function GET(req) {
  const origin = req.headers.get("origin");

  const corsHeaders = {
    "Access-Control-Allow-Origin": allowedOrigins.includes(origin)
      ? origin
      : "http://localhost:5173", // fallback for local dev
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Allow-Methods": "GET, OPTIONS",
    "Content-Type": "application/json",
  };

  // Preflight check
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  // Get user query
  const { searchParams } = new URL(req.url);
  const query = searchParams.get("query");

  if (!query) {
    return new Response(JSON.stringify({ suggestions: [] }), {
      status: 200,
      headers: corsHeaders,
    });
  }

  const client = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
  });

  const prompt = `
    User typed: "${query}"
    Suggest 5 cooking ingredients starting with or related to it.
    Short. Lowercase. Comma-separated.
  `;

  try {
    const completion = await client.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [{ role: "user", content: prompt }],
      max_tokens: 40,
      temperature: 0.3,
    });

    const text = completion.choices[0]?.message?.content || "";
    const suggestions = text.split(",").map((s) => s.trim());

    return new Response(JSON.stringify({ suggestions }), {
      status: 200,
      headers: corsHeaders,
    });
  } catch (err) {
    console.error(err);

    return new Response(JSON.stringify({ suggestions: [] }), {
      status: 500,
      headers: corsHeaders,
    });
  }
}
