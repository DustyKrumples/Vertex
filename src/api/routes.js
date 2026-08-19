const express = require("express");
const { median, safeAverage, calculateWorkload, rollingAverage, calculateFatigue } = require("../core/metrics");

function buildRoutes({ sessionManager, simulator, telemetryService }) {
  const router = express.Router();

  router.get("/session", (request, response) => {
    const session = sessionManager.getCurrentSession();
    response.json({
      session,
      simulator: {
        running: telemetryService.isRunning()
      }
    });
  });

  router.get("/sessions", (request, response) => {
    const sessions = sessionManager.getSessionList();
    response.json({ sessions });
  });

  router.get("/sessions/:id", (request, response) => {
    const session = sessionManager.getSessionById(request.params.id);
    if (!session) {
      response.status(404).json({ message: "Session not found" });
      return;
    }

    const jumps = sessionManager.getJumps(session.id, 5000);
    response.json({
      session,
      jumps
    });
  });

  router.get("/stats", (request, response) => {
    const currentSession = sessionManager.getCurrentSession();
    const jumps = sessionManager.getJumps(currentSession.id, 5000);
    const heights = jumps.map((jump) => jump.height);
    const fatigue = calculateFatigue(heights);

    response.json({
      statistics: {
        maximumJump: heights.length ? Math.max(...heights) : 0,
        averageJump: safeAverage(heights),
        medianJump: median(heights),
        totalJumps: jumps.length,
        totalAirtime: jumps.reduce((sum, jump) => sum + jump.airtime, 0),
        workloadScore: calculateWorkload(jumps)
      },
      graph: {
        jumpHeights: heights,
        rollingAverage: rollingAverage(heights, 5),
        fatigueSeries: jumps.map((_, index) => {
          const subset = heights.slice(0, index + 1);
          return calculateFatigue(subset).fatiguePercent;
        })
      },
      fatigue,
      global: sessionManager.getGlobalStats()
    });
  });

  router.get("/jumps", (request, response) => {
    const sessionId = request.query.sessionId
      ? Number(request.query.sessionId)
      : sessionManager.getCurrentSession().id;

    const jumps = sessionManager.getJumps(sessionId, 5000);
    response.json({ jumps });
  });

  router.post("/simulator/start", (request, response) => {
    const result = telemetryService.start(simulator);
    response.json({
      message: "Simulator started",
      ...result
    });
  });

  router.post("/simulator/stop", (request, response) => {
    const result = telemetryService.stop(simulator);
    response.json({
      message: "Simulator stopped",
      ...result
    });
  });

  return router;
}

module.exports = {
  buildRoutes
};
