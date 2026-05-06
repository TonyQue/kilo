const { PIECES_BY_ID, RACE_PIECES } = require('../data/pieces-data');
const { SKILLS_DATA } = require('../data/skills-data');
const { RACE_TALENTS } = require('../utils/constants');
const { PIECE } = require('../utils/constants');
const { randomInt, pickRandom, shuffleArray } = require('../utils/array-utils');

class PieceCore {
  constructor() {
    this.pieces = [];
  }

  createPlayerPiece(pieceId, level = 1) {
    const template = PIECES_BY_ID[pieceId];
    if (!template) return null;

    const stats = this.calculateStats(template, level);
    return {
      instanceId: `piece_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
      templateId: pieceId,
      name: template.name,
      race: template.race,
      rarity: template.rarity,
      attackType: template.attackType,
      level: level,
      exp: 0,
      hp: stats.hp,
      maxHp: stats.hp,
      atk: stats.atk,
      def: stats.def,
      mov: stats.mov,
      attackRange: template.attackRange || 1,
      desc: template.desc,
      lives: PIECE.MAX_LIVES,
      skills: [],
      talent: RACE_TALENTS[template.race],
      equipment: [],
      inHallOfFame: false,
      battlesPlayed: 0,
      totalDamage: 0,
      totalKills: 0
    };
  }

  calculateStats(template, level) {
    const base = {
      hp: template.hp || 80,
      atk: template.atk || 15,
      def: template.def || 5,
      mov: template.mov || 2
    };

    if (level <= 1) return base;

    const multiplier = Math.pow(1 + PIECE.STATS_PER_LVL.hp, level - 1);
    return {
      hp: Math.round(base.hp * multiplier),
      atk: Math.round(base.atk * Math.pow(1 + PIECE.STATS_PER_LVL.atk, level - 1)),
      def: Math.round(base.def * Math.pow(1 + PIECE.STATS_PER_LVL.def, level - 1)),
      mov: base.mov
    };
  }

  addExp(piece, expGained) {
    piece.exp += expGained;
    const thresholds = PIECE.EXP_THRESHOLDS;
    let leveledUp = false;

    while (piece.level < PIECE.MAX_LEVEL && piece.exp >= thresholds[piece.level]) {
      piece.exp -= thresholds[piece.level];
      piece.level++;
      this.applyLevelUp(piece);
      leveledUp = true;
    }

    if (piece.level >= PIECE.MAX_LEVEL) {
      piece.exp = 0;
    }

    return leveledUp;
  }

  applyLevelUp(piece) {
    const template = PIECES_BY_ID[piece.templateId];
    if (!template) return;

    const newStats = this.calculateStats(template, piece.level);
    const oldMaxHp = piece.maxHp;
    piece.maxHp = newStats.hp;
    piece.atk = newStats.atk;
    piece.def = newStats.def;

    const hpDiff = piece.maxHp - oldMaxHp;
    if (hpDiff > 0) {
      piece.hp = Math.min(piece.hp + hpDiff, piece.maxHp);
    }
  }

  gainSkillOnLevelUp(piece) {
    const raceSkills = SKILLS_DATA[piece.race] || [];
    const universalSkills = SKILLS_DATA.universal || [];
    const allSkills = [...universalSkills, ...raceSkills];
    const learnedIds = new Set(piece.skills.map(s => s.id));
    const available = allSkills.filter(s => !learnedIds.has(s.id));

    if (available.length === 0) return null;

    return pickRandom(available);
  }

  getSkillOptions(piece, count = 3) {
    const raceSkills = SKILLS_DATA[piece.race] || [];
    const universalSkills = SKILLS_DATA.universal || [];
    const allSkills = [...universalSkills, ...raceSkills];
    const learnedIds = new Set(piece.skills.map(s => s.id));
    const available = allSkills.filter(s => !learnedIds.has(s.id));

    if (available.length <= count) return available;

    return shuffleArray(available).slice(0, count);
  }

  learnSkill(piece, skill) {
    piece.skills.push({ ...skill });
  }

  loseLife(piece) {
    piece.lives--;
    if (piece.lives <= 0) {
      piece.inHallOfFame = true;
    }
    return piece.lives;
  }

  reviveWithSoulStone(piece) {
    if (!piece.inHallOfFame) return false;
    piece.lives = PIECE.MAX_LIVES;
    piece.inHallOfFame = false;
    piece.hp = piece.maxHp;
    return true;
  }

  getHallOfFame(pieces) {
    return pieces.filter(p => p.inHallOfFame);
  }

  getAlivePieces(pieces) {
    return pieces.filter(p => !p.inHallOfFame && p.lives > 0);
  }

  calcBattleExp(roundsSurvived, isVictory) {
    let exp = roundsSurvived * PIECE.EXP_PER_SURVIVED_ROUND;
    if (isVictory) exp += PIECE.EXP_WIN_BONUS;
    return exp;
  }

  getMaxLevel() { return PIECE.MAX_LEVEL; }
  getMaxLives() { return PIECE.MAX_LIVES; }
}

module.exports = PieceCore;
