(() => {
  "use strict";
  const $ = (id) => document.getElementById(id),
    canvas = $("world"),
    ctx = canvas.getContext("2d"),
    A = Arena;
  const { guns, perks, maps } = A,
    colors = ["#49f5e8", "#ff5486"],
    gold = "#ffcb67",
    ink = "#0a1024",
    white = "#eff8ff";
  const TAU = Math.PI * 2;
  let c = ctx,
    state = null,
    me = 0,
    map = 1,
    single = true,
    socket = null,
    grid,
    lastSeq = 0,
    fx = [],
    sound = true,
    ac,
    paused = false,
    view = "",
    screen = "",
    notice,
    selection = null;
  const input = { mx: 150, my: 70 },
    keyOnce = ["jump", "swap", "reload", "parry", "build", "tap"];
  const rect = (x, y, w, h, col) => {
    c.fillStyle = col;
    c.fillRect(x, y, w, h);
  };
  function circle(x, y, r, col) {
    c.fillStyle = col;
    c.beginPath();
    c.arc(x, y, r, 0, TAU);
    c.fill();
  }
  function path(pts, color, width = 0) {
    c.beginPath();
    for (let k = 0; k < pts.length; k += 2) c.lineTo(pts[k], pts[k + 1]);
    if (width) {
      c.strokeStyle = color;
      c.lineWidth = width;
      c.stroke();
    } else {
      c.fillStyle = color;
      c.fill();
    }
  }
  function txt(t, x, y, size, col = white, align = "center", weight = 800) {
    c.fillStyle = col;
    c.font =
      weight + " " + size + 'px "Noto Sans CJK KR","Malgun Gothic",sans-serif';
    c.textAlign = align;
    c.textBaseline = "middle";
    c.fillText(t, x, y);
  }
  function gradient(y, h, ...colors) {
    const g = c.createLinearGradient(0, y, 0, y + h);
    colors.forEach((a, i) => g.addColorStop(i / (colors.length - 1), a));
    return g;
  }
  function glow(x, y, r, col) {
    let g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, col);
    g.addColorStop(1, "transparent");
    rect(x - r, y - r, 2 * r, 2 * r, g);
  }
  function layer() {
    const a = document.createElement("canvas");
    a.width = 1536;
    a.height = 864;
    return a;
  }
  function city(menu) {
    const img = layer();
    c = img.getContext("2d");
    let seed = 214;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    rect(
      0,
      0,
      1536,
      864,
      gradient(0, 780, "#080e25", "#1f2858", "#763c72", "#ff826a"),
    );
    for (let i = 0; i < 205; i++) {
      const x = rnd() * 1536,
        y = rnd() * 430,
        r = rnd() * 2;
      rect(x, y, r, r, "#bce8ffe0");
      if (i % 13 === 0) {
        rect(x - 4, y, 9, 1, "#d9faff");
        rect(x, y - 4, 1, 9, "#d9faff");
      }
    }
    const sx = menu ? 1120 : 930,
      sy = menu ? 318 : 325,
      r = menu ? 166 : 145;
    glow(sx, sy, 410, "#ff75879e");
    c.save();
    c.beginPath();
    c.arc(sx, sy, r, 0, TAU);
    c.clip();
    const sun = gradient(sy - r, 2 * r, "#fff2b5", "#ffb785", "#ff5889");
    rect(sx - r, sy - r, 2 * r, r, sun);
    for (let i = 0; i < 9; i++)
      rect(sx - r, sy + i * 20, 2 * r, 18 - i * 1.45, sun);
    c.restore();
    for (let i = 0; i < 22; i++)
      rect(
        rnd() * 1536,
        245 + rnd() * 215,
        rnd() * 210 + 33,
        rnd() * 4 + 1,
        "#ffa7cb38",
      );
    for (let k = 0; k < 3; k++) {
      let x = -15;
      while (x < 1536) {
        const w = 28 + rnd() * (55 + k * 20),
          y = 425 + k * 96 + rnd() * 153;
        const tone = ["#502e62", "#29234e", "#121732"][k];
        rect(x, y, w, 864 - y, tone);
        rect(x + 7, y - 12, w * 0.4, 15, tone);
        if (rnd() > 0.6) {
          const top = y - 30 - rnd() * 120;
          rect(x + w * 0.45, top, 4, y - top, tone);
          rect(x + w * 0.45 - 1, top, 6, 6, "#ff6d8f");
          glow(x + w * 0.45, top, 17, "#ff60948c");
        }
        for (let a = x + 8; a < x + w - 9; a += 12)
          for (let b = y + 10; b < 802; b += 15)
            if (rnd() < 0.26)
              rect(a, b, 6, 4, rnd() < 0.55 ? "#ffa58185" : "#7f9cff74");
        if (k === 2) {
          rect(x + 4, y + 8, 4, 50 + rnd() * 65, "#4d497a");
          rect(x, y, w, 3, "#514470");
        }
        x += w + 2;
      }
    }
    for (const x of [70, 605, 1484]) {
      const y = x === 1484 ? 222 : 306;
      path([x - 53, 790, x - 10, y, x + 10, y, x + 53, 790], "#111735");
      for (let j = 0; j < 5; j++) {
        rect(x - 50 - j * 6, y + 22 + j * 34, 100 + j * 12, 6, "#161835");
      }
      rect(x - 2, y - 75, 4, 80, "#0f1431");
      circle(x, y - 75, 4, "#ff7892");
      glow(x, y - 75, 22, "#ff6f8b99");
    }
    for (let j = 0; j < 3; j++) {
      c.beginPath();
      c.moveTo(610, 322 + j * 22);
      c.quadraticCurveTo(1090, 720 + j * 42, 1484, 245 + j * 34);
      c.strokeStyle = "#151836";
      c.lineWidth = 3;
      c.stroke();
    }
    if (menu) {
      const g = c.createLinearGradient(0, 0, 1030, 0);
      g.addColorStop(0, "#070f24");
      g.addColorStop(0.46, "#081128f7");
      g.addColorStop(1, "#0c102600");
      rect(0, 0, 1536, 864, g);
    } else rect(0, 0, 1536, 864, "#090e27b5");
    rect(0, 640, 1536, 224, gradient(640, 224, "#080d2000", "#070d21de"));
    c = ctx;
    return img;
  }
  const skies = [city(false), city(true)];
  function gun(g, x, y, a, id, col) {
    g.save();
    g.translate(x, y);
    g.rotate(a);
    if (Math.cos(a) < 0) g.scale(1, -1);
    const box = (x, y, w, h, c) => {
      g.fillStyle = c;
      g.fillRect(x, y, w, h);
    };
    const len = [39, 68, 52, 42][id],
      h = [15, 10, 18, 24][id];
    box(-5, 1, 11, 17, "#141830");
    box(-8, -h / 2 - 3, len + 11, h + 6, "#0d1429");
    box(-5, -h / 2, len + 5, h, "#475275");
    box(-5, -h / 2, len + 5, 4, "#afc4df");
    box(len - 10, -h / 2 - 3, 7, h + 6, "#121932");
    box(len - 10, -h / 2, 4, h, col);
    box(-4, 0, 16, 5, col);
    if (id === 1) {
      box(1, -16, 23, 8, "#12172b");
      box(19, -15, 4, 6, col);
    }
    if (id === 2) {
      box(12, 0, 17, 11, "#ef9062");
      box(23, 1, 3, 10, "#713840");
    }
    if (id === 3) box(22, -16, 8, 32, col);
    g.restore();
  }
  function cube(x, y, side, id, angle, w, lean = 0, recoil = 0, flash = 0) {
    c.save();
    c.translate(x, y);
    c.scale(side / 48, side / 48);
    const dir = Math.cos(angle) < 0 ? -1 : 1,
      col = colors[id];
    glow(0, 0, 53, col + "40");
    c.save();
    c.rotate(lean);
    rect(-24, -24, 48, 48, id ? "#bd255f" : "#119fae");
    rect(-24, -24, 48, 42, col);
    rect(-24, -24, 48, 4, id ? "#ffa6c1" : "#c5fffb");
    c.scale(dir, 1);
    rect(-6, -11, 6, 12, ink);
    rect(12, -11, 6, 12, ink);
    if (id) {
      path([-9, -15, 1, -11, 1, -7, -9, -10], ink);
      path([10, -11, 20, -15, 20, -10, 10, -7], ink);
    }
    c.restore();
    if (flash > 0) rect(-24, -24, 48, 48, "rgba(255,255,255," + flash + ")");
    c.translate(-Math.cos(angle) * recoil * 9, -Math.sin(angle) * recoil * 9);
    gun(c, dir * 17, 12, angle - dir * recoil * 0.24, w, col);
    rect(dir * 17 - 6, 10, 12, 11, col);
    c.restore();
  }
  function slab(x, y, w, col) {
    rect(x, y, w, 170, "#10172f");
    rect(x, y, w, 9, col);
    rect(x, y + 10, w, 9, "#293653");
    for (let i = 0; i < w - 39; i += 41) rect(x + i, y + 23, 36, 33, "#222d48");
    for (let i = 14; i < w - 55; i += 25)
      path(
        [
          x + i,
          y + 67,
          x + i + 12,
          y + 67,
          x + i + 2,
          y + 82,
          x + i - 10,
          y + 82,
        ],
        "#4b536e",
      );
  }
  function title(t) {
    c.drawImage(skies[1], 0, 0);
    const dy = 10 * Math.sin(t * 2.5);
    slab(640, 623, 251, "#59dcd8");
    slab(1221, 641, 343, "#fb7292");
    rect(640, 623, 92, 125, gradient(623, 125, "#080e2400", "#080e24bb"));
    for (let j = 0; j < 18; j++) {
      const f = (t * 0.45 + j / 18) % 1,
        x = 884 + f * 99 + Math.sin(j * 13) * 34,
        y = 631 + f * f * 255;
      c.save();
      c.translate(x, y);
      c.rotate(f * 6);
      const size = 7 + (j % 5) * 4;
      rect(0, 0, size, size, j % 4 ? "#34476a" : "#50d8de");
      c.restore();
    }
    for (let j = 0; j < 3; j++) {
      const x = 875 - 40 * j,
        y = 358 + dy + 27 * j;
      path([x, y, x - 190 + j * 43, y + 88 - j * 20, x, y + 10], "#4affed55");
    }
    cube(872, 369 + dy, 117, 0, 0.31, 0, -0.16);
    cube(1356, 584, 114, 1, -2.74, 2, 0.04 * Math.sin(t * 4));
    for (const [x, y, vx, vy, id] of [
      [1010, 429, 216, 83, 0],
      [1222, 544, -230, -91, 1],
      [1219, 561, -199, -22, 1],
      [1223, 527, -123, -111, 1],
    ]) {
      const f = (t * 0.68 + id * 0.34) % 1,
        bx = x + vx * f,
        by = y + vy * f + 24 * f * f;
      const col = colors[id];
      path([bx, by, bx - vx * 0.31, by - vy * 0.31, bx, by + 6], col + "be");
      glow(bx, by, 32, col + "bf");
      circle(bx, by, 7, col);
      circle(bx, by, 4, white);
    }
    for (let i = 0; i < 44; i++) {
      let x = 740 + ((i * 171.91) % 773),
        y = 770 - ((t * 34 + i * 121) % 512);
      rect(x, y, 3, 3, i % 2 ? "#ffd99a" : "#6fbcff");
    }
  }
  function terrain(s) {
    for (const y of [30, 111]) {
      rect(0, y * 6, 1536, 2, "#a8b8ff0d");
    }
    for (let i = 0; i < s.grid.length;) {
      const val = s.grid[i];
      if (!val) {
        i++;
        continue;
      }
      const x = i % 256,
        y = i >> 8,
        top = !s.grid[i - 256];
      let j = i + 1;
      while (j % 256 && s.grid[j] === val && !s.grid[j - 256] === top) j++;
      const shade = top ? "#96adc8" : y % 4 === 0 ? "#354a69" : "#304360";
      rect(
        x * 6,
        y * 6,
        (j - i) * 6,
        6,
        val === 1 ? shade : top ? "#e3dcff" : "#9a8bff",
      );
      if (val === 1 && top)
        for (let k = x + 2; k < x + j - i - 1; k += 6)
          rect(k * 6, y * 6, 12, 3, "#e8ffff");
      i = j;
    }
    for (const b of s.blocks) {
      const x = (b.x + b.w / 2) * 6,
        y = (b.y + b.h / 2) * 6;
      if (b.life < 1 && Math.sin(b.life * 22) > 0)
        rect(b.x * 6, b.y * 6, b.w * 6, b.h * 6, "#fff6");
      path([x, y - 12, x + 12, y, x, y + 12, x - 12, y], white);
    }
    if (s.elapsed >= 30 && s.elapsed < 50) {
      const w = (s.edge + 14) * 6;
      rect(0, 0, w, 864, "#ff436519");
      rect(1536 - w, 0, w, 864, "#ff436519");
    }
    let a = s.spike;
    if (a) {
      const y = a.y * 6;
      if (a.pins.includes(false) && a.state !== "rest") {
        rect(
          672,
          y,
          192,
          864 - y,
          a.state === "warn" ? "#ff692955" : "#ffac391a",
        );
        for (let j = y; j < 864; j += 30)
          path([672, j, 864, j + 80], "#ffb05035", 4);
      }
      for (let j = 0; j < 2; j++) {
        if (!a.pins[j]) continue;
        const x = 696 + j * 144;
        rect(x - 5, 85, 10, 139, "#59617a");
        rect(x - 2, 86, 3, 134, "#9ca0b8");
        glow(x, 192, 49, "#ffbe4688");
        circle(x, 192, 18, gold);
        circle(x, 192, 8, "#4a3150");
      }
      rect(672, y, 192, 21, "#b37640");
      rect(672, y, 192, 5, gold);
      for (let j = 0; j < 6; j++)
        path(
          [672 + j * 32, y + 20, 688 + j * 32, y + 60, 704 + j * 32, y + 20],
          gold,
        );
    }
    const cart = s.cart;
    if (cart) {
      const x = cart.x * 6,
        y = cart.y * 6;
      rect(x, y, 156, 84, "#76424b");
      rect(x, y, 156, 8, gold);
      rect(x + 7, y + 12, 142, 60, "#322940");
      for (let j = 0; j < 2; j++) {
        const bx = x + 25 + j * 106,
          sign = j ? 1 : -1;
        path(
          [
            bx - 8 * sign,
            y + 25,
            bx + 10 * sign,
            y + 42,
            bx - 8 * sign,
            y + 59,
          ],
          gold,
          9,
        );
        circle(bx, y + 77, 7, "#141c33");
      }
      txt("07", x + 78, y + 42, 32, "#aa7382");
    }
  }
  function sights(s, p) {
    const x = p.x * 6,
      y = p.y * 6,
      w = p.bag[p.slot],
      g = A.stats(w),
      a = Math.atan2(input.my - p.y, input.mx - p.x);
    const b = A.plan(s, p, input.mx, input.my);
    if (p.wall && s.elapsed < 35) {
      c.save();
      c.setLineDash([8, 7]);
      c.strokeStyle = b.ok ? "#b9b0ffcc" : "#fc708a55";
      c.lineWidth = 2;
      c.strokeRect(b.x * 6, b.y * 6, b.w * 6, b.h * 6);
      c.restore();
    }
    // Stop the short guide at the same solid cells as live ammunition.
    let next = 0.088;
    const end = w.mods.includes(5) ? 0.284 : 0.18;
    for (let t = 0.002; t <= end + 0.001; t += 0.002) {
      const gx = p.x + g.speed * t * Math.cos(a),
        gy = p.y + g.speed * t * Math.sin(a) + 0.5 * g.g * t * (t + A.DT);
      if (A.occupied(s, gx, gy)) {
        circle(gx * 6, gy * 6, 4, gold);
        break;
      }
      if (t >= next) {
        circle(gx * 6, gy * 6, 2.5, "#e3f5ff99");
        next += 0.013;
      }
    }
    const mx = input.mx * 6,
      my = input.my * 6;
    for (let d of [-1, 1]) {
      rect(mx + 6 * d, my - 1, d * 9, 2, white);
      rect(mx - 1, my + 6 * d, 2, d * 9, white);
    }
    circle(mx, my, 2, white);
  }
  function hud(s) {
    const p = s.players[me],
      w = p.bag[p.slot],
      g = A.stats(w);
    rect(0, 0, 1536, 109, gradient(0, 109, "#070d23", "#070d2300"));
    for (const q of s.players) {
      const x = q.id ? 1294 : 242;
      txt(
        q.id === me ? "YOU" : s.solo ? "BOT" : "RIVAL",
        x,
        44,
        20,
        colors[q.id],
      );
      for (let i = 0; i < 3; i++)
        rect(
          x - 87 + i * 60,
          67,
          54,
          8,
          i < q.score ? colors[q.id] : "#344366",
        );
    }
    txt("R" + s.round + "  /  " + maps[s.map][0], 768, 31, 19, "#b5c1dc");
    txt(
      s.elapsed >= 35 ? "붕괴 진행 중" : Math.ceil(35 - s.elapsed) + "s",
      768,
      65,
      26,
      s.elapsed >= 30 ? gold : white,
    );
    rect(0, 759, 1536, 105, gradient(759, 105, "#060b1900", "#060b19"));
    rect(402, 782, 732, 68, "#0e182ff2");
    gun(c, 431, 812, 0, w.id, colors[me]);
    txt(g.name, 510, 813, 21, white, "left");
    txt(
      w.load ? "장전 " + w.load.toFixed(1) : w.ammo + " / " + g.mag,
      678,
      813,
      22,
      w.load ? gold : colors[me],
    );
    txt(
      s.single
        ? "공중 점프 " + p.air
        : "Q  " +
            (p.bag[1 - p.slot] ? guns[p.bag[1 - p.slot].id].name : "빈 슬롯"),
      811,
      813,
      17,
      "#adbedc",
    );
    if (s.single) {
      for (let i = 0; i < p.skills.length; i += 3) {
        txt(
          p.skills
            .slice(i, i + 3)
            .map((v) => A.passives[v][0])
            .join("  ·  "),
          194,
          p.skills.length > 3 ? 803 + 9 * i : 816,
          16,
          "#bacce2",
        );
      }
    }
    txt("E  건설 " + p.wall, 948, 813, 18, p.wall ? "#c4baff" : "#687492");
    txt(
      p.guard ? "패링 " + p.guard.toFixed(1) : "패링 가능",
      1066,
      813,
      17,
      p.guard ? "#a6b4c9" : colors[me],
    );
  }
  let bursts = [],
    recoil = [0, 0],
    shake = 0,
    red = 0,
    mark = 0;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function ring(x, y, r, color, life, hit = false) {
    bursts.push({ x: x * 6, y: y * 6, r, color, life, total: life, hit });
  }
  function drawBursts(dt) {
    bursts = bursts.filter((f) => {
      const t = 1 - f.life / f.total;
      const r = f.r * (1 - (1 - t) ** 3);
      c.save();
      c.translate(f.x, f.y);
      c.globalAlpha = (1 - t) ** 1.4;
      glow(0, 0, f.r * 1.55, f.color + "bc");
      if (t < 0.36) circle(0, 0, Math.max(1, f.r * (0.42 - t)), white);
      c.beginPath();
      c.arc(0, 0, Math.max(0.1, r), 0, TAU);
      c.strokeStyle = f.color;
      c.lineWidth = 2 + (1 - t) * 5;
      c.stroke();
      if (f.hit) {
        for (let i = 0; i < 9; i++) {
          c.rotate(TAU / 9);
          const d = r * (i % 2 ? 0.8 : 1.28);
          path([r * 0.27, -4, d + 12, 0, r * 0.27, 4], white);
        }
      }
      c.restore();
      f.life -= dt;
      return f.life > 0;
    });
  }
  function battle(s, dt) {
    if (paused) dt = 0;
    for (const e of s.events)
      if (e.seq > lastSeq) {
        lastSeq = e.seq;
        effect(e);
      }
    c.save();
    if (shake > 0 && !reduced) {
      c.translate(
        Math.sin(shake * 3.1) * shake,
        Math.cos(shake * 2.3) * shake * 0.7,
      );
    }
    shake = Math.max(0, shake - dt * 49);
    recoil = recoil.map((v) => Math.max(0, v - dt * 7));

    c.drawImage(skies[0], 0, 0);
    terrain(s);
    for (const b of s.bullets) {
      const x = b.x * 6,
        y = b.y * 6,
        col = colors[b.owner];
      path([x - b.vx * 0.17, y - b.vy * 0.17, x, y], col + "91", 5);
      glow(x, y, 24, col + "88");
      circle(x, y, b.kind === 3 ? 12 : 6, col);
      circle(x, y, 3.5, white);
    }
    for (const p of s.players) {
      if (!p.hp) continue;
      const x = p.x * 6,
        y = p.y * 6,
        col = colors[p.id];
      if (p.inv > 0 && Math.sin(p.inv * 60) > 0) c.globalAlpha = 0.48;
      const flash = Math.max(0, (p.inv - 0.31) / 0.14);
      if (flash) c.globalAlpha = 1;
      c.save();
      c.translate(x, y);
      if (!reduced) c.scale(1 + flash * 0.18, 1 - flash * 0.18);
      cube(
        0,
        0,
        48,
        p.id,
        p.angle,
        p.bag[p.slot].id,
        p.vx * 0.001,
        recoil[p.id],
        flash,
      );
      c.restore();
      c.globalAlpha = 1;
      if (p.parry > 0) {
        c.beginPath();
        c.arc(x, y, 60, 0, TAU);
        c.strokeStyle = white;
        c.lineWidth = 6;
        c.stroke();
      }
      if (p.charge > 0)
        glow(
          x + Math.cos(p.angle) * 81,
          y + 12 + Math.sin(p.angle) * 81,
          44,
          "#fff9ab",
        );
      for (let j = 0; j < 2; j++)
        rect(x - 23 + j * 25, y - 42, 21, 8, p.hp > j ? col : "#424b68");
      if (p.id === me) path([x - 7, y - 56, x + 7, y - 56, x, y - 47], white);
      const w = p.bag[p.slot];
      if (w.load)
        rect(x - 24, y + 32, 48 * (1 - w.load / A.stats(w).reload), 4, gold);
    }
    drawBursts(dt);
    fx = fx.filter((f) => (f.life -= dt) > 0);
    for (const f of fx) {
      f.x += f.vx * dt;
      f.y += f.vy * dt;
      f.vy += 600 * dt;
      c.globalAlpha = Math.min(1, f.life * 6);
      rect(f.x, f.y, f.size, f.size, f.col);
    }
    c.globalAlpha = 1;
    c.restore();
    if (red > 0) {
      c.save();
      c.globalAlpha = red;
      const g = c.createRadialGradient(768, 432, 260, 768, 432, 820);
      g.addColorStop(0, "#ff264000");
      g.addColorStop(1, "#ff254aaf");
      rect(0, 0, 1536, 864, g);
      for (const y of [0, 857]) rect(0, y, 1536, 7, "#ff4773");
      c.restore();
      red = Math.max(0, red - dt * 3);
    }
    if (s.phase === "play") sights(s, s.players[me]);
    if (mark > 0) {
      c.save();
      c.globalAlpha = Math.min(1, mark * 2);
      c.translate(input.mx * 6, input.my * 6);
      for (let j = 0; j < 4; j++) {
        c.rotate(Math.PI / 2);
        path([7, 7, 14 + mark * 8, 14 + mark * 8], gold, 4);
      }
      c.restore();
      mark = Math.max(0, mark - dt * 4.5);
    }
    hud(s);
    if (s.phase === "ready" || (s.phase === "result" && s.time < 1.36)) {
      const ready = s.phase === "ready";
      rect(0, 0, 1536, 864, "#080d223e");
      rect(350, 293, 836, 201, "#0b132aea");
      txt(
        ready
          ? "ROUND " + s.round + "　/　" + maps[s.map][0]
          : "ROUND " + s.round,
        768,
        332,
        23,
        gold,
      );
      txt(
        ready
          ? Math.ceil(s.time)
          : s.winner === -1
            ? "무승부"
            : s.winner === me
              ? "라운드 승리"
              : "라운드 패배",
        768,
        392,
        54,
        ready || s.winner < 0 ? white : colors[s.winner],
      );
      txt(
        ready
          ? maps[s.map][1]
          : s.reason +
              "　 ·　 " +
              s.players[0].score +
              "  :  " +
              s.players[1].score,
        768,
        457,
        21,
        "#cad7e9",
      );
    }
  }
  function tone(f, len = 0.08, volume = 0.055, kind = "sine", end = f * 0.4) {
    if (!sound || !ac || ac.state !== "running") return;
    const osc = ac.createOscillator(),
      g = ac.createGain(),
      now = ac.currentTime;
    osc.type = kind;
    osc.frequency.value = f;
    osc.frequency.exponentialRampToValueAtTime(end, now + len);
    g.gain.value = volume;
    g.gain.exponentialRampToValueAtTime(0.0001, now + len);
    osc.connect(g);
    g.connect(ac.destination);
    osc.start();
    osc.stop(now + len);
  }
  // Short filtered transients separate gunfire, cracking terrain and body hits.
  function crack(hz, duration, volume) {
    if (!sound || !ac || ac.state !== "running") return;
    const noise = ac.createBuffer(
      1,
      Math.ceil(ac.sampleRate * duration),
      ac.sampleRate,
    );
    const samples = noise.getChannelData(0);
    for (let i = 0; i < samples.length; i++)
      samples[i] = (Math.random() * 2 - 1) * (1 - i / samples.length) ** 3;
    const src = ac.createBufferSource(),
      filter = ac.createBiquadFilter(),
      gain = ac.createGain();
    src.buffer = noise;
    filter.frequency.value = hz;
    gain.gain.value = volume;
    src.connect(filter);
    filter.connect(gain);
    gain.connect(ac.destination);
    src.start();
  }
  function effect(e) {
    let col = colors[e.id],
      n = 0;
    switch (e.type) {
      case "fire": {
        const k = e.kind;
        recoil[e.id] = [0.78, 0.95, 1.2, 1.35][k];
        tone([235, 580, 158, 120][k], 0.16, 0.14, "triangle", 38);
        crack([5300, 8000, 3600, 2100][k], k === 2 ? 0.21 : 0.12, 0.37);
        const d = [5, 9, 7, 6][k];
        ring(
          e.x + Math.cos(e.angle) * d,
          e.y + Math.sin(e.angle) * d + 2,
          17 + 5 * k,
          gold,
          0.09,
          true,
        );
        if (e.id === me) shake = Math.max(shake, [1.2, 1.8, 3.1, 3.6][k]);
        n = 6;
        break;
      }
      case "fade":
        n = 3;
        break;
      case "blast": {
        const heavy = e.kind === 3;
        ring(
          e.x,
          e.y,
          e.radius * 6,
          heavy ? "#ff9454" : gold,
          heavy ? 0.29 : 0.19,
        );
        n = heavy ? 32 : e.kind === 2 ? 5 : 13;
        col = heavy ? gold : "#a6bfd7";
        crack(
          heavy ? 1400 : 3300,
          heavy ? 0.26 : 0.12,
          e.kind === 2 ? 0.075 : 0.23,
        );
        tone(
          heavy ? 120 : 175,
          heavy ? 0.36 : 0.12,
          heavy ? 0.19 : 0.044,
          "triangle",
          30,
        );
        if (heavy) shake = Math.max(shake, 3.5);
        break;
      }
      case "out":
      case "hurt": {
        const mine = e.id === me,
          kill = e.type === "out";
        const connected = e.attacker === me && !mine;
        shake = Math.max(shake, kill ? 9 : mine ? 7 : 3.5);
        ring(
          e.x,
          e.y,
          kill ? 87 : 50,
          kill ? gold : white,
          kill ? 0.35 : 0.21,
          true,
        );
        if (mine) {
          red = 1;
          tone(154, 0.32, 0.25, "sawtooth", 33);
          crack(1200, 0.28, 0.38);
        } else if (connected) {
          mark = 1;
          tone(1140, 0.14, 0.105, "sine", 560);
          tone(1830, 0.09, 0.06, "triangle", 820);
          crack(4700, 0.09, 0.27);
        }
        if (kill) {
          tone(94, 0.45, 0.22, "triangle", 30);
          crack(2300, 0.25, 0.35);
        }
        n = kill ? 50 : 24;
        break;
      }
      case "break":
        tone(115, 0.25, 0.085, "sawtooth", 24);
        n = 18;
        break;
      case "build":
        tone(360, 0.13, 0.05, "sine", 880);
        n = 10;
        col = "#9b86ff";
        break;

      case "pin":
      case "reflect":
        ring(e.x, e.y, 43, gold, 0.18, true);
        tone(1430, 0.26, 0.07);
        n = 20;
        col = gold;
        break;
      case "jump":
        tone(238, 0.09, 0.025, "sine", 422);
        n = 4;
        break;
      case "guard":
      case "load":
        tone(660, 0.07);
        break;
      case "denied":
        if (e.id === me) {
          tone(100);
          toast(
            state.elapsed >= 35
              ? "붕괴 중에는 건설할 수 없어요."
              : !state.players[me].wall
                ? "남은 건설 횟수가 없어요."
                : "빈 공간을 조준하세요.",
          );
        }
        break;
      case "go":
        tone(800, 0.22, 0.04, "sine", 1260);
    }
    for (let j = 0; j < n; j++)
      fx.push({
        col,
        x: e.x * 6,
        y: e.y * 6,
        vx: Math.random() * 450 - 225,
        vy: -Math.random() * 355 + 80,
        life: 0.12 + Math.random() * 0.28,
        size: 3 + Math.random() * 6,
      });
  }
  const panel = $("panel");
  function toast(msg) {
    $("toast").textContent = msg;
    $("toast").hidden = false;
    clearTimeout(notice);
    notice = setTimeout(() => ($("toast").hidden = true), 2600);
  }
  function display(mode) {
    $("home").hidden =
      $("bottom").hidden =
      document.querySelector("header").hidden =
        mode !== "home";
    $("leave").hidden = mode !== "play";
    canvas.style.cursor = mode === "play" ? "none" : "default";
    panel.hidden = mode !== "modal";
    if (panel.hidden) panel.replaceChildren();
    screen = mode;
  }
  function modal(tag, title, content, actions = []) {
    display("modal");
    panel.innerHTML =
      '<div class="box"><div class="tag">' +
      tag +
      "</div><h2>" +
      title +
      "</h2>" +
      content +
      "</div>";
    if (actions.length) {
      const list = document.createElement("div");
      list.className = "actions";
      panel.firstChild.append(list);
      for (const [name, fn, style] of actions) {
        const b = document.createElement("button");
        b.textContent = name;
        b.onclick = fn;
        b.className = style || "";
        list.append(b);
      }
    }
  }
  function resetControls() {
    for (const k of ["left", "right", "fire", ...keyOnce]) input[k] = false;
  }
  function clean() {
    resetControls();
    state = null;
    fx = [];
    bursts = [];
    red = mark = shake = 0;
    recoil = [0, 0];
    lastSeq = 0;
    paused = false;
    selection = null;
    view = "";
  }
  function home() {
    $("toast").hidden = true;
    if (socket) {
      const ws = socket;
      socket = null;
      ws.close();
    }
    clean();
    me = 0;
    display("home");
    $("mapname").textContent = maps[map][0];
    if (location.search && location.protocol !== "file:")
      history.replaceState(null, "", location.pathname);
  }
  function solo() {
    clean();
    me = 0;
    state = A.start(map, true, single);
    updateUI();
  }
  function send(obj) {
    if (socket?.readyState === 1) socket.send(JSON.stringify(obj));
  }
  function connect(code) {
    if (!/^https?:$/.test(location.protocol)) {
      modal(
        "ONLINE",
        "서버 주소에서 접속하세요",
        "<p>초대 대전은 서버가 필요해요.<br>프로젝트 폴더에서 npm ci 후 npm start를 실행하고<br>브라우저에서 http://localhost:3000을 여세요.</p>",
        [["돌아가기", home]],
      );
      return;
    }
    clean();
    modal("ONLINE", "서버 연결 중…", "", [["취소", home]]);
    const ws = (socket = new WebSocket(
      (location.protocol === "https:" ? "wss://" : "ws://") +
        location.host +
        "/battle",
    ));
    const timer = setTimeout(() => {
      if (ws === socket && ws.readyState !== 1) {
        home();
        toast("서버 응답이 없어요.");
      }
    }, 6500);
    ws.onopen = () => {
      clearTimeout(timer);
      if (socket === ws)
        send(code ? { type: "join", code } : { type: "create", map, single });
    };
    ws.onclose = () => {
      if (socket === ws) {
        home();
        toast("대전 서버 연결이 끊겼어요.");
      }
    };
    ws.onmessage = (e) => {
      if (socket !== ws) return;
      const m = JSON.parse(e.data);
      if (m.type === "error") {
        home();
        toast(m.msg);
        return;
      }
      if (m.type === "joined") {
        me = m.id;
        if (me === 0) {
          const url = new URL(location.href);
          url.searchParams.set("room", m.code);
          modal(
            "PRIVATE MATCH　 /　 1 OF 2",
            "친구를 기다리는 중",
            '<p>같은 서버에 접속한 친구에게 코드를 알려주세요.</p><div class="code">' +
              m.code +
              '</div><div id="url"></div>',
            [
              ["취소", home],
              [
                "초대 링크 복사",
                async () => {
                  try {
                    await navigator.clipboard.writeText(url.href);
                    toast("초대 링크를 복사했어요.");
                  } catch {
                    const t = document.createElement("input");
                    t.value = url.href;
                    $("url").replaceChildren(t);
                    t.select();
                  }
                },
                "primary",
              ],
            ],
          );
        }
      }
      if (m.type === "state") {
        if (m.terrain) grid = A.unpack(m.terrain);
        if (state?.phase === "over" && m.state.phase !== "over") clean();
        state = m.state;
        state.grid = grid;
        updateUI();
      }
    };
  }
  function join(code = "") {
    modal(
      "PRIVATE MATCH",
      "코드로 참가",
      '<p>친구가 보낸 6자리 방 코드를 입력하세요.</p><input id="room" maxlength="6" placeholder="ABC234" autocomplete="off" aria-label="방 코드">',
      [
        ["뒤로", home],
        ["참가하기", submit, "primary"],
      ],
    );
    const box = $("room");
    box.value = code;
    box.focus();
    function submit() {
      const v = box.value.trim().toUpperCase();
      if (/^[A-Z0-9]{6}$/.test(v)) connect(v);
      else toast("영문과 숫자 6자리를 입력하세요.");
    }
    box.onkeydown = (e) => {
      if (e.key === "Enter") submit();
    };
  }
  function pick(index, slot) {
    if (state.solo) A.choose(state, me, index, slot);
    else {
      send({ type: "pick", index, slot, stage: state.players[me].stage });
      return;
    }
    selection = null;
    view = "";
    updateUI();
  }
  function singleDraft(p) {
    const skill = p.stage === "passive";
    const actions = [];
    if (skill && p.reroll) actions.push(["↻　다시 뽑기 1회", () => pick(-1)]);
    actions.push([state.solo ? "메뉴" : "방 나가기", home]);
    const current = guns[p.bag[0].id].name;
    const title = skill
      ? "패시브 선택"
      : state.round === 1
        ? "첫 무기 선택"
        : "이번 라운드 무기 교체";
    const sub = skill
      ? current + " 장착 · 패시브는 총을 바꿔도 매치 끝까지 유지돼요."
      : (state.round === 1 ? "" : current + " 교체 · ") + maps[state.map][1];
    modal(
      "ROUND " +
        state.round +
        "　 /　 " +
        maps[state.map][0] +
        "　 ·　 " +
        (skill ? "2" : "1") +
        " / 2　 ·　 <span id='timer'></span>",
      title,
      "<p>" +
        sub +
        "</p><div class='cards' id='cards'></div><div class='owned'>보유 패시브　" +
        (p.skills.map((i) => A.passives[i][0]).join("　·　") || "없음") +
        "</div>",
      actions,
    );
    p.cards.forEach((o, i) => {
      const b = document.createElement("button");
      const id = o.gun,
        g = guns[id];
      const [name, info] = skill ? A.passives[o.skill] : [g.name, g.info];
      b.className = "card" + (skill ? "" : " new");
      const glyph = [
        "+1",
        "-20%",
        "↑↑↑",
        "+12%",
        "+10%",
        "+50ms",
        "+1",
        "+2",
        "-25%",
      ];
      const icon = skill
        ? "<span class='glyph'>" + glyph[o.skill] + "</span>"
        : "<canvas width='216' height='115'></canvas>";
      b.innerHTML =
        "<span class='tag'>0" +
        (i + 1) +
        "　" +
        (skill
          ? "공통 패시브"
          : g.mag +
            Number(p.skills.includes(0)) +
            "발 · " +
            ((g.range / 8) * (p.skills.includes(4) ? 1.1 : 1)).toFixed(1) +
            "칸") +
        "</span>" +
        icon +
        "<strong>" +
        name +
        "</strong><small>" +
        info +
        "</small>";
      if (!skill) {
        const brush = b.querySelector("canvas").getContext("2d");
        brush.scale(2, 2);
        gun(brush, id === 1 ? 25 : 33, 31, -0.18, id, gold);
      }
      b.onclick = () => pick(i);
      $("cards").append(b);
    });
  }
  function draft(p) {
    if (state.single) return singleDraft(p);
    const replace = selection !== null;
    const actions = [];
    if (replace)
      actions.push([
        "뒤로",
        () => {
          selection = null;
          view = "";
          updateUI();
        },
      ]);
    else if (p.reroll) actions.push(["↻　다시 뽑기  1회", () => pick(-1)]);
    actions.push([state.solo ? "메뉴" : "방 나가기", home]);
    const hint = replace
      ? "교체하면 선택한 총의 강화가 사라집니다."
      : maps[state.map][1];
    modal(
      "ROUND " +
        state.round +
        "　 /　 " +
        maps[state.map][0] +
        '　 ·　 <span id="timer"></span>',
      replace
        ? guns[p.cards[selection].gun].name + "으로 교체할 무기 선택"
        : "이번 라운드의 선택",
      "<p>" + hint + '</p><div class="cards" id="cards"></div>',
      actions,
    );
    const choices = replace ? p.bag : p.cards;
    choices.forEach((o, i) => {
      const w = replace ? o : p.bag[o.slot],
        id = o.gun ?? w.id;
      const b = document.createElement("button");
      b.className = "card" + (o.gun != null ? " new" : "");
      const label = replace
        ? "교체할 무기"
        : o.gun != null
          ? "새 무기"
          : guns[id].name + " 강화";
      const title = replace || o.gun != null ? guns[id].name : perks[o.mod][0];
      const description = replace
        ? w.mods.map((j) => perks[j][0]).join(" · ") || "강화 없음"
        : o.gun != null
          ? guns[id].info
          : perks[o.mod][1];
      b.innerHTML =
        '<span class="tag">0' +
        (i + 1) +
        "　" +
        label +
        '</span><canvas width="216" height="115"></canvas><strong>' +
        title +
        "</strong><small>" +
        description +
        "</small>";
      $("cards").append(b);
      const g = b.querySelector("canvas").getContext("2d");
      g.scale(2, 2);
      gun(
        g,
        id === 1 ? 25 : 33,
        31,
        -0.18,
        id,
        o.gun != null ? gold : colors[me],
      );
      b.onclick = () => {
        if (replace) pick(selection, i);
        else if (o.gun != null && p.bag.length === 2) {
          selection = i;
          view = "";
          updateUI();
        } else pick(i);
      };
    });
  }
  function updateUI() {
    if (!state || paused) return;
    const p = state.players[me],
      phase = state.phase;
    const key = [
      state.round,
      phase,
      p.stage,
      p.chosen,
      p.reroll,
      selection,
    ].join(":");
    if (key !== view) {
      view = key;
      if (phase !== "draft") selection = null;
      resetControls();
      if (phase === "draft") {
        if (p.chosen)
          modal(
            "ROUND " + state.round,
            "상대 선택 대기 중",
            '<p>곧 대전이 시작됩니다.　<span id="timer"></span></p>',
          );
        else draft(p);
      } else if (phase === "over") {
        const won = state.winner === me;
        modal(
          "MATCH OVER　 /　 BEST OF 5",
          won ? "승리!" : "패배",
          '<div class="code">' +
            p.score +
            " : " +
            state.players[1 - me].score +
            "</div>",
          [
            ["메뉴", home],
            [
              "한 판 더",
              () => {
                if (state.solo) solo();
                else {
                  send({ type: "again" });
                  modal("REMATCH", "상대의 재대결 수락 대기 중", "", [
                    ["메뉴", home],
                  ]);
                }
              },
              "primary",
            ],
          ],
        );
      } else display("play");
    }
    if ($("timer")) $("timer").textContent = Math.ceil(state.time) + "초";
  }
  function help() {
    const rows = [
      ["A / D　·　Space", "좌우 이동 · 점프 후 한 번 더 점프"],
      ["마우스　·　좌클릭", "조준 · 발사 (누르고 있으면 연속 발사)"],
      ["우클릭", "0.18초 패링 · 조준 방향으로 반사"],
      ["E + 좌우 조준", "세로벽 · 총탄을 막고 충돌 지점이 파괴됨"],
      ["E + 상하 조준", "가로 발판 · 흰 마름모를 쏘면 파괴"],
      ["Q / 휠　·　R", "2총 모드에서 무기 교체 · R 재장전"],
      ["ESC", "연습 일시정지 · 온라인 나가기"],
    ];
    modal(
      "FIELD MANUAL",
      "먼저 3라운드를 이기세요",
      "<p>벽에 닿으면 원형으로 폭발합니다. 두 번 피격되거나 떨어지면 탈락합니다.</p>" +
        rows
          .map(([a, b]) => '<div class="row"><b>' + a + "</b>" + b + "</div>")
          .join(""),
      [["확인", home, "primary"]],
    );
  }
  function leave() {
    if (!state) return home();
    if (!state.solo) return home();
    if (paused) {
      paused = false;
      view = "";
      updateUI();
      return;
    }
    paused = true;
    resetControls();
    modal("PRACTICE", "일시정지", "", [
      ["메뉴", home],
      ["다시 시작", solo],
      ["계속하기", leave, "primary"],
    ]);
  }
  $("create").onclick = () => connect();
  $("join").onclick = () => join();
  function mode(value) {
    single = value;
    $("one").setAttribute("aria-pressed", String(value));
    $("two").setAttribute("aria-pressed", String(!value));
    $("swapHint").hidden = value;
  }
  $("one").onclick = () => mode(true);
  $("two").onclick = () => mode(false);
  $("solo").onclick = solo;
  $("leave").onclick = leave;
  $("help").onclick = help;
  $("prev").onclick = () => {
    map = (map + 2) % 3;
    home();
  };
  $("next").onclick = () => {
    map = (map + 1) % 3;
    home();
  };
  $("full").onclick = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {
      toast("전체 화면을 열 수 없어요.");
    }
  };
  function soundIcon() {
    $("audio").innerHTML =
      '<svg viewBox="0 0 24 24"><path d="M3 9H7L12 5V19L7 15H3Z ' +
      (sound
        ? "M15 8Q19 12 15 16M18 5Q25 12 18 19"
        : "M16 9L22 15M16 15L22 9") +
      '"/></svg>';
  }
  $("audio").onclick = () => {
    sound = !sound;
    soundIcon();
    tone(630);
  };
  document.addEventListener("pointerdown", () => {
    if (sound && window.AudioContext) {
      ac ??= new AudioContext();
      ac.resume();
    }
  });
  function pointer(e) {
    const r = canvas.getBoundingClientRect();
    input.mx = ((e.clientX - r.left) * 256) / r.width;
    input.my = ((e.clientY - r.top) * 144) / r.height;
  }
  canvas.addEventListener("pointermove", pointer);
  canvas.oncontextmenu = (e) => e.preventDefault();
  canvas.onpointerdown = (e) => {
    if (screen !== "play") return;
    pointer(e);
    if (e.button === 0) input.fire = input.tap = true;
    if (e.button === 2) input.parry = true;
  };
  window.addEventListener("pointerup", (e) => {
    if (e.button === 0) input.fire = false;
  });
  window.addEventListener("blur", resetControls);
  canvas.onwheel = (e) => {
    e.preventDefault();
    input.swap = true;
  };
  const keys = {
    KeyA: "left",
    KeyD: "right",
    Space: "jump",
    KeyW: "jump",
    KeyR: "reload",
    KeyQ: "swap",
    KeyE: "build",
  };
  window.onkeydown = (e) => {
    if (e.repeat) return;
    if (e.code === "Escape") {
      if (selection !== null) {
        selection = null;
        view = "";
        updateUI();
      } else if (state?.phase === "over") home();
      else leave();
      return;
    }
    if (screen === "home" && e.code === "KeyH") help();
    if (screen === "play" && keys[e.code]) {
      e.preventDefault();
      input[keys[e.code]] = true;
    }
    if (
      screen === "modal" &&
      state?.phase === "draft" &&
      /^Digit[1-3]$/.test(e.code)
    )
      $("cards")?.children[Number(e.key) - 1]?.click();
  };
  window.onkeyup = (e) => {
    if (["KeyA", "KeyD"].includes(e.code)) input[keys[e.code]] = false;
  };
  function clearEdges() {
    for (const k of keyOnce) input[k] = false;
  }
  setInterval(() => {
    if (socket && state?.phase === "play") {
      send({ type: "input", ...input });
      clearEdges();
    }
  }, 1000 / 60);
  let last = performance.now(),
    acc = 0;
  function loop(ms) {
    const dt = Math.min(0.1, (ms - last) / 1000);
    last = ms;
    if (state) {
      if (state.solo && !paused) {
        acc += dt;
        while (acc >= A.DT) {
          A.tick(state, [{ ...input, fire: input.fire || input.tap }]);
          acc -= A.DT;
          clearEdges();
          updateUI();
        }
      }
      battle(state, dt);
    } else title(ms * 0.001);
    requestAnimationFrame(loop);
  }
  const code = new URLSearchParams(location.search).get("room");
  soundIcon();
  home();
  if (code) join(code);
  requestAnimationFrame(loop);
})();
