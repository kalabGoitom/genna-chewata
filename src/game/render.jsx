import {
  WIDTH,
  HEIGHT,
  BALL_RADIUS,
  PLAYER_RADIUS,
  GOAL_HEIGHT,
} from "./constants.jsx";

function drawCircle(ctx, x, y, radius, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
}

export function render(ctx, ball, player, computer) {
  // field
  ctx.fillStyle = "green";
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  // goals
  const goalTop = (HEIGHT - GOAL_HEIGHT) / 2;
  ctx.fillStyle = "yellow";
  ctx.fillRect(0, goalTop, 5, GOAL_HEIGHT);
  ctx.fillRect(WIDTH - 5, goalTop, 5, GOAL_HEIGHT);

  drawCircle(ctx, ball.x, ball.y, BALL_RADIUS, "white");
  drawCircle(ctx, player.x, player.y, PLAYER_RADIUS, "red");
  drawCircle(ctx, computer.x, computer.y, PLAYER_RADIUS, "blue");
}
