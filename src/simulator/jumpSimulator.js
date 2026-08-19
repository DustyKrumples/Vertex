function randomBetween(min, max) {
  return min + Math.random() * (max - min);
}

function chooseJumpType() {
  return Math.random() > 0.42 ? "attack" : "block";
}

class JumpSimulator {
  constructor() {
    this.active = false;
    this.currentBattery = 100;
    this.fatigueLevel = 0;
  }

  start() {
    this.active = true;
  }

  stop() {
    this.active = false;
  }

  isRunning() {
    return this.active;
  }

  scheduleNextJumpMs() {
    const shortRestBias = randomBetween(5000, 9000);
    const longRest = Math.random() > 0.84 ? randomBetween(10000, 15000) : 0;
    return Math.floor(shortRestBias + longRest);
  }

  getJumpData() {
    if (!this.active) {
      return null;
    }

    const jumpType = chooseJumpType();
    const baseHeight = jumpType === "attack" ? randomBetween(50, 80) : randomBetween(40, 70);

    const fatiguePenalty = this.fatigueLevel * randomBetween(3, 8);
    const variance = randomBetween(-2.5, 2.5);
    const adjustedHeight = Math.max(28, baseHeight - fatiguePenalty + variance);

    const airtime = Math.sqrt((8 * (adjustedHeight / 100)) / 9.81) + randomBetween(-0.03, 0.03);

    this.fatigueLevel = Math.min(1.2, this.fatigueLevel + randomBetween(0.004, 0.012));

    if (Math.random() > 0.88) {
      this.fatigueLevel = Math.max(0.1, this.fatigueLevel - randomBetween(0.1, 0.2));
    }

    this.currentBattery = Math.max(20, this.currentBattery - randomBetween(0.03, 0.22));

    return {
      type: "jump",
      jumpType,
      height: Number(adjustedHeight.toFixed(2)),
      airtime: Number(Math.max(0.35, airtime).toFixed(3)),
      timestamp: Date.now(),
      battery: Math.round(this.currentBattery)
    };
  }
}

module.exports = {
  JumpSimulator
};
