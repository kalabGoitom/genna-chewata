import { useEffect, useRef, useState } from "react";
import { LINES } from "./commentary/lines.js";

const WIDTH = 600;
const HEIGHT = 400;
const BALL_RADIUS = 10;

const PLAYER_RADIUS = 15;
const PLAYER_SPEED = 4;

const HIT_POWER = 5;

const FRICTION = 0.98;

const GOAL_HEIGHT = 120;

const LEVELS = {
  easy: { speed: 1.5, delay: 400 },
  medium: { speed: 2.5, delay: 200 },
  hard: { speed: 3.5, delay: 0 },
};

const CORNER = 40;

const MATCH_SECONDS = 60;

export default function App() {
  const canvasRef = useRef(null);
  const [score, setScore] = useState({ player: 0, computer: 0 });
  const [seconds, setSeconds] = useState(MATCH_SECONDS);
  const [matchId, setMatchId] = useState(0);
  const [comment, setComment] = useState("");
  const [lang, setLang] = useState("en");
  const langRef = useRef("en");

  const [level, setLevel] = useState("medium");
  const levelRef = useRef("medium");

  useEffect(() => {
    const ctx = canvasRef.current.getContext("2d");
    const ball = { x: WIDTH / 2, y: HEIGHT / 2, vx: 0, vy: 0 };
    const player = { x: 100, y: HEIGHT / 2 };
    const computer = { x: WIDTH - 100, y: HEIGHT / 2 };
    const keys = {};
    let frameId;

    let freeUntil = 0;

    let timeLeft = MATCH_SECONDS * 1000;

    let endSaid = false;

    const seen = { x: WIDTH / 2, y: HEIGHT / 2 };
    let nextLook = 0;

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

    function announce(event) {
      const lang = langRef.current;
      const list = LINES[event][lang];
      setComment(list[Math.floor(Math.random() * list.length)]);
    }

    function resetPositions() {
      ball.x = WIDTH / 2;
      ball.y = HEIGHT / 2;
      ball.vx = 0;
      ball.vy = 0;
      player.x = 100;
      player.y = HEIGHT / 2;
      computer.x = WIDTH - 100;
      computer.y = HEIGHT / 2;
      seen.x = WIDTH / 2;
      seen.y = HEIGHT / 2;
    }

    let lastTime;

    function loop(time) {
      const elapsed = lastTime ? Math.min(time - lastTime, 50) : 0;
      lastTime = time;

      timeLeft = Math.max(0, timeLeft - elapsed);
      setSeconds(Math.ceil(timeLeft / 1000));

      if (timeLeft === 0 && !endSaid) {
        announce("end");
        endSaid = true;
      }

      // when time is up, step is 0, so nothing moves
      const step = timeLeft > 0 ? elapsed / (1000 / 60) : 0;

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

      // computer only "looks" at the ball every so often
      const { speed, delay } = LEVELS[levelRef.current];
      if (time >= nextLook) {
        seen.x = ball.x;
        seen.y = ball.y;
        nextLook = time + delay;
      }

      // which way is "behind the ball"?
      const defending = seen.x > WIDTH / 2;
      const bx = defending ? WIDTH - seen.x : seen.x;
      const by = defending ? HEIGHT / 2 - seen.y : seen.y - HEIGHT / 2;
      const behind = Math.hypot(bx, by) || 1;

      let targetX = seen.x + (bx / behind) * 20;
      let targetY = seen.y + (by / behind) * 20;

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

      // move ball
      ball.x += ball.vx * step;
      ball.y += ball.vy * step;

      // friction
      ball.vx *= FRICTION ** step;
      ball.vy *= FRICTION ** step;

      const hitsSide = ball.x < BALL_RADIUS || ball.x > WIDTH - BALL_RADIUS;
      const outsideGoal = Math.abs(ball.y - HEIGHT / 2) >= GOAL_HEIGHT / 2;

      if (hitsSide && outsideGoal && Math.abs(ball.vx) > 2) {
        announce("miss");
      }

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
      // hit ball
      hitBall(player);
      hitBall(computer);

      // goals
      const inGoalMouth = Math.abs(ball.y - HEIGHT / 2) < GOAL_HEIGHT / 2;

      if (inGoalMouth && ball.x >= WIDTH - BALL_RADIUS) {
        setScore((s) => ({ ...s, player: s.player + 1 }));
        announce("goal_player");
        resetPositions();
      } else if (inGoalMouth && ball.x <= BALL_RADIUS) {
        setScore((s) => ({ ...s, computer: s.computer + 1 }));
        announce("goal_computer");
        resetPositions();
      }

      // draw
      ctx.fillStyle = "green";
      ctx.fillRect(0, 0, WIDTH, HEIGHT);
      drawCircle(ball.x, ball.y, BALL_RADIUS, "white");
      drawCircle(player.x, player.y, PLAYER_RADIUS, "red");

      drawCircle(computer.x, computer.y, PLAYER_RADIUS, "blue");

      function hitBall(who) {
        if (lastTime < freeUntil) return; // ball is escaping a corner

        const dx = ball.x - who.x;
        const dy = ball.y - who.y;
        const distance = Math.hypot(dx, dy);
        if (distance > PLAYER_RADIUS + BALL_RADIUS) return;

        // was the ball heading into this side's goal?
        const goalX = who === player ? 0 : WIDTH;
        const towardGoal = who === player ? ball.vx < -2 : ball.vx > 2;

        if (towardGoal && Math.abs(goalX - ball.x) < 150) {
          const yAtGoal = ball.y + ball.vy * ((goalX - ball.x) / ball.vx);
          if (Math.abs(yAtGoal - HEIGHT / 2) < GOAL_HEIGHT / 2) {
            announce("save");
          }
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
          freeUntil = lastTime + 400; // milliseconds
        } else if (distance > 0) {
          ball.vx = (dx / distance) * HIT_POWER;
          ball.vy = (dy / distance) * HIT_POWER;
        }
      }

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
  }, [matchId]);

  let result = "";
  if (seconds === 0) {
    if (score.player > score.computer) result = "You win!";
    else if (score.computer > score.player) result = "Computer wins!";
    else result = "Draw";
  }

  function restart() {
    setScore({ player: 0, computer: 0 });
    setSeconds(MATCH_SECONDS);
    setMatchId((id) => id + 1);
    setComment("");
  }

  function toggleLang() {
    const next = lang === "en" ? "am" : "en";
    langRef.current = next;
    setLang(next);
  }

  function chooseLevel(name) {
    levelRef.current = name;
    setLevel(name);
  }

  return (
    <>
      <h2>
        You {score.player} : {score.computer} Computer | Time: {seconds}
      </h2>
      <p>{result}</p>
      <p>{comment}</p>
      <canvas ref={canvasRef} width={WIDTH} height={HEIGHT} />
      <br />
      <button onClick={restart}>Restart</button>
      <button onClick={toggleLang}>{lang === "en" ? "አማርኛ" : "English"}</button>
      <div>
        {Object.keys(LEVELS).map((name) => (
          <button
            key={name}
            onClick={() => chooseLevel(name)}
            disabled={level === name}
          >
            {name}
          </button>
        ))}
      </div>
    </>
  );
}
