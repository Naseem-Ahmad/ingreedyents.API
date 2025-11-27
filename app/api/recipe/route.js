import OpenAI from "openai";

const allowedOrigins = [
  "https://ingreedyent.creativetract.com",
  "http://localhost:5173",
  "http://localhost:3000",
];

function getOrigin(req) {
  return req.headers.get("origin") || "";
}

function corsHeaders(origin) {
  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
  };
}

export async function OPTIONS(req) {
  const origin = getOrigin(req);

  if (!allowedOrigins.includes(origin)) {
    return new Response("CORS Forbidden", { status: 403 });
  }

  return new Response(null, {
    status: 204,
    headers: corsHeaders(origin),
  });
}

export async function POST(req) {
  const origin = getOrigin(req);

  if (!allowedOrigins.includes(origin)) {
    return new Response("CORS Forbidden", {
      status: 403,
      headers: corsHeaders(origin),
    });
  }

  try {
    const { ingredients } = await req.json();

    if (!ingredients || !Array.isArray(ingredients)) {
      return new Response(
        JSON.stringify({ error: "Ingredients must be an array" }),
        { status: 400, headers: corsHeaders(origin) }
      );
    }

    const client = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });

    const SYSTEM_PROMPT = `
      You are an assistant that suggests recipes based on ingredients.
      Respond in clean markdown.
    `;

    const completion = await client.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: `Ingredients: ${ingredients.join(", ")}` },
      ],
    });

    const recipe = completion.choices?.[0]?.message?.content ?? "";

    return new Response(JSON.stringify({ recipe }), {
      status: 200,
      headers: corsHeaders(origin),
    });
  } catch (err) {
    console.error("API Error:", err);
    return new Response(
      JSON.stringify({ error: "Server error", details: String(err) }),
      {
        status: 500,
        headers: corsHeaders(origin),
      }
    );
  }
}
