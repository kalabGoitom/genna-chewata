import { LINES } from "./lines.js";

export function fallbackLine(event, lang) {
  const list = LINES[event][lang];
  return list[Math.floor(Math.random() * list.length)];
}

let lastRequest = 0;

export async function getLine(event, score, lang) {
  if (Date.now() - lastRequest < 8000) return null;
  lastRequest = Date.now();

  try {
    const res = await fetch("/api/commentary", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ event, score, lang }),
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) return null;
    const { text } = await res.json();
    return text || null;
  } catch {
    return null;
  }
}
