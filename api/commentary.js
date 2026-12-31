/* global process */
const EVENTS = ["goal_player", "goal_computer", "save", "miss", "end"];
const LANGS = { en: "English", am: "Amharic" };
let lastCall = 0;

export async function POST(request) {
  const body = await request.json().catch(() => null);
  const { event, score, lang } = body ?? {};

  const valid =
    EVENTS.includes(event) &&
    ["en", "am"].includes(lang) &&
    Number.isInteger(score?.player) &&
    Number.isInteger(score?.computer);
  if (!valid) return new Response("Bad request", { status: 400 });

  if (Date.now() - lastCall < 5000) {
    return new Response("Too many requests", { status: 429 });
  }
  lastCall = Date.now();

  const prompt =
    `You are a lively commentator for Genna, the Ethiopian Christmas game. ` +
    `Event: ${event} (goal_player = the human scored, goal_computer = the computer scored). ` +
    `Score: human ${score.player}, computer ${score.computer}. ` +
    `Reply with one short sentence in ${LANGS[lang]} only, with no quotes.`;

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${process.env.GEMINI_MODEL}:generateContent`,
      {
        method: "POST",
        headers: {
          "x-goog-api-key": process.env.GEMINI_API_KEY,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
        signal: AbortSignal.timeout(4000),
      },
    );
    const data = await res.json();
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    if (!res.ok || !text) throw new Error(data.error?.message ?? "No text");
    return Response.json({ text });
  } catch (err) {
    console.error(err.message);
    return new Response("Commentary failed", { status: 502 });
  }
}
