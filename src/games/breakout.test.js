import test from "node:test";
import assert from "node:assert/strict";
import { createBreakoutState, updateBreakoutInput, stepBreakout } from "./breakout.js";

test("breakout launches ball", () => {
  const state = createBreakoutState();
  const launched = updateBreakoutInput(state, "action", true);
  assert.equal(launched.launched, true);
  assert.notEqual(launched.ballVY, 0);
});

test("breakout paddle moves with input", () => {
  const state = createBreakoutState();
  const input = updateBreakoutInput(state, "right", true);
  const moved = stepBreakout(input, 100);
  assert.ok(moved.paddleX > state.paddleX);
});

test("breakout loses life when ball falls", () => {
  const state = {
    ...createBreakoutState(),
    launched: true,
    ballX: 200,
    ballY: 410,
    ballVX: 0,
    ballVY: 100,
  };
  const next = stepBreakout(state, 16);
  assert.equal(next.lives, 2);
  assert.equal(next.launched, false);
});
