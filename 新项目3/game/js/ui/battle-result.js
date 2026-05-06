const { RACE_SYMBOLS, RARITY_COLORS, RACE_NAMES, RARITY_NAMES } = require('../utils/constants');

class BattleResultUI {
  constructor(renderer, callbacks) {
    this.r = renderer;
    this.callbacks = callbacks || {};
    this.buttons = [];
    this.isTournamentComplete = false;
  }

  setTournamentComplete(val) {
    this.isTournamentComplete = val;
  }

  draw(battleState, tournament) {
    this.buttons = [];
    const r = this.r;
    r.clear();

    const result = battleState.result;
    const mvp = battleState.calcMVP ? battleState.calcMVP(battleState) : null;
    const rewards = battleState.calcRewards ? battleState.calcRewards(battleState) : { coins: 0, gachaCoins: 0, exp: 0 };

    let y = r.startY() + 40;

    if (tournament) {
      const roundInfo = `第 ${tournament.round} / ${tournament.maxRounds} 轮`;
      r.drawText(roundInfo, r.width / 2, y - 20, { color: '#aaa', size: 13, align: 'center' });

      const barX = r.padding;
      const barW = r.width - r.padding * 2;
      const segW = barW / tournament.maxRounds;
      for (let i = 0; i < tournament.maxRounds; i++) {
        r.drawBox(barX + i * segW, y - 2, segW - 1, 4, i < tournament.wins ? '#4caf50' : (i === tournament.round - 1 && result === 'win' ? '#4caf50' : (i === tournament.round - 1 ? '#e74c3c' : '#333')));
      }
      y += 14;
    }

    const resultColor = result === 'win' ? '#ffd700' : '#e74c3c';
    const resultIcon = result === 'win' ? (this.isTournamentComplete ? '🏆 完 胜' : '✅ 胜 利') : '💔 失 败';
    r.drawText(resultIcon, r.width / 2, y, { color: resultColor, size: 28, align: 'center' });
    y += 48;

    r.drawText(`第 ${battleState.round} 回合结束`, r.width / 2, y, { color: '#ccc', size: 14, align: 'center' });
    y += 30;

    r.drawBox(r.padding, y, r.width - r.padding * 2, 80, '#16213e', '#333');
    y += 8;
    r.drawText('── 战 绩 ──', r.padding + 8, y, { color: '#f0c040', size: 13 });
    y += 18;

    const playerKills = battleState.playerUnits.reduce((s, u) => s + (u.kills || 0), 0);
    const playerDmg = battleState.playerUnits.reduce((s, u) => s + (u.totalDamage || 0), 0);
    const playerSurvivors = battleState.playerUnits.filter(u => u.alive).length;
    const enemyDead = battleState.enemyUnits.filter(u => !u.alive).length;

    r.drawText(`击杀: ${playerKills}  伤害: ${playerDmg}  存活: ${playerSurvivors}`, r.padding + 8, y, { color: '#ccc', size: 12 });
    y += 18;
    r.drawText(`敌方阵亡: ${enemyDead}/${battleState.enemyUnits.length}`, r.padding + 8, y, { color: '#aaa', size: 12 });
    y += 48;

    r.drawBox(r.padding, y, r.width - r.padding * 2, 70, '#16213e', '#333');
    y += 8;
    r.drawText('── 奖 励 ──', r.padding + 8, y, { color: '#4caf50', size: 13 });
    y += 18;
    r.drawText(`💰 金币 +${rewards.coins}    ⭐ 经验 +${rewards.exp}`, r.padding + 8, y, { color: '#ccc', size: 12 });
    if (rewards.gachaCoins > 0) {
      r.drawText(`🎫 扭蛋币 +${rewards.gachaCoins}`, r.padding + 8, y + 18, { color: '#9b59b6', size: 12 });
    }
    y += 60;

    if (mvp) {
      r.drawBox(r.padding, y, r.width - r.padding * 2, 60, '#1a0a28', '#9b59b6');
      y += 8;
      r.drawText(`🏅 MVP: ${RACE_SYMBOLS[mvp.race] || ''} ${mvp.name}`, r.padding + 8, y, { color: '#ffd700', size: 14 });
      y += 18;
      r.drawText(`伤害: ${mvp.totalDamage || 0}  击杀: ${mvp.kills || 0}`, r.padding + 8, y, { color: '#ccc', size: 12 });
      y += 50;
    }

    const btnW = r.width - r.padding * 2;
    const btnH = 48;
    const gap = 12;

    if (result === 'win' && !this.isTournamentComplete) {
      const nextBtn = r.drawButton(r.padding, y, btnW, btnH, `▶ 继续第 ${(tournament ? tournament.round : 1) + 1} 轮`, '#e94560');
      this.buttons.push({ ...nextBtn, action: 'nextRound' });
      y += btnH + gap;
    }

    if (this.isTournamentComplete) {
      const completeText = '🏆 恭喜夺冠! 返回主页';
      const mainBtn = r.drawButton(r.padding, y, btnW, btnH, completeText, '#ffd700');
      this.buttons.push({ ...mainBtn, action: 'backToMain' });
      y += btnH + gap;
    } else if (result !== 'win') {
      const mainBtn = r.drawButton(r.padding, y, btnW, btnH, '🏠 返回主页', '#333');
      this.buttons.push({ ...mainBtn, action: 'backToMain' });
      y += btnH + gap;
    }

    const detailBtn = r.drawButton(r.padding, y, btnW, btnH, '📋 详细战报', '#2980b9');
    this.buttons.push({ ...detailBtn, action: 'showDetail' });

    this.renderConsoleText(result, battleState, rewards, mvp, tournament);
  }

  renderConsoleText(result, battleState, rewards, mvp, tournament) {
    if (typeof wx !== 'undefined') return;
    const lines = [
      '',
      '╔═══════════════════════════════════════╗',
      result === 'win' ? (this.isTournamentComplete ? '║       🏆 完  胜 🏆             ║' : '║       ✅ 胜  利 ✅               ║') : '║       💔 失  败 💔               ║',
      '╠═══════════════════════════════════════╣',
      tournament ? `║  第 ${tournament.round}/${tournament.maxRounds} 轮` : '',
      `║  战斗回合: ${battleState.round}`,
      '╠═══════════════════════════════════════╣',
    ];
    if (mvp) {
      lines.push(`║  MVP: ${mvp.name}  伤害:${mvp.totalDamage||0}  击杀:${mvp.kills||0}`);
      lines.push('╠═══════════════════════════════════════╣');
    }
    lines.push('║  获得奖励:', `║  💰 金币 +${rewards.coins}`, rewards.gachaCoins > 0 ? `║  🎫 扭蛋币 +${rewards.gachaCoins}` : '', `║  ⭐ 经验 +${rewards.exp}`, '╠═══════════════════════════════════════╣');
    lines.push('║', tournament && result === 'win' && !this.isTournamentComplete ? '  [1] ▶ 继续下一轮' : '', '  [2] 🏠 返回主页', '  [3] 📋 详细战报', '║', '╚═══════════════════════════════════════╝');
    this.r.drawConsoleText(lines);
  }

  drawDetailedReport(battleState) {
    this.buttons = [];
    const r = this.r;
    r.clear();

    let y = r.startY();
    r.drawText('← 返回', r.padding, y, { color: '#aaa', size: 14 });
    this.buttons.push({ x: r.padding, y, w: 60, h: 24, action: 'back' });
    r.drawTitle('详 细 战 报', y);
    y += 46;

    const allUnits = [...battleState.playerUnits, ...battleState.enemyUnits];
    allUnits.sort((a, b) => (b.totalDamage || 0) - (a.totalDamage || 0));

    for (const u of allUnits) {
      const sideLabel = u.side === 'player' ? '己方' : '敌方';
      const status = u.alive ? '存活' : '阵亡';
      r.drawText(`${RACE_SYMBOLS[u.race] || ''} ${u.name}`, r.padding + 4, y, { color: RARITY_COLORS[u.rarity] || '#ccc', size: 13 });
      r.drawText(`Lv.${u.level} ${sideLabel} ${status}`, r.padding + 160, y, { color: u.side === 'player' ? '#4caf50' : '#e74c3c', size: 12 });
      y += 18;
      r.drawText(`伤害:${u.totalDamage||0}  击杀:${u.kills||0}  剩余HP:${Math.max(0,u.hp)}/${u.maxHp}`, r.padding + 8, y, { color: '#888', size: 11 });
      y += 20;
    }

    if (battleState.roundLog) {
      y += 8;
      r.drawText('── 各回合简报 ──', r.padding, y, { color: '#f0c040', size: 12 });
      y += 20;
      for (const log of battleState.roundLog) {
        r.drawText(`回合${log.round}: 己方${log.playerAlive}存活  敌方${log.enemyAlive}存活`, r.padding + 4, y, { color: '#aaa', size: 11 });
        y += 16;
        if (y > r.height - 40) break;
      }
    }

    const backBtn = r.drawButton(r.padding, Math.max(y + 10, r.height - 60), r.width - r.padding * 2, 44, '← 返回结算', '#333');
    this.buttons.push({ ...backBtn, action: 'back' });
  }

  handleTap(x, y) {
    for (const btn of this.buttons) {
      if (x >= btn.x && x <= btn.x + btn.w && y >= btn.y && y <= btn.y + btn.h) {
        if (btn.action === 'playAgain') { if (this.callbacks.playAgain) this.callbacks.playAgain(); return true; }
        if (btn.action === 'backToMain') { if (this.callbacks.backToMain) this.callbacks.backToMain(); return true; }
        if (btn.action === 'showDetail') { if (this.callbacks.showDetail) this.callbacks.showDetail(); return true; }
        if (btn.action === 'back') { if (this.callbacks.back) this.callbacks.back(); return true; }
        if (btn.action === 'nextRound' && this.callbacks.nextRound) { this.callbacks.nextRound(); return true; }
      }
    }
    return false;
  }

  handleKey(key) {
    switch (key) {
      case '1':
        if (this.buttons.some(b => b.action === 'nextRound') && this.callbacks.nextRound) { this.callbacks.nextRound(); return true; }
        if (this.callbacks.playAgain) this.callbacks.playAgain(); return true;
      case '2': if (this.callbacks.backToMain) this.callbacks.backToMain(); return true;
      case '3': if (this.callbacks.showDetail) this.callbacks.showDetail(); return true;
    }
    return false;
  }
}

module.exports = BattleResultUI;
