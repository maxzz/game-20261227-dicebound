import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { WebSocket } from "ws";
import { createGameServer } from "../dist/server.js";
async function listen(server) {
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  return server.address().port;
}
async function open(port, id) {
  const ws = new WebSocket(`ws://127.0.0.1:${port}/ws/test-room`),
    frames = [];
  ws.on("message", (raw) => frames.push(JSON.parse(raw)));
  await new Promise((r, j) => {
    ws.once("open", r);
    ws.once("error", j);
  });
  ws.send(JSON.stringify({ type: "join", playerId: id }));
  return {
    ws,
    frames,
    async wait(predicate) {
      for (let i = 0; i < 200; i++) {
        const found = frames.find(predicate);
        if (found) return found;
        await new Promise((r) => setTimeout(r, 10));
      }
      throw Error("No frame received");
    },
  };
}
test("HTTP assets, socket play, spectator rejection and disk persistence", async () => {
  const directory = await mkdtemp(join(tmpdir(), "dicebound-"));
  let server = createGameServer({ dataDir: directory });
  let clients = [];
  try {
    let port = await listen(server);
    assert.equal((await fetch(`http://127.0.0.1:${port}/`)).status, 200);
    assert.equal(
      (await fetch(`http://127.0.0.1:${port}/assets/hero0.png`)).status,
      200,
    );
    assert.equal(
      (await fetch(`http://127.0.0.1:${port}/src/server.ts`)).status,
      404,
    );
    const a = await open(port, "alice"),
      b = await open(port, "spectator");
    clients = [a, b];
    assert.equal((await a.wait((f) => f.type === "state")).view.phase, "ready");
    await b.wait((f) => f.type === "state");
    b.ws.send(
      JSON.stringify({
        type: "action",
        action: { type: "start", builds: [0, 0, 0, 0] },
      }),
    );
    assert.ok(await b.wait((f) => f.type === "error"));
    a.ws.send(
      JSON.stringify({
        type: "action",
        action: { type: "start", builds: [0, 0, 0, 0] },
      }),
    );
    const av = await a.wait((f) => f.view?.phase === "heroes");
    const bv = await b.wait((f) => f.view?.phase === "heroes");
    assert.deepEqual(av.view.heroes, bv.view.heroes);
    clients.forEach((c) => c.ws.terminate());
    await new Promise((r) => server.close(r));
    server = createGameServer({ dataDir: directory });
    port = await listen(server);
    const resumed = await open(port, "alice");
    clients = [resumed];
    assert.deepEqual(
      (await resumed.wait((f) => f.view?.phase === "heroes")).view.heroes,
      av.view.heroes,
    );
  } finally {
    clients.forEach((c) => c.ws.terminate());
    await new Promise((r) => server.close(r));
    await rm(directory, { recursive: true, force: true });
  }
});
