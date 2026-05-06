const Renderer = require('./renderer');

class MainMenuUI {
  constructor(renderer, callbacks) {
    this.r = renderer;
    this.callbacks = callbacks || {};
    this.buttons = [];
  }

  draw(userData) {
    const r = this.r;
    r.clear();
    this.buttons = [];

    let y = r.startY();
    r.drawText('棋 魂 战 场', r.width / 2, y, {
      color: '#e94560', size: 28, align: 'center'
    });
    y += 50;

    r.drawText(`段位: ${userData.rankTitle || '青铜'}`, r.padding, y, { color: '#f0c040', size: 14 });
    y += 24;
    r.drawText(`💰 ${userData.coins}   🎫 ${userData.gachaCoins}   💎 ${userData.soulStones || 0}`, r.padding, y, { color: '#ccc', size: 14 });
    y += 40;

    const btnW = r.width - r.padding * 2;
    const btnH = 52;
    const gap = 12;

    const mainBtns = [
      { text: '⚔️  开 始 战 斗', cb: 'startBattle', color: '#e94560' },
      { text: '🎲  扭    蛋', cb: 'openGacha', color: '#9b59b6' },
      { text: '👤  我的棋子', cb: 'openPieces', color: '#2980b9' },
      { text: '📋  任 务 中 心', cb: 'openTasks', color: '#27ae60' },
      { text: '🏆  排 行 榜', cb: 'openRanking', color: '#f39c12' },
      { text: '🛡️  装 备 系 统', cb: 'openEquipment', color: '#e67e22' },
    ];

    for (const btn of mainBtns) {
      const btnData = r.drawButton(r.padding, y, btnW, btnH, btn.text, btn.color);
      this.buttons.push({ ...btnData, action: btn.cb });
      y += btnH + gap;
    }

    y += 20;
    r.drawText(`v0.2.0 | 微信小游戏`, r.width / 2, y, {
      color: '#555', size: 12, align: 'center'
    });

    if (typeof wx === 'undefined') {
      this.renderConsoleFallback(userData);
    }
  }

  renderConsoleFallback(userData) {
    const r = this.r;
    const lines = [
      '═══════════════════════════════════════',
      '         棋 魂 战 场  -  Chess Spirit',
      '═══════════════════════════════════════',
      '',
      `  段位: ${userData.rankTitle || '青铜'}`,
      `  金币: ${userData.coins}`,
      `  扭蛋币: ${userData.gachaCoins}`,
      `  灵魂石: ${userData.soulStones || 0}`,
      '',
      '─────────────────────────────────────',
      '',
      '  [1] ⚔️  开始战斗',
      '  [2] 🎲  扭蛋',
      '  [3] 👤  我的棋子',
      '  [4] 📋  任务中心',
      '  [5] 🏆  排行榜',
      '  [6] 🛡️  装备系统',
      '',
      '═══════════════════════════════════════',
      '',
      '> 输入选项数字开始...'
    ];
    r.drawConsoleText(lines);
  }

  handleTap(x, y) {
    for (const btn of this.buttons) {
      if (x >= btn.x && x <= btn.x + btn.w &&
          y >= btn.y && y <= btn.y + btn.h) {
        if (this.callbacks[btn.action]) {
          this.callbacks[btn.action]();
        }
        return true;
      }
    }
    return false;
  }

  handleKey(key) {
    const actions = {
      '1': 'startBattle',
      '2': 'openGacha',
      '3': 'openPieces',
      '4': 'openTasks',
      '5': 'openRanking',
      '6': 'openEquipment'
    };
    const action = actions[key];
    if (action && this.callbacks[action]) {
      this.callbacks[action]();
      return true;
    }
    return false;
  }
}

module.exports = MainMenuUI;
