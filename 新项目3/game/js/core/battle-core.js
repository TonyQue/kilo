const MapGenerator = require('./map-generator');
const AISystem = require('./ai-system');
const RaceEffects = require('./race-effects');
const EquipmentCore = require('./equipment-core');
const EquipmentEffects = require('./equipment-effects');
const { RACE_COUNTERS, BATTLE, DAMAGE_FORMULA, TERRAIN_DEBUFFS } = require('../utils/constants');
const { RACE_TALENTS } = require('../utils/constants');
const { randomInt, shuffleArray, getDistance } = require('../utils/array-utils');

class BattleCore {
  constructor() {
    this.mapGen = new MapGenerator();
    this.ai = new AISystem();
    this.raceEffects = new RaceEffects();
    this.equipmentCore = new EquipmentCore();
    this.equipmentEffects = new EquipmentEffects();
  }

  createBattle(playerPieces, rankTier, mapSize, terrainType) {
    const mapData = this.mapGen.generate(mapSize || 'medium', terrainType);

    const deployPosPlayer = this.mapGen.getDeployPositions(mapData, 'player');
    const deployPosEnemy = this.mapGen.getDeployPositions(mapData, 'enemy');

    const playerCombatants = [];
    const usedPositions = new Set();
    for (let i = 0; i < playerPieces.length && i < 3; i++) {
      const p = playerPieces[i];
      const pos = deployPosPlayer[i] || { x: 1, y: 1 + i };
      const key = `${pos.x},${pos.y}`;
      let finalPos = usedPositions.has(key) ? { x: pos.x + 1, y: pos.y } : { x: pos.x, y: pos.y };
      usedPositions.add(`${finalPos.x},${finalPos.y}`);
      playerCombatants.push(this.toCombatant(p, 'player', finalPos, i));
    }

    const enemyCombatants = this.ai.generateAITeam(rankTier || 0, playerPieces.map(p => p.race));

    const aiEquipment = this.equipmentCore.generateAIEquipment(rankTier || 0);
    for (const ec of enemyCombatants) {
      const eqCount = Math.min(aiEquipment.length, Math.floor(Math.random() * 3) + 1);
      ec.equipment = [];
      for (let ei = 0; ei < eqCount && ei < aiEquipment.length; ei++) {
        ec.equipment.push({ ...aiEquipment[ei] });
      }
      this.equipmentCore.applyEffectsToCombatant(ec, ec.equipment);
    }

    const positions = [...deployPosEnemy];
    enemyCombatants.forEach((e, i) => {
      let ep;
      if (positions[i]) {
        ep = { x: positions[i].x, y: positions[i].y };
      } else {
        ep = { x: 0, y: 0 };
      }
      const eKey = `${ep.x},${ep.y}`;
      if (usedPositions.has(eKey)) {
        ep = { x: ep.x + 1, y: ep.y };
      }
      usedPositions.add(`${ep.x},${ep.y}`);
      e.position = ep;
    });

    this.addRaceTalents(playerCombatants.concat(enemyCombatants));

    return {
      mapData,
      round: 0,
      maxRounds: BATTLE.MAX_ROUNDS,
      currentPhase: 'idle',
      playerUnits: playerCombatants,
      enemyUnits: enemyCombatants,
      allUnits: [...playerCombatants, ...enemyCombatants],
      actionLog: [],
      roundLog: [],
      extraActions: [],
      finished: false,
      result: null,
      speed: 1,
      terrainDebuffActive: false
    };
  }

  toCombatant(piece, side, position, _unused) {
    return {
      instanceId: piece.instanceId || `btl_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
      templateId: piece.templateId,
      name: piece.name,
      race: piece.race,
      rarity: piece.rarity,
      attackType: piece.attackType,
      level: piece.level,
      hp: piece.maxHp,
      maxHp: piece.maxHp,
      atk: piece.atk,
      def: piece.def,
      mov: piece.mov,
      attackRange: piece.attackRange || 1,
      side,
      position: { x: position.x, y: position.y },
      alive: true,
      skills: (piece.skills || []).map(s => ({ ...s })),
      talent: piece.talent || RACE_TALENTS[piece.race],
      equipment: piece.equipment || [],
      buffs: [],
      cooldowns: {},
      shield: 0,
      hasActed: false,
      hasMoved: false,
      totalDamage: 0,
      kills: 0,
      critRate: piece.race === 'shadow' ? 0.25 : DAMAGE_FORMULA.BASE_CRIT_RATE,
      critDmg: piece.race === 'shadow' ? 1.8 : 1.5,
      dodgeChance: piece.race === 'storm' ? 0.15 : 0,
      frozeDuration: 0,
      burnDuration: 0,
      burnDmg: 0,
      silenceDuration: 0,
      stunDuration: 0,
      armorUp: 0,
      attackUp: 0,
      moveBuff: 0,
      aiPreset: (piece.aiConfig && piece.aiConfig.preset) || 'balanced',
      aiConfig: piece.aiConfig ? { ...piece.aiConfig } : null,
      roundsSurvived: 0
    };

    this.equipmentCore.applyEffectsToCombatant(combatant, piece.equipment);
    return combatant;
  }

  addRaceTalents(units) {
    for (const u of units) {
      this.raceEffects.onBattleStart(u);
      this.equipmentEffects.onBattleStart(u);
    }
  }

  executeRound(battleState) {
    if (battleState.finished) return;

    battleState.round++;
    const roundNum = battleState.round;
    battleState.actionLog = [];
    battleState.extraActions = [];
    battleState.terrainDebuffActive = roundNum >= BATTLE.DEBUFF_START_ROUND;

    const aliveAll = battleState.allUnits.filter(u => u.alive);
    for (const u of aliveAll) {
      u.hasActed = false;
      u.hasMoved = false;
      u.roundsSurvived++;
    }

    const actionOrder = this.calcActionOrder(aliveAll);
    battleState.actionLog.push({ type: 'round_start', round: roundNum });

    for (const unit of actionOrder) {
      if (!unit.alive || unit.hasActed) continue;

      this.executeUnitTurn(unit, battleState);

      if (this.checkBattleEnd(battleState)) return;
    }

    this.applyExtraActions(battleState);
    if (this.checkBattleEnd(battleState)) return;

    this.applyTerrainDebuff(battleState);
    if (this.checkBattleEnd(battleState)) return;

    const log = this.buildRoundLog(battleState);
    battleState.roundLog.push(log);
    battleState.actionLog.push({ type: 'round_end', round: roundNum });
  }

  calcActionOrder(units) {
    return shuffleArray(units).sort((a, b) => {
      const aPriority = a.race === 'storm' ? 1 : 0;
      const bPriority = b.race === 'storm' ? 1 : 0;
      if (aPriority !== bPriority) return bPriority - aPriority;
      return b.atk - a.atk;
    });
  }

  executeUnitTurn(unit, battleState) {
    if (!unit.alive || unit.hasActed) return;

    const allies = battleState.allUnits.filter(u => u.side === unit.side && u.alive);
    const enemies = battleState.allUnits.filter(u => u.side !== unit.side && u.alive);

    if (enemies.length === 0) return;

    const turnStartEffects = this.raceEffects.onTurnStart(unit, battleState);
    for (const e of turnStartEffects) battleState.actionLog.push(e);
    const equipTurnStartEffects = this.equipmentEffects.onTurnStart(unit, battleState);
    for (const e of equipTurnStartEffects) battleState.actionLog.push(e);
    if (!unit.alive) return;

    const target = this.ai.decideTarget(unit, allies, enemies, unit.aiPreset, battleState);
    if (!target) return;

    const newPos = this.ai.decideMovement(unit, target, allies, enemies, unit.aiPreset, battleState.mapData);
    if (newPos && (newPos.x !== unit.position.x || newPos.y !== unit.position.y)) {
      const oldPos = { ...unit.position };
      const path = this.calcPath(unit.position, newPos, battleState.mapData);
      for (const step of path) {
        unit.position = { x: step.x, y: step.y };
        battleState.actionLog.push({
          type: 'move_step', unit: unit.instanceId, name: unit.name,
          x: step.x, y: step.y
        });
      }
      unit.hasMoved = true;
      battleState.actionLog.push({
        type: 'move', unit: unit.instanceId, name: unit.name,
        from: oldPos, to: newPos
      });
    }

    this.attackTarget(unit, target, battleState);

    const skillTarget = this.ai.decideSkillUse(unit, target, unit.aiPreset);
    if (skillTarget && target.alive) {
      this.useSkill(unit, target, skillTarget, battleState);
    }

    if (unit.buffs) {
      for (const buff of unit.buffs) {
        buff.remainingTurns = (buff.remainingTurns || 1) - 1;
      }
      unit.buffs = unit.buffs.filter(b => b.remainingTurns > 0);
    }

    for (const sk of unit.skills) {
      if (unit.cooldowns[sk.id] > 0) {
        unit.cooldowns[sk.id] = (unit.cooldowns[sk.id] || 0) - 1;
      }
    }

    unit.hasActed = true;
  }

  attackTarget(attacker, defender, battleState) {
    if (!attacker.alive || !defender.alive) return 0;
    if (attacker.side === defender.side) return 0;

    if (defender.dodgeChance > 0 && Math.random() < defender.dodgeChance) {
      battleState.actionLog.push({
        type: 'dodge', attacker: attacker.name, defender: defender.name
      });
      return 0;
    }

    const range = Array.isArray(attacker.attackRange) ? attacker.attackRange[1] : attacker.attackRange;
    const dist = getDistance(attacker.position, defender.position);
    if (dist > range) {
      battleState.actionLog.push({
        type: 'out_of_range', attacker: attacker.name, defender: defender.name, dist, range
      });
      return 0;
    }

    if (attacker.attackType === 'ranged') {
      if (this.isBlockedByObstacle(attacker.position, defender.position, battleState.mapData)) {
        battleState.actionLog.push({
          type: 'blocked', attacker: attacker.name, defender: defender.name
        });
        return 0;
      }
    }

    const beforeEffects = this.raceEffects.beforeAttack(attacker, defender);
    const equipBeforeEffects = this.equipmentEffects.beforeAttack(attacker, defender);
    const allBefore = beforeEffects.concat(equipBeforeEffects);
    let skillMultiplier = 1.0;
    let extraFlatDmg = 0;
    let isCrit = false;
    let critMultiplier = 1.0;

    for (const eff of allBefore) {
      if (eff.type === 'crit') { isCrit = true; critMultiplier = eff.value; }
      if (eff.type === 'talent_fire') extraFlatDmg += eff.value;
      if (eff.type === 'talent_shadow') { isCrit = true; critMultiplier = eff.value; }
      if (eff.type === 'execute') { extraFlatDmg += 9999; }
      if (eff.type === 'backstab') { isCrit = true; critMultiplier = (critMultiplier || 1) * eff.value; }
      if (eff.type === 'true_damage') { extraFlatDmg += eff.value; }
      if (eff.type === 'silence') { defender.silenceDuration = Math.max(defender.silenceDuration || 0, eff.duration || 1); }
      if (eff.type === 'stun') { defender.stunDuration = Math.max(defender.stunDuration || 0, eff.duration || 1); }
      if (eff.type === 'low_hp_bonus' || eff.type === 'giant_form') { skillMultiplier *= eff.value; }
    }

    attacker._lastAttackWasCrit = isCrit;

    if (attacker.attackUp > 0) skillMultiplier += attacker.attackUp * 0.10;

    const armorPen = attacker.armorPen || 0;
    const effectiveDef = Math.max(0, defender.def - (attacker.armorUp || 0) * 3 - armorPen * defender.def);
    let defReduction = effectiveDef / (effectiveDef + 100);
    defReduction = Math.min(defReduction, DAMAGE_FORMULA.DEFENSE_REDUCTION_CAP);

    let finalMultiplier = 1.0;
    const raceCounter = this.raceEffects.calcRaceCounter(attacker.race, defender.race);
    if (raceCounter > 1.0) finalMultiplier = DAMAGE_FORMULA.COUNTER_BONUS;
    else if (raceCounter < 1.0) finalMultiplier = DAMAGE_FORMULA.COUNTER_PENALTY;

    if (attacker.race === 'fire' && attacker.hp / attacker.maxHp < 0.30) {
      finalMultiplier *= 1.30;
    }

    let damage = Math.round(attacker.atk * skillMultiplier * (1 - defReduction) * finalMultiplier * critMultiplier + extraFlatDmg);
    damage = Math.max(1, damage);

    if (!isCrit && attacker.race === 'shadow' && defender.shield <= 0) {
      const unaware = !defender.buffs?.some(b => b.type === 'aware');
      if (unaware) damage = Math.round(damage * 1.50);
    }

    if (defender.race === 'stone' && damage > defender.maxHp * 0.15) {
      damage = Math.round(damage * 0.70);
    }

    const defendResult = this.raceEffects.onDefend(defender, attacker, damage, battleState);
    let equipDefendResult = this.equipmentEffects.onDefend(defender, attacker, damage, battleState);
    if (equipDefendResult) {
      if (equipDefendResult.damage !== undefined) damage = equipDefendResult.damage;
      if (equipDefendResult.prevented) {
        for (const eff of equipDefendResult.effects) battleState.actionLog.push(eff);
        return 0;
      }
      for (const eff of equipDefendResult.effects) battleState.actionLog.push(eff);
    }
    if (defendResult) {
      if (defendResult.prevented) {
        for (const eff of defendResult.effects) battleState.actionLog.push(eff);
        return 0;
      }
      for (const eff of defendResult.effects) battleState.actionLog.push(eff);
    }

    if (defender.shield > 0) {
      const absorbed = Math.min(defender.shield, damage);
      defender.shield -= absorbed;
      damage -= absorbed;
      if (damage <= 0) {
        battleState.actionLog.push({
          type: 'shield_block', unit: defender.name, absorbed
        });
        return 0;
      }
    }

    defender.hp -= damage;
    attacker.totalDamage = (attacker.totalDamage || 0) + damage;
    battleState.actionLog.push({
      type: 'attack', attacker: attacker.name, defender: defender.name,
      attackerId: attacker.instanceId, defenderId: defender.instanceId,
      damage, isCrit, counter: finalMultiplier !== 1.0
    });

    if (defender.hp <= 0) {
      defender.alive = false;
      defender.hp = 0;
      attacker.kills = (attacker.kills || 0) + 1;
      battleState.actionLog.push({
        type: 'kill', killer: attacker.name, victim: defender.name
      });

      const deathEffects = this.raceEffects.onDeath(defender, battleState.allUnits.filter(u => u.side === defender.side), battleState);
      for (const eff of deathEffects) battleState.actionLog.push(eff);

      const equipDeathEffects = this.equipmentEffects.onDeath(defender, battleState.allUnits.filter(u => u.side === defender.side), battleState);
      for (const eff of equipDeathEffects) battleState.actionLog.push(eff);
    }

    const afterEffects = this.raceEffects.afterAttack(attacker, defender, damage, battleState);
    for (const eff of afterEffects) battleState.actionLog.push(eff);

    const equipAfterEffects = this.equipmentEffects.afterAttack(attacker, defender, damage, battleState);
    for (const eff of equipAfterEffects) battleState.actionLog.push(eff);

    return damage;
  }

  useSkill(unit, target, skill, battleState) {
    if (unit.cooldowns[skill.id] > 0) return;

    const dmgMultiplier = this.getSkillDamageMultiplier(skill);
    let damage = Math.round(unit.atk * dmgMultiplier);

    const defReduction = target.def / (target.def + 100);
    damage = Math.round(damage * (1 - Math.min(defReduction, DAMAGE_FORMULA.DEFENSE_REDUCTION_CAP)));

    target.hp -= damage;
    unit.totalDamage = (unit.totalDamage || 0) + damage;

    unit.cooldowns[skill.id] = (skill.cooldown || 3) + 1;

    battleState.actionLog.push({
      type: 'skill', caster: unit.name, skill: skill.name,
      target: target.name, damage, rarity: skill.rarity
    });

    if (target.hp <= 0) {
      target.alive = false;
      target.hp = 0;
      unit.kills = (unit.kills || 0) + 1;
    }
  }

  getSkillDamageMultiplier(skill) {
    const multipliers = {
      '强力打击': 1.2, '生命汲取': 0.8, '连击': 0.6,
      '雷霆一击': 2.0, '毁灭打击': 3.0, '烈焰爆发': 0.8,
      '寒冰箭': 1.5, '闪电冲击': 1.2, '撼地': 0.8,
      '森林之怒': 0.8, '收割者': 2.0, '火星迸发': 1.0,
      '寒气': 1.0, '风刃': 1.0, '石拳': 1.0,
      '藤蔓缠绕': 1.0, '暗袭': 1.0, '烈焰冲刺': 0.6,
      '雷霆万钧': 0.8
    };
    return multipliers[skill.name] || 1.0;
  }

  isBlockedByObstacle(fromPos, toPos, mapData) {
    const dx = toPos.x - fromPos.x;
    const dy = toPos.y - fromPos.y;
    const steps = Math.max(Math.abs(dx), Math.abs(dy));
    if (steps <= 1) return false;

    for (let i = 1; i < steps; i++) {
      const cx = fromPos.x + Math.round(dx * i / steps);
      const cy = fromPos.y + Math.round(dy * i / steps);
      if (mapData.grid[cy]?.[cx]?.blocksProjectile) return true;
    }
    return false;
  }

  applyExtraActions(battleState) {
    const processed = new Set();

    for (let i = 0; i < 3; i++) {
      for (const unitId of (battleState.extraActions || [])) {
        if (processed.has(unitId)) continue;
        processed.add(unitId);

        const unit = battleState.allUnits.find(u => u.instanceId === unitId && u.alive);
        if (!unit) continue;

        const enemies = battleState.allUnits.filter(u => u.side !== unit.side && u.alive);
        if (enemies.length === 0) continue;

        const nearest = enemies.reduce((a, b) => {
          return getDistance(unit.position, a.position) < getDistance(unit.position, b.position) ? a : b;
        });

        this.attackTarget(unit, nearest, battleState);
      }
    }
  }

  applyTerrainDebuff(battleState) {
    if (!battleState.terrainDebuffActive) return;
    const terrain = battleState.mapData.terrain;
    const debuff = TERRAIN_DEBUFFS[terrain];

    if (!debuff || !debuff.effect) return;

    switch (debuff.effect) {
      case 'collapse':
        const side = battleState.round % 2 === 0 ? 'left' : 'right';
        const col = side === 'left' ? 0 : battleState.mapData.width - 1;
        for (let y = 0; y < battleState.mapData.height; y++) {
          const cell = battleState.mapData.grid[y][col];
          if (cell.walkable) {
            cell.walkable = false;
            cell.type = 'chasm';
            const unit = battleState.allUnits.find(u => u.alive && u.position.x === col && u.position.y === y);
            if (unit) {
              const dmg = Math.round(unit.maxHp * 0.15);
              unit.hp -= dmg;
              battleState.actionLog.push({ type: 'debuff_collapse', unit: unit.name, damage: dmg });
              if (unit.hp <= 0) { unit.alive = false; unit.hp = 0; }
            }
          }
        }
        break;

      case 'lightning':
        const lx = randomInt(0, battleState.mapData.width - 1);
        const ly = randomInt(0, battleState.mapData.height - 1);
        const hit = battleState.allUnits.find(u => u.alive && u.position.x === lx && u.position.y === ly);
        if (hit) {
          const dmg = Math.round(hit.maxHp * 0.20);
          hit.hp -= dmg;
          battleState.actionLog.push({ type: 'debuff_lightning', unit: hit.name, damage: dmg });
          if (hit.hp <= 0) { hit.alive = false; hit.hp = 0; }
        }
        break;

      case 'fog':
        for (const u of battleState.allUnits) {
          if (u.alive && u.attackType === 'ranged') {
            u.dodgeChance = Math.max(u.dodgeChance || 0, 0.30);
          }
        }
        battleState.actionLog.push({ type: 'debuff_fog' });
        break;

      case 'explosion':
        const ruinsPositions = [];
        for (let y = 0; y < battleState.mapData.height; y++) {
          for (let x = 0; x < battleState.mapData.width; x++) {
            if (battleState.mapData.grid[y][x].terrain === 'explosive' || battleState.mapData.grid[y][x].type === 'obstacle') {
              ruinsPositions.push({ x, y });
            }
          }
        }
        if (ruinsPositions.length > 0) {
          const blast = pickRandom(ruinsPositions);
          const blastRadius = 1;
          for (const u of battleState.allUnits) {
            if (!u.alive) continue;
            const dist = getDistance(u.position, blast);
            if (dist <= blastRadius) {
              const dmg = Math.round(u.maxHp * 0.25);
              u.hp -= dmg;
              battleState.actionLog.push({ type: 'debuff_explosion', unit: u.name, damage: dmg });
              if (u.hp <= 0) { u.alive = false; u.hp = 0; }
            }
          }
        }
        break;
    }
  }

  checkBattleEnd(battleState) {
    const playerAlive = battleState.playerUnits.filter(u => u.alive).length;
    const enemyAlive = battleState.enemyUnits.filter(u => u.alive).length;

    if (playerAlive === 0) {
      battleState.finished = true;
      battleState.result = 'lose';
      return true;
    }
    if (enemyAlive === 0) {
      battleState.finished = true;
      battleState.result = 'win';
      return true;
    }
    if (battleState.round >= battleState.maxRounds) {
      battleState.finished = true;
      battleState.result = playerAlive >= enemyAlive ? 'draw' : 'lose';
      return true;
    }
    return false;
  }

  buildRoundLog(battleState) {
    const playerHp = battleState.playerUnits.filter(u => u.alive).map(u => `${u.name}:${u.hp}/${u.maxHp}`);
    const enemyHp = battleState.enemyUnits.filter(u => u.alive).map(u => `${u.name}:${u.hp}/${u.maxHp}`);
    return {
      round: battleState.round,
      playerAlive: battleState.playerUnits.filter(u => u.alive).length,
      enemyAlive: battleState.enemyUnits.filter(u => u.alive).length,
      playerStatus: playerHp,
      enemyStatus: enemyHp,
      actions: battleState.actionLog.filter(a => a.type !== 'round_start' && a.type !== 'round_end')
    };
  }

  calcMVP(battleState) {
    const allUnits = [...battleState.playerUnits, ...battleState.enemyUnits];
    const candidates = allUnits.filter(u => u.side === 'player');

    if (candidates.length === 0) return null;

    return candidates.reduce((best, cur) => {
      const bestScore = (best.totalDamage || 0) + (best.kills || 0) * 100 + (best.alive ? 50 : 0);
      const curScore = (cur.totalDamage || 0) + (cur.kills || 0) * 100 + (cur.alive ? 50 : 0);
      return curScore > bestScore ? cur : best;
    });
  }

  calcRewards(battleState) {
    const result = battleState.result;
    const rounds = battleState.round;
    let coins = 0;
    let gachaCoins = 0;
    let exp = 0;

    switch (result) {
      case 'win':
        coins = rounds * 15 + 50;
        gachaCoins = 1 + Math.floor(Math.random() * 3);
        exp = rounds * 5 + 15;
        break;
      case 'draw':
        coins = Math.floor(rounds * 10);
        gachaCoins = 0;
        exp = rounds * 3;
        break;
      case 'lose':
        coins = rounds * 3;
        gachaCoins = 0;
        exp = rounds * 2;
        break;
    }

    return { coins, gachaCoins, exp };
  }

  renderMapToString(battleState) {
    const { mapData, playerUnits, enemyUnits } = battleState;
    const lines = [];

    lines.push('┌' + '─'.repeat(mapData.width * 2) + '┐');
    for (let y = 0; y < mapData.height; y++) {
      let row = '│';
      for (let x = 0; x < mapData.width; x++) {
        const cell = mapData.grid[y][x];
        const playerUnit = playerUnits.find(p => p.alive && p.position.x === x && p.position.y === y);
        const enemyUnit = enemyUnits.find(e => e.alive && e.position.x === x && e.position.y === y);

        let symbol;
        if (playerUnit) symbol = '我';
        else if (enemyUnit) symbol = '敌';
        else if (cell.terrain) {
          const terrainSymbols = { lightning: '⚡', grass: '♣', explosive: '💥', chasm: '~' };
          symbol = terrainSymbols[cell.terrain] || '·';
        } else if (cell.type === 'chasm') symbol = '~';
        else if (cell.type === 'obstacle') symbol = '█';
        else if (cell.type === 'stone') symbol = '◉';
        else symbol = '·';

        row += symbol + ' ';
      }
      row += '│';
      lines.push(row);
    }
    lines.push('└' + '─'.repeat(mapData.width * 2) + '┘');

    return lines.join('\n');
  }
  calcPath(fromPos, toPos, mapData) {
    const path = [];
    let cx = fromPos.x;
    let cy = fromPos.y;
    const dx = toPos.x > fromPos.x ? 1 : toPos.x < fromPos.x ? -1 : 0;
    const dy = toPos.y > fromPos.y ? 1 : toPos.y < fromPos.y ? -1 : 0;

    while (cx !== toPos.x || cy !== toPos.y) {
      if (cx !== toPos.x) {
        const nx = cx + dx;
        if (mapData.grid[cy] && mapData.grid[cy][nx] && mapData.grid[cy][nx].walkable) {
          cx = nx;
          path.push({ x: cx, y: cy });
          continue;
        }
      }
      if (cy !== toPos.y) {
        const ny = cy + dy;
        if (mapData.grid[ny] && mapData.grid[ny][cx] && mapData.grid[ny][cx].walkable) {
          cy = ny;
          path.push({ x: cx, y: cy });
          continue;
        }
      }
      break;
    }
    return path;
  }
}

function pickRandom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

module.exports = BattleCore;
