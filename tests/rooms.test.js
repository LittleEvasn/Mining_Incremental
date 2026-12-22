const test = require("node:test"),
  assert = require("node:assert/strict");
const { WebSocket } = require("ws");
const createServer = require("../server");
const once = require("node:events").once;
test(
  "invite, reject a third player, draft, live terrain update and leave",
  { timeout: 8500 },
  async (t) => {
    const server = createServer();
    const clients = [];
    t.after(() => {
      for (const ws of clients) ws.terminate();
      server.close();
    });
    server.listen(0, "127.0.0.1");
    await once(server, "listening");
    const url = "ws://127.0.0.1:" + server.address().port + "/battle";
    async function open() {
      const ws = new WebSocket(url);
      clients.push(ws);
      await once(ws, "open");
      const send = (m) => ws.send(JSON.stringify(m));
      const wait = (type, check = () => true) =>
        new Promise((resolve) => {
          function handle(d) {
            const msg = JSON.parse(d);
            if (msg.type === type && check(msg)) {
              ws.off("message", handle);
              resolve(msg);
            }
          }
          ws.on("message", handle);
        });
      return { ws, send, wait };
    }
    const a = await open(),
      b = await open(),
      c = await open();
    a.send({ type: "create", map: 1 });
    const { code } = await a.wait("joined");
    assert.equal(code.length, 6);
    b.send({ type: "join", code });
    assert.equal((await b.wait("joined")).id, 1);
    c.send({ type: "join", code });
    await c.wait("error");
    for (const p of [a, b]) p.send({ type: "pick", index: 0 });
    const { state } = await a.wait("state", (m) => m.state.phase === "play");
    assert.equal(state.map, 1);
    assert.deepEqual(state.players[1].cards, []);
    const both = Promise.all(
      [a, b].map((p) =>
        p.wait("state", (m) => m.state.version > state.version && m.terrain),
      ),
    );
    a.send({ type: "input", mx: 180, my: 95, build: true });
    const [first, second] = await both;
    assert.deepEqual(first.terrain, second.terrain);
    assert.equal(second.state.players[0].wall, 1);
    b.ws.close();
    await a.wait("error");
  },
);
