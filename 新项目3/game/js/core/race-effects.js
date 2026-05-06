const { RACE_COUNTERS, DAMAGE_FORMULA } = require('../utils/constants');

class RaceEffects {
  constructor() {
    this.cooldowns = {};
  }

  onBattleStart(piece) {
    switch (piece.race) {
      case 'stone':
        const shieldValue = Math.round(piece.maxHp * 0.30);
        piece.shield += shieldValue;
        piece.armorUp += 2;
        piece.buffs.push({ name: '大地庇护', type: 'shield', value: shieldValue, remainingTurns: 99 });
        return { type: 'shield', value: shieldValue, source: piece.instanceId };
      case 'frost':
        piece.buffs.push({ name: '冰封护盾', type: 'deathPrevention', used: false, remainingTurns: 99 });
        break;
    }
    return null;
  }

  beforeAttack(attacker, defender) {
    const effects = [];

    const critRoll = Math.random();
    const raceCritBonus = attacker.race === 'shadow' ? 0.20 : 0;
    const finalCritRate = (attacker.critRate || DAMAGE_FORMULA.BASE_CRIT_RATE) + raceCritBonus;
    const isCrit = critRoll < finalCritRate;
    let critMultiplier = isCrit ? DAMAGE_FORMULA.CRIT_MULTIPLIER : 1.0;
    if (isCrit && attacker.race === 'shadow') critMultiplier *= 1.30;

    if (isCrit) effects.push({ type: 'crit', value: critMultiplier });

    if (attacker.race === 'fire' && attacker.hp / attacker.maxHp < 0.30) {
      effects.push({ type: 'berserk', value: 1.30 });
    }

    if (attacker.race === 'fire' && attacker.attackType === 'melee') {
      const extraDmg = Math.round(attacker.hp * 0.10);
      const cappedDmg = Math.min(extraDmg, attacker.atk * 2);
      if (cappedDmg > 0) effects.push({ type: 'talent_fire', value: cappedDmg });
    }

    if (attacker.race === 'shadow' && defender.shield <= 0) {
      const unaware = !defender.buffs?.some(b => b.type === 'aware');
      if (unaware) effects.push({ type: 'talent_shadow', value: 1.50, crit: true });
    }

    return effects;
  }

  afterAttack(attacker, defender, damage, battleState) {
    const effects = [];

    if (defender.alive && attacker.race === 'fire' && Math.random() < 0.20) {
      defender.burnDuration = DAMAGE_FORMULA.BURN_DURATION || 2;
      defender.burnDmg = Math.round(attacker.atk * (DAMAGE_FORMULA.BURN_DMG_PER_TURN || 0.05));
      effects.push({ type: 'burn', target: defender.instanceId, duration: defender.burnDuration });
    }

    if (defender.alive && attacker.race === 'frost' && Math.random() < 0.25) {
      defender.frozeDuration = 1;
      effects.push({ type: 'freeze', target: defender.instanceId, duration: 1 });
    }

    if (defender.hp <= 0 && attacker.race === 'storm') {
      battleState.extraActions = battleState.extraActions || [];
      battleState.extraActions.push(attacker.instanceId);
      effects.push({ type: 'storm_extra_action', source: attacker.instanceId });
    }

    if (defender.hp <= 0 && attacker.race === 'shadow') {
      const healAmount = Math.round(attacker.hp * (DAMAGE_FORMULA.LIFESTEAL_RATE || 0.15));
      attacker.hp = Math.min(attacker.maxHp, attacker.hp + healAmount);
      effects.push({ type: 'shadow_lifesteal', source: attacker.instanceId, heal: healAmount });
    }

    return effects;
  }

  onDefend(defender, attacker, damage, battleState) {
    const effects = [];

    if (defender.race === 'frost' && defender.buffs?.some(b => b.type === 'deathPrevention' && !b.used)) {
      if (defender.hp - damage <= 0) {
        const preventionBuff = defender.buffs.find(b => b.type === 'deathPrevention' && !b.used);
        if (preventionBuff) {
          preventionBuff.used = true;
          defender.hp = Math.max(1, defender.hp);
          attacker.frozeDuration = 1;
          effects.push({ type: 'frost_death_prevention', saved: defender.instanceId, frozeAttacker: attacker.instanceId });
          return { prevented: true, effects };
        }
      }
    }

    if (defender.race === 'stone') {
      effects.push({ type: 'stone_damage_reduction', active: true });
    }

    if (defender.race === 'nature') {
      const healPerTurn = Math.round(defender.maxHp * 0.03);
      defender.hp = Math.min(defender.maxHp, defender.hp + healPerTurn);
      effects.push({ type: 'nature_regen', heal: healPerTurn, target: defender.instanceId });
    }

    if (defender.race === 'frost' && attacker.alive) {
      if (Math.random() < 0.10) {
        attacker.moveBuff = (attacker.moveBuff || 0) - 1;
        effects.push({ type: 'frost_slow', target: attacker.instanceId });
      }
    }

    if (defender.shield > 0) {
      const shieldAbsorb = Math.min(defender.shield, damage);
      defender.shield -= shieldAbsorb;
      effects.push({ type: 'shield_absorb', absorbed: shieldAbsorb, remaining: defender.shield });
    }

    return { prevented: false, effects };
  }

  onDeath(unit, allies, battleState) {
    const effects = [];

    if (unit.race === 'nature') {
      if (Math.random() < 0.30) {
        unit.alive = true;
        unit.hp = Math.round(unit.maxHp * 0.30);
        effects.push({ type: 'nature_revive', target: unit.instanceId, hp: unit.hp });
      }
    }

    return effects;
  }

  onTurnStart(unit, battleState) {
    const effects = [];

    if (unit.race === 'nature' && unit.alive) {
      const healPerTurn = Math.round(unit.maxHp * 0.03);
      if (healPerTurn > 0 && unit.hp < unit.maxHp) {
        unit.hp = Math.min(unit.maxHp, unit.hp + healPerTurn);
        effects.push({ type: 'nature_regen_turn', heal: healPerTurn, target: unit.instanceId });
      }
    }

    if (unit.burnDuration > 0) {
      const burnDmg = unit.burnDmg || Math.round(unit.maxHp * 0.05);
      unit.hp -= burnDmg;
      unit.burnDuration--;
      effects.push({ type: 'burn_damage', target: unit.instanceId, damage: burnDmg });

      if (unit.hp <= 0) {
        unit.alive = false;
        unit.hp = 0;
        effects.push({ type: 'death', target: unit.instanceId });
      }
    }

    if (unit.frozeDuration > 0) {
      unit.frozeDuration--;
      effects.push({ type: 'frozen', target: unit.instanceId, remaining: unit.frozeDuration });
      unit.hasActed = true;
    }

    if (unit.stunDuration > 0) {
      effects.push({ type: 'stunned', target: unit.instanceId });
      unit.hasActed = true;
    }

    if (unit.shield > 0) {
      unit.armorUp = 2;
    } else {
      unit.armorUp = 0;
    }

    return effects;
  }

  calcRaceCounter(attackerRace, defenderRace) {
    const bonus = RACE_COUNTERS[attackerRace]?.[defenderRace] || 1.0;
    return bonus;
  }
}

module.exports = RaceEffects;
