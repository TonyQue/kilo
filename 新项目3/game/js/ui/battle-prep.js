const Renderer = require('./renderer');
const { RACE_SYMBOLS, RARITY_COLORS, RACE_NAMES } = require('../utils/constants');
const { AI_PRESETS, TARGET_STRATEGIES, MOVEMENT_STRATEGIES, SKILL_STRATEGIES, ATTACK_TENDENCIES } = require('../utils/constants');

class BattlePrepUI {
  constructor(renderer, callbacks) {
    this.r = renderer;
    this.callbacks = callbacks || {};
    this.buttons = [];
    this.selectedIndices = [];
    this.confirmed = false;
    this.screen = 'select';
    this.editingPieceIndex = -1;
    this.editingField = null;
  }

  reset() {
    this.selectedIndices = [];
    this.confirmed = false;
    this.buttons = [];
    this.screen = 'select';
    this.editingPieceIndex = -1;
    this.editingField = null;
  }

  draw(ownedPieces, battleData, tournament) {
    this.buttons = [];
    this.pendingBattleData = battleData;
    this.pendingPieces = ownedPieces;
    this.pendingTournament = tournament;

    if (this.screen === 'select') {
      this.drawSelect(ownedPieces, battleData, tournament);
    } else if (this.screen === 'aiConfig') {
      this.drawAIConfig(ownedPieces);
    }
  }

  drawSelect(ownedPieces, battleData, tournament) {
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
      const borderColor = isSelected ? this.r.accentColor || '#e94560' : '#333';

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
      const aiBtnY = Math.min(y, r.height - 120);
      const aiBtn = r.drawButton(r.padding, aiBtnY, cardW, 40, '🤖 配置AI行为', '#8e44ad');
      this.buttons.push({ ...aiBtn, action: 'aiConfig' });
      y = aiBtnY + 46;

      const battleBtnY = Math.min(y, r.height - 70);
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
        consoleLines.push('  [A] 🤖 配置AI行为');
        consoleLines.push('  [0] ⚔️ 开始战斗');
      }
      consoleLines.push('  [Q] ← 返回');

      r.drawConsoleText(consoleLines);
    }
  }

  drawAIConfig(ownedPieces) {
    const r = this.r;
    r.clear();
    this.buttons = [];
    let y = r.startY();

    r.drawText('← 返回选阵', r.padding, y, { color: '#aaa', size: 14 });
    this.buttons.push({ x: r.padding, y, w: 80, h: 24, action: 'backToSelect' });
    r.drawTitle('AI 行 为 配 置', y);
    y += 46;

    const alivePieces = ownedPieces.filter(p => !p.inHallOfFame && p.lives > 0);
    const selected = this.selectedIndices.map(i => alivePieces[i]).filter(Boolean);

    for (let pi = 0; pi < selected.length; pi++) {
      const piece = selected[pi];
      const cfg = piece.aiConfig || { preset: 'balanced', target: 'weakest', movement: 'holdPosition', skillUse: 'opportunity', tendency: 'spread' };

      r.drawText(`${RACE_SYMBOLS[piece.race]} ${piece.name}`, r.padding, y, { color: RARITY_COLORS[piece.rarity] || '#999', size: 14 });
      y += 22;

      const preset = AI_PRESETS.find(p => p.id === cfg.preset) || AI_PRESETS[2];
      r.drawText(`预设: ${preset.name} (${preset.desc})`, r.padding, y, { color: '#f0c040', size: 12 });
      this.buttons.push({ x: r.padding, y: y - 4, w: r.width - r.padding * 2, h: 20, action: `editPreset_${pi}` });
      y += 20;

      const targetName = TARGET_STRATEGIES[cfg.target]?.name || cfg.target;
      r.drawText(`目标: ${targetName}`, r.padding + 10, y, { color: '#aaa', size: 11 });
      this.buttons.push({ x: r.padding + 10, y: y - 4, w: 120, h: 18, action: `editTarget_${pi}` });
      y += 16;

      const moveName = MOVEMENT_STRATEGIES[cfg.movement]?.name || cfg.movement;
      r.drawText(`移动: ${moveName}`, r.padding + 10, y, { color: '#aaa', size: 11 });
      this.buttons.push({ x: r.padding + 10, y: y - 4, w: 120, h: 18, action: `editMovement_${pi}` });
      y += 16;

      const skillName = SKILL_STRATEGIES[cfg.skillUse]?.name || cfg.skillUse;
      r.drawText(`技能: ${skillName}`, r.padding + 10, y, { color: '#aaa', size: 11 });
      this.buttons.push({ x: r.padding + 10, y: y - 4, w: 120, h: 18, action: `editSkill_${pi}` });
      y += 16;

      const tendName = ATTACK_TENDENCIES[cfg.tendency]?.name || cfg.tendency;
      r.drawText(`攻击: ${tendName}`, r.padding + 10, y, { color: '#aaa', size: 11 });
      this.buttons.push({ x: r.padding + 10, y: y - 4, w: 120, h: 18, action: `editTendency_${pi}` });

      y += 24;
    }

    if (this.editingPieceIndex >= 0 && this.editingField) {
      y += 10;
      r.drawText('--- 选择配置 ---', r.padding, y, { color: '#f39c12', size: 13, align: 'center' });
      y += 22;

      const currentPiece = selected[this.editingPieceIndex];
      if (currentPiece) {
        const cfg = currentPiece.aiConfig || { preset: 'balanced', target: 'weakest', movement: 'holdPosition', skillUse: 'opportunity', tendency: 'spread' };
        let options = [];
        let fieldKey = this.editingField;

        if (fieldKey === 'preset') options = AI_PRESETS.map(p => ({ id: p.id, name: p.name }));
        else if (fieldKey === 'target') options = Object.entries(TARGET_STRATEGIES).map(([id, v]) => ({ id, name: v.name }));
        else if (fieldKey === 'movement') options = Object.entries(MOVEMENT_STRATEGIES).map(([id, v]) => ({ id, name: v.name }));
        else if (fieldKey === 'skillUse') options = Object.entries(SKILL_STRATEGIES).map(([id, v]) => ({ id, name: v.name }));
        else if (fieldKey === 'tendency') options = Object.entries(ATTACK_TENDENCIES).map(([id, v]) => ({ id, name: v.name }));

        for (const opt of options) {
          const isActive = cfg[fieldKey] === opt.id;
          const color = isActive ? '#4caf50' : '#888';
          r.drawText(isActive ? `▶ ${opt.name}` : `  ${opt.name}`, r.padding + 15, y, { color, size: 12 });
          this.buttons.push({ x: r.padding + 15, y: y - 4, w: 160, h: 20, action: `set_${fieldKey}_${opt.id}_${this.editingPieceIndex}` });
          y += 18;
        }
      }
    }

    if (typeof wx === 'undefined') {
      const lines = ['', '--- AI 行为配置 ---'];
      for (let pi = 0; pi < selected.length; pi++) {
        const piece = selected[pi];
        const cfg = piece.aiConfig || { preset: 'balanced', target: 'weakest', movement: 'holdPosition', skillUse: 'opportunity', tendency: 'spread' };
        const preset = AI_PRESETS.find(p => p.id === cfg.preset) || AI_PRESETS[2];
        lines.push(`  ${RACE_SYMBOLS[piece.race]} ${piece.name}:`);
        lines.push(`    [1] 预设: ${preset.name}`);
        lines.push(`    [2] 目标: ${TARGET_STRATEGIES[cfg.target]?.name}`);
        lines.push(`    [3] 移动: ${MOVEMENT_STRATEGIES[cfg.movement]?.name}`);
        lines.push(`    [4] 技能: ${SKILL_STRATEGIES[cfg.skillUse]?.name}`);
        lines.push(`    [5] 攻击: ${ATTACK_TENDENCIES[cfg.tendency]?.name}`);
      }
      lines.push('');
      lines.push('  [0] ← 返回选阵');
      this.r.drawConsoleText(lines);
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
        const action = btn.action;

        if (action === 'back') {
          this.screen = 'select';
          if (this.callbacks.back) this.callbacks.back();
          return true;
        }

        if (action === 'backToSelect') {
          this.screen = 'select';
          this.editingPieceIndex = -1;
          this.editingField = null;
          if (this.pendingPieces) this.draw(this.pendingPieces, this.pendingBattleData, this.pendingTournament);
          return true;
        }

        if (action === 'aiConfig') {
          this.screen = 'aiConfig';
          this.editingPieceIndex = -1;
          this.editingField = null;
          if (this.pendingPieces) this.draw(this.pendingPieces, this.pendingBattleData, this.pendingTournament);
          return true;
        }

        if (action === 'startBattle') {
          if (this.selectedIndices.length === 3 && this.callbacks.startBattle) {
            this.confirmed = true;
            this.screen = 'select';
            this.callbacks.startBattle(this.selectedIndices);
          }
          return true;
        }

        if (action && action.startsWith('toggle_')) {
          const idx = parseInt(action.replace('toggle_', ''));
          this.toggleSelection(idx);
          return true;
        }

        if (action && action.startsWith('editPreset_')) {
          const idx = parseInt(action.replace('editPreset_', ''));
          this.editingPieceIndex = idx;
          this.editingField = 'preset';
          if (this.pendingPieces) this.draw(this.pendingPieces, this.pendingBattleData, this.pendingTournament);
          return true;
        }

        if (action && action.startsWith('editTarget_')) {
          const idx = parseInt(action.replace('editTarget_', ''));
          this.editingPieceIndex = idx;
          this.editingField = 'target';
          if (this.pendingPieces) this.draw(this.pendingPieces, this.pendingBattleData, this.pendingTournament);
          return true;
        }

        if (action && action.startsWith('editMovement_')) {
          const idx = parseInt(action.replace('editMovement_', ''));
          this.editingPieceIndex = idx;
          this.editingField = 'movement';
          if (this.pendingPieces) this.draw(this.pendingPieces, this.pendingBattleData, this.pendingTournament);
          return true;
        }

        if (action && action.startsWith('editSkill_')) {
          const idx = parseInt(action.replace('editSkill_', ''));
          this.editingPieceIndex = idx;
          this.editingField = 'skillUse';
          if (this.pendingPieces) this.draw(this.pendingPieces, this.pendingBattleData, this.pendingTournament);
          return true;
        }

        if (action && action.startsWith('editTendency_')) {
          const idx = parseInt(action.replace('editTendency_', ''));
          this.editingPieceIndex = idx;
          this.editingField = 'tendency';
          if (this.pendingPieces) this.draw(this.pendingPieces, this.pendingBattleData, this.pendingTournament);
          return true;
        }

        if (action && action.startsWith('set_')) {
          const parts = action.split('_');
          if (parts.length >= 4) {
            const field = parts[1];
            const value = parts[2];
            const idx = parseInt(parts[3]);
            const alivePieces = (this.pendingPieces || []).filter(p => !p.inHallOfFame && p.lives > 0);
            const selected = this.selectedIndices.map(i => alivePieces[i]).filter(Boolean);
            if (idx >= 0 && idx < selected.length) {
              if (!selected[idx].aiConfig) selected[idx].aiConfig = {};
              selected[idx].aiConfig[field] = value;
              this.editingField = null;
              this.editingPieceIndex = -1;
              if (this.pendingPieces) this.draw(this.pendingPieces, this.pendingBattleData, this.pendingTournament);
            }
          }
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
    if (this.screen === 'select') {
      const num = parseInt(key);
      if (num >= 1 && num <= 8) {
        this.toggleSelection(num - 1);
        return true;
      }
      if (key === '0' && this.selectedIndices.length === 3 && this.callbacks.startBattle) {
        this.confirmed = true;
        this.screen = 'select';
        this.callbacks.startBattle(this.selectedIndices);
        return true;
      }
      if (key === 'a' || key === 'A') {
        if (this.selectedIndices.length === 3) {
          this.screen = 'aiConfig';
          if (this.pendingPieces) this.draw(this.pendingPieces, this.pendingBattleData, this.pendingTournament);
          return true;
        }
      }
      if ((key === 'q' || key === 'Q') && this.callbacks.back) {
        this.callbacks.back();
        return true;
      }
    } else if (this.screen === 'aiConfig') {
      if (key === '0') {
        this.screen = 'select';
        this.editingPieceIndex = -1;
        this.editingField = null;
        if (this.pendingPieces) this.draw(this.pendingPieces, this.pendingBattleData, this.pendingTournament);
        return true;
      }
      if (this.editingPieceIndex >= 0 && this.editingField) {
        const alivePieces = (this.pendingPieces || []).filter(p => !p.inHallOfFame && p.lives > 0);
        const selected = this.selectedIndices.map(i => alivePieces[i]).filter(Boolean);
        const piece = selected[this.editingPieceIndex];
        if (piece) {
          if (!piece.aiConfig) piece.aiConfig = {};
          const cfg = piece.aiConfig;
          const num = parseInt(key);
          let options = [];
          const fieldKey = this.editingField;
          if (fieldKey === 'preset') options = AI_PRESETS.map(p => p.id);
          else if (fieldKey === 'target') options = Object.keys(TARGET_STRATEGIES);
          else if (fieldKey === 'movement') options = Object.keys(MOVEMENT_STRATEGIES);
          else if (fieldKey === 'skillUse') options = Object.keys(SKILL_STRATEGIES);
          else if (fieldKey === 'tendency') options = Object.keys(ATTACK_TENDENCIES);
          if (num >= 1 && num <= options.length) {
            cfg[fieldKey] = options[num - 1];
            this.editingField = null;
            this.editingPieceIndex = -1;
            if (this.pendingPieces) this.draw(this.pendingPieces, this.pendingBattleData, this.pendingTournament);
            return true;
          }
        }
      }
    }
    return false;
  }
}

module.exports = BattlePrepUI;
