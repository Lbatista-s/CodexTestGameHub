import test from "node:test";
import assert from "node:assert/strict";
import { createSnakeState, stepSnake, updateSnakeDirection, placeFood } from "./snake.js";

test("snake moves forward", () => {
  const state = createSnakeState(() => 0);
  const next = stepSnake(state, () => 0);
  assert.equal(next.snake[0].x, 11);
  assert.equal(next.snake[0].y, 10);
});

test("snake grows and scores on food", () => {
  const state = {
    ...createSnakeState(() => 0),
    snake: [{ x: 1, y: 1 }, { x: 0, y: 1 }],
    food: { x: 2, y: 1 },
  };
  const next = stepSnake(state, () => 0.8);
  assert.equal(next.snake.length, 3);
  assert.equal(next.score, 1);
});

test("snake dies on wall collision", () => {
  const state = {
    ...createSnakeState(() => 0),
    snake: [{ x: 19, y: 0 }, { x: 18, y: 0 }],
  };
  const next = stepSnake(state, () => 0);
  assert.equal(next.alive, false);
});

test("snake cannot reverse", () => {
  const state = createSnakeState(() => 0);
  const next = updateSnakeDirection(state, "left");
  assert.equal(next.pendingDirection, "right");
});

test("food does not spawn on snake", () => {
  const snake = [{ x: 0, y: 0 }, { x: 1, y: 0 }];
  const food = placeFood(snake, () => 0);
  assert.notDeepEqual(food, { x: 0, y: 0 });
  assert.notDeepEqual(food, { x: 1, y: 0 });
});
