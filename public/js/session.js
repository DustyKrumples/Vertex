function getSessionId() {
  const params = new URLSearchParams(window.location.search);
  return params.get("id");
}

async function renderSessionPage() {
  const sessionId = getSessionId();
  if (!sessionId) {
    return;
  }

  const data = await window.vertexApi.apiGet(`/api/sessions/${sessionId}`);
  const session = data.session;
  const jumps = data.jumps;

  document.getElementById("sessionTitle").textContent = `Session #${session.id}`;
  document.getElementById("detailJumps").textContent = String(session.jumpCount || 0);
  document.getElementById("detailMax").textContent = `${(session.maxJump || 0).toFixed(1)} cm`;
  document.getElementById("detailAvg").textContent = `${(session.averageJump || 0).toFixed(1)} cm`;
  document.getElementById("detailFatigue").textContent = `${(session.fatiguePercent || 0).toFixed(1)}%`;

  const heights = jumps.map((jump) => jump.height);
  window.vertexCharts.drawLineChart("detailHeights", heights, "#5bd7ff", "cm");
  window.vertexCharts.drawLineChart(
    "detailRolling",
    session.rollingAverage || [],
    "#8de45d",
    "cm"
  );
}

renderSessionPage().catch((error) => {
  console.error(error);
});
