class SeasonSystem {
  constructor() {
    this.seasonDuration = 90 * 24 * 60 * 60 * 1000;
    this.seasonZero = new Date('2025-01-01T00:00:00Z').getTime();
  }

  getCurrentSeason() {
    const elapsed = Date.now() - this.seasonZero;
    return Math.max(1, Math.floor(elapsed / this.seasonDuration) + 1);
  }

  getSeasonStartEnd(seasonNumber) {
    const start = this.seasonZero + (seasonNumber - 1) * this.seasonDuration;
    const end = start + this.seasonDuration;
    return { start, end };
  }

  getSeasonRemaining() {
    const seasonNum = this.getCurrentSeason();
    const { end } = this.getSeasonStartEnd(seasonNum);
    return Math.max(0, end - Date.now());
  }

  getSeasonProgress() {
    const seasonNum = this.getCurrentSeason();
    const { start, end } = this.getSeasonStartEnd(seasonNum);
    const total = end - start;
    const elapsed = Date.now() - start;
    return Math.min(1, Math.max(0, elapsed / total));
  }

  isNewSeason(lastSeasonPlayed) {
    return this.getCurrentSeason() !== lastSeasonPlayed;
  }

  getSeasonReward(rankTier) {
    const rewards = [
      { tier: 0, coins: 50, gachaCoins: 2 },
      { tier: 1, coins: 100, gachaCoins: 5 },
      { tier: 2, coins: 200, gachaCoins: 10, soulStones: 2 },
      { tier: 3, coins: 300, gachaCoins: 20, soulStones: 5 },
      { tier: 4, coins: 500, gachaCoins: 30, soulStones: 8 },
      { tier: 5, coins: 700, gachaCoins: 50, soulStones: 12 },
      { tier: 6, coins: 1000, gachaCoins: 80, soulStones: 18 },
      { tier: 7, coins: 1500, gachaCoins: 120, soulStones: 30 }
    ];
    const reward = rewards.find(r => r.tier === rankTier) || rewards[0];
    return { coins: reward.coins, gachaCoins: reward.gachaCoins, soulStones: reward.soulStones || 0 };
  }

  formatTimeRemaining(ms) {
    const days = Math.floor(ms / (24 * 60 * 60 * 1000));
    const hours = Math.floor((ms % (24 * 60 * 60 * 1000)) / (60 * 60 * 1000));
    return `${days}天${hours}小时`;
  }
}

module.exports = SeasonSystem;
