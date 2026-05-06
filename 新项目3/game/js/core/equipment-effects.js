class EquipmentEffects {
  beforeAttack(attacker, defender) {
    const effects = [];
    const eqEffs = attacker._equipEffects || [];

    for (const eff of eqEffs) {
      switch (eff.type) {
        case 'execute':
          const threshold = eff.value || 0.15;
          if (defender.hp / defender.maxHp < threshold) {
            effects.push({ type: 'execute', value: 9999, source: 'equipment' });
          }
          break;
        case 'backstab':
          effects.push({ type: 'backstab', value: eff.value || 0.50 });
          break;
        case 'silenceOnHit':
          if (Math.random() < (eff.value || 0.10)) {
            effects.push({ type: 'silence', target: defender.instanceId, duration: 1 });
          }
          break;
        case 'stunChance':
          if (Math.random() < (eff.value || 0.15)) {
            defender.stunDuration = (defender.stunDuration || 0) + 1;
            effects.push({ type: 'stun', target: defender.instanceId, duration: 1 });
          }
          break;
        case 'trueDamage':
          const trueDmgPct = eff.value || 0.15;
          const trueDmg = Math.round(attacker.atk * trueDmgPct);
          if (trueDmg > 0) effects.push({ type: 'true_damage', value: trueDmg });
          break;
        case 'lowHpBonus':
          if (attacker.hp / attacker.maxHp < 0.30) {
            effects.push({ type: 'low_hp_bonus', value: 1 + (eff.value || 0.15) });
          }
          break;
        case 'giantForm':
          effects.push({ type: 'giant_form', value: 1 + (eff.value || 0.20) });
          break;
      }
    }
    return effects;
  }

  afterAttack(attacker, defender, damage, battleState) {
    const effects = [];
    const eqEffs = attacker._equipEffects || [];

    for (const eff of eqEffs) {
      switch (eff.type) {
        case 'lifeSteal':
          const lsAmount = Math.round(damage * (eff.value || 0.08));
          if (lsAmount > 0 && defender.hp > 0) {
            attacker.hp = Math.min(attacker.maxHp, attacker.hp + lsAmount);
            effects.push({ type: 'equip_lifesteal', heal: lsAmount, source: attacker.instanceId });
          }
          break;
        case 'healOnKill':
          if (!defender.alive) {
            const healPct = eff.value || 0.10;
            const healAmt = Math.round(attacker.maxHp * healPct);
            attacker.hp = Math.min(attacker.maxHp, attacker.hp + healAmt);
            effects.push({ type: 'equip_heal_on_kill', heal: healAmt, source: attacker.instanceId });
          }
          break;
        case 'fullHealOnKill':
          if (!defender.alive) {
            attacker.hp = attacker.maxHp;
            effects.push({ type: 'equip_full_heal_kill', source: attacker.instanceId });
          }
          break;
        case 'extraActionOnKill':
          if (!defender.alive) {
            battleState.extraActions = battleState.extraActions || [];
            battleState.extraActions.push(attacker.instanceId);
            effects.push({ type: 'equip_extra_action', source: attacker.instanceId });
          }
          break;
        case 'burnChance':
          if (defender.alive && Math.random() < (eff.value || 0.15)) {
            defender.burnDuration = (defender.burnDuration || 0) + 2;
            defender.burnDmg = Math.round(attacker.atk * 0.05);
            effects.push({ type: 'equip_burn', target: defender.instanceId, duration: 2 });
          }
          break;
        case 'freezeChance':
          if (defender.alive && Math.random() < (eff.value || 0.12)) {
            defender.frozeDuration = Math.max(defender.frozeDuration || 0, 1);
            effects.push({ type: 'equip_freeze', target: defender.instanceId });
          }
          break;
        case 'slowOnHit':
          if (defender.alive && Math.random() < (eff.value || 0.20)) {
            defender.moveBuff = (defender.moveBuff || 0) - 1;
            effects.push({ type: 'equip_slow', target: defender.instanceId });
          }
          break;
        case 'healAllyOnAttack':
          const allies = battleState.allUnits.filter(u => u.side === attacker.side && u.alive && u.instanceId !== attacker.instanceId && u.hp < u.maxHp);
          if (allies.length > 0) {
            const healAmt = Math.round(attacker.atk * (eff.value || 0.10));
            const target = allies.reduce((a, b) => (a.hp / a.maxHp) < (b.hp / b.maxHp) ? a : b);
            target.hp = Math.min(target.maxHp, target.hp + healAmt);
            effects.push({ type: 'equip_heal_ally', heal: healAmt, target: target.instanceId });
          }
          break;
        case 'fireAura':
          const fireDmg = eff.value || 5;
          const nearby = battleState.allUnits.filter(u => u.side !== attacker.side && u.alive &&
            Math.abs(u.position.x - attacker.position.x) <= 1 &&
            Math.abs(u.position.y - attacker.position.y) <= 1);
          for (const n of nearby) {
            n.hp = Math.max(0, n.hp - fireDmg);
            effects.push({ type: 'equip_fire_aura', target: n.instanceId, damage: fireDmg });
            if (n.hp <= 0) { n.alive = false; n.hp = 0; }
          }
          break;
        case 'freezeAura':
          if (Math.random() < (eff.value || 0.10)) {
            const near = battleState.allUnits.filter(u => u.side !== attacker.side && u.alive &&
              Math.abs(u.position.x - attacker.position.x) <= 1 &&
              Math.abs(u.position.y - attacker.position.y) <= 1);
            for (const n of near) {
              n.frozeDuration = Math.max(n.frozeDuration || 0, 1);
              effects.push({ type: 'equip_freeze_aura', target: n.instanceId });
            }
          }
          break;
        case 'markOnHit':
          if (defender.alive && Math.random() < (eff.value || 0.20)) {
            defender.marked = (defender.marked || 0) + 1;
            effects.push({ type: 'equip_mark', target: defender.instanceId });
          }
          break;
        case 'chainLightning':
          if (defender.alive) {
            const chainTargets = battleState.allUnits.filter(u =>
              u.side !== attacker.side && u.alive && u.instanceId !== defender.instanceId);
            const nearest = chainTargets.sort((a, b) =>
              (Math.abs(a.position.x - defender.position.x) + Math.abs(a.position.y - defender.position.y)) -
              (Math.abs(b.position.x - defender.position.x) + Math.abs(b.position.y - defender.position.y))
            );
            const chainCount = Math.min(2, nearest.length);
            for (let ci = 0; ci < chainCount; ci++) {
              const chainDmg = Math.round(damage * (eff.value || 0.3));
              nearest[ci].hp -= chainDmg;
              attacker.totalDamage = (attacker.totalDamage || 0) + chainDmg;
              effects.push({ type: 'equip_chain', target: nearest[ci].instanceId, damage: chainDmg });
              if (nearest[ci].hp <= 0) { nearest[ci].alive = false; nearest[ci].hp = 0; }
            }
          }
          break;
        case 'aoeBurn':
          if (defender.alive) {
            const aoeTargets = battleState.allUnits.filter(u =>
              u.side !== attacker.side && u.alive &&
              Math.abs(u.position.x - defender.position.x) <= 1 &&
              Math.abs(u.position.y - defender.position.y) <= 1);
            for (const ao of aoeTargets) {
              ao.burnDuration = Math.max(ao.burnDuration || 0, 2);
              ao.burnDmg = Math.round(attacker.atk * (eff.value || 0.05));
              effects.push({ type: 'equip_aoe_burn', target: ao.instanceId });
            }
          }
          break;
        case 'aoeOnCrit':
          if (attacker._lastAttackWasCrit && defender.alive) {
            const aoeTargets = battleState.allUnits.filter(u =>
              u.side !== attacker.side && u.alive &&
              Math.abs(u.position.x - defender.position.x) <= 1 &&
              Math.abs(u.position.y - defender.position.y) <= 1);
            for (const ao of aoeTargets) {
              const aoeDmg = Math.round(damage * (eff.value || 0.3));
              ao.hp -= aoeDmg;
              attacker.totalDamage = (attacker.totalDamage || 0) + aoeDmg;
              effects.push({ type: 'equip_aoe_crit', target: ao.instanceId, damage: aoeDmg });
              if (ao.hp <= 0) { ao.alive = false; ao.hp = 0; }
            }
          }
          break;
        case 'burnAll':
          const allEnemies = battleState.allUnits.filter(u => u.side !== attacker.side && u.alive);
          for (const ae of allEnemies) {
            ae.burnDuration = Math.max(ae.burnDuration || 0, 2);
            ae.burnDmg = Math.round(attacker.atk * (eff.value || 0.05));
            effects.push({ type: 'equip_burn_all', target: ae.instanceId });
          }
          break;
        case 'freezeOnCrit':
          if (attacker._lastAttackWasCrit && defender.alive && Math.random() < (eff.value || 0.50)) {
            defender.frozeDuration = Math.max(defender.frozeDuration || 0, 1);
            effects.push({ type: 'equip_freeze_crit', target: defender.instanceId });
          }
          break;
      }
    }

    return effects;
  }

  onDefend(defender, attacker, damage, battleState) {
    const effects = [];
    const eqEffs = defender._equipEffects || [];

    let modifiedDamage = damage;
    let prevented = false;

    for (const eff of eqEffs) {
      switch (eff.type) {
        case 'dmgReduction':
          const reduction = eff.value || 0.05;
          modifiedDamage = Math.round(modifiedDamage * (1 - reduction));
          effects.push({ type: 'equip_dmg_reduction', reduced: Math.round(damage * reduction) });
          break;
        case 'dmgReflect':
          const reflect = Math.round(damage * (eff.value || 0.10));
          if (reflect > 0 && attacker.alive) {
            attacker.hp -= reflect;
            effects.push({ type: 'equip_reflect', target: attacker.instanceId, damage: reflect });
            if (attacker.hp <= 0) { attacker.alive = false; attacker.hp = 0; }
          }
          break;
        case 'firstHitImmunity':
          if (defender._firstHitReceived === undefined) {
            defender._firstHitReceived = true;
            prevented = true;
            effects.push({ type: 'equip_first_hit_immune', source: defender.instanceId });
          }
          break;
        case 'fireShield':
          const fireDmg = Math.round(attacker.atk * (eff.value || 0.12));
          if (fireDmg > 0 && attacker.alive) {
            attacker.hp -= fireDmg;
            effects.push({ type: 'equip_fire_shield', target: attacker.instanceId, damage: fireDmg });
            if (attacker.hp <= 0) { attacker.alive = false; attacker.hp = 0; }
          }
          break;
        case 'invincibleShield':
          if (defender._invincibleShieldUses === undefined) defender._invincibleShieldUses = 0;
          if (defender._invincibleShieldUses < 1) {
            defender._invincibleShieldUses++;
            prevented = true;
            effects.push({ type: 'equip_invincible', source: defender.instanceId });
          }
          break;
      }
    }

    return { prevented, damage: modifiedDamage, effects };
  }

  onDeath(unit, allies, battleState) {
    const effects = [];
    const eqEffs = unit._equipEffects || [];

    for (const eff of eqEffs) {
      switch (eff.type) {
        case 'reviveOnce':
          if (unit._reviveUsed) break;
          unit._reviveUsed = true;
          unit.alive = true;
          unit.hp = Math.round(unit.maxHp * (eff.value || 0.40));
          effects.push({ type: 'equip_revive', target: unit.instanceId, hp: unit.hp });
          break;
        case 'reviveAllyOnDeath':
          if (Math.random() < (eff.value || 0.30)) {
            const deadAllies = battleState.allUnits.filter(u =>
              u.side === unit.side && !u.alive && u.instanceId !== unit.instanceId);
            if (deadAllies.length > 0) {
              const target = deadAllies[0];
              target.alive = true;
              target.hp = Math.round(target.maxHp * 0.30);
              effects.push({ type: 'equip_revive_ally', target: target.instanceId, hp: target.hp });
            }
          }
          break;
      }
    }

    return effects;
  }

  onTurnStart(unit, battleState) {
    const effects = [];
    const eqEffs = unit._equipEffects || [];

    let regenAmount = 0;

    for (const eff of eqEffs) {
      switch (eff.type) {
        case 'regenPerTurn':
          regenAmount += eff.value || 0;
          break;
        case 'fireAura':
          const fireDmg = eff.value || 3;
          const nearby = battleState.allUnits.filter(u =>
            u.side !== unit.side && u.alive &&
            Math.abs(u.position.x - unit.position.x) <= 1 &&
            Math.abs(u.position.y - unit.position.y) <= 1);
          for (const n of nearby) {
            n.hp = Math.max(0, n.hp - fireDmg);
            effects.push({ type: 'equip_aura_fire', target: n.instanceId, damage: fireDmg });
            if (n.hp <= 0) { n.alive = false; n.hp = 0; }
          }
          break;
        case 'freezeAura':
          if (Math.random() < (eff.value || 0.10)) {
            const near = battleState.allUnits.filter(u =>
              u.side !== unit.side && u.alive &&
              Math.abs(u.position.x - unit.position.x) <= 1 &&
              Math.abs(u.position.y - unit.position.y) <= 1);
            for (const n of near) {
              n.frozeDuration = Math.max(n.frozeDuration || 0, 1);
              effects.push({ type: 'equip_aura_freeze', target: n.instanceId });
            }
          }
          break;
      }
    }

    if (regenAmount > 0 && unit.hp < unit.maxHp) {
      unit.hp = Math.min(unit.maxHp, unit.hp + regenAmount);
      effects.push({ type: 'equip_regen', heal: regenAmount, target: unit.instanceId });
    }

    return effects;
  }

  onBattleStart(unit) {
    const effects = [];
    const eqEffs = unit._equipEffects || [];

    let shieldValue = unit.shield || 0;

    for (const eff of eqEffs) {
      switch (eff.type) {
        case 'shieldOnStart':
          shieldValue += Math.round(unit.maxHp * (eff.value || 0.10));
          break;
        case 'flyMovement':
          unit._flyMovement = true;
          effects.push({ type: 'equip_fly', source: unit.instanceId });
          break;
        case 'giantForm':
          const boost = eff.value || 0.20;
          unit.maxHp = Math.round(unit.maxHp * (1 + boost));
          unit.hp = Math.round(unit.hp * (1 + boost));
          unit.atk = Math.round(unit.atk * (1 + boost));
          unit.def = Math.round(unit.def * (1 + boost));
          effects.push({ type: 'equip_giant', source: unit.instanceId, boost });
          break;
      }
    }

    if (shieldValue > (unit.shield || 0)) {
      unit.shield = shieldValue;
      unit.buffs.push({ name: '装备护盾', type: 'shield', value: shieldValue, remainingTurns: 99 });
    }

    return effects;
  }
}

module.exports = EquipmentEffects;
