const GRID_SIZE = 20;
const TILE = 20;
const TICK_MS = 140;

const DIRECTIONS = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
};

const OPPOSITE = {
  up: "down",
  down: "up",
  left: "right",
  right: "left",
};

function cloneCells(cells) {
  return cells.map((cell) => ({ x: cell.x, y: cell.y }));
}

export function createGameState() {
  const start = [{ x: 10, y: 10 }, { x: 9, y: 10 }, { x: 8, y: 10 }];
  return {
    snake: start,
    direction: "right",
    pendingDirection: "right",
    food: placeFood(start),
    score: 0,
    alive: true,
    paused: false,
  };
}

export function step(state) {
  if (!state.alive || state.paused) {
    return state;
  }

  const direction = state.pendingDirection;
  const head = state.snake[0];
  const move = DIRECTIONS[direction];
  const nextHead = { x: head.x + move.x, y: head.y + move.y };

  if (hitsWall(nextHead) || hitsSelf(nextHead, state.snake)) {
    return { ...state, alive: false };
  }

  const ateFood = nextHead.x === state.food.x && nextHead.y === state.food.y;
  const nextSnake = [nextHead, ...cloneCells(state.snake)];
  if (!ateFood) {
    nextSnake.pop();
  }

  return {
    ...state,
    snake: nextSnake,
    direction,
    food: ateFood ? placeFood(nextSnake) : state.food,
    score: ateFood ? state.score + 1 : state.score,
  };
}

export function updateDirection(state, nextDirection) {
  if (!DIRECTIONS[nextDirection]) {
    return state;
  }
  if (OPPOSITE[nextDirection] === state.direction) {
    return state;
  }
  return { ...state, pendingDirection: nextDirection };
}

export function togglePause(state) {
  return { ...state, paused: !state.paused };
}

export function restart() {
  return createGameState();
}

export function placeFood(snake) {
  const occupied = new Set(snake.map((cell) => `${cell.x},${cell.y}`));
  const open = [];
  for (let y = 0; y < GRID_SIZE; y += 1) {
    for (let x = 0; x < GRID_SIZE; x += 1) {
      const key = `${x},${y}`;
      if (!occupied.has(key)) {
        open.push({ x, y });
      }
    }
  }
  if (open.length === 0) {
    return { x: 0, y: 0 };
  }
  const index = Math.floor(Math.random() * open.length);
  return open[index];
}

function hitsWall(cell) {
  return cell.x < 0 || cell.x >= GRID_SIZE || cell.y < 0 || cell.y >= GRID_SIZE;
}

function hitsSelf(head, snake) {
  return snake.some((cell) => cell.x === head.x && cell.y === head.y);
}

function draw(ctx, state) {
  ctx.clearRect(0, 0, GRID_SIZE * TILE, GRID_SIZE * TILE);

  ctx.fillStyle = "#f1eee7";
  ctx.fillRect(0, 0, GRID_SIZE * TILE, GRID_SIZE * TILE);

  ctx.strokeStyle = "#ded9cf";
  for (let i = 0; i <= GRID_SIZE; i += 1) {
    ctx.beginPath();
    ctx.moveTo(i * TILE, 0);
    ctx.lineTo(i * TILE, GRID_SIZE * TILE);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, i * TILE);
    ctx.lineTo(GRID_SIZE * TILE, i * TILE);
    ctx.stroke();
  }

  ctx.fillStyle = "#3b6b5b";
  state.snake.forEach((segment, idx) => {
    ctx.fillStyle = idx === 0 ? "#1c1b18" : "#3b6b5b";
    ctx.fillRect(segment.x * TILE + 2, segment.y * TILE + 2, TILE - 4, TILE - 4);
  });

  ctx.fillStyle = "#b23b3b";
  ctx.fillRect(state.food.x * TILE + 4, state.food.y * TILE + 4, TILE - 8, TILE - 8);
}

const canvas = document.getElementById("board");
const ctx = canvas.getContext("2d");
const scoreEl = document.getElementById("score");
const overlay = document.getElementById("overlay");
const restartBtn = document.getElementById("restart");
const pauseBtn = document.getElementById("pause");
const dpad = document.querySelector(".dpad");

let state = createGameState();
let lastTick = performance.now();
let accumulator = 0;

function setOverlay(message) {
  if (message) {
    overlay.textContent = message;
    overlay.classList.add("show");
  } else {
    overlay.textContent = "";
    overlay.classList.remove("show");
  }
}

function updateUI() {
  scoreEl.textContent = String(state.score);
  pauseBtn.textContent = state.paused ? "Resume" : "Pause";
  if (!state.alive) {
    setOverlay("Game over. Press Restart.");
  } else if (state.paused) {
    setOverlay("Paused");
  } else {
    setOverlay("");
  }
}

function tick(now) {
  const delta = now - lastTick;
  lastTick = now;
  accumulator += delta;

  while (accumulator >= TICK_MS) {
    state = step(state);
    accumulator -= TICK_MS;
  }

  draw(ctx, state);
  updateUI();
  requestAnimationFrame(tick);
}

function handleKey(event) {
  const key = event.key.toLowerCase();
  const map = {
    arrowup: "up",
    arrowdown: "down",
    arrowleft: "left",
    arrowright: "right",
    w: "up",
    s: "down",
    a: "left",
    d: "right",
  };
  if (map[key]) {
    event.preventDefault();
    state = updateDirection(state, map[key]);
  }
  if (key === " ") {
    event.preventDefault();
    state = togglePause(state);
  }
}

restartBtn.addEventListener("click", () => {
  state = restart();
});

pauseBtn.addEventListener("click", () => {
  state = togglePause(state);
});

if (dpad) {
  dpad.addEventListener("click", (event) => {
    const target = event.target.closest("button[data-dir]");
    if (!target) return;
    const dir = target.dataset.dir;
    state = updateDirection(state, dir);
  });
}

window.addEventListener("keydown", handleKey, { passive: false });

requestAnimationFrame(tick);
