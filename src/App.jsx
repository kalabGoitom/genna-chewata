import { useEffect, useRef } from "react";

const WIDTH = 600;
const HEIGHT = 400;
const BALL_RADIUS = 10;

export default function App() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const ctx = canvasRef.current.getContext("2d");
    const ball = { x: WIDTH / 2, y: HEIGHT / 2, vx: 3, vy: 2 };
    let frameId;

    function loop() {
      // 1. update
      ball.x += ball.vx;
      ball.y += ball.vy;

      // 2. bounce
      if (ball.x - BALL_RADIUS <= 0 || ball.x + BALL_RADIUS >= WIDTH) {
        ball.vx = -ball.vx;
      }
      if (ball.y - BALL_RADIUS <= 0 || ball.y + BALL_RADIUS >= HEIGHT) {
        ball.vy = -ball.vy;
      }

      // 3. draw (the field also erases the old ball)
      ctx.fillStyle = "green";
      ctx.fillRect(0, 0, WIDTH, HEIGHT);
      ctx.fillStyle = "white";
      ctx.beginPath();
      ctx.arc(ball.x, ball.y, BALL_RADIUS, 0, Math.PI * 2);
      ctx.fill();

      // 4. ask for the next frame
      frameId = requestAnimationFrame(loop);
    }

    loop();
    return () => cancelAnimationFrame(frameId);
  }, []);

  return <canvas ref={canvasRef} width={WIDTH} height={HEIGHT} />;
}
