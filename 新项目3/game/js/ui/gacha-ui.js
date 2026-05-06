const Renderer = require('./renderer');
const { RACE_NAMES, RACE_SYMBOLS, RARITY_NAMES, RARITY_COLORS, RARITY_ORDER } = require('../utils/constants');
const { RACES } = require('../utils/constants');
const { PIECES_DATA, RACE_PIECES } = require('../data/pieces-data');

class GachaUI {
  constructor(renderer, callbacks) {
    this.r = renderer;
    this.callbacks = callbacks || {};
    this.screen = 'main'; // main, pull, result, collection, detail
    this.buttons = [];
    this.animating = false;
    this.animationFrame = 0;
    this.animationTimer = null;
    this.resultPiece = null;
    this.collectionFilter = 'all';
    this.selectedPieceIndex = -1;
    this.scrollOffset = 0;
    this.pullHistory = [];
  }

  draw(gachaCore, userData, ownedPieces) {
    this._gachaCore = gachaCore;
    this._userData = userData;
    this._ownedPieces = ownedPieces;
    this.buttons = [];

    switch (this.screen) {
      case 'main': this.drawMain(gachaCore, userData, ownedPieces); break;
      case 'pull': this.drawPullAnimation(); break;
      case 'result': this.drawPullResult(userData); break;
      case 'collection': this.drawCollection(ownedPieces); break;
      case 'detail': this.drawPieceDetail(ownedPieces); break;
    }
  }

  drawMain(gachaCore, userData, ownedPieces) {
    const r = this.r;
    r.clear();
    let y = r.startY();

    r.drawText('← 返回', r.padding, y, { color: '#aaa', size: 14 });
    this.buttons.push({ x: r.padding, y, w: 60, h: 24, action: 'back' });
    r.drawTitle('扭 蛋', y);
    y += 46;

    const theme = gachaCore.getCurrentTheme();
    const themeName = RACE_NAMES[theme] || theme;
    const themeSymbol = RACE_SYMBOLS[theme] || '?';

    r.drawText(`本周主题: ${themeSymbol} ${themeName}`, r.padding, y, { color: '#f0c040', size: 16 });
    y += 26;
    r.drawText(`扭蛋币: 🎫 ${userData.gachaCoins}`, r.padding, y, { color: '#ccc', size: 14 });
    y += 36;

    const ownedCount = ownedPieces.length;
    const totalCount = PIECES_DATA.length;
    r.drawText(`图鉴: ${ownedCount}/${totalCount}`, r.padding, y, { color: '#888', size: 12 });
    y += 28;

    const btnW = r.width - r.padding * 2;
    const btnH = 56;

    const freeBtn = r.drawButton(r.padding, y, btnW, btnH,
      `${themeSymbol} 免费池 10🎫 (${themeName})`, '#8e44ad');
    this.buttons.push({ ...freeBtn, action: 'freePull' });
    y += btnH + 10;

    const paidBtn = r.drawButton(r.padding, y, btnW, btnH,
      '🌟 付费池 20🎫 (全种族)', '#2980b9');
    this.buttons.push({ ...paidBtn, action: 'paidPull' });
    y += btnH + 16;

    const rateY = y;
    r.drawBox(r.padding, rateY, btnW, 130, '#16213e', '#333');
    y += 8;

    if (gachaCore.getCurrentTheme() === theme) {
      r.drawText('免费池概率:', r.padding + 5, y, { color: '#aaa', size: 12 });
      y += 18;
      r.drawText('普通 60% | 稀有 30% | 史诗 8% | 传说 2%', r.padding + 5, y, { color: '#888', size: 11 });
      y += 16;
      r.drawText(`保底: ${GACHA_PITY_FREE}抽必出`, r.padding + 5, y, { color: '#f39c12', size: 11 });
      y += 18;
    }

    r.drawText('付费池概率:', r.padding + 5, y, { color: '#aaa', size: 12 });
    y += 18;
    r.drawText('普通 50% | 稀有 35% | 史诗 12% | 传说 3%', r.padding + 5, y, { color: '#888', size: 11 });
    y += 16;
    r.drawText('保底: 100抽必出传说', r.padding + 5, y, { color: '#f39c12', size: 11 });

    y += 30;

    const collectionBtn = r.drawButton(r.padding, y, btnW, 44, '📖 棋子图鉴', '#27ae60');
    this.buttons.push({ ...collectionBtn, action: 'collection' });

    if (typeof wx === 'undefined') {
      this.renderConsoleFallback(theme, userData);
    }
  }

  drawPullAnimation() {
    const r = this.r;
    r.clear('#0a0a1a');
    this.buttons = [];

    this.animationFrame++;
    const phase = this.animationFrame % 60;

    r.drawText('🎲 扭 蛋 抽 取 中...', r.width / 2, r.height / 2 - 60, {
      color: '#e94560', size: 22, align: 'center'
    });

    const symbols = ['🔥', '❄️', '⚡', '🪨', '🌿', '🌑', '⭐', '💫'];
    for (let i = 0; i < 8; i++) {
      const angle = (phase * 0.1 + i * Math.PI / 4);
      const radius = 40 + Math.sin(phase * 0.05 + i) * 10;
      const sx = r.width / 2 + Math.cos(angle) * radius;
      const sy = r.height / 2 + Math.sin(angle) * radius;
      r.drawText(symbols[(i + phase) % symbols.length], sx, sy, {
        color: '#fff', size: 20, align: 'center'
      });
    }

    if (typeof wx === 'undefined') {
      this.r.drawConsoleText('🎲 扭蛋抽取中...');
    }
  }

  drawPullResult(userData) {
    const r = this.r;
    r.clear();
    this.buttons = [];

    if (!this.resultPiece) return;

    const piece = this.resultPiece;
    const rarityColor = RARITY_COLORS[piece.rarity] || '#999';
    const raceSymbol = RACE_SYMBOLS[piece.race] || '?';
    const rarityName = RARITY_NAMES[piece.rarity] || '';
    const raceName = RACE_NAMES[piece.race] || '';

    const centerX = r.width / 2;
    let y = r.startY() + 10;

    const bgColors = { common: '#1a1a2e', rare: '#0a1628', epic: '#1a0a28', legendary: '#2a1a08' };
    r.clear(bgColors[piece.rarity] || '#1a1a2e');

    r.drawText('🎉 抽 取 结 果 🎉', centerX, y, { color: '#ffd700', size: 24, align: 'center' });
    y += 60;

    r.drawText(`${raceSymbol}  ${piece.name}`, centerX, y, { color: rarityColor, size: 22, align: 'center' });
    y += 30;

    r.drawText(`[${rarityName}]  ${raceName}`, centerX, y, { color: rarityColor, size: 16, align: 'center' });
    y += 30;

    const statStr = `HP:${piece.hp}  ATK:${piece.atk}  DEF:${piece.def}  MOV:${piece.mov}`;
    r.drawText(statStr, centerX, y, { color: '#ccc', size: 14, align: 'center' });
    y += 24;

    const attackType = piece.attackType === 'ranged' ? '远程' : '近战';
    const rangeStr = Array.isArray(piece.attackRange) ? `${piece.attackRange[0]}~${piece.attackRange[1]}格` : `${piece.attackRange}格`;
    r.drawText(`${attackType} | 攻击范围: ${rangeStr}`, centerX, y, { color: '#aaa', size: 12, align: 'center' });
    y += 30;

    r.drawText(piece.desc, centerX, y, { color: '#888', size: 12, align: 'center' });
    y += 50;

    const btnW = r.width - r.padding * 2;
    const againBtn = r.drawButton(r.padding, y, btnW, 48, '🎲 再来一次', '#8e44ad');
    this.buttons.push({ ...againBtn, action: 'pullAgain' });
    y += 58;

    const backBtn = r.drawButton(r.padding, y, btnW, 48, '← 返回扭蛋', '#333');
    this.buttons.push({ ...backBtn, action: 'backToGacha' });

    if (typeof wx === 'undefined') {
      this.drawConsoleResult(piece);
    }
  }

  startPullAnimation(callback) {
    this.screen = 'pull';
    this.animating = true;
    this.animationFrame = 0;

    let duration = 0;
    this.animationTimer = setInterval(() => {
      duration += 50;
      this.animationFrame++;
      this.drawPullAnimation();
      if (duration >= 1500) {
        clearInterval(this.animationTimer);
        this.animating = false;
        if (callback) callback();
      }
    }, 50);
  }

  showResult(piece) {
    this.resultPiece = piece;
    this.screen = 'result';
  }

  renderConsoleFallback(theme, userData) {
    const lines = [
      '',
      '═══════════════════════════════════════',
      '              扭  蛋  系  统',
      '═══════════════════════════════════════',
      '',
      `  🔥 本周主题: ${RACE_NAMES[theme]} (${RACE_SYMBOLS[theme]})`,
      `  🎫 扭蛋币: ${userData.gachaCoins}`,
      '',
      '─────────────────────────────────────',
      '',
      '  [1] 🎲 免费池 (10🎫 / ' + RACE_NAMES[theme] + ')',
      '  [2] 🌟 付费池 (20🎫 / 全种族)',
      '',
      '  [3] 📖 查看棋子图鉴',
      '  [0] ← 返回主菜单',
      '',
      '═══════════════════════════════════════',
    ];
    this.r.drawConsoleText(lines);
  }

  drawConsoleResult(piece) {
    const rarityColor = RARITY_COLORS[piece.rarity] || '#999';
    const lines = [
      '',
      '╔═══════════════════════════════════════╗',
      '║          🎉 抽 取 结 果 🎉            ║',
      '╠═══════════════════════════════════════╣',
      `║                                       ║`,
      `║    ${RACE_SYMBOLS[piece.race]} ${piece.name}`,
      `║    [${RARITY_NAMES[piece.rarity]}] ${RACE_NAMES[piece.race]}`,
      `║                                       ║`,
      `║    HP:${piece.hp}  ATK:${piece.atk}  DEF:${piece.def}  MOV:${piece.mov}`,
      `║                                       ║`,
      `║    ${piece.desc}`,
      `║                                       ║`,
      '╠═══════════════════════════════════════╣',
      '║                                       ║',
      '║  [1] 🎲 再来一次                      ║',
      '║  [0] ← 返回扭蛋                       ║',
      '║                                       ║',
      '╚═══════════════════════════════════════╝',
    ];
    this.r.drawConsoleText(lines);
  }

  drawCollection(ownedPieces) {
    const r = this.r;
    r.clear();
    this.buttons = [];
    let y = r.startY();

    r.drawText('← 返回', r.padding, y, { color: '#aaa', size: 14 });
    this.buttons.push({ x: r.padding, y, w: 60, h: 24, action: 'back' });
    r.drawTitle('棋 子 图 鉴', y);
    y += 46;

    const ownedSet = new Set(ownedPieces.map(p => p.templateId));
    const ownedCount = ownedSet.size;
    const totalCount = PIECES_DATA.length;
    r.drawText(`已收集: ${ownedCount}/${totalCount}`, r.padding, y, { color: '#aaa', size: 13 });
    y += 26;

    const allRaces = ['all', ...Object.values(RACES)];
    const filterNames = { all: '全部', fire: '烈焰', frost: '寒霜', storm: '风暴', stone: '磐石', nature: '翠林', shadow: '暗影' };
    let fx = r.padding;
    for (const race of allRaces) {
      const isActive = this.collectionFilter === race;
      r.drawText(isActive ? `[${filterNames[race]}]` : ` ${filterNames[race]} `, fx, y, { color: isActive ? '#e94560' : '#888', size: 13 });
      this.buttons.push({ x: fx, y, w: 50, h: 20, action: `filter_${race}` });
      fx += 52;
    }
    y += 30;

    const filteredPieces = this.collectionFilter === 'all' ? PIECES_DATA : (RACE_PIECES[this.collectionFilter] || []);
    const sorted = [...filteredPieces].sort((a, b) => {
      const aOwned = ownedSet.has(a.id) ? 1 : 0;
      const bOwned = ownedSet.has(b.id) ? 1 : 0;
      if (aOwned !== bOwned) return bOwned - aOwned;
      return (RARITY_ORDER[b.rarity] || 0) - (RARITY_ORDER[a.rarity] || 0);
    });

    const cardW = (r.width - r.padding * 2 - 10) / 2;
    const cardH = 110;
    const cols = 2;
    const gap = 10;
    let cy = y;

    sorted.forEach((piece, i) => {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const px = r.padding + col * (cardW + gap);
      const py = cy + row * (cardH + gap);
      const isOwned = ownedSet.has(piece.id);

      r.drawPieceCard(px, py, cardW, cardH, {
        ...piece,
        level: isOwned ? (ownedPieces.find(p => p.templateId === piece.id)?.level || 1) : undefined,
        lives: isOwned ? (ownedPieces.find(p => p.templateId === piece.id)?.lives || 0) : 0,
        maxHp: piece.hp, atk: piece.atk, def: piece.def,
        desc: isOwned ? piece.desc : '???'
      }, false);

      if (!isOwned) {
        r.drawText('🔒 未收集', px + cardW - 50, py + 5, { color: '#555', size: 10 });
      }
      this.buttons.push({ x: px, y: py, w: cardW, h: cardH, action: `detail_${i}` });
    });

    if (sorted.length === 0) {
      r.drawText('该种族暂无棋子数据', r.padding, cy + 20, { color: '#666', size: 14 });
    }
  }

  drawPieceDetail(ownedPieces) {
    const r = this.r;
    r.clear();
    this.buttons = [];
    let y = r.startY();

    r.drawText('← 返回', r.padding, y, { color: '#aaa', size: 14 });
    this.buttons.push({ x: r.padding, y, w: 60, h: 24, action: 'back' });
    r.drawTitle('棋 子 详 情', y);
    y += 50;

    const filteredPieces = this.collectionFilter === 'all' ? PIECES_DATA : (RACE_PIECES[this.collectionFilter] || []);
    const idx = this.selectedPieceIndex;
    if (idx < 0 || idx >= filteredPieces.length) {
      this.screen = 'collection';
      return this.drawCollection(ownedPieces);
    }

    const template = filteredPieces[idx];
    const ownedPiece = ownedPieces.find(p => p.templateId === template.id);
    const hasPiece = !!ownedPiece;
    const raceSymbol = RACE_SYMBOLS[template.race] || '?';
    const rarityColor = RARITY_COLORS[template.rarity] || '#999';
    const rarityName = RARITY_NAMES[template.rarity] || '';
    const raceName = RACE_NAMES[template.race] || '';

    r.drawText(`${raceSymbol} ${template.name}`, r.padding, y, { color: rarityColor, size: 20 });
    r.drawRarityLabel(r.padding + 200, y, template.rarity);
    y += 28;

    r.drawText(`${raceName}  |  ${template.attackType === 'ranged' ? '远程' : '近战'}攻击`, r.padding, y, { color: '#aaa', size: 13 });
    y += 22;

    r.drawText('基础属性 (Lv.1):', r.padding, y, { color: '#ccc', size: 13 });
    y += 20;

    const attrs = [`HP: ${template.hp}`, `ATK: ${template.atk}`, `DEF: ${template.def}`, `MOV: ${template.mov}`];
    const rangeStr = Array.isArray(template.attackRange) ? `攻击范围: ${template.attackRange[0]}~${template.attackRange[1]}格` : `攻击范围: ${template.attackRange}格`;

    r.drawText(attrs.join('  |  '), r.padding, y, { color: '#ccc', size: 12 });
    y += 18;
    r.drawText(rangeStr, r.padding, y, { color: '#aaa', size: 12 });
    y += 24;

    r.drawText('描述:', r.padding, y, { color: '#888', size: 12 });
    y += 18;
    r.drawText(template.desc, r.padding, y, { color: '#666', size: 12 });
    y += 30;

    if (hasPiece && ownedPiece) {
      r.drawText(`状态: ✅ 已拥有`, r.padding, y, { color: '#4caf50', size: 14 });
      y += 20;
      r.drawText(`等级: Lv.${ownedPiece.level}`, r.padding, y, { color: '#ccc', size: 13 });
      y += 20;
      r.drawText(`剩余生命: ${'❤️'.repeat(ownedPiece.lives)}`, r.padding, y, { size: 14 });
      y += 20;
      if (ownedPiece.skills && ownedPiece.skills.length > 0) {
        r.drawText(`技能: ${ownedPiece.skills.map(s => s.name).join(', ')}`, r.padding, y, { color: '#9b59b6', size: 12 });
        y += 18;
      }
      r.drawText(`出战次数: ${ownedPiece.battlesPlayed || 0}`, r.padding, y, { color: '#888', size: 12 });
      y += 18;
      r.drawText(`总伤害: ${ownedPiece.totalDamage || 0}`, r.padding, y, { color: '#888', size: 12 });
    } else {
      r.drawText('状态: ❌ 未拥有', r.padding, y, { color: '#e74c3c', size: 14 });
      y += 20;
      r.drawText('去扭蛋试试运气吧!', r.padding, y, { color: '#f39c12', size: 12 });
    }

    y += 30;
    const backBtn = r.drawButton(r.padding, y, r.width - r.padding * 2, 44, '← 返回图鉴', '#333');
    this.buttons.push({ ...backBtn, action: 'back' });
  }

  handleTap(x, y) {
    if (this.animating) return false;
    for (const btn of this.buttons) {
      if (x >= btn.x && x <= btn.x + btn.w &&
          y >= btn.y && y <= btn.y + btn.h) {
        const action = btn.action;
        if (action === 'back') {
          this.screen = 'main';
          if (this.callbacks.back) this.callbacks.back();
        } else if (action === 'freePull' && this.callbacks.freePull) {
          this.callbacks.freePull();
        } else if (action === 'paidPull' && this.callbacks.paidPull) {
          this.callbacks.paidPull();
        } else if (action === 'collection') {
          this.collectionFilter = 'all';
          this.screen = 'collection';
          if (this.callbacks.collection) this.callbacks.collection();
        } else if (action === 'pullAgain' && this.callbacks.pullAgain) {
          this.callbacks.pullAgain();
        } else if (action === 'backToGacha') {
          this.screen = 'main';
          if (this.callbacks.backToGacha) this.callbacks.backToGacha();
        } else if (action && action.startsWith('filter_')) {
          this.collectionFilter = action.replace('filter_', '');
          this.screen = 'collection';
          if (this._gachaCore) this.draw(this._gachaCore, this._userData, this._ownedPieces);
        } else if (action && action.startsWith('detail_')) {
          const idx = parseInt(action.replace('detail_', ''));
          this.selectedPieceIndex = idx;
          this.screen = 'detail';
          if (this._gachaCore) this.draw(this._gachaCore, this._userData, this._ownedPieces);
        }
        return true;
      }
    }
    return false;
  }

  handleKey(key) {
    if (this.animating) return false;
    switch (key) {
      case '0':
        this.screen = 'main';
        if (this.callbacks.back) this.callbacks.back();
        return true;
      case '1':
        if (this.screen === 'main' && this.callbacks.freePull) {
          this.callbacks.freePull();
          return true;
        }
        if (this.screen === 'result' && this.callbacks.pullAgain) {
          this.callbacks.pullAgain();
          return true;
        }
        return false;
      case '2':
        if (this.screen === 'main' && this.callbacks.paidPull) {
          this.callbacks.paidPull();
          return true;
        }
        return false;
      case '3':
        if (this.screen === 'main') {
          this.collectionFilter = 'all';
          this.screen = 'collection';
          if (this.callbacks.collection) this.callbacks.collection();
          return true;
        }
        return false;
    }
    return false;
  }

  cleanup() {
    if (this.animationTimer) {
      clearInterval(this.animationTimer);
      this.animationTimer = null;
    }
  }
}

const GACHA_PITY_FREE = 50;

module.exports = GachaUI;
