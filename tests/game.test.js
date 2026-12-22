const test = require("node:test"),
  assert = require("node:assert/strict");
const A = require("../game");
function match(map = 0) {
  const s = A.start(map);
  s.phase = "play";
  return s;
}
function advance(s, n, input = {}) {
  for (let i = 0; i < n; i++) A.tick(s, [input, {}]);
}
function shot(s, x, y, vx = 180, kind = 1) {
  s.bullets.push({
    x,
    y,
    vx,
    vy: 0,
    owner: 0,
    kind,
    g: 0,
    radius: A.guns[kind].radius,
    remaining: A.guns[kind].range,
    precise: 0,
    group: ++s.shot,
    life: 2,
  });
}
test("two shots, immunity, round rotation and best of five", () => {
  const s = match();
  for (let k = 0; k < 3; k++) {
    const q = s.players[1];
    shot(s, q.x - 5, q.y);
    advance(s, 1);
    assert.equal(q.hp, 1);
    shot(s, q.x - 5, q.y);
    advance(s, 1);
    assert.equal(q.hp, 1);
    advance(s, 30);
    shot(s, q.x - 5, q.y);
    advance(s, 1);
    assert.equal(s.phase, "result");
    assert.equal(s.players[0].score, k + 1);
    advance(s, 102);
    if (k < 2) {
      assert.equal(s.map, k + 1);
      assert.equal(s.phase, "draft");
      assert.equal(A.choose(s, 1, -1), true);
      assert.equal(A.choose(s, 1, -1), false);
      A.choose(s, 0, 0);
      A.choose(s, 1, 0);
      advance(s, 125);
    }
  }
  assert.equal(s.phase, "over");
});
test("directional parry transfers ownership and protects the defender", () => {
  const s = match(),
    p = s.players[1];
  shot(s, p.x - 10, p.y);
  A.tick(s, [{}, { parry: true, mx: 0, my: p.y }]);
  assert.equal(p.hp, 2);
  assert.ok(s.bullets[0].vx < 0);
  assert.equal(s.bullets[0].owner, 1);
});
test("gravity, automatic reload and a timed mortar blast", () => {
  const s = match(),
    p = s.players[0];
  p.bag = [A.weapon(3)];
  s.grid.fill(0, 0, 102 * A.W);
  advance(s, 1, { mx: 150, my: 4, fire: true });
  assert.ok(p.bag[0].load > 0);
  const vy = s.bullets[0].vy;
  advance(s, 20);
  assert.ok(s.bullets[0].vy > vy);
  advance(s, 47);
  assert.ok(s.events.some((e) => e.type === "blast"));
  advance(s, 60);
  assert.equal(p.bag[0].ammo, 1);
});
test("a shot breaks the core and stops before reaching the opponent", () => {
  const s = match(),
    p = s.players[0],
    q = s.players[1];
  assert.equal(A.build(s, p, 225, p.y), true);
  const b = s.blocks[0];
  q.x = 90;
  q.y = b.y + b.h / 2;
  shot(s, b.x - 3, q.y);
  advance(s, 11);
  assert.equal(s.blocks.length, 0);
  assert.equal(q.hp, 2);
  assert.equal(s.bullets.length, 0);
  assert.deepEqual(A.unpack(A.runs(s.grid)), s.grid);
});
test("both spawns support wall placement in each arena", () => {
  for (let map = 0; map < 3; map++) {
    const s = match(map);
    for (const p of s.players) assert.ok(A.plan(s, p, 128, p.y).ok);
  }
});
test("falling through a cut, air jump, rescue bridge and instant ring out", () => {
  const s = match(),
    p = s.players[0];
  advance(s, 1, { jump: true });
  advance(s, 12);
  const y = p.y;
  advance(s, 1, { jump: true });
  assert.equal(p.air, 0);
  assert.ok(p.y < y);
  p.x = 130;
  p.y = 107;
  p.vy = 40;
  assert.ok(A.build(s, p, 130, 121));
  advance(s, 24);
  assert.equal(p.ground, true);
  p.y = 149;
  p.inv = 0.42;
  advance(s, 1);
  assert.equal(p.hp, 0);
  assert.equal(s.reason, "낙사");
});
test("pins require two shots; a bridge catches spikes until its core breaks", () => {
  const s = match(1),
    p = s.players[0];
  p.x = 128;
  p.y = 95;
  assert.ok(A.build(s, p, 128, 74));
  shot(s, 112, 32);
  advance(s, 15);
  assert.equal(s.spike.state, "held");
  shot(s, 136, 32);
  advance(s, 75);
  assert.equal(s.spike.state, "rest");
  assert.equal(s.spike.y + 10, 72);
  shot(s, 128, 84);
  Object.assign(s.bullets.at(-1), { vx: 0, vy: -180 });
  advance(s, 45);
  assert.equal(s.blocks.length, 0);
  assert.equal(p.hp, 1);
  assert.equal(p.reason, "낙하 가시");
});
test("cart stops at a wall and continues after another activation", () => {
  const s = match(2),
    p = s.players[0];
  p.x = 132;
  p.y = 94;
  assert.ok(A.build(s, p, 180, 94));
  p.x = 30;
  shot(s, 135, 90);
  advance(s, 28);
  const x = s.cart.x;
  assert.ok(x > 115);
  assert.equal(s.cart.left, 0);
  const b = s.blocks[0];
  shot(s, b.x - 3, b.y + b.h / 2);
  advance(s, 20);
  shot(s, x + 21, 90);
  advance(s, 12);
  assert.ok(s.cart.x > x);
});
test("three choices, two independent slots, no accidental replacement", () => {
  const s = A.start(),
    p = s.players[0];
  assert.equal(p.cards.length, 3);
  A.choose(s, 0, 1);
  assert.equal(p.bag.length, 2);
  A.choose(s, 1, 0);
  advance(s, 125);
  s.players[1].y = 150;
  advance(s, 103);
  assert.equal(s.phase, "draft");
  const next = p.cards[1].gun;
  assert.ok(!p.bag.some((w) => w.id === next));
  const kept = p.bag[1];
  assert.equal(A.choose(s, 0, 1), false);
  assert.ok(A.choose(s, 0, 1, 0));
  assert.equal(p.bag[1], kept);
  assert.equal(p.bag[0].id, next);
});
test("neutral bot matches end and all terrain snapshots round trip", () => {
  let seed = 17;
  const previous = Math.random;
  Math.random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  try {
    for (let m = 0; m < 3; m++) {
      const s = A.start(m, true);
      for (let t = 0; t < 30000 && s.phase !== "over"; t++) {
        A.tick(s, [{}]);
        if (t % 90 === 0) assert.deepEqual(A.unpack(A.runs(s.grid)), s.grid);
      }
      assert.equal(s.phase, "over");
    }
  } finally {
    Math.random = previous;
  }
});
test("single mode forces a different gun and retains the passive after a round", () => {
  const s = A.start(0, false, true),
    p = s.players[0];
  for (let id = 0; id <= 1; id++) {
    assert.ok(A.choose(s, id, 0));
    assert.equal(s.players[id].stage, "passive");
    assert.ok(A.choose(s, id, id ? 0 : 2));
  }
  assert.equal(p.air, 2);
  advance(s, 125);
  advance(s, 1, { jump: true });
  advance(s, 4);
  advance(s, 1, { jump: true });
  advance(s, 4);
  advance(s, 1, { jump: true });
  assert.equal(p.air, 0);
  s.players[1].y = 150;
  advance(s, 103);
  assert.equal(s.phase, "draft");
  assert.ok(p.cards.every((c) => c.gun !== 0));
  A.choose(s, 0, 0);
  assert.equal(p.bag.length, 1);
  assert.equal(p.bag[0].id, 1);
  assert.ok(!p.cards.some((c) => c.skill === 2));
  A.choose(s, 0, 0);
  assert.ok(p.skills.includes(2));
  assert.equal(p.air, 2);
});
test("single mode timeout makes both choices; all guns inherit ammo/reload", () => {
  for (const id of [0, 1, 2, 3]) {
    const s = A.start(0, false, true);
    const p = s.players[0];
    p.cards[0].gun = id;
    p.skills = [1];
    s.time = 0.001;
    advance(s, 1);
    assert.equal(s.phase, "ready");
    assert.equal(p.bag[0].ammo, A.guns[id].mag + 1);
    assert.equal(A.stats(p.bag[0]).reload, A.guns[id].reload * 0.8);
  }
});
test("each gun stops at first impact, cuts a circle, and cannot damage through cover", () => {
  for (const id of [0, 1, 2, 3]) {
    const s = match(),
      p = s.players[1];
    p.x = 67;
    p.y = 98;
    for (let j = 76; j < 102; j++) s.grid.fill(1, j * A.W + 60, j * A.W + 62);
    shot(s, 50, 98, 720, id);
    advance(s, 1);
    assert.equal(s.bullets.length, 0);
    assert.equal(p.hp, 2, "cover " + id);
    const hit = s.events.find((e) => e.type === "blast");
    assert.ok(hit && hit.x >= 60 && hit.x < 61);
    for (let y = 77; y < 102; y++) {
      const expected =
        (60.5 - hit.x) ** 2 + (y + 0.5 - hit.y) ** 2 <= hit.radius ** 2;
      assert.equal(s.grid[y * A.W + 60], expected ? 0 : 1);
    }
  }
});
test("unobstructed flight has a strict travel budget on all four guns", () => {
  for (const id of [0, 1, 2, 3]) {
    const s = match();
    s.grid.fill(0);
    s.grid.fill(1, 102 * A.W + 21, 102 * A.W + 38);
    s.grid.fill(1, 102 * A.W + 218, 102 * A.W + 235);
    s.players[0].bag = [A.weapon(id)];
    const w = A.guns[id];
    assert.ok(w.speed < [231, 405, 207, 165][id]);
    assert.ok(w.range < 196);
    advance(s, 1, { fire: true, mx: 235, my: 65 });
    if (id === 1) advance(s, 11);
    const b = s.bullets[0];
    assert.ok(b);
    for (let j = 0; j < 130 && s.bullets.length; j++) advance(s, 1);
    assert.equal(s.bullets.length, 0);
    assert.ok(b.remaining <= 0.001 || b.life <= 0);
    assert.ok(Math.hypot(b.x - 30, b.y - 98) <= w.range + 0.001);
  }
});
test("damage is grouped, with shooter identity, directional knockback, and no duplicate feedback", () => {
  const s = match(),
    p = s.players[1];
  shot(s, p.x - 6, p.y);
  shot(s, p.x - 6, p.y);
  advance(s, 1);
  assert.equal(p.hp, 1);
  assert.ok(p.knock > 0 && p.vy < 0);
  const hits = s.events.filter((e) => e.type === "hurt");
  assert.equal(hits.length, 1);
  assert.equal(hits[0].attacker, 0);
  assert.equal(hits[0].id, 1);
});
test("built platform stops a shot from below even though players can jump through it", () => {
  const s = match(),
    p = s.players[0];
  p.x = 128;
  p.y = 98;
  assert.ok(A.build(s, p, 128, 80));
  shot(s, 117, 90);
  Object.assign(s.bullets.at(-1), { vx: 0, vy: -260 });
  advance(s, 4);
  assert.equal(s.bullets.length, 0);
  assert.equal(s.blocks.length, 1);
  assert.ok(s.events.some((e) => e.type === "blast" && e.y >= 81 && e.y <= 82));
});
test("machine body intercepts a shot without triggering a pin", () => {
  const s = match(1);
  shot(s, 100, 41, 300);
  advance(s, 4);
  assert.equal(s.bullets.length, 0);
  assert.deepEqual(s.spike.pins, [true, true]);
});
