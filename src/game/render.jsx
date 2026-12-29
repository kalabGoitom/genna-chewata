import {
  WIDTH,
  HEIGHT,
  BALL_RADIUS,
  PLAYER_RADIUS,
  GOAL_HEIGHT,
} from "./constants.jsx";

const COLORS = {
  grass: "#c9a94f",
  line: "#fbfaf6",
  red: "#b3261e",
  blue: "#1f4e9a",
  ball: "#5a3418",
};

function drawCircle(ctx, x, y, radius, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
}

export function render(ctx, ball, player, computer) {
  // grass
  ctx.fillStyle = COLORS.grass;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  // center line
  ctx.strokeStyle = COLORS.line;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(WIDTH / 2, 0);
  ctx.lineTo(WIDTH / 2, HEIGHT);
  ctx.stroke();

  // center circle
  ctx.beginPath();
  ctx.arc(WIDTH / 2, HEIGHT / 2, 50, 0, Math.PI * 2);
  ctx.stroke();

  // goals
  const goalTop = (HEIGHT - GOAL_HEIGHT) / 2;
  ctx.fillStyle = COLORS.red;
  ctx.fillRect(0, goalTop, 6, GOAL_HEIGHT);
  ctx.fillStyle = COLORS.blue;
  ctx.fillRect(WIDTH - 6, goalTop, 6, GOAL_HEIGHT);

  drawCircle(ctx, ball.x, ball.y, BALL_RADIUS, COLORS.ball);
  drawCircle(ctx, player.x, player.y, PLAYER_RADIUS, COLORS.red);
  drawCircle(ctx, computer.x, computer.y, PLAYER_RADIUS, COLORS.blue);
}
