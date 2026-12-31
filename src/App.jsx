import { useEffect, useRef, useState } from "react";
import { fallbackLine, getLine } from "./commentary/commentator.jsx";
import {
  WIDTH,
  HEIGHT,
  BALL_RADIUS,
  PLAYER_RADIUS,
  PLAYER_SPEED,
  FRICTION,
  GOAL_HEIGHT,
  MATCH_SECONDS,
  LEVELS,
} from "./game/constants.jsx";
import { render } from "./game/render.jsx";
import { hitBall } from "./game/physics.jsx";
import { moveComputer } from "./game/opponents.jsx";
import { listenForKeys } from "./game/inputs.jsx";

export default function App({ initialLang = "en" }) {
  const [lang, setLang] = useState(initialLang);
  const langRef = useRef(initialLang);
  const canvasRef = useRef(null);
  const [score, setScore] = useState({ player: 0, computer: 0 });
  const [seconds, setSeconds] = useState(MATCH_SECONDS);
  const [matchId, setMatchId] = useState(0);
  const [comment, setComment] = useState("");

  const [level, setLevel] = useState("medium");
  const levelRef = useRef("medium");

  const keysRef = useRef({});

  useEffect(() => {
    const ctx = canvasRef.current.getContext("2d");
    const ball = { x: WIDTH / 2, y: HEIGHT / 2, vx: 0, vy: 0 };
    const player = { x: 100, y: HEIGHT / 2 };
    const computer = { x: WIDTH - 100, y: HEIGHT / 2 };
    const keys = keysRef.current;
    const stopKeys = listenForKeys(keys);

    let frameId;

    let freeUntil = 0;

    let timeLeft = MATCH_SECONDS * 1000;

    let endSaid = false;

    const seen = { x: WIDTH / 2, y: HEIGHT / 2 };
    let nextLook = 0;

    const tally = { player: 0, computer: 0 };
    let latest = 0;
    let active = true;

    let holdUntil = 0;

    async function announce(event) {
      const minor = event === "save" || event === "miss";
      if (minor && Date.now() < holdUntil) return;

      const id = ++latest;
      const lang = langRef.current;
      setComment(fallbackLine(event, lang));
      if (minor) return;

      holdUntil = Date.now() + 7000;
      const text = await getLine(event, { ...tally }, lang);
      if (text && active && id === latest) setComment(text);
    }

    function touch(who, goalX) {
      if (lastTime < freeUntil) return; // ball is escaping a corner

      const { saved, cornered } = hitBall(ball, who, goalX);
      if (saved) announce("save");
      if (cornered) freeUntil = lastTime + 400;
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

      moveComputer(computer, seen, speed, step);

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
      touch(player, 0);
      touch(computer, WIDTH);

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
      render(ctx, ball, player, computer);

      frameId = requestAnimationFrame(loop);
    }

    frameId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(frameId);
      stopKeys();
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

  function press(e) {
    keysRef.current[e.currentTarget.dataset.key] = true;
  }

  function release(e) {
    keysRef.current[e.currentTarget.dataset.key] = false;
  }

  const touchHandlers = {
    onPointerDown: press,
    onPointerUp: release,
    onPointerLeave: release,
    onPointerCancel: release,
    onContextMenu: (e) => e.preventDefault(),
  };

  const touchStyle = {
    width: 64,
    height: 64,
    fontSize: 24,
    touchAction: "none",
    userSelect: "none",
  };

  return (
    <main className="game">
      <div className="scoreboard">
        <span className="you">You {score.player}</span>
        <span className="time">{seconds}</span>
        <span className="computer">{score.computer} Computer</span>
      </div>
      <p>{result}</p>
      <p>{comment}</p>
      <div className="menu">
        <button onClick={restart}>Restart</button>
        <button onClick={toggleLang}>
          {lang === "en" ? "አማርኛ" : "English"}
        </button>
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

      <canvas ref={canvasRef} width={WIDTH} height={HEIGHT} />

      <div className="pad">
        <button data-key="ArrowUp" style={touchStyle} {...touchHandlers}>
          ▲
        </button>
        <br />
        <button data-key="ArrowLeft" style={touchStyle} {...touchHandlers}>
          ◀
        </button>
        <button data-key="ArrowDown" style={touchStyle} {...touchHandlers}>
          ▼
        </button>
        <button data-key="ArrowRight" style={touchStyle} {...touchHandlers}>
          ▶
        </button>
      </div>
    </main>
  );
}
