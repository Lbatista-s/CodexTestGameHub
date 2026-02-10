export const SNAKE_META = {
  name: "Snake",
  hint: "Snake: arrows/WASD move.",
  board: { width: 20, height: 20, tile: 20 },
};

const STEP_MS = 140;
const DIRECTIONS = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
};
const OPPOSITE = { up: "down", down: "up", left: "right", right: "left" };

export function createSnakeState(random = Math.random) {
  const snake = [{ x: 10, y: 10 }, { x: 9, y: 10 }, { x: 8, y: 10 }];
  return {
    snake,
    direction: "right",
    pendingDirection: "right",
    food: placeFood(snake, random),
    score: 0,
    alive: true,
    paused: false,
    accumulator: 0,
  };
}

export function updateSnakeDirection(state, direction) {
  if (!DIRECTIONS[direction]) return state;
  if (OPPOSITE[direction] === state.direction) return state;
  return { ...state, pendingDirection: direction };
}

export function stepSnake(state, random = Math.random) {
  if (!state.alive || state.paused) return state;

  const move = DIRECTIONS[state.pendingDirection];
  const head = state.snake[0];
  const nextHead = { x: head.x + move.x, y: head.y + move.y };

  if (hitsWall(nextHead) || hitsSelf(nextHead, state.snake)) {
    return { ...state, alive: false };
  }

  const ate = nextHead.x === state.food.x && nextHead.y === state.food.y;
  const nextSnake = [nextHead, ...state.snake.map((cell) => ({ ...cell }))];
  if (!ate) nextSnake.pop();

  return {
    ...state,
    snake: nextSnake,
    direction: state.pendingDirection,
    food: ate ? placeFood(nextSnake, random) : state.food,
    score: ate ? state.score + 1 : state.score,
  };
}

export function tickSnake(state, delta, random = Math.random) {
  let next = { ...state, accumulator: state.accumulator + delta };
  while (next.accumulator >= STEP_MS) {
    next = stepSnake(next, random);
    next = { ...next, accumulator: next.accumulator - STEP_MS };
  }
  return next;
}

export function placeFood(snake, random = Math.random) {
  const occupied = new Set(snake.map((c) => `${c.x},${c.y}`));
  const open = [];
  for (let y = 0; y < 20; y += 1) {
    for (let x = 0; x < 20; x += 1) {
      const key = `${x},${y}`;
      if (!occupied.has(key)) open.push({ x, y });
    }
  }
  if (open.length === 0) return { x: 0, y: 0 };
  return open[Math.floor(random() * open.length)];
}

function hitsWall(cell) {
  return cell.x < 0 || cell.x >= 20 || cell.y < 0 || cell.y >= 20;
}

function hitsSelf(head, snake) {
  return snake.some((cell) => cell.x === head.x && cell.y === head.y);
}

export function drawSnake(ctx, state) {
  drawGrid(ctx, 20, 20, 20);

  ctx.fillStyle = "#2f6b5a";
  state.snake.forEach((segment, index) => {
    ctx.fillStyle = index === 0 ? "#1c1b18" : "#2f6b5a";
    ctx.fillRect(segment.x * 20 + 2, segment.y * 20 + 2, 16, 16);
  });

  ctx.fillStyle = "#b23b3b";
  ctx.fillRect(state.food.x * 20 + 4, state.food.y * 20 + 4, 12, 12);
}

function drawGrid(ctx, width, height, tile) {
  ctx.clearRect(0, 0, width * tile, height * tile);
  ctx.fillStyle = "#f1eee7";
  ctx.fillRect(0, 0, width * tile, height * tile);
  ctx.strokeStyle = "#ded9cf";
  for (let i = 0; i <= width; i += 1) {
    ctx.beginPath();
    ctx.moveTo(i * tile, 0);
    ctx.lineTo(i * tile, height * tile);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, i * tile);
    ctx.lineTo(width * tile, i * tile);
    ctx.stroke();
  }
}
