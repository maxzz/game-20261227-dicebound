import test from "node:test";
import assert from "node:assert/strict";
import {
  setup,
  applyAction,
  validateAction,
  viewFor,
  isGameOver,
} from "../dist/game.js";
const start = () =>
  applyAction(setup(["alice"]), "alice", {
    type: "start",
    builds: [0, 0, 0, 0],
  });
const moves = [
  { ability: 3, die: 0, target: 0 },
  { ability: 1, die: 1, target: 0 },
];
test("deterministic, immutable rules", () => {
  const s = start(),
    before = JSON.stringify(s);
  assert.deepEqual(
    applyAction(s, "alice", { type: "commit", moves }),
    applyAction(s, "alice", { type: "commit", moves }),
  );
  assert.equal(JSON.stringify(s), before);
});
test("reject malformed, duplicate, out-of-range, and unauthorized actions", () => {
  const s = start();
  for (const action of [
    { type: "commit", moves: [null, null] },
    { type: "commit", moves: [moves[0], moves[0]] },
    { type: "commit", moves: [{ ability: 99, die: 0, target: 0 }, moves[1]] },
    { type: "focus", discard: 99 },
  ])
    assert.equal(validateAction(s, "alice", action).ok, false);
  assert.equal(validateAction(s, "other", { type: "commit", moves }).ok, false);
});
test("hide deck order and random seed", () => {
  const view = viewFor(start(), "alice");
  assert.equal("seed" in view, false);
  assert.equal("deck" in view, false);
  assert.deepEqual(view.revealed, []);
});
test("Bloodletting followed by Transfusion transfers status", () => {
  let s = start();
  s.active = 2;
  s.heroes[2].dice = [2, 1];
  s = applyAction(s, "alice", {
    type: "commit",
    moves: [
      { ability: 0, die: 0, target: 2 },
      { ability: 1, die: 1, target: 2 },
    ],
  });
  assert.equal(s.boss.bleed, 5);
  assert.equal(s.heroes[2].bleed, 0);
});
test("Focus discards precisely one die", () => {
  const s = start();
  s.heroes[0].dice = [12, 7, 1];
  assert.deepEqual(
    applyAction(s, "alice", { type: "focus", discard: 1 }).heroes[0].dice,
    [12, 1],
  );
});
test("discard removal persists", () => {
  let s = start();
  s.active = 3;
  s.discard = [4];
  s.deck = s.deck.filter((x) => x !== 4);
  s = applyAction(s, "alice", {
    type: "commit",
    moves: [
      { ability: 1, die: 0, target: 3, card: 4 },
      { ability: 0, die: 1, target: 3 },
    ],
  });
  assert.ok(s.removed.includes(4));
  assert.ok(!s.deck.includes(4));
});
test("reference route wins and bounds HP", () => {
  let s = start(),
    steps = 0;
  while (!isGameOver(s).over && steps++ < 100) {
    if (s.phase === "aftermath") {
      s = applyAction(s, "alice", { type: "next" });
      continue;
    }
    if (s.heroes[s.active].dice.length === 3) {
      s = applyAction(s, "alice", { type: "focus", discard: 2 });
      continue;
    }
    const plan = [
        [3, 1],
        [0, 3],
        [0, 1],
        [0, 3],
      ][s.active],
      target = s.heroes.findIndex((h) => h.hp > 0);
    const action = {
      type: "commit",
      moves: plan.map((ability, die) => ({ ability, die, target })),
    };
    assert.ok(validateAction(s, "alice", action).ok);
    s = applyAction(s, "alice", action);
    s.heroes.forEach((h) => assert.ok(h.hp >= 0 && h.hp <= h.max));
  }
  assert.equal(s.boss.hp, 0);
  assert.ok(isGameOver(s).over);
});
test("defeat and treatment limits", () => {
  let s = start();
  s.heroes.forEach((h) => (h.hp = 0));
  assert.ok(isGameOver(s).over);
  s = start();
  s.supplies = 0;
  assert.equal(
    validateAction(s, "alice", { type: "treat", target: 0 }).ok,
    false,
  );
});
