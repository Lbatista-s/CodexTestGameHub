export const TETRIS_META = {
  name: "Tetris",
  hint: "Tetris: left/right move, up/action rotate, down soft drop.",
  board: { width: 10, height: 20, tile: 20 },
};

const WIDTH = 10;
const HEIGHT = 20;
const DROP_MS = 500;

const PIECES = [
  [[1, 1, 1, 1]],
  [[1, 1], [1, 1]],
  [[0, 1, 0], [1, 1, 1]],
  [[1, 0, 0], [1, 1, 1]],
  [[0, 0, 1], [1, 1, 1]],
  [[1, 1, 0], [0, 1, 1]],
  [[0, 1, 1], [1, 1, 0]],
];

export function createTetrisState(random = Math.random) {
  const piece = spawnPiece(random);
  return {
    board: Array.from({ length: HEIGHT }, () => Array(WIDTH).fill(0)),
    current: piece,
    next: spawnPiece(random),
    score: 0,
    paused: false,
    alive: true,
    accumulator: 0,
  };
}

export function stepTetris(state, delta, random = Math.random) {
  if (!state.alive || state.paused) return state;
  let next = { ...state, accumulator: state.accumulator + delta };
  while (next.accumulator >= DROP_MS) {
    next = advanceDown(next, random);
    next = { ...next, accumulator: next.accumulator - DROP_MS };
  }
  return next;
}

export function handleTetrisAction(state, action, random = Math.random) {
  if (!state.alive) return state;
  if (action === "left") return tryMove(state, -1, 0);
  if (action === "right") return tryMove(state, 1, 0);
  if (action === "down") return advanceDown(state, random);
  if (action === "up" || action === "action") return tryRotate(state);
  return state;
}

function advanceDown(state, random) {
  const moved = tryMove(state, 0, 1);
  if (moved !== state) return moved;

  const merged = mergePiece(state.board, state.current);
  const { board, cleared } = clearLines(merged);
  const nextCurrent = state.next;
  const spawned = {
    ...state,
    board,
    score: state.score + cleared * 100,
    current: nextCurrent,
    next: spawnPiece(random),
  };
  if (collides(spawned.board, spawned.current)) {
    return { ...spawned, alive: false };
  }
  return spawned;
}

function tryMove(state, dx, dy) {
  const moved = {
    ...state,
    current: { ...state.current, x: state.current.x + dx, y: state.current.y + dy },
  };
  if (collides(state.board, moved.current)) return state;
  return moved;
}

function tryRotate(state) {
  const rotated = {
    ...state,
    current: { ...state.current, shape: rotate(state.current.shape) },
  };
  if (collides(state.board, rotated.current)) return state;
  return rotated;
}

function spawnPiece(random) {
  const shape = PIECES[Math.floor(random() * PIECES.length)].map((row) => [...row]);
  return {
    shape,
    x: Math.floor((WIDTH - shape[0].length) / 2),
    y: 0,
  };
}

function collides(board, piece) {
  for (let py = 0; py < piece.shape.length; py += 1) {
    for (let px = 0; px < piece.shape[py].length; px += 1) {
      if (!piece.shape[py][px]) continue;
      const x = piece.x + px;
      const y = piece.y + py;
      if (x < 0 || x >= WIDTH || y >= HEIGHT) return true;
      if (y >= 0 && board[y][x]) return true;
    }
  }
  return false;
}

function mergePiece(board, piece) {
  const next = board.map((row) => [...row]);
  for (let py = 0; py < piece.shape.length; py += 1) {
    for (let px = 0; px < piece.shape[py].length; px += 1) {
      if (!piece.shape[py][px]) continue;
      const x = piece.x + px;
      const y = piece.y + py;
      if (y >= 0) next[y][x] = 1;
    }
  }
  return next;
}

function clearLines(board) {
  const keep = board.filter((row) => row.some((cell) => cell === 0));
  const cleared = HEIGHT - keep.length;
  while (keep.length < HEIGHT) keep.unshift(Array(WIDTH).fill(0));
  return { board: keep, cleared };
}

function rotate(shape) {
  const h = shape.length;
  const w = shape[0].length;
  const out = Array.from({ length: w }, () => Array(h).fill(0));
  for (let y = 0; y < h; y += 1) {
    for (let x = 0; x < w; x += 1) {
      out[x][h - 1 - y] = shape[y][x];
    }
  }
  return out;
}

export function drawTetris(ctx, state) {
  ctx.clearRect(0, 0, 400, 400);
  ctx.fillStyle = "#f1eee7";
  ctx.fillRect(0, 0, 400, 400);

  const tile = 20;
  drawBoard(ctx, state.board, tile, "#a18f69");
  drawPiece(ctx, state.current, tile, "#1c1b18");

  ctx.strokeStyle = "#ded9cf";
  for (let x = 0; x <= WIDTH; x += 1) {
    ctx.beginPath();
    ctx.moveTo(x * tile, 0);
    ctx.lineTo(x * tile, HEIGHT * tile);
    ctx.stroke();
  }
  for (let y = 0; y <= HEIGHT; y += 1) {
    ctx.beginPath();
    ctx.moveTo(0, y * tile);
    ctx.lineTo(WIDTH * tile, y * tile);
    ctx.stroke();
  }
}

function drawBoard(ctx, board, tile, color) {
  ctx.fillStyle = color;
  for (let y = 0; y < board.length; y += 1) {
    for (let x = 0; x < board[y].length; x += 1) {
      if (!board[y][x]) continue;
      ctx.fillRect(x * tile + 2, y * tile + 2, tile - 4, tile - 4);
    }
  }
}

function drawPiece(ctx, piece, tile, color) {
  ctx.fillStyle = color;
  for (let y = 0; y < piece.shape.length; y += 1) {
    for (let x = 0; x < piece.shape[y].length; x += 1) {
      if (!piece.shape[y][x]) continue;
      ctx.fillRect((piece.x + x) * tile + 2, (piece.y + y) * tile + 2, tile - 4, tile - 4);
    }
  }
}
