/** Standalone local development server, authored for this export.
 * Binds to localhost. This is not an Internet authentication service.
 */
import { createServer, type Server } from "node:http";
import { readFileSync, writeFileSync, renameSync, mkdirSync, existsSync, } from "node:fs";
import { resolve, dirname, extname, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { WebSocketServer, WebSocket } from "ws";
import { setup, validateAction, applyAction, viewFor, isGameOver, meta } from "./game.js";

//---------------------------------------------------------------------------

type State = ReturnType<typeof setup>;
type Room = { state: State; clients: Map<WebSocket, string>; };

//---------------------------------------------------------------------------

export function createGameServer(
    options: { dataDir?: string; publicDir?: string; } = {},
): Server {
    const dataDir = resolve(options.dataDir ?? "data");
    const here = dirname(fileURLToPath(import.meta.url));
    
    const publicDir = resolve(
        options.publicDir ??
        (existsSync(resolve(here, "public"))
            ? resolve(here, "public")
            : resolve(here, "../dist/public")),
    );
    mkdirSync(dataDir, { recursive: true });

    const rooms = new Map<string, Room>();
    const types: Record<string, string> = {
        ".html": "text/html; charset=utf-8",
        ".css": "text/css; charset=utf-8",
        ".js": "text/javascript; charset=utf-8",
        ".json": "application/json",
        ".png": "image/png",
        ".woff2": "font/woff2",
        ".svg": "image/svg+xml",
        ".map": "application/json",
    };

    const server = createServer((req, res) => {
        if (req.method !== "GET" && req.method !== "HEAD") {
            res.writeHead(405).end();
            return;
        }
        let pathname: string;
        try {
            pathname = decodeURIComponent(
                new URL(req.url ?? "/", "http://localhost").pathname,
            );
        } catch {
            res.writeHead(400).end();
            return;
        }
        const path = resolve(
            publicDir,
            "." + (pathname === "/" ? "/index.html" : pathname),
        );
        if (!path.startsWith(publicDir + sep)) {
            res.writeHead(403).end();
            return;
        }
        try {
            const content = readFileSync(path);
            res.writeHead(200, {
                "Content-Type": types[extname(path)] ?? "application/octet-stream",
                "X-Content-Type-Options": "nosniff",
                "Cache-Control": "no-cache",
            });
            res.end(req.method === "HEAD" ? undefined : content);
        } catch {
            res.writeHead(404, { "Content-Type": "text/plain" }).end("Not found");
        }
    });

    const wss = new WebSocketServer({ noServer: true, maxPayload: 16384 });
    function persist(name: string, room: Room) {
        const path = resolve(dataDir, name + ".json");
        writeFileSync(
            path + ".tmp",
            JSON.stringify({ version: 1, state: room.state }, null, 2),
        );
        renameSync(path + ".tmp", path);
    }

    function send(ws: WebSocket, message: unknown) {
        if (ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify(message));
    }

    function broadcast(room: Room) {
        for (const [ws, id] of room.clients) {
            const result = isGameOver(room.state);
            send(ws, {
                type: "state",
                status: result.over ? "over" : "playing",
                seats: [room.state.owner],
                you: id,
                connected: room.clients.size,
                view: viewFor(room.state, id),
                result,
                meta,
            });
        }
    }

    server.on("upgrade", (req, socket, head) => {
        const host = req.headers.host ?? "";
        if (req.headers.origin) {
            try {
                const originHost = new URL(req.headers.origin).host;
                if (originHost !== host && !(isLoopbackHost(originHost) && isLoopbackHost(host))) {
                    socket.end("HTTP/1.1 403 Forbidden\r\n\r\n");
                    return;
                }
            } catch {
                socket.destroy();
                return;
            }
        }
        const match = /^\/ws\/([a-zA-Z0-9_-]{1,100})$/.exec(req.url ?? "");
        if (!match) {
            socket.end("HTTP/1.1 400 Bad Request\r\n\r\n");
            return;
        }
        wss.handleUpgrade(req, socket, head, (ws) => {
            const name = match[1];
            let joined: Room | undefined;
            let id = "";
            ws.on("error", () => { });
            ws.on("message", (raw) => {
                try {
                    const message = JSON.parse(raw.toString());
                    if (message.type === "join") {
                        if (joined) {
                            send(ws, { type: "error", error: "Already joined." });
                            return;
                        }
                        if (
                            typeof message.playerId !== "string" ||
                            !/^[\w-]{1,100}$/.test(message.playerId)
                        ) {
                            send(ws, { type: "error", error: "Invalid player identity." });
                            return;
                        }
                        id = message.playerId;
                        joined = rooms.get(name);
                        if (!joined) {
                            const path = resolve(dataDir, name + ".json");
                            const state = existsSync(path)
                                ? JSON.parse(readFileSync(path, "utf8")).state
                                : setup([id]);
                            joined = { state, clients: new Map() };
                            rooms.set(name, joined);
                            persist(name, joined);
                        }
                        joined.clients.set(ws, id);
                        broadcast(joined);
                        return;
                    }
                    if (!joined) {
                        send(ws, { type: "error", error: "Join before acting." });
                        return;
                    }
                    if (message.type === "action") {
                        const validation = validateAction(joined.state, id, message.action);
                        if (!validation.ok) {
                            send(ws, {
                                type: "error",
                                error:
                                    "error" in validation ? validation.error : "Invalid action.",
                            });
                            return;
                        }
                        joined.state = applyAction(joined.state, id, message.action);
                        persist(name, joined);
                        broadcast(joined);
                        return;
                    }
                    if (message.type === "reset" && id === joined.state.owner) {
                        joined.state = setup([id]);
                        persist(name, joined);
                        broadcast(joined);
                        return;
                    }
                    send(ws, {
                        type: "error",
                        error: "Unknown or unauthorized message.",
                    });
                } catch (error) {
                    console.error("Request failed:", error);
                    send(ws, {
                        type: "error",
                        error: "Unable to process that action. Check the server console.",
                    });
                }
            });
            ws.on("close", () => {
                if (joined) {
                    joined.clients.delete(ws);
                    broadcast(joined);
                }
            });
        });
    });

    server.on("close", () => {
        for (const ws of wss.clients) ws.terminate();
        wss.close();
    });
    
    return server;
}

//---------------------------------------------------------------------------

function isLoopbackHost(value: string) {
    const hostname = value.replace(/:\d+$/, "").replace(/^\[|\]$/g, "").toLowerCase();
    return hostname === "localhost" || hostname === "127.0.0.1" || hostname === "::1";
}

//---------------------------------------------------------------------------

const main =
    process.argv[1] &&
    resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (main) {
    const port = Number(process.env.PORT ?? 3000);
    const server = createGameServer({ dataDir: process.env.DATA_DIR ?? "data" });

    server.listen(port, "127.0.0.1",
        () => {
            console.log(`Dicebound ready: http://localhost:${port}\nSaves: ${resolve(process.env.DATA_DIR ?? "data")}`);
        }
    );
}
