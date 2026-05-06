const { RACE_SYMBOLS, RACE_NAMES, RARITY_NAMES, RARITY_COLORS, RARITY_ORDER } = require('../utils/constants');
const { ALL_EQUIPMENT } = require('../data/equipment-data');

const EQUIP_TYPE_NAMES = { weapon: '武器', armor: '护甲', accessory: '饰品' };

class EquipmentUI {
  constructor(renderer, callbacks) {
    this.r = renderer;
    this.callbacks = callbacks || {};
    this.screen = 'shop';
    this.buttons = [];
    this.selectedPieceIndex = -1;
    this.selectedEquipmentId = null;
    this.shopPage = 0;
    this.backpackFilter = 'all';
  }

  draw(equipmentCore, userData, ownedPieces) {
    this._core = equipmentCore;
    this._userData = userData;
    this._pieces = ownedPieces;
    this.buttons = [];

    switch (this.screen) {
      case 'shop': this.drawShop(); break;
      case 'backpack': this.drawBackpack(); break;
      case 'assign': this.drawAssign(); break;
      case 'detail': this.drawDetail(); break;
    }
  }

  drawShop() {
    const r = this.r;
    r.clear();
    let y = r.startY();

    r.drawText('← 返回', r.padding, y, { color: '#aaa', size: 14 });
    this.buttons.push({ x: r.padding, y, w: 60, h: 24, action: 'back' });
    r.drawTitle('装 备 商 店', y);
    y += 46;

    const race = this._userData.currentRaceTheme || 'fire';
    const rank = this._userData.rankTier || 0;
    const shopItems = this._core.generateShop(race, rank);

    r.drawText(`💰 ${this._userData.coins || 0}`, r.width - r.padding - 80, r.startY() + 4, { color: '#f0c040', size: 13 });
    r.drawText(`本周主题: ${RACE_SYMBOLS[race]}${RACE_NAMES[race]}`, r.padding, y, { color: '#f0c040', size: 12 });
    y += 20;

    const btnW = r.width - r.padding * 2;
    const cardH = 64;
    const gap = 6;

    for (let i = 0; i < shopItems.length; i++) {
      const eq = shopItems[i];
      const rarityColor = RARITY_COLORS[eq.rarity] || '#999';
      const bgColor = '#16213e';
      const canBuy = (this._userData.coins || 0) >= eq.price;

      r.drawBox(r.padding, y, btnW, cardH, bgColor, canBuy ? rarityColor : '#444');

      r.drawText(`${eq.name}`, r.padding + 8, y + 4, { color: rarityColor, size: 14 });
      r.drawText(`[${RARITY_NAMES[eq.rarity]}] [${EQUIP_TYPE_NAMES[eq.type] || eq.type}]`, r.padding + 8, y + 22, { color: '#aaa', size: 11 });

      const statParts = [];
      if (eq.stats.hp) statParts.push(`HP+${eq.stats.hp}`);
      if (eq.stats.atk) statParts.push(`ATK+${eq.stats.atk}`);
      if (eq.stats.def) statParts.push(`DEF+${eq.stats.def}`);
      if (eq.stats.mov) statParts.push(`MOV+${eq.stats.mov}`);
      r.drawText(statParts.join(' '), r.padding + 8, y + 38, { color: '#888', size: 10 });

      const priceColor = canBuy ? '#f0c040' : '#e74c3c';
      r.drawText(`💰${eq.price}`, r.padding + btnW - 50, y + 8, { color: priceColor, size: 14 });

      if (canBuy) {
        this.buttons.push({ x: r.padding + btnW - 50, y: y + 26, w: 44, h: 20, action: `buy_${i}` });
      }

      this.buttons.push({ x: r.padding, y, w: btnW - 52, h: cardH, action: `detail_shop_${i}` });
      y += cardH + gap;
    }

    if (shopItems.length === 0) {
      r.drawText('商店暂无商品', r.padding, y + 10, { color: '#666', size: 14 });
    }

    y += 12;
    const navBtn = r.drawButton(r.padding, y, btnW, 44, '🎒 装备背包', '#2980b9');
    this.buttons.push({ ...navBtn, action: 'goBackpack' });
    y += 52;
    const sellBtn = r.drawButton(r.padding, y, btnW, 44, '💰 出售装备', '#e67e22');
    this.buttons.push({ ...sellBtn, action: 'goSell' });

    if (typeof wx === 'undefined') {
      this.renderConsoleShop(shopItems);
    }
  }

  drawBackpack() {
    const r = this.r;
    r.clear();
    let y = r.startY();

    r.drawText('← 返回', r.padding, y, { color: '#aaa', size: 14 });
    this.buttons.push({ x: r.padding, y, w: 60, h: 24, action: 'back' });
    r.drawTitle('装 备 背 包', y);
    y += 46;

    const allEq = this._userData.equipment || [];
    const equippedCount = this._pieces.reduce((s, p) => s + (p.equipment || []).length, 0);

    r.drawText(`背包: ${allEq.length}  已装备: ${equippedCount}`, r.padding, y, { color: '#aaa', size: 12 });
    y += 24;

    const filters = ['all', 'weapon', 'armor', 'accessory'];
    const filterNames = { all: '全部', weapon: '武器', armor: '护甲', accessory: '饰品' };
    let fx = r.padding;
    for (const f of filters) {
      const isActive = this.backpackFilter === f;
      r.drawText(isActive ? `[${filterNames[f]}]` : ` ${filterNames[f]} `, fx, y, { color: isActive ? '#e94560' : '#888', size: 13 });
      this.buttons.push({ x: fx, y: y - 4, w: 52, h: 22, action: `filter_${f}` });
      fx += 56;
    }
    y += 28;

    let filtered = this.backpackFilter === 'all' ? allEq : allEq.filter(e => e.type === this.backpackFilter);
    filtered = [...filtered].sort((a, b) => (RARITY_ORDER[b.rarity] || 0) - (RARITY_ORDER[a.rarity] || 0));

    const cardW = r.width - r.padding * 2;
    const cardH = 52;
    const gap = 4;

    for (let i = 0; i < filtered.length; i++) {
      const eq = filtered[i];
      const rarityColor = RARITY_COLORS[eq.rarity] || '#999';

      r.drawBox(r.padding, y, cardW, cardH, '#16213e', rarityColor);

      r.drawText(eq.name, r.padding + 8, y + 4, { color: rarityColor, size: 13 });

      const statParts = [];
      if (eq.stats) {
        if (eq.stats.hp) statParts.push(`HP+${eq.stats.hp}`);
        if (eq.stats.atk) statParts.push(`ATK+${eq.stats.atk}`);
        if (eq.stats.def) statParts.push(`DEF+${eq.stats.def}`);
        if (eq.stats.mov) statParts.push(`MOV+${eq.stats.mov}`);
      }
      r.drawText(statParts.join(' '), r.padding + 8, y + 22, { color: '#888', size: 10 });
      r.drawText(`[${EQUIP_TYPE_NAMES[eq.type] || eq.type}]`, r.padding + 8, y + 36, { color: '#666', size: 10 });

      r.drawText(`💰${Math.round((eq.price || 50) * 0.4)}`, r.padding + cardW - 44, y + 6, { color: '#888', size: 11 });
      this.buttons.push({ x: r.padding, y, w: cardW - 48, h: cardH, action: `detail_bp_${i}` });
      this.buttons.push({ x: r.padding + cardW - 48, y, w: 48, h: cardH, action: `sell_${i}` });

      y += cardH + gap;
    }

    if (filtered.length === 0) {
      r.drawText('背包为空，去商店购买装备吧', r.padding, y + 10, { color: '#666', size: 14 });
    }

    y += 10;
    const assignBtn = r.drawButton(r.padding, y, cardW, 44, '⚔️ 装备到棋子', '#27ae60');
    this.buttons.push({ ...assignBtn, action: 'goAssign' });
  }

  drawAssign() {
    const r = this.r;
    r.clear();
    let y = r.startY();

    r.drawText('← 返回', r.padding, y, { color: '#aaa', size: 14 });
    this.buttons.push({ x: r.padding, y, w: 60, h: 24, action: 'back' });
    r.drawTitle('装 备 分 配', y);
    y += 46;

    const alivePieces = this._pieces.filter(p => !p.inHallOfFame && p.lives > 0);
    const userEq = this._userData.equipment || [];

    if (this.selectedPieceIndex < 0) {
      r.drawText('选择要装备的棋子:', r.padding, y, { color: '#aaa', size: 13 });
      y += 22;

      const cardW = r.width - r.padding * 2;
      const cardH = 44;

      for (let i = 0; i < alivePieces.length; i++) {
        const p = alivePieces[i];
        const eqCount = (p.equipment || []).length;
        r.drawBox(r.padding, y, cardW, cardH, '#16213e', '#555');
        r.drawText(`${RACE_SYMBOLS[p.race]} ${p.name} Lv.${p.level}`, r.padding + 8, y + 6, { color: RARITY_COLORS[p.rarity] || '#999', size: 13 });
        r.drawText(`装备: ${eqCount}/3`, r.padding + cardW - 60, y + 8, { color: eqCount >= 3 ? '#e74c3c' : '#888', size: 11 });
        this.buttons.push({ x: r.padding, y, w: cardW, h: cardH, action: `selectPiece_${i}` });
        y += cardH + 4;
      }
    } else {
      const piece = alivePieces[this.selectedPieceIndex];
      if (!piece) { this.selectedPieceIndex = -1; return this.drawAssign(); }

      r.drawText(`${RACE_SYMBOLS[piece.race]} ${piece.name} — 选择装备`, r.padding, y, { color: RARITY_COLORS[piece.rarity] || '#999', size: 13 });
      y += 22;

      const slotTypes = ['weapon', 'armor', 'accessory'];
      const slotNames = { weapon: '武器栏', armor: '护甲栏', accessory: '饰品栏' };

      for (const st of slotTypes) {
        const equipped = (piece.equipment || []).find(e => e.type === st);
        const avail = userEq.filter(e => e.type === st);

        r.drawBox(r.padding, y, r.width - r.padding * 2, 36, equipped ? '#1a2a1a' : '#111', '#555');
        if (equipped) {
          r.drawText(`${slotNames[st]}: ${equipped.name}`, r.padding + 8, y + 8, { color: RARITY_COLORS[equipped.rarity] || '#999', size: 12 });
          this.buttons.push({ x: r.padding + 200, y, w: 50, h: 36, action: `unequip_${st}` });
          r.drawText('卸下', r.padding + 208, y + 10, { color: '#e74c3c', size: 11 });
        } else {
          r.drawText(`${slotNames[st]}: 空`, r.padding + 8, y + 8, { color: '#666', size: 12 });
        }
        y += 40;

        if (avail.length > 0) {
          for (let ai = 0; ai < avail.length; ai++) {
            const eq = avail[ai];
            r.drawBox(r.padding + 10, y, r.width - r.padding * 2 - 10, 28, '#1a1a2e', '#444');
            r.drawText(`  ${eq.name}`, r.padding + 16, y + 4, { color: RARITY_COLORS[eq.rarity] || '#999', size: 11 });
            this.buttons.push({ x: r.padding + r.width - r.padding * 2 - 60, y, w: 50, h: 28, action: `equip_${eq.instanceId}` });
            r.drawText('装备', r.padding + r.width - r.padding * 2 - 52, y + 6, { color: '#4caf50', size: 11 });
            y += 30;
          }
        } else {
          r.drawText('  无可用装备', r.padding + 16, y, { color: '#444', size: 10 });
          y += 18;
        }
        y += 4;
      }

      y += 8;
      const backBtn = r.drawButton(r.padding, y, r.width - r.padding * 2, 40, '← 选择其他棋子', '#555');
      this.buttons.push({ ...backBtn, action: 'backPieceList' });
    }
  }

  drawDetail() {
    const r = this.r;
    r.clear();
    let y = r.startY();

    r.drawText('← 返回', r.padding, y, { color: '#aaa', size: 14 });
    this.buttons.push({ x: r.padding, y, w: 60, h: 24, action: 'back' });
    r.drawTitle('装 备 详 情', y);
    y += 50;

    if (!this._detailEq) {
      r.drawText('装备信息不存在', r.padding, y, { color: '#666', size: 14 });
      return;
    }

    const eq = this._detailEq;
    const rarityColor = RARITY_COLORS[eq.rarity] || '#999';

    r.drawText(eq.name, r.padding, y, { color: rarityColor, size: 20 });
    y += 28;
    r.drawText(`[${RARITY_NAMES[eq.rarity]}] [${EQUIP_TYPE_NAMES[eq.type] || eq.type}]`, r.padding, y, { color: rarityColor, size: 13 });
    y += 22;

    if (eq.stats) {
      const statParts = [];
      if (eq.stats.hp) statParts.push(`HP +${eq.stats.hp}`);
      if (eq.stats.atk) statParts.push(`ATK +${eq.stats.atk}`);
      if (eq.stats.def) statParts.push(`DEF +${eq.stats.def}`);
      if (eq.stats.mov) statParts.push(`MOV +${eq.stats.mov}`);
      r.drawText('基础属性:', r.padding, y, { color: '#ccc', size: 13 });
      y += 20;
      r.drawText(statParts.join(' | '), r.padding, y, { color: '#ccc', size: 12 });
      y += 22;
    }

    if (eq.specialEffect) {
      r.drawText('特殊效果:', r.padding, y, { color: '#f39c12', size: 13 });
      y += 20;
      const effDesc = this.describeEffect(eq.specialEffect);
      r.drawText(effDesc, r.padding, y, { color: '#f0c040', size: 12 });
      y += 22;
    }

    r.drawText(eq.desc || '暂无描述', r.padding, y, { color: '#888', size: 12, align: 'center' });
    y += 22;

    if (eq.price) {
      r.drawText(`商店售价: 💰${eq.price}`, r.padding, y, { color: '#f0c040', size: 12 });
      y += 18;
      r.drawText(`出售价格: 💰${Math.round((eq.price || 50) * 0.4)}`, r.padding, y, { color: '#888', size: 12 });
    }
  }

  describeEffect(effect) {
    if (!effect) return '无';
    const descs = {
      critRate: `暴击率 +${Math.round(effect.value * 100)}%`,
      dodgeChance: `闪避率 +${Math.round(effect.value * 100)}%`,
      lifeSteal: `攻击恢复${Math.round(effect.value * 100)}%伤害的生命`,
      dmgReduction: `受伤 -${Math.round(effect.value * 100)}%`,
      burnChance: `攻击附带${Math.round(effect.value * 100)}%灼烧`,
      freezeChance: `冻结概率 +${Math.round(effect.value * 100)}%`,
      stunChance: `眩晕概率 +${Math.round(effect.value * 100)}%`,
      slowChance: `${Math.round(effect.value * 100)}%概率减速敌人`,
      rootChance: `${Math.round(effect.value * 100)}%概率禁锢敌人`,
      rangeBonus: `射程 +${effect.value}`,
      moveSpeed: `移动速度 +${effect.value}`,
      extraActionChance: `${Math.round(effect.value * 100)}%概率获得额外行动`,
      extraActionOnKill: `击杀后额外行动1次`,
      doubleActionOnKill: `击杀后连续行动2次`,
      healOnKillPct: `击杀恢复${Math.round(effect.value * 100)}%当前生命`,
      healOnKillMaxHp: `击杀恢复${Math.round(effect.value * 100)}%最大生命`,
      bonusDmgBeforeAction: `攻击未行动目标伤害+${Math.round(effect.value * 100)}%`,
      backstabDmg: `背刺伤害+${Math.round(effect.value * 100)}%`,
      dmgBoost: `伤害+${Math.round(effect.value * 100)}%`,
      dmgToFrozen: `攻击冰冻目标伤害+${Math.round(effect.value * 100)}%`,
      lowHpAtkBoost: `血量<50%时攻击+${Math.round(effect.value * 100)}%`,
      critDmgBoost: `暴击伤害+${Math.round(effect.value * 100)}%`,
      criticalDmgReduction: `受到暴击伤害 -${Math.round(effect.value * 100)}%`,
      critDmgReduction: `受到暴击伤害 -${Math.round(effect.value * 100)}%`,
      bigHitReduction: `受到>20%生命伤害时减免${Math.round(effect.value * 100)}%`,
      lowHpDmgReduction: `生命<30%时伤害-${Math.round(effect.value * 100)}%`,
      regenPerTurnPct: `每回合恢复${Math.round(effect.value * 100)}%生命`,
      burnDamageBoost: `灼烧伤害+${Math.round(effect.value * 100)}%`,
      burnDurationBoost: `灼烧持续时间+${effect.value}回合`,
      freezeDurationBoost: `冻结持续时间+${effect.value}回合`,
      stunDurationBoost: `眩晕持续时间+${effect.value}回合`,
      poisonOnHit: `攻击附带中毒，每回合${Math.round(effect.value * 100)}%攻击伤害`,
      healBoost: `治疗效果+${Math.round(effect.value * 100)}%`,
      fireResist: `火抗+${Math.round(effect.value * 100)}%`,
      frostResist: `冰抗+${Math.round(effect.value * 100)}%`,
      reviveChance: `死亡时${Math.round(effect.value * 100)}%概率复活`,
      deathImmunity: `免疫${effect.value}次致命伤害`,
      maxReviveOnce: `每场战斗限1次复活`,
      healOnKill: `击杀恢复${Math.round(effect.value * 100)}%生命`,
      dmgReflect: `反弹${Math.round(effect.value * 100)}%伤害`,
      slowAttacker: `${Math.round(effect.value * 100)}%概率减速攻击者`,
      freezeOnHit: `${Math.round(effect.value * 100)}%概率冻结攻击者`,
      dmgToFrozen: `攻击冰冻目标伤害+${Math.round(effect.value * 100)}%`,
      frozenBurn: `被冻结目标每回合受${Math.round(effect.value * 100)}%最大生命伤害`,
      pierceShot: `箭矢穿透1个目标`,
      bounceAttack: `攻击弹射至相邻目标`,
      lightningDmgBoost: `闪电伤害+${Math.round(effect.value * 100)}%`,
      allyReviveOnDeath: `队友死亡时${Math.round(effect.value * 100)}%概率恢复生命`
    };
    return descs[effect.type] || `${effect.type}: ${effect.value}`;
  }

  renderConsoleShop(items) {
    const r = this.r;
    const lines = [
      '',
      '═══════════════════════════════════════',
      '           装 备 商 店',
      '═══════════════════════════════════════',
      '',
      `  💰 ${this._userData.coins || 0}`,
      '',
      '─────────────────────────────────────',
    ];
    items.forEach((eq, i) => {
      const statStr = ['hp', 'atk', 'def', 'mov'].filter(k => eq.stats[k]).map(k => `${k.toUpperCase()}+${eq.stats[k]}`).join(' ');
      lines.push(`  [${i+1}] ${eq.name} [${RARITY_NAMES[eq.rarity]}] 💰${eq.price}`);
      if (statStr) lines.push(`       ${statStr}`);
    });
    lines.push('');
    lines.push('  [0] ← 返回');
    lines.push('');
    r.drawConsoleText(lines);
  }

  handleTap(x, y) {
    for (const btn of this.buttons) {
      if (x >= btn.x && x <= btn.x + btn.w && y >= btn.y && y <= btn.y + btn.h) {
        const action = btn.action;
        if (this.handleAction(action)) return true;
      }
    }
    return false;
  }

  handleAction(action) {
    if (action === 'back') {
      this.resetState();
      if (this.callbacks.back) this.callbacks.back();
      return true;
    }
    if (action === 'goBackpack') { this.screen = 'backpack'; this.backpackFilter = 'all'; if (this.callbacks.refresh) this.callbacks.refresh(); return true; }
    if (action === 'goSell') { this.screen = 'backpack'; this.backpackFilter = 'all'; if (this.callbacks.refresh) this.callbacks.refresh(); return true; }
    if (action === 'goAssign') { this.screen = 'assign'; this.selectedPieceIndex = -1; if (this.callbacks.refresh) this.callbacks.refresh(); return true; }
    if (action === 'backPieceList') { this.selectedPieceIndex = -1; if (this.callbacks.refresh) this.callbacks.refresh(); return true; }

    if (action.startsWith('filter_')) {
      this.backpackFilter = action.replace('filter_', '');
      if (this.callbacks.refresh) this.callbacks.refresh();
      return true;
    }

    if (action.startsWith('buy_')) {
      const idx = parseInt(action.replace('buy_', ''));
      if (this._core && this._userData) {
        const race = this._userData.currentRaceTheme || 'fire';
        const shop = this._core.generateShop(race, this._userData.rankTier || 0);
        if (idx >= 0 && idx < shop.length) {
          const result = this._core.buyEquipment(shop[idx], this._userData);
          if (result.success && this.callbacks.onBuy) this.callbacks.onBuy();
        }
      }
      return true;
    }

    if (action.startsWith('sell_')) {
      const idx = parseInt(action.replace('sell_', ''));
      const eqList = this._userData.equipment || [];
      let filtered = this.backpackFilter === 'all' ? eqList : eqList.filter(e => e.type === this.backpackFilter);
      filtered = [...filtered].sort((a, b) => (RARITY_ORDER[b.rarity] || 0) - (RARITY_ORDER[a.rarity] || 0));
      if (idx >= 0 && idx < filtered.length) {
        const eq = filtered[idx];
        const price = Math.round((eq.price || 50) * 0.4);
        const eqIdx = eqList.findIndex(e => e.instanceId === eq.instanceId);
        if (eqIdx >= 0) {
          eqList.splice(eqIdx, 1);
          this._userData.coins = (this._userData.coins || 0) + price;
          if (this.callbacks.onSell) this.callbacks.onSell();
        }
      }
      return true;
    }

    if (action.startsWith('selectPiece_')) {
      const idx = parseInt(action.replace('selectPiece_', ''));
      this.selectedPieceIndex = idx;
      if (this.callbacks.refresh) this.callbacks.refresh();
      return true;
    }

    if (action.startsWith('equip_')) {
      const eqId = action.replace('equip_', '');
      const alivePieces = this._pieces.filter(p => !p.inHallOfFame && p.lives > 0);
      const piece = alivePieces[this.selectedPieceIndex];
      if (piece && this._core) {
        this._core.equipPiece(piece, eqId, this._userData.equipment || []);
        if (this.callbacks.onEquip) this.callbacks.onEquip();
      }
      return true;
    }

    if (action.startsWith('unequip_')) {
      const type = action.replace('unequip_', '');
      const alivePieces = this._pieces.filter(p => !p.inHallOfFame && p.lives > 0);
      const piece = alivePieces[this.selectedPieceIndex];
      if (piece) {
        const eq = (piece.equipment || []).find(e => e.type === type);
        if (eq && this._core) {
          this._core.unequipPiece(piece, eq.instanceId, this._userData.equipment || []);
          if (this.callbacks.onEquip) this.callbacks.onEquip();
        }
      }
      return true;
    }

    if (action.startsWith('detail_shop_')) {
      const idx = parseInt(action.replace('detail_shop_', ''));
      const race = this._userData.currentRaceTheme || 'fire';
      const shop = this._core.generateShop(race, this._userData.rankTier || 0);
      if (idx >= 0 && idx < shop.length) {
        this._detailEq = shop[idx];
        this._prevScreen = 'shop';
        this.screen = 'detail';
        if (this.callbacks.refresh) this.callbacks.refresh();
      }
      return true;
    }

    if (action.startsWith('detail_bp_')) {
      const idx = parseInt(action.replace('detail_bp_', ''));
      const eqList = this._userData.equipment || [];
      let filtered = this.backpackFilter === 'all' ? eqList : eqList.filter(e => e.type === this.backpackFilter);
      filtered = [...filtered].sort((a, b) => (RARITY_ORDER[b.rarity] || 0) - (RARITY_ORDER[a.rarity] || 0));
      if (idx >= 0 && idx < filtered.length) {
        this._detailEq = filtered[idx];
        this._prevScreen = 'backpack';
        this.screen = 'detail';
        if (this.callbacks.refresh) this.callbacks.refresh();
      }
      return true;
    }

    return false;
  }

  resetState() {
    this.screen = 'shop';
    this.selectedPieceIndex = -1;
    this.selectedEquipmentId = null;
    this.shopPage = 0;
    this.backpackFilter = 'all';
    this._detailEq = null;
  }

  handleKey(key) {
    switch (key) {
      case '0':
        this.resetState();
        if (this.callbacks.back) this.callbacks.back();
        return true;
    }
    return false;
  }
}

module.exports = EquipmentUI;
