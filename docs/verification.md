# Verification report

## Standalone archive edition
- Clean dependency install: `pnpm install` passed.
- TypeScript check and unminified Vite client build, plus server emit: passed.
- `pnpm test`: **9 tests passed, 0 failed**.
- `pnpm audit`: **0 reported vulnerabilities** at export time; future advisory results can change.
- The initial ws version had reported advisories; it was updated to the audited version 8.23.4 and locked before packaging.
- Server tests used real HTTP requests and WebSocket clients, including save reload after server restart.

### Tests
1. Deterministic rules and immutable inputs.
2. Malformed/duplicate/out-of-range/unauthorized actions rejected.
3. Deck order and RNG state omitted from player view.
4. Bloodletting then Transfusion transfers Bleed.
5. Focus removes exactly one die.
6. Removed Aftermath card stays out of the draw pile.
7. A full reference route reaches victory with bounded HP.
8. Defeat and exhausted treatment supplies.
9. HTTP page and assets, protected non-public files, socket state broadcast, spectator rejection, and disk persistence across server restart.

The original hosted edition previously passed 19 tests, including platform metadata and room-state tests. Those platform-only tests are not represented as tests of this standalone server; this export has its own nine-test suite.

## Limits
No browser-rendering, mobile interaction, or measured frame-rate pass was completed. The hosted browser check stopped at required account sign-in. The standalone server is for localhost development, not production authentication. Gameplay limitations and chosen prototype rules are documented in README.md and design-decisions.md.

## Packaging
Only authored game files, task artifacts, image/font assets and their licenses, and the new local server are included. No platform transport code, credentials, private instructions, internal tool logs, installed node_modules, personal saves, or git history are bundled. Run pnpm install after extracting; this downloads dependencies specified by pnpm-lock.yaml.
