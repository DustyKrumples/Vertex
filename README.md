# VERTEX

VERTEX is a volleyball wearable jump tracker web application designed for an ESP32-C3 + BNO085 pipeline.

Phase 1 uses a realistic simulator instead of hardware while preserving a hardware abstraction layer.

## Stack

- Node.js + Express
- Socket.IO
- Vanilla HTML/CSS/JavaScript
- SQLite (via sql.js engine with persistent `.sqlite` file export)

## Architecture

ESP32/BNO085 (future) -> Hardware Adapter (`getJumpData`) -> Telemetry Service -> Express API + Socket.IO -> Dashboard

## Features

- Live dashboard metrics:
  - Current jump height
  - Session max jump
  - Session average jump
  - Total jumps
  - Battery percentage
  - Connection status
  - Session timer
- Live jump feed with timestamp, jump height, and airtime
- Session statistics:
  - Maximum, average, median jump
  - Total jumps
  - Total airtime
  - Workload score
- Graphs:
  - Jump height over time
  - Rolling average
  - Fatigue curve
- Fatigue status based on first 10 vs last 10 jumps
- Session history persisted to SQLite
- Session details page
- Local leaderboard

## Mobile Demo Frontend

The current `public/index.html` is now a mobile-first single-screen demo meant for quick app-shell migration.

It supports runtime API target overrides, which is useful for device builds:

- Query string: `?apiBase=http://YOUR_HOST:3000`
- Or define `window.VERTEX_CONFIG = { apiBase: "http://YOUR_HOST:3000" }` before loading app scripts

## Android App Shell (Capacitor)

Capacitor is initialized and Android scaffolding is included in `android/`.

1. Keep backend running:

  ```bash
  npm start
  ```

2. Set API host for app shell in `public/js/runtime-config.js`:

  - Android emulator: `http://10.0.2.2:3000`
  - Physical device: `http://<your-lan-ip>:3000`

3. Sync web assets into Android project:

  ```bash
  npm run cap:sync
  ```

4. Open Android project in Android Studio:

  ```bash
  npm run cap:android
  ```

5. Build/run from Android Studio (or use `npm run mobile:run` once Android tooling is installed).

## REST API

- `GET /api/session`
- `GET /api/sessions`
- `GET /api/sessions/:id`
- `GET /api/stats`
- `GET /api/jumps`
- `POST /api/simulator/start`
- `POST /api/simulator/stop`

## WebSocket Events

- `jump`
- `sessionUpdate`
- `batteryUpdate`
- `connectionUpdate`

## Simulator Behavior

- Attack jumps: 50-80 cm
- Block jumps: 40-70 cm
- Random variance
- Fatigue drift over time
- Occasional rest/recovery windows
- Jump cadence around every 5-15 seconds

## Project Structure

- `src/server.js` - bootstrap + dependency wiring
- `src/services/hardwareAdapter.js` - future hardware adapter with `getJumpData()`
- `src/simulator/jumpSimulator.js` - realistic jump generator
- `src/services/telemetryService.js` - runtime tick and websocket emissions
- `src/db/sqliteStore.js` - SQLite schema + persistence
- `src/core/sessionManager.js` - sessions, jumps, and aggregate metrics
- `src/api/routes.js` - REST endpoints
- `public/` - dashboard and pages (vanilla HTML/CSS/JS)

## Installation

1. Install dependencies:

   ```bash
   npm install
   ```

2. Run development server:

   ```bash
   npm run dev
   ```

3. Open:

   ```
   http://localhost:3000
   ```

## Notes About npm Install Issues

If you previously used native SQLite packages such as `better-sqlite3`, installation can fail behind strict TLS/proxy environments due to binary/header downloads.

This project uses `sql.js`, which avoids native compilation and is more reliable in restricted network environments.

## Future ESP32 Integration

Replace simulator usage behind the hardware adapter only:

- Keep frontend unchanged
- Keep API unchanged
- Keep websocket events unchanged

Expected ESP32 payload shape:

```json
{
  "type": "jump",
  "height": 62,
  "airtime": 0.71,
  "timestamp": 1749632400,
  "battery": 87
}
```
