function safeAverage(values) {
  if (!values.length) {
    return 0;
  }
  const total = values.reduce((sum, value) => sum + value, 0);
  return total / values.length;
}

function median(values) {
  if (!values.length) {
    return 0;
  }
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  if (sorted.length % 2 === 0) {
    return (sorted[middle - 1] + sorted[middle]) / 2;
  }
  return sorted[middle];
}

function calculateFatigue(jumpHeights) {
  if (jumpHeights.length < 10) {
    return {
      fatiguePercent: 0,
      trend: "stable",
      firstBlockAvg: safeAverage(jumpHeights),
      lastBlockAvg: safeAverage(jumpHeights)
    };
  }

  const blockSize = Math.min(10, jumpHeights.length);
  const firstBlock = jumpHeights.slice(0, blockSize);
  const lastBlock = jumpHeights.slice(-blockSize);

  const firstBlockAvg = safeAverage(firstBlock);
  const lastBlockAvg = safeAverage(lastBlock);

  if (firstBlockAvg === 0) {
    return {
      fatiguePercent: 0,
      trend: "stable",
      firstBlockAvg,
      lastBlockAvg
    };
  }

  const delta = ((firstBlockAvg - lastBlockAvg) / firstBlockAvg) * 100;
  const fatiguePercent = Math.max(-100, Math.min(100, delta));

  let trend = "stable";
  if (fatiguePercent < -3) {
    trend = "improving";
  } else if (fatiguePercent > 6) {
    trend = "declining";
  }

  return {
    fatiguePercent,
    trend,
    firstBlockAvg,
    lastBlockAvg
  };
}

function calculateWorkload(jumps) {
  if (!jumps.length) {
    return 0;
  }
  const totalAirtime = jumps.reduce((sum, jump) => sum + jump.airtime, 0);
  const avgHeight = safeAverage(jumps.map((jump) => jump.height));
  return Number((jumps.length * avgHeight * totalAirtime * 0.14).toFixed(2));
}

function rollingAverage(values, windowSize = 5) {
  return values.map((_, index) => {
    const start = Math.max(0, index - windowSize + 1);
    const sample = values.slice(start, index + 1);
    return safeAverage(sample);
  });
}

module.exports = {
  safeAverage,
  median,
  calculateFatigue,
  calculateWorkload,
  rollingAverage
};
