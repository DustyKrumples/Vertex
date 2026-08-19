const fs = require("fs");
const http = require("http");
const { Server } = require("socket.io");

const config = require("./config");
const { createApp } = require("./app");
const { SQLiteStore } = require("./db/sqliteStore");
const { SessionManager } = require("./core/sessionManager");
const { JumpSimulator } = require("./simulator/jumpSimulator");
const { HardwareAdapter } = require("./services/hardwareAdapter");
const { TelemetryService } = require("./services/telemetryService");
const { buildRoutes } = require("./api/routes");

async function bootstrap() {
  fs.mkdirSync(config.dataDir, { recursive: true });

  const store = new SQLiteStore({ dbPath: config.dbPath });
  await store.init();

  const sessionManager = new SessionManager(store);
  sessionManager.initializeSession();

  const simulator = new JumpSimulator();
  const hardwareAdapter = new HardwareAdapter(simulator);

  const appPlaceholder = http.createServer();
  const io = new Server(appPlaceholder, {
    cors: {
      origin: "*"
    }
  });

  const telemetryService = new TelemetryService({
    hardwareAdapter,
    sessionManager,
    io
  });

  const apiRouter = buildRoutes({
    sessionManager,
    simulator,
    telemetryService
  });

  const app = createApp({
    publicDir: config.publicDir,
    apiRouter
  });

  const server = http.createServer(app);
  io.attach(server);

  io.on("connection", (socket) => {
    socket.emit("connectionUpdate", {
      connected: telemetryService.isRunning(),
      source: "simulator",
      timestamp: Date.now()
    });

    socket.emit("sessionUpdate", sessionManager.getCurrentSession());
  });

  process.on("SIGINT", () => {
    telemetryService.stop(simulator);
    sessionManager.endCurrentSession();
    store.close();
    process.exit(0);
  });

  server.listen(config.port, () => {
    console.log(`VERTEX listening on http://localhost:${config.port}`);
  });
}

bootstrap().catch((error) => {
  console.error("Failed to boot VERTEX", error);
  process.exit(1);
});
