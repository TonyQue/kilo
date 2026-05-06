class MatchSystem {
  constructor() {
    this.isMatching = false;
    this.matchTimer = null;
  }

  startMatch(rankScore, timeout = 60000) {
    this.isMatching = true;
    return new Promise((resolve) => {
      this.matchTimer = setTimeout(() => {
        this.isMatching = false;
        resolve({ success: true, isAI: true, opponent: 'AI_Opponent' });
      }, 2000);
    });
  }

  cancelMatch() {
    if (this.matchTimer) {
      clearTimeout(this.matchTimer);
      this.matchTimer = null;
    }
    this.isMatching = false;
  }
}

module.exports = MatchSystem;
