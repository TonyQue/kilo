const { RANK_TIERS } = require('../utils/constants');

class RankUI {
  constructor(renderer, callbacks) {
    this.r = renderer;
    this.callbacks = callbacks || {};
    this.buttons = [];
    this.rankData = null;
    this.userData = null;
    this.showRanking = false;
    this.rankSystem = null;
    this.page = 0;
  }

  draw(userData, rankingData, rankSystem) {
    this.userData = userData;
    this.rankData = rankingData;
    this.rankSystem = rankSystem;
    this.buttons = [];
    const r = this.r;
    r.clear();
    let y = r.startY();

    r.drawText('← 返回', r.padding, y, { color: '#aaa', size: 14 });
    this.buttons.push({ x: r.padding, y, w: 60, h: 24, action: 'back' });
    r.drawTitle('段 位 & 排 行', y);
    y += 46;

    const score = userData.rankScore || 0;
    const tier = this.getCurrentTier(score);
    const tierColor = this.getTierColor(tier.index);
    const totalBattles = userData.totalBattles || 0;
    const isPlacement = rankSystem && rankSystem.isPlacementPhase(totalBattles);
    const btnW = r.width - r.padding * 2;

    if (isPlacement) {
      const remaining = rankSystem.getPlacementMatchesRemaining(totalBattles);
      r.drawText(`🎯 定位赛进行中 (剩余${remaining}场)`, r.padding, y, {
        color: '#f39c12', size: 14
      });
      y += 24;
    }

    r.drawText(`当前段位: ${tier.name} ${tier.title}`, r.padding, y, {
      color: tierColor, size: 16
    });
    y += 24;
    r.drawText(`积分: ${score}`, r.padding, y, { color: '#ccc', size: 14 });
    y += 22;

    const nextTier = this.getNextTier(score);
    if (nextTier) {
      const need = nextTier.minScore - score;
      r.drawText(`距${nextTier.name}还需 ${need} 分`, r.padding, y, { color: '#f0c040', size: 12 });
    } else {
      r.drawText('已达最高段位!', r.padding, y, { color: '#ffd700', size: 12 });
    }
    y += 22;

    r.drawText(`胜场: ${userData.wins || 0} / 总场: ${totalBattles}`, r.padding, y, { color: '#aaa', size: 13 });
    y += 18;

    const winRate = totalBattles > 0 ? Math.round(((userData.wins || 0) / totalBattles) * 100) : 0;
    r.drawText(`胜率: ${winRate}%`, r.padding, y, { color: winRate >= 50 ? '#4caf50' : '#e74c3c', size: 13 });
    y += 18;

    const streak = userData.consecutiveWins || 0;
    if (streak >= 2) {
      r.drawText(`🔥 ${streak}连胜`, r.padding, y, { color: '#e94560', size: 12 });
    } else if ((userData.consecutiveLosses || 0) >= 2) {
      r.drawText(`💧 ${userData.consecutiveLosses}连败`, r.padding, y, { color: '#3498db', size: 12 });
    }
    y += 24;

    if (rankSystem && !isPlacement) {
      const isProtected = rankSystem.isUnderNewPlayerProtection(totalBattles);
      if (isProtected) {
        const remain = rankSystem.NEW_PLAYER_PROTECTION_MATCHES - totalBattles;
        r.drawText(`🛡️ 新兵保护 (剩余${remain}场)`, r.padding, y, { color: '#2ecc71', size: 12 });
        y += 18;
      }
      const floor = rankSystem.getTierFloor(score);
      r.drawText(`段位底线: ${floor}分`, r.padding, y, { color: '#888', size: 11 });
      y += 18;
    }

    y += 8;

    r.drawText('--- 段位阶梯 ---', r.padding, y, { color: '#888', size: 12 });
    y += 20;

    for (let i = RANK_TIERS.length - 1; i >= 0; i--) {
      const t = RANK_TIERS[i];
      const isCurrent = tier.index === i;
      const color = isCurrent ? this.getTierColor(i) : '#555';
      const prefix = isCurrent ? '▶ ' : '  ';
      const scoreRange = i === 0 ? `0~${RANK_TIERS[1].minScore - 1}` : `${t.minScore}~${i < RANK_TIERS.length - 1 ? RANK_TIERS[i + 1].minScore - 1 : '∞'}`;
      r.drawText(`${prefix}${t.name} ${t.title} (${scoreRange})`, r.padding + 10, y, { color, size: 12 });
      y += 18;
    }

    y += 10;

    if (this.showRanking && rankingData && rankingData.ranking) {
      const allRankings = rankingData.ranking;
      const pageSize = 10;
      const totalPages = Math.ceil(allRankings.length / pageSize);
      const startIdx = this.page * pageSize;
      const pageItems = allRankings.slice(startIdx, startIdx + pageSize);

      r.drawText(`--- Top ${allRankings.length} 排行榜 (第${this.page + 1}/${totalPages}页) ---`, r.padding, y, { color: '#f39c12', size: 13 });
      y += 22;

      for (const entry of pageItems) {
        const medal = entry.rank === 1 ? '🥇' : entry.rank === 2 ? '🥈' : entry.rank === 3 ? '🥉' : `#${entry.rank}`;
        const nameDisplay = entry.nickname || entry.openid.substring(0, 8);
        const winRateStr = entry.totalBattles > 0 ? `(${Math.round((entry.wins / entry.totalBattles) * 100)}%)` : '';
        r.drawText(`${medal} ${nameDisplay}`, r.padding + 5, y, { color: '#ccc', size: 11 });
        r.drawText(`积分:${entry.score} ${winRateStr}`, r.padding + 140, y, { color: '#888', size: 10 });
        y += 16;
      }

      if (totalPages > 1) {
        y += 4;
        if (this.page > 0) {
          r.drawText('◀ 上一页', r.padding, y, { color: '#3498db', size: 12 });
          this.buttons.push({ x: r.padding, y: y - 4, w: 70, h: 20, action: 'prevPage' });
        }
        r.drawText(`第${this.page + 1}页`, r.padding + 100, y, { color: '#888', size: 12 });
        if (this.page < totalPages - 1) {
          r.drawText('下一页 ▶', r.padding + 170, y, { color: '#3498db', size: 12 });
          this.buttons.push({ x: r.padding + 170, y: y - 4, w: 70, h: 20, action: 'nextPage' });
        }
        y += 22;
      }

      const rankBtn = r.drawButton(r.padding, y, btnW, 36, '📋 隐藏排行榜', '#555');
      this.buttons.push({ ...rankBtn, action: 'toggleRanking' });
    } else {
      const rankBtn = r.drawButton(r.padding, y, btnW, 44, '🏆 查看排行榜', '#f39c12');
      this.buttons.push({ ...rankBtn, action: 'toggleRanking' });
    }

    if (typeof wx === 'undefined') {
      this.renderConsoleFallback(userData, tier, isPlacement);
    }
  }

  getCurrentTier(score) {
    for (let i = RANK_TIERS.length - 1; i >= 0; i--) {
      if (score >= RANK_TIERS[i].minScore) {
        return { index: i, ...RANK_TIERS[i] };
      }
    }
    return { index: 0, ...RANK_TIERS[0] };
  }

  getNextTier(score) {
    const idx = this.getCurrentTier(score).index;
    if (idx >= RANK_TIERS.length - 1) return null;
    return RANK_TIERS[idx + 1];
  }

  getTierColor(index) {
    const colors = ['#9d9d9d', '#c0c0c0', '#ffd700', '#00bfff', '#ff6b35', '#ff1493', '#ff0000', '#ffd700'];
    return colors[index] || '#e0e0e0';
  }

  renderConsoleFallback(userData, tier, isPlacement) {
    const lines = [
      '',
      '═══════════════════════════════════════',
      '        段 位 & 排 行 榜',
      '═══════════════════════════════════════',
      '',
      isPlacement ? `  🎯 定位赛进行中` : '',
      `  当前段位: ${tier.name} ${tier.title}`,
      `  积分: ${userData.rankScore || 0}`,
      `  胜场: ${userData.wins || 0} / 总场: ${userData.totalBattles || 0}`,
      `  胜率: ${userData.totalBattles > 0 ? Math.round(((userData.wins || 0) / userData.totalBattles) * 100) : 0}%`,
      userData.consecutiveWins >= 2 ? `  🔥 ${userData.consecutiveWins}连胜` : '',
      (userData.consecutiveLosses || 0) >= 2 ? `  💧 ${userData.consecutiveLosses}连败` : '',
      '',
      '─────────────────────────────────────',
      '',
      '  [1] 🏆 查看排行榜',
      '  [0] ← 返回',
      '',
      '═══════════════════════════════════════',
    ].filter(Boolean);
    this.r.drawConsoleText(lines);
  }

  handleTap(x, y) {
    for (const btn of this.buttons) {
      if (x >= btn.x && x <= btn.x + btn.w && y >= btn.y && y <= btn.y + btn.h) {
        const action = btn.action;
        if (action === 'back') {
          if (this.callbacks.back) this.callbacks.back();
          return true;
        }
        if (action === 'toggleRanking') {
          this.showRanking = !this.showRanking;
          this.page = 0;
          if (this.callbacks.fetchRanking) {
            this.callbacks.fetchRanking().then(data => {
              this.rankData = data;
              if (this.userData) this.draw(this.userData, this.rankData, this.rankSystem);
            });
          } else {
            if (this.userData) this.draw(this.userData, this.rankData, this.rankSystem);
          }
          return true;
        }
        if (action === 'prevPage') {
          this.page = Math.max(0, this.page - 1);
          if (this.userData) this.draw(this.userData, this.rankData, this.rankSystem);
          return true;
        }
        if (action === 'nextPage') {
          const totalPages = this.rankData && this.rankData.ranking
            ? Math.ceil(this.rankData.ranking.length / 10) : 1;
          this.page = Math.min(totalPages - 1, this.page + 1);
          if (this.userData) this.draw(this.userData, this.rankData, this.rankSystem);
          return true;
        }
      }
    }
    return false;
  }

  handleKey(key) {
    switch (key) {
      case '0':
        if (this.callbacks.back) this.callbacks.back();
        return true;
      case '1':
        this.showRanking = !this.showRanking;
        this.page = 0;
        if (this.callbacks.fetchRanking) {
          this.callbacks.fetchRanking().then(data => {
            this.rankData = data;
            if (this.userData) this.draw(this.userData, this.rankData, this.rankSystem);
          });
        } else {
          if (this.userData) this.draw(this.userData, this.rankData, this.rankSystem);
        }
        return true;
    }
    return false;
  }
}

module.exports = RankUI;
