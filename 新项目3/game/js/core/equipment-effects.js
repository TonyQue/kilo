class EquipmentEffects {
  _getAllEffects(unit) {
    const all = [];
    const eqEffs = unit._equipEffects || [];
    for (const eff of eqEffs) all.push(eff);
    if (unit._extraEquipEffects) {
      for (const eff of unit._extraEquipEffects) all.push(eff);
    }
    return all;
  }

  beforeAttack(attacker, defender) {
    const effects = [];
    const allEffs = this._getAllEffects(attacker);

    for (const eff of allEffs) {
      switch (eff.type) {
        case 'poisonOnHit':
          if (defender.alive) {
            defender.poisonDuration = (defender.poisonDuration || 0) + 2;
            defender.poisonDmg = Math.round(attacker.atk * (eff.value || 0.05));
            effects.push({ type: 'equip_poison', target: defender.instanceId, duration: 2 });
          }
          break;
        case 'bonusDmgBeforeAction':
          if (!defender.hasActed) {
            effects.push({ type: 'equip_bonus_dmg', value: 1 + (eff.value || 0.15) });
          }
          break;
        case 'backstabDmg':
          effects.push({ type: 'equip_backstab', value: 1 + (eff.value || 0.25) });
          break;
        case 'dmgBoost':
          effects.push({ type: 'equip_dmg_boost', value: 1 + (eff.value || 0.10) });
          break;
        case 'dmgToFrozen':
          if (defender.frozeDuration > 0) {
            effects.push({ type: 'equip_dmg_frozen', value: 1 + (eff.value || 0.30) });
          }
          break;
        case 'lowHpAtkBoost':
          if (attacker.hp / attacker.maxHp < 0.50) {
            effects.push({ type: 'equip_low_hp_atk', value: 1 + (eff.value || 0.10) });
          }
          break;
        case 'critDmgBoost':
          effects.push({ type: 'equip_crit_dmg_boost', value: eff.value || 0.20 });
          break;
        case 'lightningDmgBoost':
          effects.push({ type: 'equip_lightning_boost', value: 1 + (eff.value || 0.40) });
          break;
        case 'stunChance':
          if (Math.random() < (eff.value || 0.10)) {
            defender.stunDuration = (defender.stunDuration || 0) + (attacker._stunDurationBoost || 1);
            effects.push({ type: 'equip_stun', target: defender.instanceId });
          }
          break;
        case 'rootChance':
          if (Math.random() < (eff.value || 0.10)) {
            defender.rooted = (defender.rooted || 0) + 1;
            effects.push({ type: 'equip_root', target: defender.instanceId });
          }
          break;
        case 'burnChance':
          if (Math.random() < (eff.value || 0.03)) {
            const dmgBoost = attacker._burnDamageBoost || 0;
            defender.burnDuration = (defender.burnDuration || 0) + 2 + (attacker._burnDurationBoost || 0);
            defender.burnDmg = Math.round(attacker.atk * (0.03 + dmgBoost));
            effects.push({ type: 'equip_burn', target: defender.instanceId });
          }
          break;
        case 'slowChance':
          if (Math.random() < (eff.value || 0.10)) {
            defender.moveBuff = (defender.moveBuff || 0) - 1;
            effects.push({ type: 'equip_slow', target: defender.instanceId });
          }
          break;
        case 'freezeChance':
          const fChance = eff.value || 0.10;
          if (Math.random() < fChance) {
            defender.frozeDuration = Math.max(defender.frozeDuration || 0, 1);
            effects.push({ type: 'equip_freeze', target: defender.instanceId });
          }
          break;
        case 'critRate':
          break;
      }
    }

    return effects;
  }

  afterAttack(attacker, defender, damage, battleState) {
    const effects = [];
    const allEffs = this._getAllEffects(attacker);

    for (const eff of allEffs) {
      switch (eff.type) {
        case 'extraActionChance':
          if (defender.alive && Math.random() < (eff.value || 0.10)) {
            battleState.extraActions = battleState.extraActions || [];
            battleState.extraActions.push(attacker.instanceId);
            effects.push({ type: 'equip_extra_action', source: attacker.instanceId });
          }
          break;
        case 'extraActionOnKill':
          if (!defender.alive) {
            battleState.extraActions = battleState.extraActions || [];
            battleState.extraActions.push(attacker.instanceId);
            effects.push({ type: 'equip_extra_action_kill', source: attacker.instanceId });
          }
          break;
        case 'doubleActionOnKill':
          if (!defender.alive) {
            battleState.extraActions = battleState.extraActions || [];
            battleState.extraActions.push(attacker.instanceId);
            battleState.extraActions.push(attacker.instanceId);
            effects.push({ type: 'equip_double_action_kill', source: attacker.instanceId });
          }
          break;
        case 'healOnKillPct':
          if (!defender.alive) {
            const healAmt = Math.round(attacker.hp * (eff.value || 0.15));
            attacker.hp = Math.min(attacker.maxHp, attacker.hp + healAmt);
            effects.push({ type: 'equip_heal_kill_pct', heal: healAmt, source: attacker.instanceId });
          }
          break;
        case 'healOnKillMaxHp':
          if (!defender.alive) {
            const healAmt = Math.round(attacker.maxHp * (eff.value || 0.25));
            attacker.hp = Math.min(attacker.maxHp, attacker.hp + healAmt);
            effects.push({ type: 'equip_heal_kill_maxhp', heal: healAmt, source: attacker.instanceId });
          }
          break;
        case 'lifeSteal':
          if (damage > 0 && defender.hp > 0) {
            const lsAmt = Math.round(damage * (eff.value || 0.10));
            attacker.hp = Math.min(attacker.maxHp, attacker.hp + lsAmt);
            effects.push({ type: 'equip_lifesteal', heal: lsAmt, source: attacker.instanceId });
          }
          break;
        case 'pierceShot':
          if (defender.hp <= 0 && !defender.alive) {
            const pierceTargets = battleState.allUnits.filter(u =>
              u.side !== attacker.side && u.alive &&
              Math.abs(u.position.x - defender.position.x) <= 1 &&
              Math.abs(u.position.y - defender.position.y) <= 1);
            if (pierceTargets.length > 0) {
              const target = pierceTargets[0];
              const pDmg = Math.round(damage * 0.5);
              target.hp -= pDmg;
              attacker.totalDamage = (attacker.totalDamage || 0) + pDmg;
              effects.push({ type: 'equip_pierce', target: target.instanceId, damage: pDmg });
              if (target.hp <= 0) { target.alive = false; target.hp = 0; }
            }
          }
          break;
        case 'bounceAttack':
          if (defender.alive) {
            const bTargets = battleState.allUnits.filter(u =>
              u.side !== attacker.side && u.alive && u.instanceId !== defender.instanceId);
            if (bTargets.length > 0) {
              const target = bTargets.reduce((a, b) =>
                (Math.abs(a.position.x - defender.position.x) + Math.abs(a.position.y - defender.position.y)) <
                (Math.abs(b.position.x - defender.position.x) + Math.abs(b.position.y - defender.position.y)) ? a : b);
              const bDmg = Math.round(damage * 0.5);
              target.hp -= bDmg;
              attacker.totalDamage = (attacker.totalDamage || 0) + bDmg;
              effects.push({ type: 'equip_bounce', target: target.instanceId, damage: bDmg });
              if (target.hp <= 0) { target.alive = false; target.hp = 0; }
            }
          }
          break;
      }
    }

    return effects;
  }

  onDefend(defender, attacker, damage, battleState) {
    const effects = [];
    const allEffs = this._getAllEffects(defender);

    let modifiedDamage = damage;
    let prevented = false;

    for (const eff of allEffs) {
      switch (eff.type) {
        case 'dmgReduction':
          modifiedDamage = Math.round(modifiedDamage * (1 - (eff.value || 0.05)));
          effects.push({ type: 'equip_dmg_red', reduced: Math.round(damage * (eff.value || 0.05)) });
          break;
        case 'critDmgReduction':
          if (attacker._lastAttackWasCrit) {
            modifiedDamage = Math.round(modifiedDamage * (1 - (eff.value || 0.30)));
            effects.push({ type: 'equip_crit_red', reduced: Math.round(damage * (eff.value || 0.30)) });
          }
          break;
        case 'bigHitReduction':
          if (damage > defender.maxHp * 0.20) {
            modifiedDamage = Math.round(modifiedDamage * (1 - (eff.value || 0.20)));
            effects.push({ type: 'equip_big_hit_red', reduced: Math.round(damage * (eff.value || 0.20)) });
          }
          break;
        case 'lowHpDmgReduction':
          if (defender.hp / defender.maxHp < 0.30) {
            modifiedDamage = Math.round(modifiedDamage * (1 - (eff.value || 0.30)));
            effects.push({ type: 'equip_low_hp_red', reduced: Math.round(damage * (eff.value || 0.30)) });
          }
          break;
        case 'dmgReflect':
          const reflectDmg = Math.round(damage * (eff.value || 0.20));
          if (reflectDmg > 0 && attacker.alive) {
            attacker.hp -= reflectDmg;
            effects.push({ type: 'equip_reflect', target: attacker.instanceId, damage: reflectDmg });
            if (attacker.hp <= 0) { attacker.alive = false; attacker.hp = 0; }
          }
          break;
        case 'slowAttacker':
          if (Math.random() < (eff.value || 0.20)) {
            attacker.moveBuff = (attacker.moveBuff || 0) - 1;
            effects.push({ type: 'equip_slow_attacker', target: attacker.instanceId });
          }
          break;
        case 'freezeOnHit':
          if (Math.random() < (eff.value || 0.15)) {
            attacker.frozeDuration = Math.max(attacker.frozeDuration || 0, 1);
            effects.push({ type: 'equip_freeze_on_hit', target: attacker.instanceId });
          }
          break;
        case 'deathImmunity':
          if (defender.hp - modifiedDamage <= 0) {
            if (defender._deathImmunityUses === undefined) defender._deathImmunityUses = 0;
            if (defender._deathImmunityUses < (eff.value || 1)) {
              defender._deathImmunityUses++;
              prevented = true;
              defender.hp = Math.max(1, defender.hp);
              effects.push({ type: 'equip_death_immunity', source: defender.instanceId, uses: defender._deathImmunityUses });
            }
          }
          break;
        case 'fireResist':
          if (attacker.race === 'fire' || attacker.burnDuration > 0) {
            modifiedDamage = Math.round(modifiedDamage * (1 - (eff.value || 0.10)));
          }
          break;
        case 'frostResist':
          if (attacker.race === 'frost') {
            modifiedDamage = Math.round(modifiedDamage * (1 - (eff.value || 0.10)));
          }
          break;
      }
    }

    return { prevented, damage: modifiedDamage, effects };
  }

  onDeath(unit, allies, battleState) {
    const effects = [];
    const allEffs = this._getAllEffects(unit);

    for (const eff of allEffs) {
      switch (eff.type) {
        case 'reviveChance':
          if (unit._reviveUsed) break;
          if (Math.random() < (eff.value || 0.30)) {
            unit._reviveUsed = true;
            unit.alive = true;
            unit.hp = Math.round(unit.maxHp * (eff.value <= 0.40 ? 0.30 : 0.50));
            effects.push({ type: 'equip_revive', target: unit.instanceId, hp: unit.hp });
          }
          break;
        case 'maxReviveOnce':
          if (!unit._maxReviveUsed) {
            unit._maxReviveUsed = true;
            unit.alive = true;
            unit.hp = Math.round(unit.maxHp * 0.50);
            effects.push({ type: 'equip_max_revive', target: unit.instanceId, hp: unit.hp });
          }
          break;
      }
    }

    for (const ally of (allies || [])) {
      const allyEffs = ally._equipEffects || [];
      for (const eff of allyEffs) {
        if (eff.type === 'allyReviveOnDeath') {
          if (Math.random() < (eff.value || 0.40)) {
            unit.alive = true;
            unit.hp = Math.round(unit.maxHp * 0.40);
            effects.push({ type: 'equip_ally_revive', target: unit.instanceId, hp: unit.hp, source: ally.instanceId });
          }
        }
      }
    }

    return effects;
  }

  onTurnStart(unit, battleState) {
    const effects = [];
    const allEffs = this._getAllEffects(unit);

    let regenPct = 0;

    for (const eff of allEffs) {
      switch (eff.type) {
        case 'regenPerTurnPct':
          regenPct += eff.value || 0;
          break;
        case 'frozenBurn':
          if (unit.frozeDuration > 0) {
            const burnDmg = Math.round(unit.maxHp * (eff.value || 0.10));
            unit.hp -= burnDmg;
            effects.push({ type: 'equip_frozen_burn', target: unit.instanceId, damage: burnDmg });
            if (unit.hp <= 0) { unit.alive = false; unit.hp = 0; }
          }
          break;
      }
    }

    if (regenPct > 0 && unit.hp < unit.maxHp) {
      const regenAmt = Math.max(1, Math.round(unit.maxHp * regenPct));
      unit.hp = Math.min(unit.maxHp, unit.hp + regenAmt);
      effects.push({ type: 'equip_regen_pct', heal: regenAmt, target: unit.instanceId });
    }

    if (unit.poisonDuration > 0) {
      const pDmg = unit.poisonDmg || Math.round(unit.maxHp * 0.05);
      unit.hp -= pDmg;
      unit.poisonDuration--;
      effects.push({ type: 'equip_poison_dmg', damage: pDmg, target: unit.instanceId });
      if (unit.hp <= 0) { unit.alive = false; unit.hp = 0; }
    }

    if (unit.rooted > 0) {
      effects.push({ type: 'equip_rooted', target: unit.instanceId });
      unit.hasActed = true;
    }

    return effects;
  }

  onBattleStart(unit) {
    const effects = [];

    if (unit._equipEffects) {
      const hasStunDur = unit._equipEffects.some(e => e.type === 'stunDurationBoost');
      if (hasStunDur) unit._stunDurationBoost = 2;

      const hasBurnDmg = unit._equipEffects.some(e => e.type === 'burnDamageBoost');
      if (hasBurnDmg) {
        const boost = unit._equipEffects.find(e => e.type === 'burnDamageBoost');
        unit._burnDamageBoost = boost ? boost.value : 0;
      }

      const hasBurnDur = unit._equipEffects.some(e => e.type === 'burnDurationBoost');
      if (hasBurnDur) {
        const boost = unit._equipEffects.find(e => e.type === 'burnDurationBoost');
        unit._burnDurationBoost = boost ? boost.value : 0;
      }

      const hasRange = unit._equipEffects.some(e => e.type === 'rangeBonus');
      if (hasRange) {
        const rangeEff = unit._equipEffects.find(e => e.type === 'rangeBonus');
        if (rangeEff && unit.attackRange) {
          if (Array.isArray(unit.attackRange)) {
            unit.attackRange = [unit.attackRange[0], unit.attackRange[1] + (rangeEff.value || 1)];
          } else {
            unit.attackRange += rangeEff.value || 1;
          }
        }
      }

      const hasMove = unit._equipEffects.some(e => e.type === 'moveSpeed');
      if (hasMove) {
        const moveEff = unit._equipEffects.find(e => e.type === 'moveSpeed');
        if (moveEff) unit.mov = (unit.mov || 0) + moveEff.value;
      }

      const healBoostEff = unit._equipEffects.filter(e => e.type === 'healBoost');
      if (healBoostEff.length > 0) {
        const total = healBoostEff.reduce((s, e) => s + (e.value || 0), 0);
        unit._healBoost = (unit._healBoost || 0) + total;
      }

      const extraEffects = [];
      for (const eff of unit._equipEffects) {
        if (eff.type === 'extraEffects' && eff.items) {
          for (const sub of eff.items) extraEffects.push(sub);
        }
      }

      const extraEqEffs = unit._equipEffects.filter(e => e.type === 'critDmgBoost' || e.type === 'lightningDmgBoost' ||
        e.type === 'dmgToFrozen' || e.type === 'dmgBoost' || e.type === 'bonusDmgBeforeAction');
      if (extraEqEffs.length > 0) {
        unit._extraEquipEffects = unit._extraEquipEffects || [];
        for (const e of extraEqEffs) unit._extraEquipEffects.push(e);
      }
    }

    return effects;
  }
}

module.exports = EquipmentEffects;
