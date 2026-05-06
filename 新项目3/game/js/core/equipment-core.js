const { ALL_EQUIPMENT, EQUIPMENT_BY_ID, EQUIPMENT_BY_RACE } = require('../data/equipment-data');
const { randomInt, pickRandom, shuffleArray } = require('../utils/array-utils');

class EquipmentCore {
  generateShop(playerRace, playerRank) {
    const shopSize = 4 + Math.min(playerRank, 4);
    const shop = [];
    const pool = [];

    const racePool = EQUIPMENT_BY_RACE[playerRace] || [];
    const univPool = EQUIPMENT_BY_RACE.universal || [];

    const raceCount = Math.min(3, Math.ceil(shopSize * 0.5));
    const univCount = shopSize - raceCount;

    for (let i = 0; i < raceCount; i++) {
      if (racePool.length > 0) {
        const eq = pickRandom(racePool);
        if (!shop.find(e => e.id === eq.id)) {
          shop.push({ ...eq, inShop: true, price: this.calcPrice(eq, playerRank) });
        }
      }
    }

    for (let i = 0; i < univCount; i++) {
      if (univPool.length > 0) {
        const eq = pickRandom(univPool);
        if (!shop.find(e => e.id === eq.id)) {
          shop.push({ ...eq, inShop: true, price: this.calcPrice(eq, playerRank) });
        }
      }
    }

    return shop;
  }

  calcPrice(equipment, playerRank) {
    const basePrice = equipment.price || 50;
    const rankMultiplier = 1 + playerRank * 0.1;
    return Math.round(basePrice * rankMultiplier);
  }

  buyEquipment(equipment, userData) {
    const price = equipment.price || 50;
    if ((userData.coins || 0) < price) return { success: false, reason: '金币不足' };

    userData.coins -= price;
    if (!userData.equipment) userData.equipment = [];
    userData.equipment.push({
      instanceId: `eq_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
      ...equipment,
      id: equipment.id,
      name: equipment.name,
      race: equipment.race,
      rarity: equipment.rarity,
      type: equipment.type,
      stats: { ...(equipment.stats || {}) },
      specialEffect: equipment.specialEffect ? { ...equipment.specialEffect } : null
    });
    return { success: true };
  }

  equipPiece(piece, equipmentInstanceId, userEquipment) {
    const eqIdx = userEquipment.findIndex(e => e.instanceId === equipmentInstanceId);
    if (eqIdx === -1) return { success: false, reason: '装备不存在' };

    const equipment = userEquipment[eqIdx];
    if (!piece.equipment) piece.equipment = [];

    const sameTypeIdx = piece.equipment.findIndex(e => e.type === equipment.type);
    if (sameTypeIdx >= 0) {
      const removed = piece.equipment.splice(sameTypeIdx, 1)[0];
      userEquipment.push(removed);
    }

    piece.equipment.push(equipment);
    userEquipment.splice(eqIdx, 1);
    this.applyEquipmentStats(piece);

    return { success: true, equipment };
  }

  unequipPiece(piece, equipmentInstanceId, userEquipment) {
    if (!piece.equipment) return { success: false, reason: '没有装备' };

    const eqIdx = piece.equipment.findIndex(e => e.instanceId === equipmentInstanceId);
    if (eqIdx === -1) return { success: false, reason: '装备未装备' };

    const removed = piece.equipment.splice(eqIdx, 1)[0];
    userEquipment.push(removed);
    this.applyEquipmentStats(piece);

    return { success: true, equipment: removed };
  }

  applyEquipmentStats(piece) {
    const eqs = piece.equipment || [];
    let bonusHp = 0, bonusAtk = 0, bonusDef = 0, bonusMov = 0;

    for (const eq of eqs) {
      if (eq.stats) {
        bonusHp += eq.stats.hp || 0;
        bonusAtk += eq.stats.atk || 0;
        bonusDef += eq.stats.def || 0;
        bonusMov += eq.stats.mov || 0;
      }
    }

    piece.maxHp = (piece._baseMaxHp || piece.maxHp) + bonusHp;
    piece.atk = (piece._baseAtk || piece.atk) + bonusAtk;
    piece.def = (piece._baseDef || piece.def) + bonusDef;
    piece.mov = (piece._baseMov || piece.mov) + bonusMov;

    if (!piece._baseMaxHp) piece._baseMaxHp = piece.maxHp - bonusHp;
    if (!piece._baseAtk) piece._baseAtk = piece.atk - bonusAtk;
    if (!piece._baseDef) piece._baseDef = piece.def - bonusDef;
    if (!piece._baseMov) piece._baseMov = piece.mov - bonusMov;
  }

  applyEffectsToCombatant(combatant, equipmentList) {
    for (const eq of (equipmentList || [])) {
      const effect = eq.specialEffect;
      if (!effect) continue;

      switch (effect.type) {
        case 'critRate':
          combatant.critRate = (combatant.critRate || 0) + effect.value;
          break;
        case 'dodgeChance':
          combatant.dodgeChance = (combatant.dodgeChance || 0) + effect.value;
          break;
        case 'lifeSteal':
          combatant.lifeSteal = (combatant.lifeSteal || 0) + effect.value;
          break;
        case 'armorPen':
          combatant.armorPen = (combatant.armorPen || 0) + effect.value;
          break;
        case 'dmgReduction':
          combatant.dmgReduction = (combatant.dmgReduction || 0) + effect.value;
          break;
        case 'regenPerTurn':
          combatant.regenPerTurn = (combatant.regenPerTurn || 0) + effect.value;
          break;
        case 'shieldOnStart':
          combatant.shield = Math.round((combatant.maxHp || combatant.hp) * effect.value);
          break;
        case 'extraMove':
          combatant.mov = (combatant.mov || 0) + effect.value;
          break;
        case 'accuracy':
          combatant._accuracy = (combatant._accuracy || 0) + effect.value;
          break;
        case 'burnDamage':
          combatant._burnDamageBoost = (combatant._burnDamageBoost || 0) + effect.value;
          break;
        case 'lowHpBonus':
        case 'trueDamage':
        case 'execute':
        case 'backstab':
        case 'silenceOnHit':
        case 'stunChance':
        case 'burnChance':
        case 'freezeChance':
        case 'freezeOnCrit':
        case 'slowOnHit':
        case 'healOnKill':
        case 'fullHealOnKill':
        case 'extraActionOnKill':
        case 'healAllyOnAttack':
        case 'fireAura':
        case 'freezeAura':
        case 'aoeBurn':
        case 'burnAll':
        case 'chainLightning':
        case 'aoeOnCrit':
        case 'dmgReflect':
        case 'firstHitImmunity':
        case 'invincibleShield':
        case 'reviveOnce':
        case 'reviveAllyOnDeath':
        case 'flyMovement':
        case 'giantForm':
        case 'shadowStep':
        case 'taunt':
        case 'invisibility':
        case 'markOnHit':
        case 'fireShield':
        case 'allStatsPct':
        case 'immuneFreeze':
        case 'immuneSlow':
        case 'fireResist':
        case 'frostResist':
        case 'thunderResist':
          combatant._equipEffects = combatant._equipEffects || [];
          combatant._equipEffects.push(effect);
          break;
        default:
          combatant._equipEffects = combatant._equipEffects || [];
          combatant._equipEffects.push(effect);
          break;
      }
    }

    if (equipmentList && equipmentList.length > 0) {
      let hpBonus = 0, atkBonus = 0, defBonus = 0, movBonus = 0;
      for (const eq of equipmentList) {
        if (eq.stats) {
          hpBonus += eq.stats.hp || 0;
          atkBonus += eq.stats.atk || 0;
          defBonus += eq.stats.def || 0;
          movBonus += eq.stats.mov || 0;
        }
        if (eq.specialEffect && eq.specialEffect.type === 'allStatsPct') {
          const pct = eq.specialEffect.value || 0.10;
          combatant.maxHp = Math.round(combatant.maxHp * (1 + pct));
          combatant.atk = Math.round(combatant.atk * (1 + pct));
          combatant.def = Math.round(combatant.def * (1 + pct));
        }
      }
      combatant.maxHp += hpBonus;
      combatant.hp = Math.min(combatant.hp + hpBonus, combatant.maxHp);
      combatant.atk += atkBonus;
      combatant.def += defBonus;
      combatant.mov += movBonus;
    }

    if (combatant._accuracy) {
      combatant._accuracyBonus = combatant._accuracy;
    }
  }

  getEquipmentByType(equipment, type) {
    return (equipment || []).filter(e => e.type === type);
  }

  getEquipmentByRarity(equipment, rarity) {
    return (equipment || []).filter(e => e.rarity === rarity);
  }

  sellEquipment(equipment, userData) {
    const price = Math.round((equipment.price || 50) * 0.4);
    const idx = (userData.equipment || []).findIndex(e => e.instanceId === equipment.instanceId);
    if (idx === -1) return { success: false, reason: '装备不存在' };

    userData.equipment.splice(idx, 1);
    userData.coins = (userData.coins || 0) + price;
    return { success: true, price };
  }

  generateSnatchReward(rankTier) {
    if (Math.random() > 0.3 + rankTier * 0.03) return null;

    const maxRarity = rankTier <= 2 ? 'rare' : rankTier <= 4 ? 'epic' : 'legendary';
    const rarities = ['common', 'rare', 'epic', 'legendary'];
    const rarityIdx = rarities.indexOf(maxRarity);
    const availableRarities = rarities.slice(0, rarityIdx + 1);
    const selectedRarity = availableRarities[Math.floor(Math.random() * availableRarities.length)];

    const { ALL_EQUIPMENT } = require('../data/equipment-data');
    const pool = ALL_EQUIPMENT.filter(e => e.rarity === selectedRarity);
    if (pool.length === 0) return null;

    const eq = pool[Math.floor(Math.random() * pool.length)];
    return {
      instanceId: `snatch_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
      ...eq,
      stats: { ...(eq.stats || {}) },
      specialEffect: eq.specialEffect ? { ...eq.specialEffect } : null
    };
  }

  getOwnedCount(userData) {
    return (userData.equipment || []).length;
  }

  generateAIEquipment(rankTier) {
    const levelCfg = [
      { minRank: 0, maxRank: 3, count: 0, rarity: ['common'] },
      { minRank: 3, maxRank: 5, count: 1, rarity: ['common', 'rare'] },
      { minRank: 5, maxRank: 7, count: 2, rarity: ['rare', 'epic'] },
      { minRank: 7, maxRank: 8, count: 3, rarity: ['epic', 'legendary'] }
    ];

    const cfg = levelCfg.find(l => rankTier >= l.minRank && rankTier <= l.maxRank) || levelCfg[0];
    const equipment = [];

    for (let i = 0; i < cfg.count; i++) {
      const rarity = pickRandom(cfg.rarity);
      const pool = ALL_EQUIPMENT.filter(e => e.rarity === rarity);
      if (pool.length > 0) {
        const eq = pickRandom(pool);
        equipment.push({
          instanceId: `ai_eq_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
          ...eq,
          stats: { ...(eq.stats || {}) },
          specialEffect: eq.specialEffect ? { ...eq.specialEffect } : null
        });
      }
    }

    return equipment;
  }
}

module.exports = EquipmentCore;
