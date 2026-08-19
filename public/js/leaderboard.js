async function renderLeaderboard() {
  const stats = await window.vertexApi.apiGet("/api/stats");
  const leaderboard = stats.global.leaderboard;

  document.getElementById("lbHighestJump").textContent = `${(leaderboard.highestJumpEver || 0).toFixed(1)} cm`;
  document.getElementById("lbHighestAverage").textContent = `${(leaderboard.highestAverageSession || 0).toFixed(1)} cm`;
  document.getElementById("lbMostJumps").textContent = String(leaderboard.mostJumpsInSession || 0);
  document.getElementById("lbLongTerm").textContent = `${(stats.global.overall.longTermAverage || 0).toFixed(1)} cm`;
}

renderLeaderboard().catch((error) => {
  console.error(error);
});
