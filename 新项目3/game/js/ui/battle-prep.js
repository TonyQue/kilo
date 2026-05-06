const { RACE_SYMBOLS, RARITY_COLORS, RACE_NAMES, RARITY_NAMES, RARITY_ORDER } = require('../utils/constants');
const { AI_PRESETS, TARGET_STRATEGIES, MOVEMENT_STRATEGIES, SKILL_STRATEGIES, ATTACK_TENDENCIES } = require('../utils/constants');

const EQUIP_TYPE_NAMES = { weapon: '武器', armor: '护甲', accessory: '饰品' };

class BattlePrepUI {
  constructor(renderer, callbacks) {
    this.r = renderer;
    this.callbacks = callbacks || {};
    this.buttons = [];
    this.selectedIndices = [];
    this.screen = 'select';
    this.editingPieceIndex = -1;
    this.editingField = null;

    this.shopRefreshesLeft = 1;
    this.shopItems = [];
    this.assignTargetPiece = -1;
    this.backpackFilterType = null;
  }

  reset() {
    this.selectedIndices = [];
    this.buttons = [];
    this.screen = 'select';
    this.editingPieceIndex = -1;
    this.editingField = null;
    this.shopRefreshesLeft = 1;
    this.shopItems = [];
    this.assignTargetPiece = -1;
    this.backpackFilterType = null;
  }

  draw(ownedPieces, battleData, tournament, equipmentCore, userData) {
    this.buttons = [];
    this.pendingBattleData = battleData;
    this.pendingPieces = ownedPieces;
    this.pendingTournament = tournament;
    this.equipmentCore = equipmentCore;
    this.userData = userData;

    switch (this.screen) {
      case 'select': this.drawSelect(ownedPieces, battleData, tournament); break;
      case 'aiConfig': this.drawAIConfig(ownedPieces); break;
      case 'equipShop': this.drawEquipShop(); break;
      case 'equipAssign': this.drawEquipAssign(); break;
    }
  }

  drawSelect(ownedPieces, battleData, tournament) {
    const r = this.r;
    r.clear();

    let y = r.startY();

    if (tournament) {
      r.drawText(`第 ${tournament.round + 1} / ${tournament.maxRounds} 轮`, r.width - r.padding - 60, y, { color: '#f0c040', size: 13 });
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
      r.drawBox(r.padding, y, cardW, cardH, isSelected ? '#16213e' : '#1a1a2e', isSelected ? '#e94560' : '#333');

      const raceSym = RACE_SYMBOLS[piece.race] || '?';
      const rarityColor = RARITY_COLORS[piece.rarity] || '#999';
      r.drawText(`${raceSym} ${piece.name}`, r.padding + 8, y + 6, { color: rarityColor, size: 14 });
      r.drawText(`Lv.${piece.level}`, r.padding + 150, y + 6, { color: '#aaa', size: 13 });
      r.drawText(`HP:${piece.maxHp} ATK:${piece.atk} DEF:${piece.def} MOV:${piece.mov}`, r.padding + 8, y + 26, { color: '#888', size: 11 });
      if (isSelected) r.drawText('✓', r.padding + cardW - 24, y + 10, { color: '#4caf50', size: 18 });
      this.buttons.push({ x: r.padding, y, w: cardW, h: cardH, action: `toggle_${i}` });
      y += cardH + 4;
    }

    if (visible.length === 0) {
      r.drawText('没有可用的棋子，先去扭蛋吧！', r.padding, y + 10, { color: '#666', size: 14 });
    }

    y += 16;

    if (this.selectedIndices.length === 3) {
      const eqCount = this.userData?.equipment?.length || 0;
      const btnH = 38;

      const aiY = Math.min(y, r.height - 180);
      const aiBtn = r.drawButton(r.padding, aiY, cardW, btnH, '🤖 配置AI行为', '#8e44ad');
      this.buttons.push({ ...aiBtn, action: 'aiConfig' });
      y = aiY + btnH + 8;

      const shopY = Math.min(y, r.height - 132);
      const shopBtn = r.drawButton(r.padding, shopY, cardW, btnH, eqCount > 0 ? `🛒 装备商店 (背包${eqCount})` : '🛒 装备商店', '#e67e22');
      this.buttons.push({ ...shopBtn, action: 'goEquipShop' });
      y = shopY + btnH + 8;

      const battleY = Math.min(y, r.height - 76);
      const battleBtn = r.drawButton(r.padding, battleY, cardW, 50, '⚔️  开 始 战 斗', '#e94560');
      this.buttons.push({ ...battleBtn, action: 'startBattle' });
    }

    if (typeof wx === 'undefined') {
      if (battleData?.mapData) this.r.drawConsoleText(this.renderMapPreview(battleData.mapData));
      const lines = ['', '═══════════════════════════════════════', '           阵 容 布 置', '═══════════════════════════════════════', '', `  地形: ${terrainName}`, '', '─────────────────────────────────────'];
      visible.forEach((piece, i) => {
        lines.push(`  [${i + 1}] ${this.selectedIndices.includes(i) ? '✓' : ' '} ${RACE_SYMBOLS[piece.race]} ${piece.name} Lv.${piece.level}`);
      });
      lines.push('', `  已选: ${this.selectedIndices.length}/3`, '');
      if (this.selectedIndices.length === 3) {
        lines.push('  [A] AI行为  [E] 装备商店', '  [0] ⚔️ 开始战斗');
      }
      lines.push('  [Q] ← 返回');
      this.r.drawConsoleText(lines);
    }
  }

  drawEquipShop() {
    const r = this.r;
    r.clear();
    this.buttons = [];
    let y = r.startY();

    r.drawText('← 返回选阵', r.padding, y, { color: '#aaa', size: 14 });
    this.buttons.push({ x: r.padding, y, w: 80, h: 24, action: 'backToSelect' });
    r.drawTitle('局 内 装 备 商 店', y);
    y += 46;

    if (!this.equipmentCore || !this.userData) {
      r.drawText('数据未就绪', r.padding, y, { color: '#666', size: 14 }); return;
    }

    if (this.shopItems.length === 0) {
      const race = this.selectedPiecesRace();
      const rank = this.userData.rankTier || 0;
      this.shopItems = this.equipmentCore.generateShop(race, rank);
    }

    r.drawText(`💰 ${this.userData.coins || 0}`, r.padding, y, { color: '#f0c040', size: 14 });
    y += 22;

    const cardW = r.width - r.padding * 2;
    const cardH = 68;

    for (let i = 0; i < this.shopItems.length; i++) {
      const eq = this.shopItems[i];
      const rarityColor = RARITY_COLORS[eq.rarity] || '#999';
      const canBuy = (this.userData.coins || 0) >= eq.price;

      r.drawBox(r.padding, y, cardW, cardH, '#16213e', canBuy ? rarityColor : '#444');
      r.drawText(eq.name, r.padding + 8, y + 4, { color: rarityColor, size: 14 });
      r.drawText(`[${RARITY_NAMES[eq.rarity]}] [${EQUIP_TYPE_NAMES[eq.type]}]`, r.padding + 8, y + 22, { color: '#aaa', size: 11 });

      const statParts = [];
      if (eq.stats) {
        if (eq.stats.hp) statParts.push(`HP+${eq.stats.hp}`);
        if (eq.stats.atk) statParts.push(`ATK+${eq.stats.atk}`);
        if (eq.stats.def) statParts.push(`DEF+${eq.stats.def}`);
        if (eq.stats.mov) statParts.push(`MOV+${eq.stats.mov}`);
      }
      r.drawText(statParts.join(' '), r.padding + 8, y + 38, { color: '#888', size: 10 });
      r.drawText(`💰${eq.price}`, r.padding + cardW - 48, y + 6, { color: canBuy ? '#f0c040' : '#e74c3c', size: 14 });

      if (canBuy) this.buttons.push({ x: r.padding + cardW - 48, y: y + 24, w: 44, h: 22, action: `shopBuy_${i}` });
      y += cardH + 6;
    }

    if (this.shopItems.length === 0) r.drawText('商店暂无商品', r.padding, y + 10, { color: '#666', size: 14 });

    y += 12;
    const btnW = cardW;
    if (this.shopRefreshesLeft > 0) {
      const freeBtn = r.drawButton(r.padding, y, btnW, 36, `🔄 免费刷新 (剩余${this.shopRefreshesLeft}次)`, '#27ae60');
      this.buttons.push({ ...freeBtn, action: 'freeRefresh' });
      y += 44;
    } else {
      const payBtn = r.drawButton(r.padding, y, btnW, 36, '🔄 付费刷新 (10💰)', '#8e44ad');
      this.buttons.push({ ...payBtn, action: 'payRefresh' });
      y += 44;
    }

    const bpCount = (this.userData.equipment || []).length;
    if (bpCount > 0) {
      const assignBtn = r.drawButton(r.padding, y, btnW, 36, `🎒 分配装备到棋子 (${bpCount}件)`, '#2980b9');
      this.buttons.push({ ...assignBtn, action: 'goEquipAssign' });
      y += 44;
    }

    r.drawText('[返回选阵开始战斗]', r.width / 2, y, { color: '#555', size: 11, align: 'center' });

    if (typeof wx === 'undefined') {
      const lines = ['', '═══ 局内装备商店 ═══', '', `  💰 ${this.userData.coins}`, ''];
      this.shopItems.forEach((eq, i) => {
        const s = ['hp', 'atk', 'def', 'mov'].filter(k => eq.stats[k]).map(k => `${k.toUpperCase()}+${eq.stats[k]}`).join(' ');
        lines.push(`  [${i+1}] ${eq.name} 💰${eq.price}  ${s}`);
      });
      lines.push('', `  [F] 免费刷新 (${this.shopRefreshesLeft})  [P] 付费刷新`, '  [A] 分配装备  [0] 返回选阵');
      this.r.drawConsoleText(lines);
    }
  }

  drawEquipAssign() {
    const r = this.r;
    r.clear();
    this.buttons = [];
    let y = r.startY();

    r.drawText('← 返回商店', r.padding, y, { color: '#aaa', size: 14 });
    this.buttons.push({ x: r.padding, y, w: 80, h: 24, action: 'backToShop' });
    r.drawTitle('装 备 分 配', y);
    y += 46;

    const alivePieces = (this.pendingPieces || []).filter(p => !p.inHallOfFame && p.lives > 0);
    const selected = this.selectedIndices.map(i => alivePieces[i]).filter(Boolean);
    const backpack = this.userData?.equipment || [];

    if (this.assignTargetPiece < 0 || this.assignTargetPiece >= selected.length) {
      r.drawText('选择要装备的棋子:', r.padding, y, { color: '#aaa', size: 13 });
      y += 22;

      for (let i = 0; i < selected.length; i++) {
        const p = selected[i];
        const eqStr = (p.equipment || []).map(e => e.name).join(', ') || '无';
        r.drawBox(r.padding, y, r.width - r.padding * 2, 40, '#16213e', '#555');
        r.drawText(`${RACE_SYMBOLS[p.race]} ${p.name}`, r.padding + 8, y + 6, { color: RARITY_COLORS[p.rarity] || '#999', size: 13 });
        r.drawText(eqStr, r.padding + 8, y + 22, { color: '#888', size: 10 });
        this.buttons.push({ x: r.padding, y, w: r.width - r.padding * 2, h: 40, action: `assignPiece_${i}` });
        y += 44;
      }
      y += 10;
      const backBtn = r.drawButton(r.padding, y, r.width - r.padding * 2, 36, '← 返回商店', '#555');
      this.buttons.push({ ...backBtn, action: 'backToShop' });
    } else {
      const piece = selected[this.assignTargetPiece];
      const slots = ['weapon', 'armor', 'accessory'];
      const slotNames = { weapon: '武器栏', armor: '防具栏', accessory: '饰品栏' };

      r.drawText(`${RACE_SYMBOLS[piece.race]} ${piece.name}`, r.padding, y, { color: RARITY_COLORS[piece.rarity] || '#999', size: 14 });
      y += 22;

      for (const st of slots) {
        const equipped = (piece.equipment || []).filter(e => e.type === st);
        const slotLabel = st === 'accessory' ? `饰品栏 (${equipped.length}/2)` : `${slotNames[st]} (${equipped.length}/1)`;
        const maxSlot = st === 'accessory' ? 2 : 1;

        r.drawBox(r.padding, y, r.width - r.padding * 2, 24, '#1a1a2e', '#555');
        r.drawText(slotLabel, r.padding + 8, y + 4, { color: '#aaa', size: 11 });
        y += 28;

        for (let ei = 0; ei < equipped.length; ei++) {
          const eq = equipped[ei];
          r.drawBox(r.padding + 10, y, r.width - r.padding * 2 - 10, 24, '#0a2a0a', RARITY_COLORS[eq.rarity] || '#555');
          r.drawText(`  ✅ ${eq.name}`, r.padding + 16, y + 4, { color: RARITY_COLORS[eq.rarity] || '#999', size: 11 });
          this.buttons.push({ x: r.padding + r.width - r.padding * 2 - 50, y, w: 44, h: 24, action: `unequip_${st}_${ei}` });
          r.drawText('卸下', r.padding + r.width - r.padding * 2 - 44, y + 4, { color: '#e74c3c', size: 10 });
          y += 26;
        }

        if (equipped.length < maxSlot) {
          const availType = st;
          let avail = backpack.filter(e => e.type === availType);
          avail = avail.filter(e => !selected.some(sp => (sp.equipment || []).find(se => se.instanceId === e.instanceId)));

          if (avail.length > 0) {
            const showCount = Math.min(4, avail.length);
            for (let ai = 0; ai < showCount; ai++) {
              const eq = avail[ai];
              r.drawBox(r.padding + 15, y, r.width - r.padding * 2 - 15, 22, '#111', '#444');
              r.drawText(`  + ${eq.name}`, r.padding + 22, y + 3, { color: RARITY_COLORS[eq.rarity] || '#999', size: 10 });
              this.buttons.push({ x: r.padding + r.width - r.padding * 2 - 50, y, w: 44, h: 22, action: `equip_${eq.instanceId}` });
              r.drawText('装备', r.padding + r.width - r.padding * 2 - 44, y + 3, { color: '#4caf50', size: 10 });
              y += 23;
            }
          } else {
            r.drawText('  暂无可用装备', r.padding + 20, y, { color: '#444', size: 10 });
            y += 16;
          }
        }
        y += 4;
      }

      y += 8;
      const backBtn = r.drawButton(r.padding, y, r.width - r.padding * 2, 36, '← 选择其他棋子', '#555');
      this.buttons.push({ ...backBtn, action: 'backPieceList' });
    }

    if (typeof wx === 'undefined') {
      const lines = ['', '═══ 装备分配 ═══', ''];
      selected.forEach((p, i) => {
        const eqs = (p.equipment || []).map(e => e.name).join(',') || '无';
        lines.push(`  ${RACE_SYMBOLS[p.race]} ${p.name}: ${eqs}`);
      });
      lines.push('', '  [0] ← 返回');
      this.r.drawConsoleText(lines);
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
      r.drawText(`预设: ${preset.name}`, r.padding, y, { color: '#f0c040', size: 12 });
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

    if (this.editingPieceIndex >= 0 && this.editingField && selected[this.editingPieceIndex]) {
      y += 10;
      r.drawText('--- 选择配置 ---', r.padding, y, { color: '#f39c12', size: 13, align: 'center' });
      y += 22;
      const cfg = selected[this.editingPieceIndex].aiConfig || {};
      let options = [];
      if (this.editingField === 'preset') options = AI_PRESETS.map(p => ({ id: p.id, name: p.name }));
      else if (this.editingField === 'target') options = Object.entries(TARGET_STRATEGIES).map(([id, v]) => ({ id, name: v.name }));
      else if (this.editingField === 'movement') options = Object.entries(MOVEMENT_STRATEGIES).map(([id, v]) => ({ id, name: v.name }));
      else if (this.editingField === 'skillUse') options = Object.entries(SKILL_STRATEGIES).map(([id, v]) => ({ id, name: v.name }));
      else if (this.editingField === 'tendency') options = Object.entries(ATTACK_TENDENCIES).map(([id, v]) => ({ id, name: v.name }));

      for (const opt of options) {
        const isActive = cfg[this.editingField] === opt.id;
        r.drawText(isActive ? `▶ ${opt.name}` : `  ${opt.name}`, r.padding + 15, y, { color: isActive ? '#4caf50' : '#888', size: 12 });
        this.buttons.push({ x: r.padding + 15, y: y - 4, w: 160, h: 20, action: `set_${this.editingField}_${opt.id}_${this.editingPieceIndex}` });
        y += 18;
      }
    }

    if (typeof wx === 'undefined') {
      const lines = ['', '--- AI 行为配置 ---'];
      for (let pi = 0; pi < selected.length; pi++) {
        const p = selected[pi], cfg = p.aiConfig || {};
        const preset = AI_PRESETS.find(pp => pp.id === cfg.preset) || AI_PRESETS[2];
        lines.push(`  ${RACE_SYMBOLS[p.race]} ${p.name}: 预设=${preset.name}`);
      }
      lines.push('', '  [0] ← 返回选阵');
      this.r.drawConsoleText(lines);
    }
  }

  selectedPiecesRace() {
    const alive = (this.pendingPieces || []).filter(p => !p.inHallOfFame && p.lives > 0);
    const sel = this.selectedIndices.map(i => alive[i]).filter(Boolean);
    if (sel.length === 0) return 'fire';
    const raceCounts = {};
    for (const p of sel) { raceCounts[p.race] = (raceCounts[p.race] || 0) + 1; }
    return Object.entries(raceCounts).sort((a, b) => b[1] - a[1])[0][0];
  }

  renderMapPreview(mapData) {
    const lines = ['', '  地图预览:'];
    lines.push('  ┌' + '─'.repeat(mapData.width * 2) + '┐');
    for (let y = 0; y < mapData.height; y++) {
      let row = '  │';
      for (let x = 0; x < mapData.width; x++) {
        const cell = mapData.grid[y][x];
        const tSym = { lightning: '⚡', grass: '♣', explosive: '💥', chasm: '~' };
        let sym;
        if (cell.type === 'obstacle') sym = '█';
        else if (cell.type === 'stone') sym = '◉';
        else if (cell.type === 'spawnPlayer') sym = '▓';
        else if (cell.type === 'spawnEnemy') sym = '░';
        else if (cell.type === 'chasm') sym = '~';
        else if (cell.terrain) sym = tSym[cell.terrain] || '·';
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
      if (x >= btn.x && x <= btn.x + btn.w && y >= btn.y && y <= btn.y + btn.h) {
        if (this.dispatchAction(btn.action)) return true;
      }
    }
    return false;
  }

  dispatchAction(action) {
    const alivePieces = (this.pendingPieces || []).filter(p => !p.inHallOfFame && p.lives > 0);
    const selected = this.selectedIndices.map(i => alivePieces[i]).filter(Boolean);

    if (action === 'back') { this.screen = 'select'; this.reset(); if (this.callbacks.back) this.callbacks.back(); return true; }
    if (action === 'backToSelect') { this.screen = 'select'; this.editingPieceIndex = -1; this.editingField = null; this.assignTargetPiece = -1; this.redraw(); return true; }
    if (action === 'backToShop') { this.screen = 'equipShop'; this.assignTargetPiece = -1; this.redraw(); return true; }
    if (action === 'backPieceList') { this.assignTargetPiece = -1; this.redraw(); return true; }
    if (action === 'aiConfig') { this.screen = 'aiConfig'; this.editingPieceIndex = -1; this.editingField = null; this.redraw(); return true; }
    if (action === 'goEquipShop') { this.screen = 'equipShop'; this.shopItems = []; this.shopRefreshesLeft = 1; this.redraw(); return true; }
    if (action === 'goEquipAssign') { this.screen = 'equipAssign'; this.assignTargetPiece = -1; this.redraw(); return true; }

    if (action === 'startBattle' && this.selectedIndices.length === 3 && this.callbacks.startBattle) {
      this.screen = 'select';
      this.callbacks.startBattle(this.selectedIndices);
      return true;
    }

    if (action.startsWith('toggle_')) {
      this.toggleSelection(parseInt(action.replace('toggle_', ''))); return true;
    }

    if (action === 'freeRefresh' && this.shopRefreshesLeft > 0) {
      this.shopRefreshesLeft--;
      const race = this.selectedPiecesRace();
      this.shopItems = this.equipmentCore.generateShop(race, this.userData.rankTier || 0);
      this.redraw();
      return true;
    }

    if (action === 'payRefresh') {
      if ((this.userData.coins || 0) >= 10) {
        this.userData.coins -= 10;
        const race = this.selectedPiecesRace();
        this.shopItems = this.equipmentCore.generateShop(race, this.userData.rankTier || 0);
        this.redraw();
      }
      return true;
    }

    if (action.startsWith('shopBuy_')) {
      const idx = parseInt(action.replace('shopBuy_', ''));
      if (idx >= 0 && idx < this.shopItems.length && this.equipmentCore) {
        const result = this.equipmentCore.buyEquipment(this.shopItems[idx], this.userData);
        if (result.success && this.callbacks.onPurchase) this.callbacks.onPurchase();
        this.redraw();
      }
      return true;
    }

    if (action.startsWith('assignPiece_')) {
      this.assignTargetPiece = parseInt(action.replace('assignPiece_', '')); this.redraw(); return true;
    }

    if (action.startsWith('equip_')) {
      const eqId = action.replace('equip_', '');
      const piece = selected[this.assignTargetPiece];
      if (piece && this.equipmentCore) {
        const eqIdx = (this.userData.equipment || []).findIndex(e => e.instanceId === eqId);
        if (eqIdx >= 0) {
          const eq = this.userData.equipment[eqIdx];
          const sameType = (piece.equipment || []).filter(e => e.type === eq.type);
          const maxSlot = eq.type === 'accessory' ? 2 : 1;
          if (sameType.length < maxSlot) {
            this.equipmentCore.equipPiece(piece, eqId, this.userData.equipment || []);
            if (this.callbacks.onEquip) this.callbacks.onEquip();
          }
        }
        this.redraw();
      }
      return true;
    }

    if (action.startsWith('unequip_')) {
      const parts = action.split('_');
      if (parts.length >= 3) {
        const type = parts[1];
        const idx = parseInt(parts[2]);
        const piece = selected[this.assignTargetPiece];
        if (piece) {
          const eqs = (piece.equipment || []).filter(e => e.type === type);
          if (idx >= 0 && idx < eqs.length && this.equipmentCore) {
            this.equipmentCore.unequipPiece(piece, eqs[idx].instanceId, this.userData.equipment || []);
            if (this.callbacks.onEquip) this.callbacks.onEquip();
          }
          this.redraw();
        }
      }
      return true;
    }

    if (action.startsWith('editPreset_') || action.startsWith('editTarget_') || action.startsWith('editMovement_') ||
        action.startsWith('editSkill_') || action.startsWith('editTendency_')) {
      const parts = action.split('_');
      this.editingField = parts[0].replace('edit', '').toLowerCase();
      this.editingPieceIndex = parseInt(parts[1]);
      this.redraw(); return true;
    }

    if (action.startsWith('set_')) {
      const parts = action.split('_');
      if (parts.length >= 4) {
        const idx = parseInt(parts[parts.length - 1]);
        if (idx >= 0 && idx < selected.length) {
          if (!selected[idx].aiConfig) selected[idx].aiConfig = {};
          selected[idx].aiConfig[parts[1]] = parts[2];
          this.editingField = null;
          this.editingPieceIndex = -1;
          this.redraw();
        }
      }
      return true;
    }

    return false;
  }

  redraw() {
    if (this.pendingPieces) this.draw(this.pendingPieces, this.pendingBattleData, this.pendingTournament, this.equipmentCore, this.userData);
  }

  toggleSelection(idx) {
    const pos = this.selectedIndices.indexOf(idx);
    if (pos >= 0) this.selectedIndices.splice(pos, 1);
    else if (this.selectedIndices.length < 3) this.selectedIndices.push(idx);
    this.redraw();
  }

  handleKey(key) {
    if (this.screen === 'select') {
      const num = parseInt(key);
      if (num >= 1 && num <= 8) { this.toggleSelection(num - 1); return true; }
      if (key === '0' && this.selectedIndices.length === 3 && this.callbacks.startBattle) { this.screen = 'select'; this.callbacks.startBattle(this.selectedIndices); return true; }
      if ((key === 'a' || key === 'A') && this.selectedIndices.length === 3) { this.screen = 'aiConfig'; this.redraw(); return true; }
      if ((key === 'e' || key === 'E') && this.selectedIndices.length === 3) { this.screen = 'equipShop'; this.shopItems = []; this.shopRefreshesLeft = 1; this.redraw(); return true; }
      if ((key === 'q' || key === 'Q') && this.callbacks.back) { this.callbacks.back(); return true; }
    } else if (this.screen === 'equipShop') {
      if (key === '0') { this.screen = 'select'; this.redraw(); return true; }
      if (key === 'f' || key === 'F') { if (this.shopRefreshesLeft > 0) { this.shopRefreshesLeft--; const race = this.selectedPiecesRace(); this.shopItems = this.equipmentCore.generateShop(race, this.userData.rankTier || 0); this.redraw(); } return true; }
      if (key === 'p' || key === 'P') { if ((this.userData.coins || 0) >= 10) { this.userData.coins -= 10; const race = this.selectedPiecesRace(); this.shopItems = this.equipmentCore.generateShop(race, this.userData.rankTier || 0); this.redraw(); } return true; }
      if (key === 'a' || key === 'A') { this.screen = 'equipAssign'; this.assignTargetPiece = -1; this.redraw(); return true; }
      const num = parseInt(key);
      if (num >= 1 && num <= this.shopItems.length) {
        const idx = num - 1;
        if (this.equipmentCore && (this.userData.coins || 0) >= this.shopItems[idx].price) {
          this.equipmentCore.buyEquipment(this.shopItems[idx], this.userData);
          if (this.callbacks.onPurchase) this.callbacks.onPurchase();
          this.redraw();
        }
        return true;
      }
    } else if (this.screen === 'equipAssign') {
      if (key === '0') { this.screen = 'equipShop'; this.assignTargetPiece = -1; this.redraw(); return true; }
    } else if (this.screen === 'aiConfig') {
      if (key === '0') { this.screen = 'select'; this.editingPieceIndex = -1; this.editingField = null; this.redraw(); return true; }
      if (this.editingPieceIndex >= 0 && this.editingField) {
        const piece = this.selectedIndices.map(i => (this.pendingPieces || []).filter(p => !p.inHallOfFame && p.lives > 0)[i]).filter(Boolean)[this.editingPieceIndex];
        if (piece) {
          if (!piece.aiConfig) piece.aiConfig = {};
          const options = this.editingField === 'preset' ? AI_PRESETS.map(p => p.id) :
            this.editingField === 'target' ? Object.keys(TARGET_STRATEGIES) :
            this.editingField === 'movement' ? Object.keys(MOVEMENT_STRATEGIES) :
            this.editingField === 'skillUse' ? Object.keys(SKILL_STRATEGIES) :
            this.editingField === 'tendency' ? Object.keys(ATTACK_TENDENCIES) : [];
          const idx = parseInt(key) - 1;
          if (idx >= 0 && idx < options.length) {
            piece.aiConfig[this.editingField] = options[idx];
            this.editingField = null;
            this.editingPieceIndex = -1;
            this.redraw();
            return true;
          }
        }
      }
    }
    return false;
  }
}

module.exports = BattlePrepUI;
