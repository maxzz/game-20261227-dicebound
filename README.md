# Dicebound — Ruins of Fate

A standalone, locally buildable edition of the pixel-art fantasy dice game. The game rules and browser interface match the hosted prototype; the local HTTP/WebSocket server is newly authored for this archive.

## Requirements
- Node.js **22.12 or newer**
- **pnpm** 10 or newer
- A modern desktop or mobile browser
- Internet access for the first dependency installation only

No Higgsfield credentials, API keys, Cloudflare account, Bun installation, or AI generation calls are required for local play. Fonts and image assets are included. Node/pnpm themselves and cross-platform node_modules are not bundled.

## Quick start
Open this folder in your IDE, then run:

```sh
pnpm install
pnpm dev
```

Open **http://localhost:5173**. Keep the terminal running. Stop with Ctrl+C.

`pnpm dev` starts the Vite client on port 5173 and the game server on port 3000. Vite proxies `/ws` to the game server and reloads the browser when client files change.

## Other commands

```sh
pnpm build      # Type-check, Vite-build the client, emit server JS + source maps
pnpm start      # Start the already-built game at http://localhost:3000
pnpm preview    # Build, then start the production server
pnpm test       # Build, then run rules and real local-server tests
pnpm audit      # Dependency advisory check
```

`pnpm-lock.yaml` pins dependencies. Client output is in `dist/public/`; the server and game rules emit to `dist/`. Client bundles are unminified.

## Folder map

```text
index.html                Vite HTML entry
vite.config.ts            Vite client build and dev-server proxy
src/
  game.ts                 Authoritative combat rules
  client.ts               Browser UI, input and action planning
  server.ts               Standalone local HTTP/WebSocket server
  app-meta.json           Local branding URLs
  prompts/
    manifest.json         Asset inventory; no video/audio generation occurred
    background.json       Exact background image request
    hero0.json ... hero3.json
    boss.json
    branding.json         Exact branding brief and composition settings
  assets/                 Original generated images, including both cover candidates
public/
  style.css
  assets/                 Ready-to-use game sprites, background, icon and covers
  fonts/                  Bundled fonts and licenses
scripts/dev.mjs
scripts/prepare-sprites.mjs
scripts/verify-package.mjs
tests/                    Rules and HTTP/WebSocket persistence tests
docs/
  original-game-brief.md   Full supplied design document
  conversation-transcript.md
  design-decisions.md      Prototype decisions, original design notes
  assets.csv
  verification.md
```

## Saves and rooms
Saves are JSON files in `data/`, created at runtime. A page reload reconnects to the same room. Closing/restarting the server preserves saves. Browser localStorage holds the player and room IDs. The in-game **New run** button creates another room.

Use `?room=my-test` to open a named room in multiple tabs. The first player owns the solo game; other identities spectate. To test a spectator, use a separate browser profile or private window. `PORT` and `DATA_DIR` environment variables change the listening port and save location.

Examples:
- macOS/Linux: `PORT=3001 pnpm start`
- PowerShell: `$env:PORT=3001; pnpm start`

## Local development security
The server binds only to `127.0.0.1`. Player IDs are local development identities, not authenticated accounts. Do not expose this server to the public Internet without adding authentication, authorization, rate limits, and appropriate hosting protections. No production secrets are included.

## Prompt provenance
The JSON files preserve all caller-authored generation prompts and submitted settings from this project, including original result URLs and generation references. Branding records include the submitted scene/icon briefs and final composition parameters, not provider-private prompt expansions. Generated gameplay assets have already been processed and included; you do not need to regenerate them to build the game. Outputs from another future generation will not necessarily be identical.

## Gameplay scope and known limitations
- One boss, three rotating attacks, four heroes, twenty abilities, eight fixed pre-encounter specialization choices.
- No equipment inventory, multi-encounter campaign, audio, or video assets.
- Ability cards preview current-state base potency, not the full chosen sequence. First-action setup can change second-action outcomes. Weakened subtracts 2 from each damage application; Opportunist adds a separate conditional application.
- Weakened expires after the affected hero acts. Some help wording in the original UI says "until the next round"; the rules source is authoritative.
- Same owner identity starts from the same deterministic seed. Specializations and choices vary the outcome; new room alone does not reseed that identity.
- The journal lists actions, not every numerical HP change. Balance and low-end mobile performance need further playtesting.
- The local build deliberately replaces proprietary hosting infrastructure rather than including it. This ZIP is self-contained project source, not a copy of that infrastructure.

## Transcript and documentation
The transcript includes all user/assistant prose and the community-listing decision available from the conversation. It does not contain private reasoning, credentials, internal instructions, or raw internal tool logs. The original uploaded brief is separate and complete. See `docs/verification.md` for tests and observed limitations.
