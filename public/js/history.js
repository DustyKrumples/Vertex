async function renderHistory() {
  const container = document.getElementById("historyList");
  const data = await window.vertexApi.apiGet("/api/sessions");

  if (!data.sessions.length) {
    container.innerHTML = "<p>No sessions recorded yet.</p>";
    return;
  }

  container.innerHTML = data.sessions
    .map(
      (session) => `
      <div class="history-row">
        <a href="/session.html?id=${session.id}">Session #${session.id}</a>
        <span>${new Date(session.startTime).toLocaleString()}</span>
        <span>${(session.maxJump || 0).toFixed(1)} cm</span>
        <span>${(session.averageJump || 0).toFixed(1)} cm</span>
        <span>${session.jumpCount || 0} jumps</span>
        <span>${(session.fatigue || 0).toFixed(1)}%</span>
      </div>
    `
    )
    .join("");
}

renderHistory().catch((error) => {
  console.error(error);
});
