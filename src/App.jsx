import { useEffect, useRef, useState } from "react";

const WIDTH = 600;
const HEIGHT = 400;
const BALL_RADIUS = 10;

const PLAYER_RADIUS = 15;
const PLAYER_SPEED = 4;

const HIT_POWER = 5;

const FRICTION = 0.98;

const GOAL_HEIGHT = 120;

export default function App() {
  const canvasRef = useRef(null);
  const [score, setScore] = useState({ player: 0, computer: 0 });

  useEffect(() => {
    const ctx = canvasRef.current.getContext("2d");
    const ball = { x: WIDTH / 2, y: HEIGHT / 2, vx: 0, vy: 0 };
    const player = { x: 100, y: HEIGHT / 2 };
    const keys = {};
    let frameId;

    const onKeyDown = (e) => {
      keys[e.key] = true;
      e.preventDefault();
    };
    const onKeyUp = (e) => {
      keys[e.key] = false;
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);

    function drawCircle(x, y, radius, color) {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();
    }

    function resetPositions() {
      ball.x = WIDTH / 2;
      ball.y = HEIGHT / 2;
      ball.vx = 0;
      ball.vy = 0;
      player.x = 100;
      player.y = HEIGHT / 2;
    }

    let lastTime;

    function loop(time) {
      const step = lastTime ? Math.min((time - lastTime) / (1000 / 60), 3) : 1;
      lastTime = time;

      // move player
      if (keys.ArrowUp) player.y -= PLAYER_SPEED * step;
      if (keys.ArrowDown) player.y += PLAYER_SPEED * step;
      if (keys.ArrowLeft) player.x -= PLAYER_SPEED * step;
      if (keys.ArrowRight) player.x += PLAYER_SPEED * step;

      // keep player inside the field
      player.x = Math.max(
        PLAYER_RADIUS,
        Math.min(WIDTH - PLAYER_RADIUS, player.x),
      );
      player.y = Math.max(
        PLAYER_RADIUS,
        Math.min(HEIGHT - PLAYER_RADIUS, player.y),
      );

      // move ball
      ball.x += ball.vx * step;
      ball.y += ball.vy * step;

      // friction
      ball.vx *= FRICTION ** step;
      ball.vy *= FRICTION ** step;

      // walls: put the ball back inside and point it inward
      if (ball.x < BALL_RADIUS) {
        ball.x = BALL_RADIUS;
        ball.vx = Math.abs(ball.vx);
      }
      if (ball.x > WIDTH - BALL_RADIUS) {
        ball.x = WIDTH - BALL_RADIUS;
        ball.vx = -Math.abs(ball.vx);
      }
      if (ball.y < BALL_RADIUS) {
        ball.y = BALL_RADIUS;
        ball.vy = Math.abs(ball.vy);
      }
      if (ball.y > HEIGHT - BALL_RADIUS) {
        ball.y = HEIGHT - BALL_RADIUS;
        ball.vy = -Math.abs(ball.vy);
      }

      // player hits ball
      const dx = ball.x - player.x;
      const dy = ball.y - player.y;
      const distance = Math.hypot(dx, dy);

      // goals
      const inGoalMouth = Math.abs(ball.y - HEIGHT / 2) < GOAL_HEIGHT / 2;

      if (inGoalMouth && ball.x >= WIDTH - BALL_RADIUS) {
        setScore((s) => ({ ...s, player: s.player + 1 }));
        resetPositions();
      } else if (inGoalMouth && ball.x <= BALL_RADIUS) {
        setScore((s) => ({ ...s, computer: s.computer + 1 }));
        resetPositions();
      }

      if (distance > 0 && distance <= PLAYER_RADIUS + BALL_RADIUS) {
        ball.vx = (dx / distance) * HIT_POWER;
        ball.vy = (dy / distance) * HIT_POWER;
      }

      // draw
      ctx.fillStyle = "green";
      ctx.fillRect(0, 0, WIDTH, HEIGHT);
      drawCircle(ball.x, ball.y, BALL_RADIUS, "white");
      drawCircle(player.x, player.y, PLAYER_RADIUS, "red");

      const goalTop = (HEIGHT - GOAL_HEIGHT) / 2;
      ctx.fillStyle = "yellow";
      ctx.fillRect(0, goalTop, 5, GOAL_HEIGHT);
      ctx.fillRect(WIDTH - 5, goalTop, 5, GOAL_HEIGHT);

      frameId = requestAnimationFrame(loop);
    }

    frameId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, []);

  return (
    <>
      <h2>
        You {score.player} : {score.computer} Computer
      </h2>
      <canvas ref={canvasRef} width={WIDTH} height={HEIGHT} />
    </>
  );
}
