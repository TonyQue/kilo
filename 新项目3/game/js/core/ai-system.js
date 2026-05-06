const { PIECES_DATA, RACE_PIECES } = require('../data/pieces-data');
const { SKILLS_DATA } = require('../data/skills-data');
const { AI_PRESETS, AI_LEVELS, RACE_COUNTERS, RACES } = require('../utils/constants');
const { RACE_TALENTS } = require('../utils/constants');
const { randomInt, pickRandom, shuffleArray, getDistance } = require('../utils/array-utils');

class AISystem {
  constructor() {
    this.presets = AI_PRESETS;
  }

  getPresets() {
    return this.presets;
  }

  getPreset(id) {
    return this.presets.find(p => p.id === id) || this.presets[2];
  }

  getAIConfigForRank(rankTier) {
    const levelCfg = AI_LEVELS.find(l => rankTier >= l.minRank && rankTier <= l.maxRank) || AI_LEVELS[0];
    return levelCfg;
  }

  generateAITeam(rankTier, ownedRaces) {
    const levelCfg = this.getAIConfigForRank(rankTier);
    const preset = pickRandom(this.presets);

    const teamRace = ownedRaces && ownedRaces.length > 0
      ? pickRandom(ownedRaces)
      : pickRandom(Object.values(RACES));

    const racePool = RACE_PIECES[teamRace] || [];
    if (racePool.length === 0) return [];

    const shuffled = shuffleArray(racePool);
    const selected = shuffled.slice(0, 3);
    const team = [];

    for (const template of selected) {
      const lvl = randomInt(levelCfg.pieceLevelMin, levelCfg.pieceLevelMax);
      const piece = {
        instanceId: `ai_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
        templateId: template.id,
        name: template.name,
        race: template.race,
        rarity: template.rarity,
        attackType: template.attackType,
        level: lvl,
        hp: this.calcStat(template.hp, lvl, 1.10),
        maxHp: this.calcStat(template.hp, lvl, 1.10),
        atk: this.calcStat(template.atk, lvl, 1.10),
        def: this.calcStat(template.def, lvl, 1.10),
        mov: template.mov,
        attackRange: template.attackRange || 1,
        alive: true,
        side: 'enemy',
        skills: this.generateAISkills(template.race, levelCfg),
        talent: RACE_TALENTS[template.race],
        equipment: [],
        buffs: [],
        cooldowns: {},
        shield: 0,
        hasActed: false,
        hasMoved: false,
        totalDamage: 0,
        kills: 0,
        dodgeChance: 0,
        critRate: DAMAGE_FORMULA.BASE_CRIT_RATE || 0.05,
        critDmg: 1.5,
        aiPreset: preset.id,
        frozeDuration: 0,
        burnDuration: 0,
        burnDmg: 0,
        silenceDuration: 0,
        stunDuration: 0,
        armorUp: 0,
        attackUp: 0,
        moveBuff: 0
      };
      team.push(piece);
    }

    return team;
  }

  calcStat(base, level, growth) {
    if (level <= 1) return base;
    return Math.round(base * Math.pow(growth, level - 1));
  }

  generateAISkills(race, levelCfg) {
    const skills = [];
    const raceSkills = SKILLS_DATA[race] || [];
    const univSkills = SKILLS_DATA.universal || [];
    const pool = shuffleArray([...univSkills, ...raceSkills]);
    const maxSkills = levelCfg && levelCfg.name === '简单' ? 1 : 3;
    const count = randomInt(0, maxSkills);

    for (let i = 0; i < count && i < pool.length; i++) {
      skills.push({ ...pool[i] });
    }
    return skills;
  }

  _getEffectiveConfig(unit, preset) {
    const cfg = this.getPreset(preset || 'balanced');
    if (unit.aiConfig) {
      return {
        target: unit.aiConfig.target || cfg.target,
        movement: unit.aiConfig.movement || cfg.movement,
        skillUse: unit.aiConfig.skillUse || cfg.skillUse,
        tendency: unit.aiConfig.tendency || cfg.tendency
      };
    }
    return cfg;
  }

  decideTarget(unit, allies, enemies, preset, battleState) {
    const cfg = this._getEffectiveConfig(unit, preset);
    const strategy = cfg.target;

    const validEnemies = enemies.filter(e => e.alive);
    if (validEnemies.length === 0) return null;

    switch (strategy) {
      case 'weakest':
        return validEnemies.reduce((a, b) => (a.hp / a.maxHp) < (b.hp / b.maxHp) ? a : b);
      case 'highestThreat':
        return validEnemies.reduce((a, b) => a.atk > b.atk ? a : b);
      case 'squishy':
        return validEnemies.reduce((a, b) => a.def < b.def ? a : b);
      case 'countered':
        const countered = validEnemies.filter(e => {
          const bonus = RACE_COUNTERS[unit.race]?.[e.race] || 1.0;
          return bonus > 1.0;
        });
        return countered.length > 0 ? pickRandom(countered) : validEnemies[0];
      case 'nearest':
        return validEnemies.reduce((a, b) => {
          const distA = getDistance(unit.position, a.position);
          const distB = getDistance(unit.position, b.position);
          return distA < distB ? a : b;
        });
      default:
        return validEnemies[0];
    }
  }

  decideMovement(unit, target, allies, enemies, preset, mapData) {
    const cfg = this._getEffectiveConfig(unit, preset);
    const strategy = cfg.movement;
    const atkRange = Array.isArray(unit.attackRange) ? unit.attackRange[1] : unit.attackRange;

    const currentDist = getDistance(unit.position, target.position);
    if (currentDist <= atkRange) {
      return unit.position;
    }

    const bestAttackPos = this.findAttackPosition(unit, target, mapData, enemies, allies);
    if (bestAttackPos) return bestAttackPos;

    switch (strategy) {
      case 'charge':
        return this.moveToward(unit, target.position, unit.mov, mapData, enemies, allies);
      case 'protect':
        const lowestHpAlly = allies.filter(a => a.alive).reduce((a, b) => (a.hp / a.maxHp) < (b.hp / b.maxHp) ? a : b);
        return this.moveToward(unit, lowestHpAlly.position, unit.mov, mapData, enemies, allies);
      case 'holdPosition':
        const center = { x: Math.floor(mapData.width / 2), y: Math.floor(mapData.height / 2) };
        return this.moveToward(unit, center, unit.mov, mapData, enemies, allies);
      case 'retreat':
        const away = { x: unit.position.x + (unit.position.x - target.position.x), y: unit.position.y + (unit.position.y - target.position.y) };
        away.x = Math.max(0, Math.min(mapData.width - 1, away.x));
        away.y = Math.max(0, Math.min(mapData.height - 1, away.y));
        return this.moveToward(unit, away, unit.mov, mapData, enemies, allies);
      default:
        return unit.position;
    }
  }

  findAttackPosition(unit, target, mapData, enemies, allies) {
    const atkRange = Array.isArray(unit.attackRange) ? unit.attackRange[1] : unit.attackRange;
    const enemyPos = target.position;
    const occupied = new Set();
    for (const e of enemies) { if (e.alive && e.position) occupied.add(`${e.position.x},${e.position.y}`); }
    for (const a of allies) { if (a.alive && a.position && a.instanceId !== unit.instanceId) occupied.add(`${a.position.x},${a.position.y}`); }

    let bestPos = null;
    let bestDist = Infinity;

    const startX = Math.max(0, unit.position.x - unit.mov);
    const endX = Math.min(mapData.width - 1, unit.position.x + unit.mov);
    const startY = Math.max(0, unit.position.y - unit.mov);
    const endY = Math.min(mapData.height - 1, unit.position.y + unit.mov);

    for (let y = startY; y <= endY; y++) {
      for (let x = startX; x <= endX; x++) {
        const cell = mapData.grid[y][x];
        if (!cell.walkable) continue;
        const key = `${x},${y}`;
        if (occupied.has(key) && !(unit.position.x === x && unit.position.y === y)) continue;
        const dist = getDistance({ x, y }, enemyPos);
        if (dist <= atkRange) {
          const moveDist = getDistance(unit.position, { x, y });
          if (moveDist < bestDist) {
            bestDist = moveDist;
            bestPos = { x, y };
          }
        }
      }
    }

    return bestPos;
  }

  moveToward(unit, targetPos, moveRange, mapData, enemies, allies) {
    const occupied = new Set();
    for (const e of enemies) { if (e.alive && e.position) occupied.add(`${e.position.x},${e.position.y}`); }
    for (const a of allies) { if (a.alive && a.position && a.instanceId !== unit.instanceId) occupied.add(`${a.position.x},${a.position.y}`); }

    const allPositions = [];
    const startX = Math.max(0, unit.position.x - moveRange);
    const endX = Math.min(mapData.width - 1, unit.position.x + moveRange);
    const startY = Math.max(0, unit.position.y - moveRange);
    const endY = Math.min(mapData.height - 1, unit.position.y + moveRange);

    for (let y = startY; y <= endY; y++) {
      for (let x = startX; x <= endX; x++) {
        const cell = mapData.grid[y][x];
        if (!cell.walkable) continue;
        if (cell.type === 'spawnEnemy' && unit.side === 'enemy') continue;
        if (cell.type === 'spawnPlayer' && unit.side === 'player') continue;
        const key = `${x},${y}`;
        if (unit.position.x === x && unit.position.y === y) {
          allPositions.push({ x, y, dist: getDistance({ x, y }, targetPos) });
        } else if (!occupied.has(key)) {
          allPositions.push({ x, y, dist: getDistance({ x, y }, targetPos) });
        }
      }
    }

    if (allPositions.length === 0) return unit.position;
    allPositions.sort((a, b) => a.dist - b.dist);
    return { x: allPositions[0].x, y: allPositions[0].y };
  }

  decideSkillUse(unit, target, preset) {
    const cfg = this._getEffectiveConfig(unit, preset);
    const strategy = cfg.skillUse;

    const usableSkills = unit.skills.filter(s => {
      if (s.type !== 'active') return false;
      const cd = unit.cooldowns?.[s.id] || 0;
      return cd <= 0;
    });

    if (usableSkills.length === 0) return null;

    const targetHpPercent = target.hp / target.maxHp;
    const selfHpPercent = unit.hp / unit.maxHp;

    switch (strategy) {
      case 'immediate':
        return usableSkills[0];
      case 'critical':
        if (targetHpPercent < 0.5) return usableSkills[0];
        return null;
      case 'comeback':
        if (selfHpPercent < 0.3) return usableSkills[0];
        return null;
      default:
        return usableSkills[0];
    }
  }

  decideAttackTendency(unit, currentTarget, enemies, preset) {
    const cfg = this._getEffectiveConfig(unit, preset);
    const tendency = cfg.tendency;

    switch (tendency) {
      case 'focusFire':
        return currentTarget;
      case 'spread':
        const diffTargets = enemies.filter(e => e.alive && e.instanceId !== currentTarget.instanceId);
        if (diffTargets.length > 0 && Math.random() < 0.4) return pickRandom(diffTargets);
        return currentTarget;
      case 'harvest':
        const killable = enemies.filter(e => e.alive && e.hp <= unit.atk * 1.2);
        if (killable.length > 0) return killable.reduce((a, b) => a.hp < b.hp ? a : b);
        return currentTarget;
      default:
        return currentTarget;
    }
  }
}

const DAMAGE_FORMULA = { BASE_CRIT_RATE: 0.05 };

module.exports = AISystem;
