function drawLineChart(canvasId, values, lineColor, label) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) {
    return;
  }

  const context = canvas.getContext("2d");
  const width = canvas.width;
  const height = canvas.height;
  const padding = 28;

  context.clearRect(0, 0, width, height);

  context.strokeStyle = "rgba(255,255,255,0.15)";
  context.lineWidth = 1;
  context.beginPath();
  context.moveTo(padding, height - padding);
  context.lineTo(width - padding, height - padding);
  context.lineTo(width - padding, padding);
  context.stroke();

  if (!values.length) {
    context.fillStyle = "rgba(255,255,255,0.5)";
    context.font = "12px Barlow";
    context.fillText("Waiting for data...", padding, padding + 10);
    return;
  }

  const max = Math.max(...values);
  const min = Math.min(...values);
  const range = Math.max(1, max - min);

  context.beginPath();
  context.strokeStyle = lineColor;
  context.lineWidth = 2;

  values.forEach((value, index) => {
    const x = padding + (index / Math.max(1, values.length - 1)) * (width - padding * 2);
    const y = height - padding - ((value - min) / range) * (height - padding * 2);
    if (index === 0) {
      context.moveTo(x, y);
    } else {
      context.lineTo(x, y);
    }
  });

  context.stroke();

  context.fillStyle = "rgba(255,255,255,0.8)";
  context.font = "12px Barlow";
  context.fillText(label, padding, padding - 6);
}

window.vertexCharts = {
  drawLineChart
};
