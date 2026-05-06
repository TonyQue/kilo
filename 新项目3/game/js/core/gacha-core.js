const { PIECES_DATA, RACE_PIECES } = require('../data/pieces-data');
const { RACES, GACHA, RARITY } = require('../utils/constants');
const { RARITY_ORDER } = require('../utils/constants');
const { randomInt, pickRandom, shuffleArray } = require('../utils/array-utils');

class GachaCore {
  constructor() {
    this.themeRaces = Object.values(RACES);
    this.currentThemeIndex = 0;
  }

  getCurrentTheme() {
    return this.themeRaces[this.currentThemeIndex];
  }

  setThemeByDate(timestamp) {
    const weeksSinceEpoch = Math.floor(timestamp / (7 * 24 * 60 * 60 * 1000));
    this.currentThemeIndex = weeksSinceEpoch % this.themeRaces.length;
    return this.getCurrentTheme();
  }

  getThemeFromStorage(storage) {
    if (storage.currentRaceTheme) {
      const raceIdx = this.themeRaces.indexOf(storage.currentRaceTheme);
      if (raceIdx >= 0) this.currentThemeIndex = raceIdx;
    }
    if (storage.themeUpdateTime) {
      const weeksSinceUpdate = Math.floor((Date.now() - storage.themeUpdateTime) / (7 * 24 * 60 * 60 * 1000));
      if (weeksSinceUpdate > 0) {
        this.currentThemeIndex = (this.currentThemeIndex + weeksSinceUpdate) % this.themeRaces.length;
      }
    }
    return this.getCurrentTheme();
  }

  rollRarity(isFreePool) {
    const probTable = isFreePool ? GACHA.FREE_POOL_PROB : GACHA.PAID_POOL_PROB;
    const roll = Math.random();
    let cumulative = 0;
    for (const [rarity, prob] of Object.entries(probTable)) {
      cumulative += prob;
      if (roll < cumulative) return rarity;
    }
    return RARITY.COMMON;
  }

  rollPiece(rarity, isFreePool) {
    if (isFreePool) {
      const theme = this.getCurrentTheme();
      const pool = (RACE_PIECES[theme] || []);
      const filtered = pool.filter(p => p.rarity === rarity);
      if (filtered.length === 0) {
        const fallback = pool.filter(p => p.rarity === RARITY.COMMON);
        return pickRandom(fallback.length > 0 ? fallback : PIECES_DATA);
      }
      return pickRandom(filtered);
    }

    const pool = PIECES_DATA.filter(p => p.rarity === rarity);
    if (pool.length === 0) {
      return pickRandom(PIECES_DATA);
    }
    return pickRandom(pool);
  }

  checkPity(race, pullsCount, isFreePool, totalPulls) {
    if (isFreePool) {
      if (pullsCount >= GACHA.PITY_FREE) {
        const racePool = RACE_PIECES[race] || [];
        const epics = racePool.filter(p => p.rarity === RARITY.EPIC || p.rarity === RARITY.LEGENDARY);
        if (epics.length > 0) return pickRandom(epics);
        return pickRandom(racePool);
      }
    } else {
      if (totalPulls >= GACHA.PITY_PAID_LEGENDARY) {
        const legendaries = PIECES_DATA.filter(p => p.rarity === RARITY.LEGENDARY);
        if (legendaries.length > 0) return pickRandom(legendaries);
      }
    }
    return null;
  }

  pull(isFreePool, userData) {
    const race = this.getCurrentTheme();
    const pullsCount = userData.gachaPulls?.[race] || 0;
    const totalPulls = Object.values(userData.gachaPulls || {}).reduce((a, b) => a + b, 0);

    const pityPiece = this.checkPity(race, pullsCount, isFreePool, totalPulls);
    let rarity;
    let piece;

    if (pityPiece) {
      piece = pityPiece;
      rarity = piece.rarity;
      if (isFreePool) {
        userData.gachaPulls[race] = 0;
      } else {
        for (const r of Object.keys(userData.gachaPulls || {})) {
          userData.gachaPulls[r] = 0;
        }
      }
    } else {
      rarity = this.rollRarity(isFreePool);
      piece = this.rollPiece(rarity, isFreePool);
      if (isFreePool) {
        userData.gachaPulls[race] = (userData.gachaPulls[race] || 0) + 1;
      }
    }

    userData.gachaCoins -= isFreePool ? GACHA.FREE_POOL_PRICE : GACHA.PAID_POOL_PRICE;

    return {
      piece: piece,
      rarity: rarity,
      isPity: !!pityPiece,
      isDuplicate: false
    };
  }

  canPull(isFreePool, userData) {
    const cost = isFreePool ? GACHA.FREE_POOL_PRICE : GACHA.PAID_POOL_PRICE;
    return userData.gachaCoins >= cost;
  }

  checkDuplicate(pieceId, ownedPieces) {
    return ownedPieces.some(p => p.templateId === pieceId);
  }

  handleDuplicate(piece, ownedPieces) {
    const rarityOrder = { common: 0, rare: 1, epic: 2, legendary: 3 };
    const shardRarity = rarityOrder[piece.rarity] || 0;

    return {
      shardType: piece.rarity,
      shardCount: 1
    };
  }

  synthesizeShards(shards, rarity, count = GACHA.SHARDS_PER_SYNTHESIS) {
    if (shards[rarity] < count) return null;

    shards[rarity] -= count;

    const pool = PIECES_DATA.filter(p => p.rarity === rarity);
    return pickRandom(pool);
  }

  createInitialPieces() {
    const races = shuffleArray(Object.values(RACES));
    const selected = races.slice(0, 3);
    const initialPieces = [];

    for (const race of selected) {
      const commonPieces = (RACE_PIECES[race] || []).filter(p => p.rarity === RARITY.COMMON);
      if (commonPieces.length > 0) {
        initialPieces.push(commonPieces[0]);
      }
    }

    return initialPieces;
  }

  getAvailableRaces(isFreePool) {
    if (isFreePool) {
      return [this.getCurrentTheme()];
    }
    return Object.values(RACES);
  }
}

module.exports = GachaCore;
