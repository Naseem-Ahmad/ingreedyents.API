import OpenAI from "openai";

// Allow both production & local dev
const allowedOrigins = [
  "https://ingreedyent.creativetract.com",
  "http://localhost:3000",
];

function checkCors(req) {
  const origin = req.headers.get("origin");

  if (!allowedOrigins.includes(origin)) {
    return new Response("Forbidden - CORS", { status: 403 });
  }

  return null;
}

export async function POST(req) {
  const origin = req.headers.get("origin");

  const corsError = checkCors(req);
  if (corsError) return corsError;

  try {
    const { ingredients } = await req.json();

    if (!ingredients || !Array.isArray(ingredients)) {
      return new Response(
        JSON.stringify({ error: "Ingredients must be an array" }),
        { status: 400 }
      );
    }

    const client = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });

    const SYSTEM_PROMPT = `
      You are an assistant that suggests recipes based on given ingredients.
      Respond in clean markdown format.
    `;

    const completion = await client.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: `Ingredients: ${ingredients.join(", ")}` },
      ],
      max_tokens: 500,
    });

    const recipe = completion.choices?.[0]?.message?.content ?? "";

    return new Response(JSON.stringify({ recipe }), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": origin, // allow dynamic origin
      },
    });

  } catch (err) {
    console.error("API Error:", err);
    return new Response(
      JSON.stringify({ error: "Server error", details: String(err) }),
      { status: 500 }
    );
  }
}

export async function OPTIONS(req) {
  const origin = req.headers.get("origin");

  if (!allowedOrigins.includes(origin)) {
    return new Response("Forbidden - CORS", { status: 403 });
  }

  return new Response(null, {
    status: 204,
    headers: {
      "Access-Control-Allow-Origin": origin,
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    },
  });
}
