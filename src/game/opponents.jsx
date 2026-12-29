import { WIDTH, HEIGHT, PLAYER_RADIUS } from "./constants.jsx";

export function moveComputer(computer, seen, speed, step) {
  // which way is "behind the ball"?
  const defending = seen.x > WIDTH / 2;
  const bx = defending ? WIDTH - seen.x : seen.x;
  const by = defending ? HEIGHT / 2 - seen.y : seen.y - HEIGHT / 2;
  const behind = Math.hypot(bx, by) || 1;

  let targetX = seen.x + (bx / behind) * 20;
  let targetY = seen.y + (by / behind) * 20;

  // on the wrong side: go around the ball
  if (computer.x < seen.x) {
    const side = computer.y < seen.y ? -1 : 1;
    targetX = seen.x + 30;
    targetY = seen.y + side * 60;
  }

  const cx = targetX - computer.x;
  const cy = targetY - computer.y;
  const length = Math.hypot(cx, cy);

  if (length > 0) {
    const move = Math.min(speed * step, length); // don't overshoot
    computer.x += (cx / length) * move;
    computer.y += (cy / length) * move;
  }

  // keep computer inside the field
  computer.x = Math.max(
    PLAYER_RADIUS,
    Math.min(WIDTH - PLAYER_RADIUS, computer.x),
  );
  computer.y = Math.max(
    PLAYER_RADIUS,
    Math.min(HEIGHT - PLAYER_RADIUS, computer.y),
  );
}
