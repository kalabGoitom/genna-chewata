export function listenForKeys(keys) {
  const set = (e, pressed) => {
    if (!e.key.startsWith("Arrow")) return;
    e.preventDefault(); // stop the page scrolling
    keys[e.key] = pressed;
  };
  const down = (e) => set(e, true);
  const up = (e) => set(e, false);

  window.addEventListener("keydown", down);
  window.addEventListener("keyup", up);

  return () => {
    window.removeEventListener("keydown", down);
    window.removeEventListener("keyup", up);
  };
}
