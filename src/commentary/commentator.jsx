import { LINES } from "./lines.js";

export function fallbackLine(event, lang) {
  const list = LINES[event][lang];
  return list[Math.floor(Math.random() * list.length)];
}
