const Renderer = require('./renderer');
const { RACE_SYMBOLS, RARITY_COLORS, RACE_NAMES } = require('../utils/constants');

class BattlePrepUI {
  constructor(renderer, callbacks) {
    this.r = renderer;
    this.callbacks = callbacks || {};
    this.buttons = [];
    this.selectedIndices = [];
    this.confirmed = false;
  }

  draw(ownedPieces, battleData, tournament) {
    this.buttons = [];
    this.confirmed = false;
    this.pendingBattleData = battleData;
    this.pendingPieces = ownedPieces;
    this.pendingTournament = tournament;
    const r = this.r;
    r.clear();

    let y = r.startY();

    if (tournament) {
      const roundInfo = `第 ${tournament.round + 1} / ${tournament.maxRounds} 轮`;
      r.drawText(roundInfo, r.width - r.padding - 60, y, { color: '#f0c040', size: 13 });
    }

    r.drawText('← 返回', r.padding, y, { color: '#aaa', size: 14 });
    this.buttons.push({ x: r.padding, y, w: 60, h: 24, action: 'back' });
    r.drawTitle('阵 容 布 置', y);
    y += 46;

    const alivePieces = ownedPieces.filter(p => !p.inHallOfFame && p.lives > 0);
    const mapData = battleData?.mapData;
    const terrainName = mapData ? ({ open: '开阔地', canyon: '峡谷', mountain: '山地', forest: '森林', ruins: '废墟' }[mapData.terrain] || mapData.terrain) : '?';

    r.drawText(`地形: ${terrainName}  |  选择3个出战棋子`, r.padding, y, { color: '#aaa', size: 13 });
    y += 24;
    r.drawText(`可用棋子: ${alivePieces.length}  |  已选: ${this.selectedIndices.length}/3`, r.padding, y, { color: this.selectedIndices.length === 3 ? '#4caf50' : '#888', size: 12 });
    y += 28;

    const cardW = r.width - r.padding * 2;
    const cardH = 48;
    const visible = alivePieces.slice(0, 8);

    for (let i = 0; i < visible.length; i++) {
      const piece = visible[i];
      const isSelected = this.selectedIndices.includes(i);
      const bgColor = isSelected ? '#16213e' : '#1a1a2e';
      const borderColor = isSelected ? this.accentColor || '#e94560' : '#333';

      r.drawBox(r.padding, y, cardW, cardH, bgColor, borderColor);

      const raceSym = RACE_SYMBOLS[piece.race] || '?';
      const rarityColor = RARITY_COLORS[piece.rarity] || '#999';
      r.drawText(`${raceSym} ${piece.name}`, r.padding + 8, y + 6, { color: rarityColor, size: 14 });
      r.drawText(`Lv.${piece.level}`, r.padding + 150, y + 6, { color: '#aaa', size: 13 });
      r.drawText(`HP:${piece.maxHp} ATK:${piece.atk} DEF:${piece.def} MOV:${piece.mov}`, r.padding + 8, y + 26, { color: '#888', size: 11 });

      if (isSelected) {
        r.drawText('✓', r.padding + cardW - 24, y + 10, { color: '#4caf50', size: 18 });
      }

      this.buttons.push({ x: r.padding, y, w: cardW, h: cardH, action: `toggle_${i}` });
      y += cardH + 4;
    }

    if (visible.length === 0) {
      r.drawText('没有可用的棋子，先去扭蛋吧！', r.padding, y + 10, { color: '#666', size: 14 });
    }

    y += 16;

    if (this.selectedIndices.length === 3) {
      const battleBtnY = Math.min(y, r.height - 100);
      const battleBtn = r.drawButton(r.padding, battleBtnY, cardW, 52, '⚔️  开 始 战 斗', '#e94560');
      this.buttons.push({ ...battleBtn, action: 'startBattle' });
    }

    if (typeof wx === 'undefined') {
      if (battleData?.mapData) {
        const mapStr = this.renderMapPreview(battleData.mapData);
        r.drawConsoleText(mapStr);
      }

      const consoleLines = [
        '',
        '═══════════════════════════════════════',
        '           阵 容 布 置',
        '═══════════════════════════════════════',
        '',
        `  地形: ${terrainName}`,
        '',
        '─────────────────────────────────────',
      ];

      visible.forEach((piece, i) => {
        const mark = this.selectedIndices.includes(i) ? '✓' : ' ';
        consoleLines.push(`  [${i + 1}] ${mark} ${RACE_SYMBOLS[piece.race]} ${piece.name} Lv.${piece.level}`);
      });
      consoleLines.push('');
      consoleLines.push(`  已选: ${this.selectedIndices.length}/3`);
      consoleLines.push('');
      if (this.selectedIndices.length === 3) {
        consoleLines.push('  [0] ⚔️ 开始战斗');
      }
      consoleLines.push('  [Q] ← 返回');

      r.drawConsoleText(consoleLines);
    }
  }

  renderMapPreview(mapData) {
    const lines = ['', '  地图预览:'];
    lines.push('  ┌' + '─'.repeat(mapData.width * 2) + '┐');
    for (let y = 0; y < mapData.height; y++) {
      let row = '  │';
      for (let x = 0; x < mapData.width; x++) {
        const cell = mapData.grid[y][x];
        const terrainSymbols = { lightning: '⚡', grass: '♣', explosive: '💥', chasm: '~' };
        let sym;
        if (cell.type === 'obstacle') sym = '█';
        else if (cell.type === 'stone') sym = '◉';
        else if (cell.type === 'spawnPlayer') sym = '▓';
        else if (cell.type === 'spawnEnemy') sym = '░';
        else if (cell.type === 'chasm') sym = '~';
        else if (cell.terrain) sym = terrainSymbols[cell.terrain] || '·';
        else sym = '·';
        row += sym + ' ';
      }
      row += '│';
      lines.push(row);
    }
    lines.push('  └' + '─'.repeat(mapData.width * 2) + '┘');
    return lines;
  }

  handleTap(x, y) {
    for (const btn of this.buttons) {
      const inX = x >= btn.x && x <= btn.x + btn.w;
      const inY = y >= btn.y && y <= btn.y + btn.h;
      if (inX && inY) {
        if (btn.action === 'back') {
          if (this.callbacks.back) this.callbacks.back();
          return true;
        }
        if (btn.action === 'startBattle') {
          if (this.selectedIndices.length === 3 && this.callbacks.startBattle) {
            this.confirmed = true;
            this.callbacks.startBattle(this.selectedIndices);
          }
          return true;
        }
        if (btn.action && btn.action.startsWith('toggle_')) {
          const idx = parseInt(btn.action.replace('toggle_', ''));
          this.toggleSelection(idx);
          return true;
        }
      }
    }
    return false;
  }

  toggleSelection(idx) {
    const pos = this.selectedIndices.indexOf(idx);
    if (pos >= 0) {
      this.selectedIndices.splice(pos, 1);
    } else if (this.selectedIndices.length < 3) {
      this.selectedIndices.push(idx);
    }
    if (this.pendingPieces) {
      this.draw(this.pendingPieces, this.pendingBattleData, this.pendingTournament);
    }
  }

  handleKey(key) {
    const num = parseInt(key);
    if (num >= 1 && num <= 8) {
      this.toggleSelection(num - 1);
      return true;
    }
    if (key === '0' && this.selectedIndices.length === 3 && this.callbacks.startBattle) {
      this.confirmed = true;
      this.callbacks.startBattle(this.selectedIndices);
      return true;
    }
    if (key === 'q' || key === 'Q' && this.callbacks.back) {
      this.callbacks.back();
      return true;
    }
    return false;
  }

  reset() {
    this.selectedIndices = [];
    this.confirmed = false;
    this.buttons = [];
  }
}

module.exports = BattlePrepUI;
