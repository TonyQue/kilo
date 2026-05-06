const CloudAPI = require('../network/cloud-api');

class MatchSystem {
  constructor() {
    this.isMatching = false;
    this.matchTimer = null;
    this.MATCH_TIMEOUT = 60000;
    this.AI_THRESHOLD = 30000;
  }

  async startMatch(rankScore, timeout) {
    this.isMatching = true;
    const maxWait = timeout || this.MATCH_TIMEOUT;

    return new Promise((resolve) => {
      if (CloudAPI.isOnline()) {
        this.cloudMatch(resolve, rankScore, maxWait);
      } else {
        this.simulateMatch(resolve, maxWait);
      }
    });
  }

  async cloudMatch(resolve, rankScore, maxWait) {
    try {
      const startTime = Date.now();
      const res = await CloudAPI._callFunction('matchPlayer', {
        rankScore,
        timestamp: startTime,
        timeout: maxWait
      });

      if (res && res.success && res.opponent) {
        this.isMatching = false;
        resolve({
          success: true,
          isAI: false,
          opponent: res.opponent,
          matchTime: Date.now() - startTime
        });
        return;
      }
    } catch (e) {
      console.warn('[Match] 云函数匹配失败, 使用AI对手:', e);
    }

    const elapsed = 0;
    const aiDelay = Math.min(5000, maxWait - elapsed);
    this.matchTimer = setTimeout(() => {
      this.isMatching = false;
      resolve({
        success: true,
        isAI: true,
        opponent: `AI_${['简单', '普通', '困难', '大师'][Math.min(3, Math.floor((rankScore || 0) / 2000))]}`,
        matchTime: aiDelay
      });
    }, aiDelay);
  }

  simulateMatch(resolve, maxWait) {
    const delay = Math.min(2000, maxWait);
    this.matchTimer = setTimeout(() => {
      this.isMatching = false;
      resolve({
        success: true,
        isAI: true,
        opponent: 'AI_Opponent',
        matchTime: delay
      });
    }, delay);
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
