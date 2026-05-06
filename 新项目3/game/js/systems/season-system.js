class SeasonSystem {
  constructor() {
    this.seasonStart = 0;
    this.seasonDuration = 90 * 24 * 60 * 60 * 1000;
  }

  getCurrentSeason() {
    return Math.floor(Date.now() / this.seasonDuration);
  }

  getSeasonRemaining() {
    const elapsed = Date.now() % this.seasonDuration;
    return this.seasonDuration - elapsed;
  }
}

module.exports = SeasonSystem;
