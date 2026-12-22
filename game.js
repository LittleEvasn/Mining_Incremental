// Shared 60 Hz simulation. Positions are in destructive terrain cells (8 per body).
const Arena = (() => {
  const W = 256,
    H = 144,
    DT = 1 / 60,
    G = 208;
  const guns = [
    {
      name: "권총",
      info: "약한 곡사 · 균형 잡힌 연사",
      mag: 6,
      gap: 0.32,
      reload: 1.1,
      speed: 164,
      g: 76,
      radius: 4.6,
      range: 136,
    },
    {
      name: "직선총",
      info: "직선 · 0.18초 조준 후 발사",
      mag: 3,
      gap: 0.62,
      reload: 1.5,
      speed: 274,
      g: 0,
      radius: 3.8,
      range: 176,
    },
    {
      name: "산탄총",
      info: "곡사 5발 · 부채꼴로 바닥 절단",
      mag: 2,
      gap: 0.85,
      reload: 1.65,
      speed: 146,
      g: 82,
      radius: 3,
      range: 80,
    },
    {
      name: "박격포",
      info: "높은 곡사 · 넓은 폭발과 자폭 위험",
      mag: 1,
      gap: 1.9,
      reload: 1.9,
      speed: 124,
      g: 132,
      radius: 9.5,
      range: 120,
    },
  ];
  const perks = [
    ["여분 탄창", "최대 탄약 +1"],
    ["손놀림", "재장전 시간 20% 감소"],
    ["예비탄", "교체 후 2초 뒤 빈 탄창에 1발 · 매 라운드 1회"],
    ["가속", "탄속 15% 증가"],
    ["가벼운 탄", "탄환 중력 30% 감소"],
    ["예광", "조준 가이드 길이 2배"],
    ["폭파 전문가", "지형 파괴 반경 +1"],
    ["끝장 탄", "마지막 탄의 지형 파괴 반경 +2"],
    ["정밀 공구", "고정핀과 연결부 명중 범위 +2"],
  ];
  const passives = [
    perks[0],
    perks[1],
    ["공중 점프", "공중 점프 1회 추가 · 총 3단 점프"],
    ["가벼운 발", "이동 속도 12% 증가"],
    ["확장 탄도", "최대 사거리 10% 증가"],
    ["긴 호흡", "패링 성공 판정 시간 +0.05초"],
    perks[6],
    perks[7],
    ["재정비", "패링 실패 후 대기 시간 25% 감소"],
  ];
  const maps = [
    ["절단 연습장", "같은 곳을 두 번 쏴서 두꺼운 발판을 무너뜨리세요."],
    [
      "가시 공장",
      "노란 핀 두 개를 쏴 가시를 떨어뜨리세요. 위쪽 E로 받칠 수 있어요.",
    ],
    [
      "폐선로",
      "화물차 양쪽의 노란 화살표를 쏘세요. 세로벽으로 차를 세울 수 있어요.",
    ],
  ];
  const layouts = [
    [
      [6, 102, 68, 10],
      [88, 102, 80, 5],
      [182, 102, 68, 10],
      [51, 76, 44, 6],
      [161, 76, 44, 6],
      [107, 53, 42, 5],
      [57, 126, 53, 6],
      [146, 126, 53, 6],
    ],
    [
      [7, 99, 56, 9],
      [193, 99, 56, 9],
      [75, 99, 106, 6],
      [28, 72, 51, 6],
      [177, 72, 51, 6],
      [91, 122, 74, 5],
      [51, 49, 36, 5],
      [169, 49, 36, 5],
    ],
    [
      [5, 98, 246, 9],
      [47, 71, 39, 6],
      [170, 71, 39, 6],
      [104, 53, 48, 5],
      [11, 47, 25, 6],
      [220, 47, 25, 6],
      [82, 122, 92, 6],
    ],
  ];
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const overlaps = (a, b) =>
    a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  const body = (p) => ({ x: p.x - 4, y: p.y - 4, w: 8, h: 8 });
  const inside = (a, x, y, r = 0) =>
    x >= a.x - r && x < a.x + a.w + r && y >= a.y - r && y < a.y + a.h + r;
  function weapon(id) {
    return {
      id,
      mods: [],
      ammo: guns[id].mag,
      load: 0,
      reserve: 0,
      spent: false,
    };
  }
  function stats(w) {
    const g = guns[w.id],
      has = (i) => w.mods.includes(i);
    return {
      ...g,
      mag: g.mag + Number(has(0)),
      reload: g.reload * (has(1) ? 0.8 : 1),
      speed: g.speed * (has(3) ? 1.15 : 1),
      g: g.g * (has(4) ? 0.7 : 1),
      radius: g.radius + Number(has(6)) + (has(7) && w.ammo === 1 ? 2 : 0),
      range: g.range * (w.longRange ? 1.1 : 1),
    };
  }
  function player(id) {
    return { id, bag: [weapon(0)], score: 0, skills: [] };
  }
  function options(p) {
    const up = [],
      fresh = [];
    p.bag.forEach((w, slot) =>
      perks.forEach((_, i) => {
        if (
          !w.mods.includes(i) &&
          !(w.id === 3 && i === 0) &&
          !(w.id === 1 && i === 4)
        )
          up.push({ slot, mod: i });
      }),
    );
    guns.forEach((_, id) => {
      if (!p.bag.some((w) => w.id === id)) fresh.push({ gun: id });
    });
    let a = pick(up),
      b = pick(fresh);
    return [
      a,
      b,
      pick(
        (Math.random() < 0.7 ? up : fresh).filter((c) => c !== a && c !== b),
      ),
    ];
  }
  function dealSkills(p, first = false) {
    const pool = passives.map((_, i) => i).filter((i) => !p.skills.includes(i));
    return (
      first
        ? [0, 1, 2]
        : Array.from(
            { length: 3 },
            () => pool.splice(Math.floor(Math.random() * pool.length), 1)[0],
          )
    ).map((skill) => ({ skill }));
  }
  function equip(p) {
    const w = p.bag[0];
    w.mods = p.skills.filter((i) => [0, 1, 6, 7].includes(i));
    w.longRange = p.skills.includes(4);
    w.ammo = stats(w).mag;
    p.air = p.skills.includes(2) ? 2 : 1;
  }
  function start(map = 0, solo = false, single = false) {
    const s = {
      map,
      solo,
      single,
      round: 1,
      players: [player(0), player(1)],
      version: 0,
      seq: 0,
      events: [],
      winner: -1,
      reason: "",
      shot: 0,
    };
    setup(s);
    return s;
  }
  function event(s, type, x, y, id = 0, extra = {}) {
    s.events.push({ seq: ++s.seq, type, x, y, id, ...extra });
    if (s.events.length > 18) s.events.shift();
  }
  function fill(s, x, y, w, h, val) {
    for (let j = Math.max(0, y); j < Math.min(H, y + h); j++)
      s.grid.fill(val, j * W + Math.max(0, x), j * W + Math.min(W, x + w));
    s.version++;
  }
  function setup(s, draw = false) {
    s.phase = draw ? "ready" : "draft";
    s.time = draw ? 2 : s.single ? 12 : 8;
    s.elapsed = 0;
    s.bullets = [];
    s.blocks = [];
    s.grid = new Uint8Array(W * H);
    s.edge = 0;
    for (const r of layouts[s.map]) fill(s, ...r, 1);
    s.spike =
      s.map === 1
        ? {
            x: 112,
            y: 37,
            w: 32,
            h: 10,
            pins: [true, true],
            state: "held",
            timer: 0,
            last: -1,
            hits: [],
          }
        : null;
    s.cart =
      s.map === 2
        ? { x: 115, y: 84, w: 26, h: 14, dir: 0, left: 0, lock: 0, hits: [] }
        : null;
    for (const p of s.players) {
      const right = Boolean(p.id) !== Boolean(s.reverse);
      Object.assign(p, {
        x: right ? 226 : 30,
        y: layouts[s.map][0][1] - 4,
        vx: 0,
        vy: 0,
        hp: 2,
        inv: 0,
        air: p.skills.includes(2) ? 2 : 1,
        ground: true,
        coyote: 0.09,
        angle: right ? Math.PI : 0,
        wall: 2,
        buildCD: 0,
        parry: 0,
        guard: 0,
        cool: 0,
        slot: 0,
        charge: 0,
        reason: "",
        knock: 0,
        struck: [],
        stage: s.single ? "weapon" : "classic",
        cards: s.single
          ? guns
              .map((_, gun) => ({ gun }))
              .filter((c) => c.gun !== (s.round === 1 ? 3 : p.bag[0].id))
          : options(p),
        chosen: draw,
        reroll: !draw && s.winner >= 0 && s.winner !== p.id,
        think: 0,
      });
      for (const w of p.bag)
        Object.assign(w, {
          ammo: stats(w).mag,
          load: 0,
          reserve: 0,
          spent: false,
        });
    }
  }
  function choose(s, id, index, slot) {
    const p = s.players[id];
    if (s.phase !== "draft" || p.chosen) return false;
    if (index === -1 && p.reroll && p.stage !== "weapon") {
      p.reroll = false;
      p.cards = s.single ? dealSkills(p) : options(p);
      return true;
    }
    if (!Number.isInteger(index) || index < 0 || index >= 3) return false;
    const c = p.cards[index];
    if (p.stage === "weapon") {
      p.bag = [weapon(c.gun)];
      p.slot = 0;
      equip(p);
      p.stage = "passive";
      p.cards = dealSkills(p, s.round === 1);
      return true;
    }
    if (p.stage === "passive") {
      p.skills.push(c.skill);
      equip(p);
    } else if (c.gun != null) {
      if (p.bag.length === 2 && slot !== 0 && slot !== 1) return false;
      p.slot = p.bag.length < 2 ? 1 : slot;
      p.bag[p.slot] = weapon(c.gun);
    } else {
      p.slot = c.slot;
      const w = p.bag[c.slot];
      w.mods.push(c.mod);
      w.ammo = stats(w).mag;
    }
    p.chosen = true;
    if (s.players.every((q) => q.chosen)) {
      s.phase = "ready";
      s.time = 2;
    }
    return true;
  }
  function solid(s, x, y, down = false, oldY = 0) {
    x = Math.floor(x);
    y = Math.floor(y);
    if (x < 0 || x >= W || y < 0) return true;
    if (y >= H) return false;
    const v = s.grid[y * W + x];
    if (!v) return false;
    if (v === 1) return true;
    const b = s.blocks.find((b) => b.key === v);
    return !!b && (b.w < b.h || (down && oldY <= b.y + 0.001));
  }
  function collision(s, x, y, down, old) {
    for (let j = Math.floor(y - 4); j < Math.ceil(y + 4); j++)
      for (let i = Math.floor(x - 4); i < Math.ceil(x + 4); i++)
        if (solid(s, i, j, down, old)) return true;
    return false;
  }
  function plan(s, p, mx, my) {
    const dx = mx - p.x,
      dy = my - p.y,
      vertical = Math.abs(dx) > Math.abs(dy);
    const k = Math.min(1, 32 / (Math.hypot(dx, dy) || 1)),
      w = vertical ? 4 : 32,
      h = vertical ? 24 : 4;
    const cx =
      p.x + (vertical ? Math.sign(dx) * Math.max(6, Math.abs(dx * k)) : dx * k);
    const cy =
      p.y +
      (vertical ? dy * k : (dy >= 0 ? 1 : -1) * Math.max(6, Math.abs(dy * k)));
    const x = Math.round(cx - w / 2),
      y = vertical
        ? Math.round(cy - h / 2)
        : dy >= 0
          ? Math.ceil(cy - 2)
          : Math.floor(cy - 2);
    // Snap a vertical wall to the first floor beneath the aim point.
    let adjusted = y;
    if (vertical) {
      for (let j = Math.max(0, Math.floor(cy)); j < Math.min(H, y + h); j++) {
        if (
          s.grid
            .subarray(j * W + Math.max(0, x), j * W + Math.min(W, x + w))
            .some(Boolean)
        ) {
          adjusted = j - h;
          break;
        }
      }
    }
    let height = h;
    if (vertical && x >= 0 && x + w <= W) {
      const bottom = adjusted + h;
      for (let j = bottom - 1; j >= adjusted; j--) {
        if (j < 0 || s.grid.subarray(j * W + x, j * W + x + w).some(Boolean)) {
          adjusted = j + 1;
          height = bottom - adjusted;
          break;
        }
      }
    }
    return validPlacement(s, p, x, adjusted, w, height);
  }
  function validPlacement(s, p, x, y, w, h) {
    const b = { x, y, w, h },
      blocked =
        (w === 4 && h < 12) ||
        x < 0 ||
        y < 0 ||
        x + w > W ||
        y + h > H ||
        s.players.some((q) => overlaps(b, body(q))) ||
        [s.spike, s.cart, ...s.blocks].some((a) => a && overlaps(a, b));
    let ok = !blocked && p.wall > 0 && p.buildCD <= 0 && s.elapsed < 35;
    for (let j = y; ok && j < y + h; j++)
      for (let i = x; i < x + w; i++)
        if (s.grid[j * W + i]) {
          ok = false;
          break;
        }
    return { ...b, ok };
  }
  function build(s, p, mx, my) {
    const b = plan(s, p, mx, my);
    if (!b.ok) {
      event(s, "denied", p.x, p.y, p.id);
      return false;
    }
    b.key = 2 + p.id * 2 + (2 - p.wall);
    b.life = 6;
    p.wall--;
    p.buildCD = 0.6;
    s.blocks.push(b);
    fill(s, b.x, b.y, b.w, b.h, b.key);
    event(s, "build", b.x + b.w / 2, b.y + b.h / 2, p.id);
    return true;
  }
  function erase(s, b) {
    for (let j = b.y; j < b.y + b.h; j++)
      for (let i = b.x; i < b.x + b.w; i++)
        if (s.grid[j * W + i] === b.key) s.grid[j * W + i] = 0;
    s.version++;
    s.blocks.splice(s.blocks.indexOf(b), 1);
    event(s, "break", b.x + b.w / 2, b.y + b.h / 2);
  }
  function dig(s, x, y, r) {
    let n = 0;
    for (let j = Math.max(0, Math.floor(y - r)); j < Math.min(H, y + r); j++)
      for (
        let i = Math.max(0, Math.floor(x - r));
        i < Math.min(W, x + r);
        i++
      ) {
        if (
          s.grid[j * W + i] &&
          (i + 0.5 - x) ** 2 + (j + 0.5 - y) ** 2 <= r * r
        ) {
          s.grid[j * W + i] = 0;
          n++;
        }
      }
    if (n) {
      s.version++;
    }
  }
  function hurt(s, p, reason, dir, group, attacker) {
    if (p.hp <= 0 || p.inv > 0 || (group && p.struck.includes(group))) return;
    if (group) p.struck.push(group);
    p.hp--;
    p.inv = 0.45;
    p.knock = dir * 82;
    p.vy = Math.min(p.vy, -32);
    p.coyote = 0;
    p.reason = reason;
    event(s, p.hp ? "hurt" : "out", p.x, p.y, p.id, { dir, attacker });
  }
  function reload(w) {
    if (!w.load && w.ammo < stats(w).mag) w.load = stats(w).reload;
  }
  function fire(s, p) {
    const w = p.bag[p.slot],
      g = stats(w),
      group = ++s.shot;
    for (const da of w.id === 2 ? [-0.22, -0.11, 0, 0.11, 0.22] : [0]) {
      const a = p.angle + da;
      s.bullets.push({
        x: p.x,
        y: p.y,
        vx: g.speed * Math.cos(a),
        vy: g.speed * Math.sin(a),
        owner: p.id,
        kind: w.id,
        g: g.g,
        radius: g.radius,
        remaining: g.range,
        precise: w.mods.includes(8) ? 2 : 0,
        group,
        life: w.id === 3 ? 1.1 : 2,
      });
    }
    p.cool = g.gap;
    w.ammo--;
    if (!w.ammo) reload(w);
    event(
      s,
      "fire",
      p.x + Math.cos(p.angle) * 6,
      p.y + Math.sin(p.angle) * 6,
      p.id,
      { kind: w.id, angle: p.angle },
    );
  }
  function controls(s, p, i) {
    for (const key of ["inv", "cool", "parry", "guard", "buildCD", "coyote"])
      p[key] = Math.max(0, p[key] - DT);
    if (Number.isFinite(i.mx) && Number.isFinite(i.my))
      p.angle = Math.atan2(i.my - p.y, i.mx - p.x);
    for (const w of p.bag) {
      if (w.load > 0) {
        w.load = Math.max(0, w.load - DT * (w === p.bag[p.slot] ? 1 : 0.5));
        if (!w.load) {
          w.ammo = stats(w).mag;
          event(s, "load", p.x, p.y, p.id);
        }
      }
      if (w.reserve > 0 && (w.reserve -= DT) <= 0 && !w.ammo) {
        w.ammo++;
        w.load = 0;
        w.spent = true;
      }
    }
    if (i.build && Number.isFinite(i.mx) && Number.isFinite(i.my))
      build(s, p, i.mx, i.my);
    if (i.parry && !p.guard) {
      p.parry = p.skills.includes(5) ? 0.23 : 0.18;
      p.guard = p.skills.includes(8) ? 1.05 : 1.4;
      event(s, "guard", p.x, p.y, p.id);
    }
    if (p.charge > 0) {
      p.charge = Math.max(0, p.charge - DT);
      if (!p.charge) fire(s, p);
    } else {
      if (i.swap && p.bag.length === 2) {
        const old = p.bag[p.slot];
        if (old.mods.includes(2) && !old.spent && !old.ammo && !old.reserve)
          old.reserve = 2;
        p.cool = Math.max(
          0.18,
          p.cool > 0 ? p.cool - guns[old.id].gap + 0.25 : 0,
        );
        p.slot = 1 - p.slot;
      }
      const w = p.bag[p.slot];
      if (i.reload) reload(w);
      if (i.fire && !p.cool && w.ammo && !w.load) {
        if (w.id === 1) p.charge = 0.18;
        else fire(s, p);
      }
    }
  }
  function move(s, p, i) {
    if (i.jump && (p.coyote || p.air)) {
      p.vy = p.coyote ? -100 : -84;
      if (!p.coyote) p.air--;
      p.coyote = 0;
      event(s, "jump", p.x, p.y + 4, p.id);
    }
    p.vx =
      (Number(!!i.right) - Number(!!i.left)) *
        (p.skills.includes(3) ? 62.72 : 56) +
      p.knock;
    p.knock *= 0.84;
    p.vy = Math.min(156, p.vy + G * DT);
    const count = Math.ceil(Math.max(Math.abs(p.vx), Math.abs(p.vy)) * DT) + 1;
    p.ground = false;
    for (let k = 0; k < count; k++) {
      const nx = p.x + (p.vx * DT) / count,
        ny = p.y + (p.vy * DT) / count;
      if (!collision(s, nx, p.y, false)) p.x = nx;
      else if (p.vx && p.coyote && !collision(s, nx, p.y - 1, false)) {
        p.x = nx;
        p.y--;
      }
      const feet = p.y + 4;
      const platform = [s.spike, s.cart].find(
        (b) =>
          b &&
          feet <= b.y &&
          ny + 4 >= b.y &&
          p.x > b.x - 4 &&
          p.x < b.x + b.w + 4,
      );
      if (platform || collision(s, p.x, ny, p.vy >= 0, feet)) {
        if (p.vy >= 0) {
          p.y = platform ? platform.y - 4 : Math.floor(feet + 0.001) - 4;
          p.air = p.skills.includes(2) ? 2 : 1;
          p.coyote = 0.09;
          p.ground = true;
        }
        p.vy = 0;
      } else p.y = ny;
    }
    if (p.y >= H + 4 && p.hp > 0) {
      p.hp = 0;
      p.reason = "낙사";
      event(s, "out", p.x, H - 4, p.id);
    }
  }
  function impact(s, b, x, y) {
    const r = b.precise;
    const a = s.spike;
    if (a && a.state === "held" && a.last !== b.group) {
      for (let j = 0; j < 2; j++)
        if (a.pins[j] && Math.hypot(x - (116 + j * 24), y - 32) < 3 + r) {
          a.pins[j] = false;
          a.last = b.group;
          event(s, "pin", x, y);
          if (!a.pins.some(Boolean)) {
            a.state = "warn";
            a.timer = 0.65;
          }
          return true;
          break;
        }
    }
    const c = s.cart;
    if (
      c &&
      !c.lock &&
      inside(c, x, y, r) &&
      Math.abs(x - c.x - c.w / 2) >= 7 - r
    ) {
      c.dir = x < c.x + 13 ? -1 : 1;
      c.left = 64;
      c.lock = 0.65;
      c.hits = [];
      event(s, "pin", x, y);
      return true;
    }
  }
  function occupied(s, x, y) {
    return (
      x >= 0 &&
      y >= 0 &&
      x < W &&
      y < H &&
      !!s.grid[Math.floor(y) * W + Math.floor(x)]
    );
  }
  // Check cover before excavating. The last clear point is on the shooter's side.
  function visible(s, x, y, p) {
    const n = Math.ceil(Math.hypot(p.x - x, p.y - y) * 2);
    for (let i = 1; i < n; i++)
      if (occupied(s, x + ((p.x - x) * i) / n, y + ((p.y - y) * i) / n))
        return false;
    return true;
  }
  function blast(s, b, ox, oy, direct = null) {
    const radius = b.radius;
    event(s, "blast", b.x, b.y, b.owner, { radius, kind: b.kind });
    for (const p of s.players) {
      if (p.id === b.owner && b.kind !== 3) continue;
      const dx = p.x - b.x,
        dy = p.y - b.y;
      const edge = Math.hypot(
        Math.max(0, Math.abs(dx) - 4),
        Math.max(0, Math.abs(dy) - 4),
      );
      if (
        p === direct ||
        (edge < guns[b.kind].radius && visible(s, ox, oy, p))
      ) {
        hurt(
          s,
          p,
          guns[b.kind].name,
          Math.sign(dx) || Math.sign(b.vx),
          b.group,
          b.owner,
        );
      }
    }
    dig(s, b.x, b.y, radius);
    for (const f of [...s.blocks]) {
      const d = Math.hypot(b.x - f.x - f.w / 2, b.y - f.y - f.h / 2);
      if (d <= radius + b.precise) erase(s, f);
    }
    return false;
  }
  function bullet(s, b) {
    b.life -= DT;
    b.vy += b.g * DT;
    const speed = Math.hypot(b.vx, b.vy);
    const n = Math.max(1, Math.ceil(speed * DT * 2));
    for (let j = 0; j < n; j++) {
      const ox = b.x,
        oy = b.y,
        step = Math.min(b.remaining, (speed * DT) / n);
      b.x += (b.vx * step) / speed;
      b.y += (b.vy * step) / speed;
      b.remaining -= step;
      if (b.x < 0 || b.x >= W || b.y > H || b.y < -96) return false;
      if (occupied(s, b.x, b.y) || impact(s, b, b.x, b.y))
        return blast(s, b, ox, oy);
      // A player can pass through the machinery. Only stop shots entering it.
      if (
        [s.cart, s.spike].some(
          (m) => m && !inside(m, ox, oy) && inside(m, b.x, b.y),
        )
      )
        return blast(s, b, ox, oy);
      const p = s.players[1 - b.owner],
        d = Math.hypot(p.x - b.x, p.y - b.y);
      if (d <= 10 && p.parry > 0 && visible(s, b.x, b.y, p)) {
        b.vx = Math.cos(p.angle) * speed;
        b.vy = Math.sin(p.angle) * speed;
        b.owner = p.id;
        p.guard = 0.55;
        event(s, "reflect", b.x, b.y, p.id);
      } else if (inside(body(p), b.x, b.y, 0.6)) return blast(s, b, ox, oy, p);
      if (b.remaining <= 0 || (b.life <= 0 && j === n - 1)) {
        if (b.kind === 3) return blast(s, b, ox, oy);
        event(s, "fade", b.x, b.y, b.owner);
        return false;
      }
    }
    return true;
  }
  function machines(s) {
    const a = s.spike;
    if (a && a.state !== "held") {
      const supported = () => {
        let n = 0;
        for (let x = a.x; x < a.x + a.w; x++)
          if (s.grid[(a.y + a.h) * W + x]) n++;
        return n >= 8;
      };
      if (a.state === "rest" && !supported()) {
        a.state = "warn";
        a.timer = 0.35;
        event(s, "pin", a.x + 16, a.y);
      }
      if (a.state === "warn" && (a.timer -= DT) <= 0) a.state = "fall";
      if (a.state === "fall") {
        for (let j = 0; j < (s.tick % 5 === 0 ? 2 : 1); j++) {
          if (supported()) {
            a.state = "rest";
            event(s, "break", 128, a.y + 10);
            break;
          }
          for (const p of s.players)
            if (p.y + 4 === a.y && p.x > a.x - 4 && p.x < a.x + a.w + 4) p.y++;
          a.y++;
          for (const p of s.players)
            if (p.y > a.y && overlaps(a, body(p)) && !a.hits.includes(p.id)) {
              a.hits.push(p.id);
              hurt(s, p, "낙하 가시", p.x < 128 ? -1 : 1);
            }
          if (a.y > H) {
            s.spike = null;
            break;
          }
        }
      }
    }
    const c = s.cart;
    if (c) {
      c.lock = Math.max(0, c.lock - DT);
      if (!c.left) return;
      const edge = c.dir === 1 ? c.x + c.w : c.x - 1;
      let blocked = 0;
      for (let y = c.y; y < c.y + c.h; y++) if (s.grid[y * W + edge]) blocked++;
      if (blocked >= 8 || edge <= 0 || edge >= W - 1) {
        c.left = 0;
        event(s, "break", edge, c.y);
        return;
      }
      for (const p of s.players) {
        if (
          p.y + 4 === c.y &&
          p.x > c.x - 4 &&
          p.x < c.x + c.w + 4 &&
          !collision(s, p.x + c.dir, p.y, false)
        )
          p.x += c.dir;
      }
      c.x += c.dir;
      c.left--;
      for (const p of s.players)
        if (overlaps(c, body(p)) && !c.hits.includes(p.id)) {
          c.hits.push(p.id);
          hurt(s, p, "화물차", c.dir);
        }
    }
  }
  function bot(s) {
    const [q, p] = s.players,
      dx = q.x - p.x,
      w = p.bag[p.slot],
      g = stats(w);
    const t = Math.abs(dx) / g.speed;
    if ((p.think -= DT) <= 0) {
      p.think = 0.25 + Math.random() * 0.28;
      p.error = (Math.random() - 0.5) * 19;
      p.fireBot = Math.random() < 0.63;
      p.run =
        Math.abs(dx) > Math.min(94, g.range * 0.62)
          ? Math.sign(dx)
          : pick([-1, 0, 1]);
    }
    const i = {
      mx: q.x + q.vx * t * 0.5,
      my: q.y + p.error - g.g * t * t * 0.53,
      fire: p.fireBot && s.elapsed > 1 && Math.abs(dx) < g.range * 1.06,
      swap: !w.ammo && p.bag.length > 1 && p.bag[1 - p.slot].ammo > 0,
      left: p.run < 0 && p.x > 15,
      right: p.run > 0 && p.x < 241,
    };
    if (p.ground) {
      const edge = !solid(s, p.x + p.run * 7, p.y + 5, true, p.y + 4);
      i.jump = edge || Math.random() < 0.013;
    } else if (p.vy > 35 && p.y > 103) {
      i.jump = !!p.air;
      if (!p.air && p.wall && p.y < 132) {
        i.mx = p.x;
        i.my = p.y + 8;
        i.build = true;
        i.fire = false;
      }
    }
    i.parry =
      !p.guard &&
      s.bullets.some(
        (b) => !b.owner && Math.hypot(p.x - b.x, p.y - b.y) < 23,
      ) &&
      Math.random() < 0.12;
    return i;
  }
  function tick(s, inputs = []) {
    s.tick = (s.tick || 0) + 1;
    if (s.phase === "over") return;
    if (s.phase !== "play") {
      s.time = Math.max(0, s.time - DT);
      if (s.phase === "draft") {
        if (s.solo && !s.players[1].chosen)
          choose(s, 1, s.single ? pick([0, 1, 2]) : 1, 1);
        if (!s.time)
          for (const p of s.players) {
            if (p.stage === "weapon") choose(s, p.id, 0);
            choose(s, p.id, 0);
          }
      } else if (!s.time) {
        if (s.phase === "ready") {
          s.phase = "play";
          event(s, "go", 128, 52);
        } else if (s.players.some((p) => p.score === 3)) s.phase = "over";
        else {
          if (s.winner >= 0) {
            s.round++;
            s.map = (s.map + 1) % 3;
          }
          s.reverse = !s.reverse;
          setup(s, s.winner < 0);
        }
      }
      return;
    }
    s.elapsed += DT;
    if (s.solo) inputs[1] = bot(s);
    for (const b of [...s.blocks]) if ((b.life -= DT) <= 0) erase(s, b);
    if (s.elapsed >= 35) {
      const edge =
        s.elapsed >= 50
          ? 128
          : Math.min(128, Math.floor((s.elapsed - 35) / 2 + 1) * 14);
      if (edge !== s.edge) {
        s.edge = edge;
        fill(s, 0, 0, edge, H, 0);
        fill(s, W - edge, 0, edge, H, 0);
      }
      if (s.elapsed >= 50) {
        s.cart = null;
        s.spike = null;
      }
    }
    for (const p of s.players) controls(s, p, inputs[p.id] || {});
    for (const p of s.players) move(s, p, inputs[p.id] || {});
    s.bullets = s.bullets.filter((b) => bullet(s, b));
    machines(s);
    const alive = s.players.filter((p) => p.hp > 0);
    if (alive.length < 2) {
      s.winner = alive[0]?.id ?? -1;
      if (alive[0]) alive[0].score++;
      s.reason = s.players.find((p) => p.hp <= 0).reason;
      s.phase = "result";
      s.time = 1.65;
    }
  }
  // Horizontal runs keep snapshots independent of previous terrain edits.
  function runs(grid) {
    const out = [];
    for (let i = 0; i < grid.length;) {
      if (!grid[i]) {
        i++;
        continue;
      }
      let j = i + 1;
      while (j % W && grid[j] === grid[i]) j++;
      out.push(i, j, grid[i]);
      i = j;
    }
    return out;
  }
  function unpack(r) {
    const a = new Uint8Array(W * H);
    for (let i = 0; i < r.length; i += 3) a.fill(r[i + 2], r[i], r[i + 1]);
    return a;
  }
  return {
    W,
    H,
    DT,
    stats,
    guns,
    perks,
    passives,
    maps,
    start,
    tick,
    choose,
    plan,
    build,
    occupied,
    runs,
    unpack,
    dig,
    weapon,
  };
})();
if (typeof module !== "undefined") module.exports = Arena;
