const {
  safeAverage,
  median,
  calculateFatigue,
  calculateWorkload,
  rollingAverage
} = require("./metrics");

class SessionManager {
  constructor(store) {
    this.store = store;
    this.activeSessionId = null;
  }

  initializeSession() {
    const now = Date.now();
    this.store.execute(
      `
      INSERT INTO sessions (startTime, batteryStart, batteryEnd)
      VALUES (:startTime, :batteryStart, :batteryEnd)
    `,
      { ":startTime": now, ":batteryStart": 100, ":batteryEnd": 100 }
    );

    const createdSession = this.store.queryOne(
      "SELECT * FROM sessions ORDER BY id DESC LIMIT 1"
    );

    if (!createdSession) {
      throw new Error("Failed to create session");
    }

    this.activeSessionId = Number(createdSession.id);
    return {
      ...createdSession,
      currentHeight: 0,
      averageJump: 0,
      maxJump: 0,
      totalAirtime: 0,
      sessionSeconds: 0,
      fatiguePercent: 0,
      fatigueTrend: "stable",
      jumpCount: 0
    };
  }

  getCurrentSession() {
    if (!Number.isFinite(this.activeSessionId) || this.activeSessionId <= 0) {
      return this.initializeSession();
    }

    const session = this.store.queryOne(
      "SELECT * FROM sessions WHERE id = :id",
      { ":id": this.activeSessionId }
    );

    if (!session) {
      return this.initializeSession();
    }

    const jumps = this.getJumps(this.activeSessionId);
    const heights = jumps.map((jump) => jump.height);
    const fatigue = calculateFatigue(heights);

    return {
      ...session,
      currentHeight: heights.length ? heights[heights.length - 1] : 0,
      averageJump: safeAverage(heights),
      maxJump: heights.length ? Math.max(...heights) : 0,
      totalAirtime: jumps.reduce((sum, jump) => sum + jump.airtime, 0),
      sessionSeconds: Math.max(0, Math.floor((Date.now() - session.startTime) / 1000)),
      fatiguePercent: fatigue.fatiguePercent,
      fatigueTrend: fatigue.trend,
      jumpCount: jumps.length
    };
  }

  getJumps(sessionId = this.activeSessionId, limit = 300) {
    return this.store.queryAll(
      `
      SELECT id, sessionId, timestamp, height, airtime, jumpType, battery
      FROM jumps
      WHERE sessionId = :sessionId
      ORDER BY timestamp ASC
      LIMIT :limit
    `,
      {
        ":sessionId": sessionId,
        ":limit": limit
      }
    );
  }

  addJump(jump) {
    const session = this.getCurrentSession();

    this.store.execute(
      `
      INSERT INTO jumps (sessionId, timestamp, height, airtime, jumpType, battery)
      VALUES (:sessionId, :timestamp, :height, :airtime, :jumpType, :battery)
    `,
      {
        ":sessionId": session.id,
        ":timestamp": jump.timestamp,
        ":height": jump.height,
        ":airtime": jump.airtime,
        ":jumpType": jump.jumpType,
        ":battery": jump.battery
      }
    );

    const jumps = this.getJumps(session.id);
    const heights = jumps.map((item) => item.height);
    const fatigue = calculateFatigue(heights);

    this.store.execute(
      `
      UPDATE sessions
      SET jumpCount = :jumpCount,
          maxJump = :maxJump,
          averageJump = :averageJump,
          fatigue = :fatigue,
          batteryEnd = :batteryEnd
      WHERE id = :id
    `,
      {
        ":jumpCount": jumps.length,
        ":maxJump": heights.length ? Math.max(...heights) : 0,
        ":averageJump": safeAverage(heights),
        ":fatigue": fatigue.fatiguePercent,
        ":batteryEnd": jump.battery,
        ":id": session.id
      }
    );

    return {
      ...jump,
      fatiguePercent: fatigue.fatiguePercent,
      fatigueTrend: fatigue.trend
    };
  }

  getSessionList() {
    return this.store.queryAll(
      `
      SELECT *
      FROM sessions
      ORDER BY startTime DESC
      LIMIT 200
    `
    );
  }

  getSessionById(sessionId) {
    const session = this.store.queryOne("SELECT * FROM sessions WHERE id = :id", {
      ":id": Number(sessionId)
    });

    if (!session) {
      return null;
    }

    const jumps = this.getJumps(session.id, 5000);
    const heights = jumps.map((jump) => jump.height);
    const airtimeTotal = jumps.reduce((sum, jump) => sum + jump.airtime, 0);
    const fatigue = calculateFatigue(heights);

    return {
      ...session,
      jumpCount: jumps.length,
      maxJump: heights.length ? Math.max(...heights) : 0,
      averageJump: safeAverage(heights),
      medianJump: median(heights),
      totalAirtime: airtimeTotal,
      fatiguePercent: fatigue.fatiguePercent,
      fatigueTrend: fatigue.trend,
      rollingAverage: rollingAverage(heights, 5),
      workloadScore: calculateWorkload(jumps)
    };
  }

  getGlobalStats() {
    const sessions = this.getSessionList();
    const jumps = this.store.queryAll("SELECT * FROM jumps ORDER BY timestamp ASC");

    const jumpHeights = jumps.map((jump) => jump.height);
    const jumpAirtime = jumps.map((jump) => jump.airtime);

    const personalBest = jumpHeights.length ? Math.max(...jumpHeights) : 0;
    const longTermAverage = safeAverage(jumpHeights);

    const bestAverageSession = sessions.length
      ? Math.max(...sessions.map((session) => session.averageJump || 0))
      : 0;
    const mostJumps = sessions.length
      ? Math.max(...sessions.map((session) => session.jumpCount || 0))
      : 0;

    return {
      overall: {
        totalSessions: sessions.length,
        totalJumps: jumps.length,
        highestJumpEver: personalBest,
        longTermAverage,
        totalAirtime: jumpAirtime.reduce((sum, value) => sum + value, 0)
      },
      leaderboard: {
        highestJumpEver: personalBest,
        highestAverageSession: bestAverageSession,
        mostJumpsInSession: mostJumps
      }
    };
  }

  endCurrentSession() {
    if (!this.activeSessionId) {
      return null;
    }

    this.store.execute(
      "UPDATE sessions SET endTime = :endTime WHERE id = :id",
      {
        ":endTime": Date.now(),
        ":id": this.activeSessionId
      }
    );

    const ended = this.getSessionById(this.activeSessionId);
    this.activeSessionId = null;
    return ended;
  }
}

module.exports = {
  SessionManager
};
