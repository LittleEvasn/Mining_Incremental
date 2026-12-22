const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const { randomInt } = require("node:crypto");
const { WebSocketServer } = require("ws");
const A = require("./game");
const files = {
  "/": "index.html",
  "/index.html": "index.html",
  "/style.css": "style.css",
  "/game.js": "game.js",
  "/client.js": "client.js",
};
const types = { html: "text/html", css: "text/css", js: "text/javascript" };
function createServer() {
  const rooms = new Map();
  const server = http.createServer((req, res) => {
    const key = req.url.split("?")[0];
    if (!Object.hasOwn(files, key)) {
      res.writeHead(404);
      res.end();
      return;
    }
    const file = files[key];
    res.writeHead(200, {
      "Content-Type": types[file.split(".").pop()] + "; charset=utf-8",
      "Cache-Control": "no-store",
    });
    fs.createReadStream(path.join(__dirname, file)).pipe(res);
  });
  const wss = new WebSocketServer({
    noServer: true,
    maxPayload: 2048,
    perMessageDeflate: false,
  });
  server.on("upgrade", (req, socket, head) => {
    if (
      req.url !== "/battle" ||
      wss.clients.size >= 200 ||
      (req.headers.origin &&
        !["http://", "https://"].some(
          (s) => req.headers.origin === s + req.headers.host,
        ))
    )
      return socket.destroy();
    wss.handleUpgrade(req, socket, head, (ws) => wss.emit("connection", ws));
  });
  function send(ws, obj) {
    if (ws.readyState === 1) ws.send(JSON.stringify(obj));
  }
  function init(r) {
    r.s = A.start(r.map, false, r.single);
    r.inputs = [{}, {}];
    for (const c of r.clients) {
      c.again = false;
      c.version = -1;
    }
  }
  wss.on("connection", (ws) => {
    ws.alive = true;
    ws.count = 0;
    ws.on("pong", () => (ws.alive = true));
    ws.on("error", () => ws.terminate());
    ws.on("message", (raw) => {
      if (++ws.count > 180) return ws.close(1008);
      let m;
      try {
        m = JSON.parse(raw.toString());
      } catch {
        return;
      }
      if (!m || typeof m !== "object") return;
      if (!ws.room) {
        let room;
        if (m.type === "create") {
          const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
          let code;
          do {
            code = Array.from(
              { length: 6 },
              () => chars[randomInt(chars.length)],
            ).join("");
          } while (rooms.has(code));
          room = {
            code,
            clients: [],
            single: m.single === true,
            map: [0, 1, 2].includes(m.map) ? m.map : 0,
          };
          rooms.set(code, room);
        } else if (m.type === "join") {
          room = rooms.get(m.code);
          if (!room || room.clients.length > 1) {
            send(ws, {
              type: "error",
              msg: room ? "이미 두 명이 참가했어요." : "방 코드를 확인하세요.",
            });
            return;
          }
        } else return;
        ws.room = room;
        ws.id = room.clients.length;
        room.clients.push(ws);
        send(ws, { type: "joined", code: room.code, id: ws.id });
        if (ws.id === 1) init(room);
        return;
      }
      const r = ws.room,
        s = r.s;
      if (!s) return;
      if (m.type === "pick" && (!m.stage || m.stage === s.players[ws.id].stage))
        A.choose(s, ws.id, m.index, m.slot);
      if (m.type === "again" && s.phase === "over") {
        ws.again = true;
        if (r.clients.every((c) => c.again)) init(r);
      }
      if (
        m.type === "input" &&
        s.phase === "play" &&
        Number.isFinite(m.mx) &&
        Number.isFinite(m.my)
      ) {
        const i = r.inputs[ws.id];
        i.mx = Math.max(0, Math.min(256, m.mx));
        i.my = Math.max(0, Math.min(144, m.my));
        for (const k of ["left", "right", "fire"]) i[k] = !!m[k];
        for (const k of ["build", "jump", "parry", "swap", "reload", "tap"])
          if (m[k]) i[k] = true;
        i.last = Date.now();
      }
    });
    ws.on("close", () => {
      const r = ws.room;
      if (!r || rooms.get(r.code) !== r) return;
      rooms.delete(r.code);
      for (const peer of r.clients)
        if (peer !== ws) {
          send(peer, { type: "error", msg: "상대가 방을 나갔어요." });
          peer.close();
        }
    });
  });
  let last = performance.now(),
    acc = 0,
    frame = 0;
  const loop = setInterval(() => {
    const now = performance.now();
    acc += Math.min(100, now - last);
    last = now;
    while (acc >= 1000 / 60) {
      acc -= 1000 / 60;
      frame++;
      if (frame % 60 === 0)
        for (const c of wss.clients) {
          c.count = 0;
          if (frame % 900 === 0) {
            if (!c.alive) c.terminate();
            else {
              c.alive = false;
              c.ping();
            }
          }
        }
      for (const r of rooms.values()) {
        if (!r.s) continue;
        const s = r.s;
        A.tick(
          s,
          r.inputs.map((i) =>
            Date.now() - i.last < 550 ? { ...i, fire: i.fire || i.tap } : {},
          ),
        );
        r.inputs = r.inputs.map(({ mx, my, left, right, fire, last }) => ({
          mx,
          my,
          left,
          right,
          fire,
          last,
        }));
        if (s.phase !== "play") r.inputs = [{}, {}];
        if (frame % 2 || (s.phase !== "play" && frame % 6)) continue;
        let packed;
        for (const c of r.clients) {
          if (c.bufferedAmount > 96000) continue;
          const need = c.version !== s.version;
          if (need && !packed) packed = A.runs(s.grid);
          send(c, {
            type: "state",
            state: {
              ...s,
              grid: undefined,
              players: s.players.map((p) =>
                p.id === c.id ? p : { ...p, cards: [] },
              ),
            },
            terrain: need ? packed : undefined,
          });
          c.version = s.version;
        }
      }
    }
  }, 5);
  server.on("close", () => {
    clearInterval(loop);
    wss.close();
  });
  return server;
}
if (require.main === module) {
  const port = Number(process.env.PORT) || 3000;
  createServer().listen(port, "0.0.0.0", () =>
    console.log("발밑주의  http://localhost:" + port),
  );
}
module.exports = createServer;
