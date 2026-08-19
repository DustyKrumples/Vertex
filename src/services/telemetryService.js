class TelemetryService {
  constructor({ hardwareAdapter, sessionManager, io }) {
    this.hardwareAdapter = hardwareAdapter;
    this.sessionManager = sessionManager;
    this.io = io;
    this.tickTimer = null;
    this.nextTimeout = 0;
  }

  async processJump() {
    const rawJump = await this.hardwareAdapter.getJumpData();
    if (!rawJump || rawJump.type !== "jump") {
      return;
    }

    const enrichedJump = this.sessionManager.addJump(rawJump);
    const session = this.sessionManager.getCurrentSession();

    this.io.emit("jump", enrichedJump);
    this.io.emit("batteryUpdate", {
      battery: enrichedJump.battery,
      timestamp: Date.now()
    });
    this.io.emit("sessionUpdate", session);
  }

  start(simulator) {
    if (this.tickTimer) {
      return { running: true, nextTimeout: this.nextTimeout };
    }

    simulator.start();
    this.io.emit("connectionUpdate", {
      connected: true,
      source: "simulator",
      timestamp: Date.now()
    });

    const runTick = async () => {
      if (!simulator.isRunning()) {
        return;
      }

      await this.processJump();
      this.nextTimeout = simulator.scheduleNextJumpMs();
      this.tickTimer = setTimeout(runTick, this.nextTimeout);
    };

    this.nextTimeout = simulator.scheduleNextJumpMs();
    this.tickTimer = setTimeout(runTick, this.nextTimeout);

    return { running: true, nextTimeout: this.nextTimeout };
  }

  stop(simulator) {
    simulator.stop();

    if (this.tickTimer) {
      clearTimeout(this.tickTimer);
      this.tickTimer = null;
    }

    this.io.emit("connectionUpdate", {
      connected: false,
      source: "simulator",
      timestamp: Date.now()
    });

    return { running: false };
  }

  isRunning() {
    return Boolean(this.tickTimer);
  }
}

module.exports = {
  TelemetryService
};
