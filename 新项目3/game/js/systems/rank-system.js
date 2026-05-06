const { RANK_TIERS } = require('../utils/constants');

class RankSystem {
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

  calcScoreChange(isWin, rounds, streak) {
    let change = isWin ? 25 : -20;

    if (rounds <= 3) {
      change = isWin ? 35 : -30;
    } else if (rounds >= 5 && !isWin) {
      change = -10;
    } else if (rounds >= 5 && isWin) {
      change = 20;
    }

    if (streak >= 2) {
      const bonus = streak >= 4 ? 15 : streak >= 3 ? 10 : 5;
      change += isWin ? bonus : 0;
    }

    if (streak <= -3) {
      const protection = streak <= -5 ? 10 : streak <= -4 ? 8 : 5;
      if (!isWin) change += protection;
    }

    return change;
  }
}

module.exports = RankSystem;
