import test from "node:test";
import assert from "node:assert/strict";
import { createTetrisState, handleTetrisAction, stepTetris } from "./tetris.js";

test("tetris moves piece left", () => {
  const state = createTetrisState(() => 0);
  const next = handleTetrisAction(state, "left", () => 0);
  assert.equal(next.current.x, state.current.x - 1);
});

test("tetris rotates piece", () => {
  const state = createTetrisState(() => 0);
  const rotated = handleTetrisAction(state, "up", () => 0);
  assert.notDeepEqual(rotated.current.shape, state.current.shape);
});

test("tetris clears line and scores", () => {
  const base = createTetrisState(() => 0);
  const board = Array.from({ length: 20 }, () => Array(10).fill(0));
  board[19] = [1, 1, 1, 1, 1, 1, 1, 1, 0, 0];
  const state = {
    ...base,
    board,
    current: { shape: [[1, 1], [1, 1]], x: 8, y: 18 },
    next: { shape: [[1, 1], [1, 1]], x: 4, y: 0 },
    accumulator: 0,
  };

  const next = stepTetris(state, 500, () => 0);
  assert.equal(next.score, 100);
});
