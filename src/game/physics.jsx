import {
  WIDTH,
  HEIGHT,
  BALL_RADIUS,
  PLAYER_RADIUS,
  HIT_POWER,
  GOAL_HEIGHT,
  CORNER,
} from "./constants.jsx";

export function hitBall(ball, who, goalX) {
  const result = { saved: false, cornered: false };

  const dx = ball.x - who.x;
  const dy = ball.y - who.y;
  const distance = Math.hypot(dx, dy);
  if (distance > PLAYER_RADIUS + BALL_RADIUS) return result;

  // was the ball heading into this side's goal?
  const towardGoal = goalX === 0 ? ball.vx < -2 : ball.vx > 2;
  if (towardGoal && Math.abs(goalX - ball.x) < 150) {
    const yAtGoal = ball.y + ball.vy * ((goalX - ball.x) / ball.vx);
    result.saved = Math.abs(yAtGoal - HEIGHT / 2) < GOAL_HEIGHT / 2;
  }

  const inCorner =
    (ball.x < CORNER || ball.x > WIDTH - CORNER) &&
    (ball.y < CORNER || ball.y > HEIGHT - CORNER);

  if (inCorner) {
    const tx = WIDTH / 2 - ball.x;
    const ty = HEIGHT / 2 - ball.y;
    const length = Math.hypot(tx, ty);
    ball.vx = (tx / length) * HIT_POWER;
    ball.vy = (ty / length) * HIT_POWER;
    result.cornered = true;
  } else if (distance > 0) {
    ball.vx = (dx / distance) * HIT_POWER;
    ball.vy = (dy / distance) * HIT_POWER;
  }

  return result;
}
