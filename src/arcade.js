import {
  createSnakeState,
  drawSnake,
  stepSnake,
  tickSnake,
  updateSnakeDirection,
  SNAKE_META,
} from "./games/snake.js";
import {
  createBreakoutState,
  drawBreakout,
  stepBreakout,
  updateBreakoutInput,
  BREAKOUT_META,
} from "./games/breakout.js";
import {
  createTetrisState,
  drawTetris,
  stepTetris,
  handleTetrisAction,
  TETRIS_META,
} from "./games/tetris.js";

const canvas = document.getElementById("board");
const ctx = canvas.getContext("2d");
const scoreEl = document.getElementById("score");
const overlay = document.getElementById("overlay");
const restartBtn = document.getElementById("restart");
const pauseBtn = document.getElementById("pause");
const hintEl = document.getElementById("hint");
const tabs = Array.from(document.querySelectorAll(".tab"));
const dpad = document.querySelector(".dpad");

const games = {
  snake: {
    meta: SNAKE_META,
    create: () => createSnakeState(),
    step: (state, delta) => tickSnake(state, delta),
    draw: drawSnake,
    score: (state) => state.score,
    dead: (state) => !state.alive,
    action: (state, action, pressed) => {
      if (!pressed) return state;
      return updateSnakeDirection(state, action);
    },
    overlay: (state) => (state.alive ? "" : "Game over. Press Restart."),
  },
  breakout: {
    meta: BREAKOUT_META,
    create: () => createBreakoutState(),
    step: (state, delta) => stepBreakout(state, delta),
    draw: drawBreakout,
    score: (state) => state.score,
    dead: (state) => !state.alive,
    action: (state, action, pressed) => updateBreakoutInput(state, action, pressed),
    overlay: (state) => {
      if (state.alive) return "";
      return state.bricks.every((b) => !b.alive) ? "You cleared all bricks." : "Game over. Press Restart.";
    },
  },
  tetris: {
    meta: TETRIS_META,
    create: () => createTetrisState(),
    step: (state, delta) => stepTetris(state, delta),
    draw: drawTetris,
    score: (state) => state.score,
    dead: (state) => !state.alive,
    action: (state, action, pressed) => (pressed ? handleTetrisAction(state, action) : state),
    overlay: (state) => (state.alive ? "" : "Top out. Press Restart."),
  },
};

let currentGame = "snake";
let state = games[currentGame].create();
let paused = false;
let lastTick = performance.now();

function setCanvasSize(meta) {
  const width = meta.board.width * meta.board.tile;
  const height = meta.board.height * meta.board.tile;
  canvas.width = width;
  canvas.height = height;
}

function setOverlay(message) {
  if (message) {
    overlay.textContent = message;
    overlay.classList.add("show");
  } else {
    overlay.textContent = "";
    overlay.classList.remove("show");
  }
}

function renderUI() {
  const game = games[currentGame];
  scoreEl.textContent = String(game.score(state));
  hintEl.textContent = game.meta.hint;
  pauseBtn.textContent = paused ? "Resume" : "Pause";
  const deadMessage = game.overlay(state);
  setOverlay(paused && !deadMessage ? "Paused" : deadMessage);
}

function switchGame(key) {
  if (!games[key]) return;
  currentGame = key;
  state = games[key].create();
  paused = false;
  tabs.forEach((tab) => tab.classList.toggle("active", tab.dataset.game === key));
  setCanvasSize(games[key].meta);
}

function restart() {
  state = games[currentGame].create();
  paused = false;
}

function animate(now) {
  const delta = Math.min(40, now - lastTick);
  lastTick = now;
  const game = games[currentGame];

  if (!paused && !game.dead(state)) {
    state = game.step(state, delta);
  }

  game.draw(ctx, state);
  renderUI();
  requestAnimationFrame(animate);
}

function mapKeyToAction(key) {
  const normalized = key.toLowerCase();
  const map = {
    arrowup: "up",
    w: "up",
    arrowdown: "down",
    s: "down",
    arrowleft: "left",
    a: "left",
    arrowright: "right",
    d: "right",
    e: "action",
    enter: "action",
  };
  return map[normalized] || null;
}

window.addEventListener("keydown", (event) => {
  if (event.key === " ") {
    event.preventDefault();
    paused = !paused;
    return;
  }

  const action = mapKeyToAction(event.key);
  if (!action) return;
  event.preventDefault();
  state = games[currentGame].action(state, action, true);
});

window.addEventListener("keyup", (event) => {
  const action = mapKeyToAction(event.key);
  if (!action) return;
  state = games[currentGame].action(state, action, false);
});

tabs.forEach((tab) => {
  tab.addEventListener("click", () => switchGame(tab.dataset.game));
});

restartBtn.addEventListener("click", restart);
pauseBtn.addEventListener("click", () => {
  paused = !paused;
});

if (dpad) {
  dpad.addEventListener("click", (event) => {
    const btn = event.target.closest("button[data-action]");
    if (!btn) return;
    state = games[currentGame].action(state, btn.dataset.action, true);
  });
}

setCanvasSize(games[currentGame].meta);
state = createSnakeState();
requestAnimationFrame(animate);
