const { RANK_TIERS } = require('../utils/constants');

class RankSystem {
  constructor() {
    this.PLACEMENT_MATCHES = 5;
    this.NEW_PLAYER_PROTECTION_MATCHES = 10;
  }

  getTier(score) {
    for (let i = RANK_TIERS.length - 1; i >= 0; i--) {
      if (score >= RANK_TIERS[i].minScore) {
        return { index: i, ...RANK_TIERS[i] };
      }
    }
    return { index: 0, ...RANK_TIERS[0] };
  }

  getRankTitle(score) {
    return this.getTier(score).title;
  }

  getTierFloor(score) {
    const tier = this.getTier(score);
    return RANK_TIERS[tier.index].minScore;
  }

  getTierCeiling(score) {
    const idx = this.getTier(score).index;
    if (idx >= RANK_TIERS.length - 1) return Infinity;
    return RANK_TIERS[idx + 1].minScore - 1;
  }

  getNextTier(score) {
    const idx = this.getTier(score).index;
    if (idx >= RANK_TIERS.length - 1) return null;
    return RANK_TIERS[idx + 1];
  }

  getPrevTier(score) {
    const idx = this.getTier(score).index;
    if (idx <= 0) return null;
    return RANK_TIERS[idx - 1];
  }

  isPlacementPhase(totalBattles) {
    return totalBattles < this.PLACEMENT_MATCHES;
  }

  getPlacementMatchesRemaining(totalBattles) {
    return Math.max(0, this.PLACEMENT_MATCHES - totalBattles);
  }

  isUnderNewPlayerProtection(totalBattles) {
    return totalBattles < this.NEW_PLAYER_PROTECTION_MATCHES;
  }

  calcScoreChange(isWin, rounds, streak, totalBattles, currentScore) {
    let change = isWin ? 25 : -20;

    if (rounds <= 3) {
      change = isWin ? 35 : -30;
    } else if (rounds >= 5 && !isWin) {
      change = -10;
    } else if (rounds >= 5 && isWin) {
      change = 20;
    }

    if (isWin && this.isPlacementPhase(totalBattles)) {
      change = Math.round(change * 2.0);
    }

    if (streak >= 2 && isWin) {
      const bonus = streak >= 5 ? 20 : streak >= 4 ? 15 : streak >= 3 ? 10 : 5;
      change += bonus;
    }

    if (streak <= -3 && !isWin) {
      const protection = streak <= -6 ? 12 : streak <= -5 ? 10 : streak <= -4 ? 8 : 5;
      change += protection;
    }

    if (!isWin && this.isUnderNewPlayerProtection(totalBattles)) {
      const reduction = Math.round(change * 0.5);
      change = -Math.abs(reduction);
    }

    if (!isWin) {
      const floor = this.getTierFloor(currentScore);
      if (currentScore + change < floor) {
        change = floor - currentScore;
      }
    }

    if (!isWin && currentScore + change < 0) {
      change = -currentScore;
    }

    return change;
  }
}

module.exports = RankSystem;
