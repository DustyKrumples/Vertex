const socketBase = window.vertexApi.API_BASE || undefined;
const socket = io(socketBase, {
  transports: ["websocket", "polling"]
});

const feed = [];
const heightSeries = [];
const rollingSeries = [];

const state = {
  timerStart: Date.now(),
  timerOffset: 0
};

function formatClock(seconds) {
  const minutes = Math.floor(seconds / 60);
  const remainder = seconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(remainder).padStart(2, "0")}`;
}

function renderFeed() {
  const feedList = document.getElementById("feedList");
  feedList.innerHTML = feed
    .slice()
    .reverse()
    .map(
      (item) => `
        <div class="feed-item">
          <span>${new Date(item.timestamp).toLocaleTimeString()}</span>
          <strong>${item.height.toFixed(1)} cm</strong>
          <span>${item.airtime.toFixed(2)} s</span>
        </div>
      `
    )
    .join("");
}

function updateFatigue(fatiguePercent, trend) {
  const valueEl = document.getElementById("fatigueValue");
  const trendEl = document.getElementById("fatigueTrend");
  valueEl.textContent = `${fatiguePercent.toFixed(1)}%`;
  trendEl.textContent = trend[0].toUpperCase() + trend.slice(1);
  trendEl.className = `trend trend-${trend}`;
}

function renderCharts() {
  window.vertexCharts.drawLineChart("heightChart", heightSeries, "#5bd7ff", "cm");
}

function updateSession(session) {
  document.getElementById("currentJump").textContent = `${(session.currentHeight || 0).toFixed(1)} cm`;
  document.getElementById("sessionMax").textContent = `${(session.maxJump || 0).toFixed(1)} cm`;
  document.getElementById("sessionAverage").textContent = `${(session.averageJump || 0).toFixed(1)} cm`;
  document.getElementById("totalJumps").textContent = String(session.jumpCount || 0);
  document.getElementById("battery").textContent = `${Math.max(0, session.batteryEnd || 0)}%`;

  state.timerOffset = session.sessionSeconds || 0;
  document.getElementById("statAirtime").textContent = `${(session.totalAirtime || 0).toFixed(2)} s`;

  document.getElementById("statMedian").textContent = `${(session.averageJump || 0).toFixed(1)} cm`;

  updateFatigue(session.fatiguePercent || 0, session.fatigueTrend || "stable");
}

function updateTimer() {
  const elapsed = state.timerOffset + Math.floor((Date.now() - state.timerStart) / 1000);
  document.getElementById("timerValue").textContent = formatClock(elapsed);
}

function setConnection(connected) {
  const pill = document.getElementById("connectionPill");
  pill.textContent = connected ? "Connected" : "Disconnected";
  pill.className = `pill ${connected ? "connected" : "disconnected"}`;
}

async function hydrate() {
  const [sessionData, statsData, jumpsData] = await Promise.all([
    window.vertexApi.apiGet("/api/session"),
    window.vertexApi.apiGet("/api/stats"),
    window.vertexApi.apiGet("/api/jumps")
  ]);

  updateSession(sessionData.session);

  const jumps = jumpsData.jumps || [];
  jumps.slice(-80).forEach((jump) => {
    feed.push(jump);
    heightSeries.push(jump.height);
  });

  const stats = statsData.statistics;
  document.getElementById("workload").textContent = `${(stats.workloadScore || 0).toFixed(1)}`;
  document.getElementById("statMedian").textContent = `${(stats.medianJump || 0).toFixed(1)} cm`;

  rollingSeries.splice(0, rollingSeries.length, ...(statsData.graph.rollingAverage || []));
  updateFatigue(statsData.fatigue.fatiguePercent || 0, statsData.fatigue.trend || "stable");

  renderFeed();
  renderCharts();
}

socket.on("jump", (jump) => {
  feed.push(jump);
  if (feed.length > 120) {
    feed.shift();
  }

  heightSeries.push(jump.height);
  if (heightSeries.length > 150) {
    heightSeries.shift();
  }

  const recentHeights = heightSeries.slice(-5);
  const rolling = recentHeights.reduce((sum, value) => sum + value, 0) / recentHeights.length;
  rollingSeries.push(rolling);
  if (rollingSeries.length > 150) {
    rollingSeries.shift();
  }

  document.getElementById("currentJump").textContent = `${jump.height.toFixed(1)} cm`;
  renderFeed();
  renderCharts();
});

socket.on("sessionUpdate", (session) => {
  updateSession(session);
});

socket.on("connect", () => {
  setConnection(true);
});

socket.on("disconnect", () => {
  setConnection(false);
});

socket.on("batteryUpdate", (payload) => {
  document.getElementById("battery").textContent = `${payload.battery}%`;
});

socket.on("connectionUpdate", (payload) => {
  setConnection(payload.connected);
});

document.getElementById("startBtn").addEventListener("click", async () => {
  await window.vertexApi.apiPost("/api/simulator/start");
  setConnection(true);
});

document.getElementById("stopBtn").addEventListener("click", async () => {
  await window.vertexApi.apiPost("/api/simulator/stop");
  setConnection(false);
});

setInterval(updateTimer, 1000);
state.timerStart = Date.now();
hydrate().catch((error) => {
  console.error(error);
});
