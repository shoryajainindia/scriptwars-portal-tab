# PortalTab (2-Window Edition) — Cross-Window Physics Handoff

**[Live Demo → shoryajainindia.github.io/scriptwars-portal-tab](https://shoryajainindia.github.io/scriptwars-portal-tab/)**

**Script Wars 2026 · Task #03 (200 pts)**

A pure vanilla HTML, CSS, and JavaScript physics chamber where a glowing 3D energy sphere seamlessly flies from one browser window into adjacent browser windows across live, auto-detected desktop borders — using zero frameworks, zero physics engines, zero CDNs, and zero external requests.

## Features

- **4-Edge Auto-Detected Portals (`LEFT`, `RIGHT`, `TOP`, `BOTTOM`)** across 2, 3, or more peer windows with forgiving `EDGE_GAP_TOLERANCE = 180` px so OS window shadows, rounding, and slight spacing still link smoothly.
- **Exact Desktop-Space Velocity & Coordinate Transfer:** maps the ball center into global desktop coordinates using live viewport chrome offsets (`outerWidth - innerWidth`, `outerHeight - innerHeight`), preserving exact `vx`, `vy`, speed, and trajectory angle.
- **Atomic Ownership & Replay Protection:** unique `crypto.randomUUID()` transfer tokens, synchronous ownership release (`ball.isOwner = false` + removal in the exact same frame), `recentReceivedTokens` TTL cache (`3000ms`), and `handoff-ack` recovery fallback if a peer disappears mid-transfer.
- **Fast Heartbeat & Timeout Pruning:** `BroadcastChannel('portaltab-sync')` heartbeats every `350ms`, window-drag position polling every `120ms`, silent-peer pruning at `1500ms` (strictly `<= 2000ms`), and instant `'bye'` teardown on `beforeunload`.
- **Cosmic-Obsidian Glassmorphic Chamber:** HiDPI `<canvas>` 3D sphere shading, specular glint, velocity-based luminous trail ribbon, wall impact ripples, portal warp bursts, animated plasma portal curtains strictly matching each shared border overlap span, floating translucent HUD, and `Zero-G` / `Earth-G` toggle.
- **Interactive Click-and-Flick Slingshot:** drag directly from the sphere (or anywhere in the chamber) to aim with a live dashed trajectory arrow and speed pill; release to launch.
- **Accessibility & Motion Safety:** `[hidden] { display: none !important; }`, keyboard shortcuts, visible focus rings, and `@media (prefers-reduced-motion: reduce)`.

## Architecture

| File | Responsibility |
| --- | --- |
| `index.html` | Semantic shell, `<canvas>`, floating glassmorphic HUD, control dock, classic deferred `<script>` tags under `window.PortalTab`. |
| `styles.css` | Obsidian glassmorphic styling, responsive split-screen layout, `[hidden]` guard, and reduced-motion rules. |
| `js/geometry.js` | Pure UMD module (browser + Node-testable): `getWindowBounds`, `detectPortalLinks`, `isPointInPortalSpan`, `computeHandoffPayload`, `mapHandoffToLocal`, `createHandoffGuard`, `pruneStalePeers`. |
| `js/network.js` | `BroadcastChannel('portaltab-sync')` transport with `hello`, `heartbeat` (`350ms`), `bye`, `handoff`, `handoff-ack`, `claim-ball`, `120ms` position polling, and `200ms` stale-peer pruning. |
| `js/renderer.js` | HiDPI `<canvas>` renderer for chamber drafting grid, portal plasma curtains, closed glass walls, impact ripples, trail ribbon, 3D sphere, and slingshot trajectory vector. |
| `js/app.js` | Clamped delta-time (`dt <= 0.05s`) `requestAnimationFrame` physics loop, click-and-flick input, HUD telemetry, `Open 2nd Window`, recovery fallback, and `beforeunload` cleanup. |

## Setup & Testing Guide

### Recommended (Guaranteed Same-Origin `BroadcastChannel`)

Serve the `portal-tab/` folder over localhost using any static server (zero installs required with Python):

```bash
cd portal-tab
python -m http.server 8080
```

Then open `http://localhost:8080` in your browser.

*(Opening `index.html` directly via `file://` also works with zero CORS script errors because classic deferred scripts are used; however, some browser builds isolate `BroadcastChannel` per `file://` window. Use `http://localhost:8080` for guaranteed cross-window sync.)*

### 1. Testing Horizontal Left/Right Handoff
1. Click **Open 2nd Window** (or open a second browser window to the same URL) and place the two windows side-by-side.
2. Within `120–350ms`, the HUD switches from `SOLO` to `LINKED: 1`. The left window lights up `RIGHT`, and the right window lights up `LEFT`, igniting glowing cyan/emerald plasma curtains strictly along their overlapping vertical border.
3. Shift Window B `120px` lower than Window A and flick the sphere horizontally through the glowing right border of Window A. Notice the sphere emerges cleanly at the exact same physical horizon on Window B's left border — preserving exact speed and angle!
4. Aim above the glowing curtain (where Window A has no vertical overlap with Window B): the sphere bounces off the solid dark glass wall with a ripple ring.

### 2. Testing Vertical Top/Bottom Handoff & 3+ Windows (Bonus)
1. Arrange Window B directly **below** Window A (overlapping horizontally). `BOTTOM` on A and `TOP` on B ignite with violet/cyan plasma curtains.
2. Flick the sphere downward through the bottom edge of A (or switch to `Earth-G` gravity and let it fall!). It drops cleanly into the top edge of B.
3. Open a 3rd window (`Open 2nd Window` again) and chain A → B → C horizontally or in an L-shape (`RIGHT` + `BOTTOM`). The HUD updates to `LINKED: 2` and chains handoffs cleanly across all connected edges.

### 3. Testing Heartbeat Timeout & Clean Teardown
- **Graceful close:** Close Window B. Its `beforeunload` handler immediately broadcasts `'bye'`, and Window A reverts to `SOLO` with solid walls instantly.
- **Silent/frozen peer:** Freeze or suspend Window B in DevTools (or kill its tab process). Window A stops receiving `350ms` heartbeats and prunes the peer automatically after `1500ms` (checked every `200ms`, total `<= 1700ms <= 2000ms`), reverting the portal curtain back to a solid dark glass wall.
- **Mid-handoff safety:** If a peer disappears before sending `handoff-ack`, Window A recovers the sphere safely inward after peer drop or `950ms`. **Reset / Spawn** always restores a fresh sphere.

## Controls

| Input | Action |
| --- | --- |
| Drag anywhere on canvas | Aim slingshot trajectory vector; release to launch sphere |
| **Reset / Spawn** (`R`) | Spawn or reclaim the sphere inside this window |
| **Launch Random** (`Space`) | Fire the sphere at a random angle and speed |
| **Open 2nd Window** | Open a side-by-side popup linked via `?peer=1` |
| **Zero-G / Earth-G** (`G`) | Toggle gravity (`980 px/s²`, `0.86` wall restitution) |

## Deployment

PortalTab is 100% static with zero build step. Host the `portal-tab/` directory on any static provider (GitHub Pages, Cloudflare Pages, Netlify, or Vercel) with no build command and output directory set to `.`.

## Screenshots

![PortalTab — 3D Cross-Window Portal Chamber (Purple · Black · White Theme)](./screenshots/preview.png)

*Live capture from `https://shoryajainindia.github.io/scriptwars-portal-tab/` showing the glowing 3D orb streaking across the chamber at `916 px/s` with its ribbon trail, live bounds HUD, and 4-edge portal indicators (`LEFT`, `RIGHT`, `TOP`, `BOTTOM`).*

> **Try it live:** Click **Open 2nd Window** (or open the URL in two side-by-side browser windows) to watch the plasma portal edge ignite and flick the orb seamlessly across windows! Switch between **Purple · Black · White**, **Burgundy · Black**, and **Light** themes live (synced across tabs via `localStorage`).

---

## Technical Q&A (Required)

### Q1: What exact `BroadcastChannel` payload fields are sent on crossover, and what is the exact `y` adjustment formula when Window B sits slightly lower on screen?

On channel `'portaltab-sync'`, `Geometry.computeHandoffPayload` posts the exact JSON-cloneable payload object:

```json
{
  "type": "handoff",
  "token": "9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d",
  "fromId": "<Window A UUID>",
  "toId": "<Window B UUID>",
  "edge": "right",
  "globalX": 640,
  "globalY": 350,
  "vx": 520,
  "vy": -140,
  "radius": 22,
  "color": "#22d3ee",
  "sentAt": 1734672670123
}
```

| Field | Meaning |
| --- | --- |
| `type` | Literal `'handoff'` message discriminator. |
| `token` | Unique transfer UUID (`crypto.randomUUID()`) identifying this specific crossing leg. |
| `fromId` | Sender window UUID (`boundsA.id`). |
| `toId` | Intended receiver window UUID (`toLink.peerId`). |
| `edge` | Outbound edge crossed on sender (`'right'`, `'left'`, `'top'`, or `'bottom'`). |
| `globalX` | Desktop-space entry X coordinate (`peer.x` for `'right'`, `peer.x + peer.width` for `'left'`, `boundsA.x + ball.x` for `'top'`/`'bottom'`). |
| `globalY` | Desktop-space center Y coordinate (`boundsA.y + ball.y` for `'left'`/`'right'`, `peer.y` for `'bottom'`, `peer.y + peer.height` for `'top'`). |
| `vx`, `vy` | Unmodified horizontal and vertical velocity components (px/s), preserving exact speed and angle. |
| `radius` | Sphere radius in CSS pixels (`22`). |
| `color` | Sphere color token (`'#22d3ee'`). |
| `sentAt` | Sender epoch timestamp (`Date.now()`) used to measure transfer latency and `handoff-ack` RTT. |

**Exact `y` adjustment formula when Window B sits lower on screen:**

Each window first converts its screen position to viewport-inner desktop coordinates using:

```js
chromeOffsetX = Math.max(0, (window.outerWidth - window.innerWidth) / 2);
chromeOffsetY = Math.max(0, window.outerHeight - window.innerHeight);
bounds.x = Math.round(window.screenX + chromeOffsetX);
bounds.y = Math.round(window.screenY + chromeOffsetY);
```

When crossing Window A's `right` edge into Window B's `left` edge:

```js
targetGlobalY = boundsA.y + ball.y;
localY = clamp(targetGlobalY - boundsB.y, ball.radius, boundsB.height - ball.radius);
```

**Concrete example (Window B sits `120px` lower than Window A):**
- Window A: `boundsA.y = 100`, `boundsA.height = 600`, `ball.y = 250`, `ball.radius = 22`
- Desktop coordinate: `globalY = 100 + 250 = 350`
- Window B: `boundsB.y = 220` (`120px` lower), `boundsB.height = 600`
- Receiver local coordinate: `localY = clamp(350 - 220, 22, 578) = 130`

Because `100 + 250 === 220 + 130 === 350`, the sphere preserves the exact physical horizontal line across monitors and windows. The symmetric formula (`globalX = boundsA.x + ball.x`, `localX = clamp(globalX - boundsB.x, r, boundsB.width - r)`) is used for `top` ↔ `bottom` vertical portals.

---

### Q2: Walk through the exact crossover frame — how do `isOwner`/removal, unique `token`, and `recentReceivedTokens` prevent duplicate handoff messages and duplicate balls?

1. **Before crossover (Frame `N - 1`):**
   Only Window A holds the sphere (`ball !== null`, `ball.isOwner === true`), carrying a unique `ball.token = T1`. Window B has `ball === null`.

2. **Physics advance (Frame `N` inside `stepPhysics`):**
   - `dt` is clamped to `<= 0.05s` so tab backgrounding cannot teleport the sphere.
   - `ball.x += ball.vx * dt; ball.y += ball.vy * dt;` pushes `ball.x + ball.radius >= boundsA.width` with `ball.vx > 0` inside `links.right`'s overlapping span.
   - Window A enters `performHandoff('right', links.right, now)`.

3. **Duplicate-send guard on sender (same synchronous turn in Frame `N`):**
   - Checks `if (!ball || !ball.isOwner || !link) return false;`.
   - Calls `guard.markSent(token, now)`, which inserts `T1` into `handedOffTokens` and rejects any second send of `T1` within `3000ms`.
   - Builds `payload` via `Geometry.computeHandoffPayload(...)` using `token: T1`.
   - **Synchronously — before returning to the event loop or next `requestAnimationFrame` tick:**
     - Stores a short-lived `pendingAck` snapshot (for safe recovery only if Window B dies before acknowledging).
     - Sets `ball.isOwner = false`, records `handedOffToken = T1`, clears `ball = null` and `trail = []`.
     - Sets `handoffCooldownUntil = now + 260` (guarding against ping-pong on the same edge).
     - Spawns an exit warp ripple and calls `network.sendHandoff(payload)`.
   - Because `ball` is now `null` and `isOwner` is `false`, no subsequent boundary check in Frame `N` (nor Frame `N + 1`) can ever emit a second `handoff` for `T1`.

4. **Duplicate-receive guard on receiver (`handleIncomingHandoff` in Window B):**
   - Runs `guard.acceptHandoff(payload, selfId, now)`:
     1. Purges any entries in `recentReceivedTokens` older than `3000ms`.
     2. Validates `payload.type === 'handoff'`, non-empty string `payload.token`, and `payload.toId === selfId`.
     3. Checks `if (recentReceivedTokens.has(payload.token))` → returns `{ accepted: false, reason: 'duplicate-token' }` and drops the packet without spawning.
     4. Otherwise records `recentReceivedTokens.set(T1, now)` and returns `{ accepted: true }`.
   - Maps `(globalX, globalY)` to Window B's local entry point (`localX = r + 1`, `localY = clamp(globalY - boundsB.y, r, boundsB.height - r)`).
   - Instantiates the local sphere with a **brand-new outgoing `token = T2`** (so a legitimate fast return bounce B → A carries `T2` and is never confused with a replay of `T1`), sets `isOwner = true`, records `lastEntryEdge = 'left'`, and posts `handoff-ack` back to Window A for token `T1`.
   - If the `T1` message is ever duplicated or replayed within `3000ms`, `recentReceivedTokens.has(T1)` returns `true` and Window B silently ignores it — guaranteeing **at most one live sphere** across the portal chamber.

5. **Acknowledgment & crash fallback:**
   - When Window A receives `handoff-ack` for `T1`, it updates the displayed one-way latency (`Math.round(rtt / 2)`) and deletes `pendingAck`.
   - If Window B closes or times out before `handoff-ack` arrives, Window A restores the saved snapshot cleanly inside its own chamber with a toast so the sphere is never lost in limbo.
