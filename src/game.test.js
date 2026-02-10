import {
  createGameState,
  step,
  updateDirection,
  placeFood,
} from "./game.js";

function withSnake(cells) {
  return {
    snake: cells,
    direction: "right",
    pendingDirection: "right",
    food: { x: 0, y: 0 },
    score: 0,
    alive: true,
    paused: false,
  };
}

function assert(condition, message) {
  if (!condition) {
    throw new Error(message || "Assertion failed");
  }
}

(function testStepMovesForward() {
  const state = createGameState();
  const next = step(state);
  assert(next.snake[0].x === 11, "Snake should move right");
})();

(function testGrowthOnFood() {
  const state = withSnake([{ x: 1, y: 1 }, { x: 0, y: 1 }]);
  state.food = { x: 2, y: 1 };
  const next = step(state);
  assert(next.snake.length === 3, "Snake should grow when eating food");
  assert(next.score === 1, "Score should increment when eating food");
})();

(function testWallCollision() {
  const state = withSnake([{ x: 19, y: 0 }, { x: 18, y: 0 }]);
  const next = step(state);
  assert(!next.alive, "Snake should die on wall collision");
})();

(function testSelfCollision() {
  const state = withSnake([
    { x: 2, y: 2 },
    { x: 1, y: 2 },
    { x: 1, y: 1 },
    { x: 2, y: 1 },
  ]);
  state.pendingDirection = "down";
  const next = step(state);
  assert(!next.alive, "Snake should die on self collision");
})();

(function testNoReverseDirection() {
  const state = createGameState();
  const next = updateDirection(state, "left");
  assert(next.pendingDirection === "right", "Snake cannot reverse direction");
})();

(function testFoodPlacementAvoidsSnake() {
  const snake = [{ x: 0, y: 0 }, { x: 1, y: 0 }];
  const food = placeFood(snake);
  assert(!(food.x === 0 && food.y === 0), "Food should not spawn on snake");
  assert(!(food.x === 1 && food.y === 0), "Food should not spawn on snake");
})();

console.log("Snake logic tests passed");
