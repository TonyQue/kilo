const { RACE_SYMBOLS, RACE_NAMES, RARITY_COLORS } = require('../utils/constants');

class BattleViewUI {
  constructor(renderer, callbacks) {
    this.r = renderer;
    this.callbacks = callbacks || {};
    this.buttons = [];
    this.battleState = null;
    this.isAnimating = false;
    this.animationTimer = null;
    this.speed = 1;
    this.animQueue = [];
    this.animIndex = 0;
    this.animSub = 0;
    this.animFx = {};
  }

  draw(battleState) {
    this.battleState = battleState;
    this.buttons = [];
    const r = this.r;
    r.clear();

    let y = r.startY();
    r.drawText(`作战阶段`, r.padding, y, { color: '#e94560', size: 18 });
    r.drawText(`回合 ${battleState.round}/${battleState.maxRounds}`, r.width - r.padding - 80, y, { color: '#aaa', size: 14 });
    y += 34;

    if (battleState.terrainDebuffActive) {
      r.drawText('场地DEBUFF已激活', r.padding, y, { color: '#ff6b6b', size: 13 });
      y += 22;
    }

    y = this.drawMap(battleState, y) + 8;

    const statusY = Math.max(y, 120);
    let sy = statusY;

    r.drawText(`己方:`, r.padding, sy, { color: '#4caf50', size: 12 });
    sy += 18;

    const playerUnits = battleState.playerUnits;
    for (const u of playerUnits) {
      const status = u.alive ? '' : ' X';
      const hpPct = u.hp / u.maxHp;
      const hpColor = hpPct > 0.5 ? '#4caf50' : hpPct > 0.25 ? '#ff9800' : '#e74c3c';
      const shieldStr = u.shield > 0 ? ` S${u.shield}` : '';
      r.drawText(`${u.name}${status}`, r.padding, sy, { color: '#ccc', size: 12 });
      r.drawHPBar(r.padding + 100, sy + 2, 80, 12, u.hp, u.maxHp, hpColor);
      r.drawText(`${u.hp}/${u.maxHp}${shieldStr}`, r.padding + 186, sy, { color: '#ccc', size: 11 });
      sy += 18;
    }

    sy += 4;
    r.drawText(`敌方:`, r.padding, sy, { color: '#e74c3c', size: 12 });
    sy += 18;

    const enemyUnits = battleState.enemyUnits;
    for (const u of enemyUnits) {
      const status = u.alive ? '' : ' X';
      const hpPct = u.hp / u.maxHp;
      const hpColor = hpPct > 0.5 ? '#4caf50' : hpPct > 0.25 ? '#ff9800' : '#e74c3c';
      const shieldStr = u.shield > 0 ? ` S${u.shield}` : '';
      r.drawText(`${u.name}${status}`, r.padding, sy, { color: '#cc6666', size: 12 });
      r.drawHPBar(r.padding + 100, sy + 2, 80, 12, u.hp, u.maxHp, hpColor);
      r.drawText(`${u.hp}/${u.maxHp}${shieldStr}`, r.padding + 186, sy, { color: '#ccc', size: 11 });
      sy += 18;
    }

    sy += 8;

    const lastActions = battleState.actionLog?.filter(a => a.type !== 'round_start' && a.type !== 'round_end').slice(-5) || [];
    if (lastActions.length > 0) {
      r.drawText(`战报:`, r.padding, sy, { color: '#f0c040', size: 12 });
      sy += 18;
      for (const act of lastActions) {
        const text = this.formatActionLog(act);
        r.drawText(text, r.padding + 4, sy, { color: '#999', size: 10 });
        sy += 14;
        if (sy > r.height - 60) break;
      }
    }

    const speedY = Math.max(sy + 10, r.height - 50);
    const btnW = 50;
    const btnH = 32;
    const gap = 8;
    const totalW = btnW * 3 + gap * 2;
    const startX = (r.width - totalW) / 2;

    const speed1Btn = r.drawButton(startX, speedY, btnW, btnH, '1x', this.speed === 1 ? '#e94560' : '#333');
    this.buttons.push({ ...speed1Btn, action: 'speed_1' });
    const speed2Btn = r.drawButton(startX + btnW + gap, speedY, btnW, btnH, '2x', this.speed === 2 ? '#e94560' : '#333');
    this.buttons.push({ ...speed2Btn, action: 'speed_2' });
    const skipBtn = r.drawButton(startX + (btnW + gap) * 2, speedY, btnW, btnH, '>>', '#7f8c8d');
    this.buttons.push({ ...skipBtn, action: 'skip' });
  }

  startAnimation(battleState, onComplete) {
    this.battleState = battleState;
    this.animQueue = [];
    this.animIndex = 0;
    this.animSub = 0;
    this.animFx = {};

    const actions = battleState.actionLog || [];
    for (const act of actions) {
      if (['move_step', 'attack', 'skill', 'kill', 'dodge'].includes(act.type)) {
        this.animQueue.push(act);
      }
    }

    if (this.animQueue.length === 0) {
      if (onComplete) onComplete();
      return;
    }

    this.isAnimating = true;
    this._animateStep(onComplete);
  }

  _animateStep(onComplete) {
    if (this.animIndex >= this.animQueue.length) {
      this.isAnimating = false;
      this.animFx = {};
      if (onComplete) onComplete();
      return;
    }

    const step = this.animQueue[this.animIndex];
    this.animFx = {};
    this.animSub = 0;

    if (step.type === 'move_step') {
      const piece = this._findUnit(step.unit);
      if (piece && step.x !== undefined && step.y !== undefined) {
        piece.position = { x: step.x, y: step.y };
      }
      this.draw(this.battleState);
      this.animIndex++;
      const d = this.speed <= 1 ? 100 : 50;
      this.animationTimer = setTimeout(() => this._animateStep(onComplete), d);
      return;
    }

    if (step.type === 'skill') {
      this.animFx = { type: 'skill', label: step.skill || '技能' };
      this.draw(this.battleState);
      this.animIndex++;
      this.animationTimer = setTimeout(() => { this.animFx = {}; this._animateStep(onComplete); }, this.speed <= 1 ? 250 : 120);
      return;
    }

    if (step.type === 'kill') {
      this.animFx = { type: 'kill', victim: step.victim || '', killer: step.killer || '' };
      this.draw(this.battleState);
      this.animIndex++;
      this.animationTimer = setTimeout(() => { this.animFx = {}; this._animateStep(onComplete); }, this.speed <= 1 ? 300 : 150);
      return;
    }

    if (step.type === 'dodge') {
      this.animFx = { type: 'dodge', defender: step.defender || '' };
      this.draw(this.battleState);
      this.animIndex++;
      this.animationTimer = setTimeout(() => { this.animFx = {}; this._animateStep(onComplete); }, this.speed <= 1 ? 200 : 100);
      return;
    }

    if (step.type === 'attack') {
      const attacker = step.attackerId ? this._findUnit(step.attackerId) : this._findUnitByName(step.attacker);
      const defender = step.defenderId ? this._findUnit(step.defenderId) : this._findUnitByName(step.defender);
    if (!attacker || !defender) {
      this.animIndex++;
      this.animationTimer = setTimeout(() => this._animateStep(onComplete), 50);
      return;
    }

    const atkPos = Object.assign({}, attacker.position);
    const defPos = Object.assign({}, defender.position);
    const dx = Math.sign(defPos.x - atkPos.x);
    const dy = Math.sign(defPos.y - atkPos.y);
    const cellSize = this._getCellSize();
    const frames = this.speed <= 1 ? 4 : 2;

    const runSub = (frame) => {
      this.animFx = { type: 'attack', attacker, defender, dx, dy, frame, frames, cellSize };

      if (frame === 1) {
        attacker.position = { x: atkPos.x + dx, y: atkPos.y + dy };
      } else if (frame >= 2) {
        attacker.position = { x: atkPos.x, y: atkPos.y };
      }

      this.draw(this.battleState);

      if (frame >= frames) {
        this.animFx = {};
        this.animIndex++;
        this.animationTimer = setTimeout(() => this._animateStep(onComplete), this.speed <= 1 ? 200 : 100);
      } else {
        this.animationTimer = setTimeout(() => runSub(frame + 1), this.speed <= 1 ? 80 : 40);
      }
    };

    runSub(0);
    return;
    }

    this.animIndex++;
    this.animationTimer = setTimeout(() => this._animateStep(onComplete), 30);
  }

  _getCellSize() {
    if (!this.battleState) return 30;
    const mapW = this.r.width - this.r.padding * 2;
    return Math.min(Math.floor(mapW / this.battleState.mapData.width), 32);
  }

  _findUnit(instanceId) {
    if (!this.battleState) return null;
    return this.battleState.allUnits.find(u => u.instanceId === instanceId);
  }

  _findUnitByName(name) {
    if (!this.battleState) return null;
    return this.battleState.allUnits.find(u => u.name === name && u.alive);
  }

  drawMap(battleState, startY) {
    const r = this.r;
    const { mapData, playerUnits, enemyUnits } = battleState;
    const cols = mapData.width;
    const rows = mapData.height;

    const mapW = r.width - r.padding * 2;
    const cellSize = Math.min(Math.floor(mapW / cols), 32);
    const offsetX = r.padding + Math.floor((mapW - cellSize * cols) / 2);
    const offsetY = startY;

    const themeColors = {
      open: '#2d2d1a', canyon: '#1a1a2e', mountain: '#2a1a1a',
      forest: '#1a2a1a', ruins: '#2a1a2a'
    };
    const terrainFills = {
      lightning: '#5a4a00', grass: '#2a5a2a', explosive: '#5a1a1a'
    };
    const borderColor = '#444';
    const chasmColor = '#111';
    const obstacleColor = '#3a3a3a';
    const stoneColor = '#666';
    const emptyColor = themeColors[mapData.terrain] || '#1a1a2e';

    for (let gy = 0; gy < rows; gy++) {
      for (let gx = 0; gx < cols; gx++) {
        const px = offsetX + gx * cellSize;
        const py = offsetY + gy * cellSize;
        const cell = mapData.grid[gy][gx];

        let bg;
        if (cell.type === 'chasm') bg = chasmColor;
        else if (cell.type === 'obstacle') bg = obstacleColor;
        else if (cell.terrain) bg = terrainFills[cell.terrain] || emptyColor;
        else bg = emptyColor;
        if (cell.type === 'stone') bg = stoneColor;

        r.drawBox(px, py, cellSize, cellSize, bg, borderColor);
      }
    }

    const fx = this.animFx || {};

    for (let gy = 0; gy < rows; gy++) {
      for (let gx = 0; gx < cols; gx++) {
        const px = offsetX + gx * cellSize;
        const py = offsetY + gy * cellSize;
        const cell = mapData.grid[gy][gx];
        const pUnit = playerUnits.find(p => p.alive && p.position.x === gx && p.position.y === gy);
        const eUnit = enemyUnits.find(e => e.alive && e.position.x === gx && e.position.y === gy);

        if (cell.type === 'stone' && !pUnit && !eUnit) {
          if (r.ctx) {
            r.ctx.fillStyle = '#999';
            r.setFont(cellSize * 0.35);
            r.ctx.textAlign = 'center';
            r.ctx.textBaseline = 'middle';
            r.ctx.fillText('o', px + cellSize / 2, py + cellSize / 2);
            r.ctx.textBaseline = 'top';
          }
        }

        if (pUnit || eUnit) {
          const label = pUnit ? 'P' : 'E';
          const isAtk = fx.type === 'attack' && fx.attacker && fx.attacker.position.x === gx && fx.attacker.position.y === gy;
          const isDef = fx.type === 'attack' && fx.defender && fx.defender.position.x === gx && fx.defender.position.y === gy;
          let offX = 0, offY = 0;

          if (isDef && fx.frame >= 2) {
            offX = fx.dx * 3;
            offY = fx.dy * 3;
          }

          const bgColor = pUnit ? 'rgba(76, 175, 80, 0.85)' : 'rgba(231, 76, 60, 0.85)';
          if (r.ctx) {
            r.ctx.fillStyle = bgColor;
            r.ctx.beginPath();
            r.ctx.arc(px + cellSize / 2 + offX, py + cellSize / 2 + offY, cellSize * 0.3, 0, Math.PI * 2);
            r.ctx.fill();
            r.ctx.fillStyle = '#ffffff';
            r.setFont(cellSize * 0.4);
            r.ctx.textAlign = 'center';
            r.ctx.textBaseline = 'middle';
            r.ctx.fillText(label, px + cellSize / 2 + offX, py + cellSize / 2 + offY);
            r.ctx.textBaseline = 'top';
          }

          if (isDef && fx.frame >= 1) {
            if (r.ctx) {
              r.ctx.fillStyle = '#ffffff';
              r.setFont(cellSize * 0.25);
              r.ctx.textAlign = 'center';
              r.ctx.textBaseline = 'middle';
              r.ctx.fillText('!', px + cellSize / 2 + offX, py + cellSize / 2 - cellSize * 0.35 + offY);
              r.ctx.textBaseline = 'top';
            }
          }
        }
      }
    }

    if (fx.type === 'attack' && fx.attacker && fx.defender && fx.frame >= 1 && fx.frame < fx.frames) {
      const aPos = fx.attacker.position;
      const dPos = fx.defender.position;
      const ax = offsetX + aPos.x * cellSize + cellSize / 2;
      const ay = offsetY + aPos.y * cellSize + cellSize / 2;
      const ddx = offsetX + dPos.x * cellSize + cellSize / 2;
      const ddy = offsetY + dPos.y * cellSize + cellSize / 2;
      if (r.ctx) {
        r.ctx.strokeStyle = '#ffdd44';
        r.ctx.lineWidth = 2;
        r.ctx.beginPath();
        r.ctx.moveTo(ax, ay);
        r.ctx.lineTo(ddx, ddy);
        r.ctx.stroke();
        r.ctx.lineWidth = 1;
      }
    }

    if (fx.type === 'skill' && fx.label) {
      if (r.ctx) {
        r.ctx.fillStyle = 'rgba(155, 89, 182, 0.5)';
        r.ctx.fillRect(offsetX, offsetY, cols * cellSize, rows * cellSize);
        r.ctx.fillStyle = '#f1c40f';
        r.setFont(14);
        r.ctx.textAlign = 'center';
        r.ctx.textBaseline = 'middle';
        r.ctx.fillText(fx.label, offsetX + cols * cellSize / 2, offsetY + rows * cellSize / 2);
        r.ctx.textBaseline = 'top';
      }
    }

    if (fx.type === 'dodge' && fx.defender) {
      if (r.ctx) {
        r.ctx.fillStyle = 'rgba(52, 152, 219, 0.3)';
        r.ctx.fillRect(offsetX, offsetY, cols * cellSize, rows * cellSize);
        r.ctx.fillStyle = '#3498db';
        r.setFont(12);
        r.ctx.textAlign = 'center';
        r.ctx.textBaseline = 'middle';
        r.ctx.fillText('闪避!', offsetX + cols * cellSize / 2, offsetY + rows * cellSize / 2);
        r.ctx.textBaseline = 'top';
      }
    }

    if (fx.type === 'kill' && fx.victim) {
      if (r.ctx) {
        r.ctx.fillStyle = 'rgba(231, 76, 60, 0.4)';
        r.ctx.fillRect(offsetX, offsetY, cols * cellSize, rows * cellSize);
        r.ctx.fillStyle = '#e74c3c';
        r.setFont(14);
        r.ctx.textAlign = 'center';
        r.ctx.textBaseline = 'middle';
        r.ctx.fillText('击杀!', offsetX + cols * cellSize / 2, offsetY + rows * cellSize / 2);
        r.ctx.textBaseline = 'top';
      }
    }

    r.drawText(`地形: ${({ open: '开阔地', canyon: '峡谷', mountain: '山地', forest: '森林', ruins: '废墟' }[mapData.terrain] || mapData.terrain)}`, offsetX, offsetY + rows * cellSize + 4, { color: '#aaa', size: 11 });

    return offsetY + rows * cellSize + 20;
  }

  formatActionLog(act) {
    switch (act.type) {
      case 'move_step': return `${act.name} @ ${act.x},${act.y}`;
      case 'move': return `${act.name} 移动`;
      case 'attack': return `${act.attacker}->${act.defender} ${act.damage}${act.isCrit ? ' C' : ''}${act.counter ? ' R' : ''}`;
      case 'skill': return `${act.caster} ${act.skill}->${act.target} ${act.damage}`;
      case 'kill': return `X ${act.killer} 杀 ${act.victim}`;
      case 'dodge': return `D ${act.defender} 闪避 ${act.attacker}`;
      case 'blocked': return `# ${act.attacker} 被阻挡`;
      case 'debuff_lightning': return `* 雷击 ${act.unit} -${act.damage}`;
      case 'debuff_collapse': return `~ 崩塌 ${act.unit} -${act.damage}`;
      case 'debuff_explosion': return `@ 爆炸 ${act.unit} -${act.damage}`;
      case 'nature_regen': return `+ ${act.target} 回血${act.heal}`;
      case 'frost_death_prevention': return `S ${act.saved} 免疫`;
      case 'shadow_lifesteal': return `L ${act.source} 回血${act.heal}`;
      case 'out_of_range': return `${act.attacker} 距离${act.dist}>射程${act.range}`;
      default: return `${act.type}`;
    }
  }

  handleTap(x, y) {
    if (this.isAnimating) return false;
    for (const btn of this.buttons) {
      if (x >= btn.x && x <= btn.x + btn.w && y >= btn.y && y <= btn.y + btn.h) {
        const action = btn.action;
        if (action === 'speed_1') { this.speed = 1; return true; }
        if (action === 'speed_2') { this.speed = 2; return true; }
        if (action === 'skip' && this.callbacks.skip) { this.callbacks.skip(); return true; }
      }
    }
    return false;
  }

  handleKey(key) {
    switch (key) {
      case '1': this.speed = 1; return true;
      case '2': this.speed = 2; return true;
      case '3': if (this.callbacks.skip) { this.callbacks.skip(); } return true;
    }
    return false;
  }

  cleanup() {
    if (this.animationTimer) {
      clearTimeout(this.animationTimer);
      this.animationTimer = null;
    }
    this.isAnimating = false;
  }
}

module.exports = BattleViewUI;
