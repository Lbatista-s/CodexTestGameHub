export const BREAKOUT_META = {
  name: "Breakout",
  hint: "Breakout: left/right move paddle, up or action launches ball.",
  board: { width: 400, height: 400, tile: 1 },
};

const WIDTH = 400;
const HEIGHT = 400;
const PADDLE_W = 80;
const PADDLE_H = 12;
const BALL_R = 6;
const BRICK_ROWS = 5;
const BRICK_COLS = 8;
const BRICK_W = 43;
const BRICK_H = 16;
const BRICK_GAP = 5;
const PADDLE_SPEED = 280;

export function createBreakoutState() {
  const bricks = [];
  for (let row = 0; row < BRICK_ROWS; row += 1) {
    for (let col = 0; col < BRICK_COLS; col += 1) {
      bricks.push({
        x: 16 + col * (BRICK_W + BRICK_GAP),
        y: 36 + row * (BRICK_H + BRICK_GAP),
        alive: true,
      });
    }
  }
  return {
    paddleX: WIDTH / 2 - PADDLE_W / 2,
    ballX: WIDTH / 2,
    ballY: HEIGHT - 40,
    ballVX: 0,
    ballVY: 0,
    score: 0,
    lives: 3,
    launched: false,
    paused: false,
    alive: true,
    bricks,
    input: { left: false, right: false },
  };
}

export function updateBreakoutInput(state, action, pressed) {
  if (action === "left" || action === "right") {
    return { ...state, input: { ...state.input, [action]: pressed } };
  }
  if ((action === "up" || action === "action") && pressed && !state.launched) {
    return { ...state, launched: true, ballVX: 140, ballVY: -180 };
  }
  return state;
}

export function stepBreakout(state, delta) {
  if (!state.alive || state.paused) return state;

  let next = { ...state };
  const dir = (next.input.right ? 1 : 0) - (next.input.left ? 1 : 0);
  next.paddleX += dir * PADDLE_SPEED * (delta / 1000);
  next.paddleX = Math.max(0, Math.min(WIDTH - PADDLE_W, next.paddleX));

  if (!next.launched) {
    next.ballX = next.paddleX + PADDLE_W / 2;
    next.ballY = HEIGHT - 40;
    return next;
  }

  next.ballX += next.ballVX * (delta / 1000);
  next.ballY += next.ballVY * (delta / 1000);

  if (next.ballX <= BALL_R || next.ballX >= WIDTH - BALL_R) {
    next.ballVX *= -1;
    next.ballX = Math.max(BALL_R, Math.min(WIDTH - BALL_R, next.ballX));
  }
  if (next.ballY <= BALL_R) {
    next.ballVY *= -1;
    next.ballY = BALL_R;
  }

  const paddleY = HEIGHT - 24;
  if (
    next.ballY + BALL_R >= paddleY &&
    next.ballY - BALL_R <= paddleY + PADDLE_H &&
    next.ballX >= next.paddleX &&
    next.ballX <= next.paddleX + PADDLE_W &&
    next.ballVY > 0
  ) {
    const centerOffset = (next.ballX - (next.paddleX + PADDLE_W / 2)) / (PADDLE_W / 2);
    next.ballVX = centerOffset * 220;
    next.ballVY = -Math.abs(next.ballVY);
    next.ballY = paddleY - BALL_R;
  }

  let scoreDelta = 0;
  const bricks = next.bricks.map((brick) => {
    if (!brick.alive) return brick;
    if (
      next.ballX + BALL_R >= brick.x &&
      next.ballX - BALL_R <= brick.x + BRICK_W &&
      next.ballY + BALL_R >= brick.y &&
      next.ballY - BALL_R <= brick.y + BRICK_H
    ) {
      scoreDelta += 10;
      next.ballVY *= -1;
      return { ...brick, alive: false };
    }
    return brick;
  });

  next.bricks = bricks;
  next.score += scoreDelta;

  if (next.ballY > HEIGHT + BALL_R) {
    next.lives -= 1;
    next.launched = false;
    next.ballVX = 0;
    next.ballVY = 0;
    if (next.lives <= 0) {
      next.alive = false;
    }
  }

  if (next.bricks.every((brick) => !brick.alive)) {
    next.alive = false;
  }

  return next;
}

export function drawBreakout(ctx, state) {
  ctx.clearRect(0, 0, WIDTH, HEIGHT);
  ctx.fillStyle = "#f1eee7";
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  ctx.fillStyle = "#b7a97a";
  state.bricks.forEach((brick) => {
    if (!brick.alive) return;
    ctx.fillRect(brick.x, brick.y, BRICK_W, BRICK_H);
  });

  ctx.fillStyle = "#1c1b18";
  ctx.fillRect(state.paddleX, HEIGHT - 24, PADDLE_W, PADDLE_H);

  ctx.beginPath();
  ctx.fillStyle = "#b23b3b";
  ctx.arc(state.ballX, state.ballY, BALL_R, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#6b665c";
  ctx.font = '14px Georgia';
  ctx.fillText(`Lives: ${state.lives}`, 10, 16);
}
