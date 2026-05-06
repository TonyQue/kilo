const RACES = {
  FIRE: 'fire',
  FROST: 'frost',
  STORM: 'storm',
  STONE: 'stone',
  NATURE: 'nature',
  SHADOW: 'shadow'
};

const RACE_NAMES = {
  fire: '烈焰族',
  frost: '寒霜族',
  storm: '风暴族',
  stone: '磐石族',
  nature: '翠林族',
  shadow: '暗影族'
};

const RACE_SYMBOLS = {
  fire: '🔥',
  frost: '❄️',
  storm: '⚡',
  stone: '🪨',
  nature: '🌿',
  shadow: '🌑'
};

const RARITY = {
  COMMON: 'common',
  RARE: 'rare',
  EPIC: 'epic',
  LEGENDARY: 'legendary'
};

const RARITY_NAMES = {
  common: '普通',
  rare: '稀有',
  epic: '史诗',
  legendary: '传说'
};

const RARITY_ORDER = {
  common: 0,
  rare: 1,
  epic: 2,
  legendary: 3
};

const RARITY_COLORS = {
  common: '#9d9d9d',
  rare: '#4a90d9',
  epic: '#9b59b6',
  legendary: '#f39c12'
};

const RARITY_LEVEL_RANGES = {
  common: { hp: [80, 100], atk: [15, 22], def: [5, 12], mov: [2, 3] },
  rare: { hp: [100, 120], atk: [22, 30], def: [12, 18], mov: [2, 3] },
  epic: { hp: [120, 140], atk: [30, 38], def: [18, 22], mov: [3, 3] },
  legendary: { hp: [140, 160], atk: [38, 45], def: [22, 28], mov: [3, 4] }
};

const ATTACK_TYPES = {
  MELEE: 'melee',
  RANGED: 'ranged'
};

const RACE_RANGES = {
  fire: { melee: 4, ranged: 2 },
  frost: { melee: 4, ranged: 2 },
  storm: { melee: 3, ranged: 3 },
  stone: { melee: 4, ranged: 2 },
  nature: { melee: 3, ranged: 3 },
  shadow: { melee: 5, ranged: 1 }
};

const GACHA = {
  FREE_POOL_PRICE: 10,
  PAID_POOL_PRICE: 20,
  FREE_POOL_PROB: { common: 0.60, rare: 0.30, epic: 0.08, legendary: 0.02 },
  PAID_POOL_PROB: { common: 0.50, rare: 0.35, epic: 0.12, legendary: 0.03 },
  PITY_FREE: 50,
  PITY_PAID_LEGENDARY: 100,
  SHARDS_PER_SYNTHESIS: 3,
  MAX_STORAGE: 100,
  WEEKLY_ROTATION_DAY: 1,
  WEEKLY_ROTATION_HOUR: 0
};

const PIECE = {
  MAX_LEVEL: 10,
  MAX_LIVES: 3,
  EXP_PER_SURVIVED_ROUND: 5,
  EXP_WIN_BONUS: 15,
  LEVEL_STATS_MULTIPLIER: 0.10,
  EXP_THRESHOLDS: [0, 10, 25, 45, 70, 100, 135, 175, 220, 9999],
  STATS_PER_LVL: { hp: 1.10, atk: 1.10, def: 1.10, mov: 1.00 }
};

const RACE_TALENTS = {
  fire: {
    name: '炽焰爆发',
    desc: '攻击附带10%当前生命值伤害，最高不超过攻击力×2',
    icon: '🔥'
  },
  frost: {
    name: '冰封护盾',
    desc: '每场战斗首次受到致命伤害时，免疫并冻结攻击者1回合',
    icon: '❄️'
  },
  storm: {
    name: '雷霆追击',
    desc: '击杀敌方棋子后，立刻对最近敌人追加一次普攻(伤害50%)',
    icon: '⚡'
  },
  stone: {
    name: '大地庇护',
    desc: '战斗开始时获得[最大生命×30%]的护盾，护盾存在时不受控制效果',
    icon: '🪨'
  },
  nature: {
    name: '自然复苏',
    desc: '己方棋子死亡时，有30%概率立即复活并恢复30%生命',
    icon: '🌿'
  },
  shadow: {
    name: '暗影突袭',
    desc: '攻击未注意到自己的敌人时，必定暴击且伤害+50%',
    icon: '🌑'
  }
};

const RACE_COUNTERS = {
  fire: { frost: 1.25, stone: 0.85 },
  frost: { storm: 1.25, fire: 0.85 },
  storm: { shadow: 1.25, frost: 0.85 },
  shadow: { stone: 1.25, storm: 0.85 },
  stone: { fire: 1.25, shadow: 0.85 },
  nature: { stone: 0.85, nature: 1.25 }
};

const BATTLE = {
  MAX_ROUNDS: 10,
  DEBUFF_START_ROUND: 6,
  PLAYER_SLOTS: 5,
  DEPLOY_COUNT: 3,
  MAP_SIZES: {
    small: { width: 6, height: 6 },
    medium: { width: 8, height: 8 },
    large: { width: 10, height: 10 }
  },
  TERRAINS: ['open', 'canyon', 'mountain', 'forest', 'ruins']
};

const AI_PRESETS = [
  {
    id: 'aggressive', name: '冲锋流', desc: '激进进攻',
    target: 'highestThreat', movement: 'charge', skillUse: 'immediate', tendency: 'focusFire'
  },
  {
    id: 'defensive', name: '苟活流', desc: '保守防守',
    target: 'nearest', movement: 'retreat', skillUse: 'critical', tendency: 'harvest'
  },
  {
    id: 'balanced', name: '平衡型', desc: '稳扎稳打',
    target: 'weakest', movement: 'holdPosition', skillUse: 'opportunity', tendency: 'spread'
  },
  {
    id: 'counter', name: '针对流', desc: '克制打法',
    target: 'countered', movement: 'charge', skillUse: 'critical', tendency: 'focusFire'
  }
];

const TARGET_STRATEGIES = {
  weakest: { name: '血量最少', desc: '优先攻击血量最低的敌人' },
  highestThreat: { name: '威胁最高', desc: '优先攻击攻击力最高的敌人' },
  squishy: { name: '脆皮优先', desc: '优先攻击防御力最低的敌人' },
  countered: { name: '被克制', desc: '优先攻击被己方克制的敌人' },
  nearest: { name: '距离最近', desc: '优先攻击最近的敌人' }
};

const MOVEMENT_STRATEGIES = {
  charge: { name: '冲锋陷阵', desc: '向敌方棋子移动' },
  protect: { name: '守护队友', desc: '靠近血量最低的友方棋子' },
  holdPosition: { name: '占据要点', desc: '向地图中央或战略位置移动' },
  retreat: { name: '拉开距离', desc: '向远离敌人的方向移动' }
};

const SKILL_STRATEGIES = {
  immediate: { name: '速战速决', desc: '有技能就立即释放' },
  critical: { name: '关键时刻', desc: '只在敌人血量<50%时释放' },
  comeback: { name: '留作翻盘', desc: '保留大招，只在危机时释放' }
};

const ATTACK_TENDENCIES = {
  focusFire: { name: '集火目标', desc: '同一目标攻击到底' },
  spread: { name: '雨露均沾', desc: '尽量攻击不同目标' },
  harvest: { name: '收割残血', desc: '只攻击能击杀的目标' }
};

const TERRAIN_DEBUFFS = {
  open: { desc: '无', effect: null },
  canyon: { desc: '每回合两端随机崩塌1格，踩入扣15%生命', effect: 'collapse' },
  mountain: { desc: '雷电随机劈中1格，造成20%最大生命伤害', effect: 'lightning' },
  forest: { desc: '迷雾扩散，远程命中率-30%', effect: 'fog' },
  ruins: { desc: '每回合随机引爆1处残骸，造成25%最大生命伤害', effect: 'explosion' }
};

const MAP_SYMBOLS = {
  empty: '·',
  obstacle: '█',
  stone: '◉',
  grass: '♣',
  spawnPlayer: '▓',
  spawnEnemy: '▓',
  fire: '火',
  ice: '冰',
  lightning: '⚡',
  explosive: '💥'
};

const DAMAGE_FORMULA = {
  DEFENSE_REDUCTION_CAP: 0.80,
  COUNTER_BONUS: 1.25,
  COUNTER_PENALTY: 0.85,
  CRIT_MULTIPLIER: 2.0,
  BASE_CRIT_RATE: 0.05,
  BASE_DODGE_RATE: 0,
  BURN_DMG_PER_TURN: 0.05,
  BURN_DURATION: 2,
  LIFESTEAL_RATE: 0.15
};

const AI_LEVELS = [
  { name: '简单', minRank: 0, maxRank: 3, pieceLevelMin: 1, pieceLevelMax: 1, equips: 0, equipRarity: 'none' },
  { name: '普通', minRank: 3, maxRank: 5, pieceLevelMin: 2, pieceLevelMax: 3, equips: 1, equipRarity: 'common' },
  { name: '困难', minRank: 5, maxRank: 7, pieceLevelMin: 3, pieceLevelMax: 5, equips: 2, equipRarity: 'rare' },
  { name: '大师', minRank: 7, maxRank: 8, pieceLevelMin: 5, pieceLevelMax: 7, equips: 3, equipRarity: 'epic' }
];

const RANK_TIERS = [
  { name: '青铜', minScore: 0, title: '新兵' },
  { name: '白银', minScore: 400, title: '老兵' },
  { name: '黄金', minScore: 1000, title: '精英' },
  { name: '钻石', minScore: 2000, title: '大师' },
  { name: '大师', minScore: 3500, title: '宗师' },
  { name: '宗师', minScore: 5000, title: '传奇' },
  { name: '王者', minScore: 6500, title: '霸主' },
  { name: '帝皇', minScore: 8000, title: '帝王' }
];

const DEFAULT_USER_DATA = {
  openid: '',
  coins: 100,
  gachaCoins: 5,
  soulStones: 0,
  rankScore: 0,
  rankTier: 0,
  totalBattles: 0,
  wins: 0,
  consecutiveWins: 0,
  consecutiveLosses: 0,
  pieces: [],
  equipment: [],
  shards: { common: 0, rare: 0, epic: 0, legendary: 0 },
  gachaPulls: { fire: 0, frost: 0, storm: 0, stone: 0, nature: 0, shadow: 0 },
  currentRaceTheme: null,
  themeUpdateTime: 0,
  dailyTasks: [],
  weeklyTasks: [],
  achievements: [],
  battleHistory: [],
  firstLogin: true,
  _lastSyncTime: 0
};

const CLOUD_ENV = 'cloudbase-d5gctly6n0a3c2c15';

module.exports = {
  RACES, RACE_NAMES, RACE_SYMBOLS,
  RARITY, RARITY_NAMES, RARITY_ORDER, RARITY_COLORS, RARITY_LEVEL_RANGES,
  ATTACK_TYPES, RACE_RANGES,
  GACHA, PIECE, RACE_TALENTS, RACE_COUNTERS,
  BATTLE, RANK_TIERS,
  DEFAULT_USER_DATA, CLOUD_ENV,
  AI_PRESETS, TARGET_STRATEGIES, MOVEMENT_STRATEGIES,
  SKILL_STRATEGIES, ATTACK_TENDENCIES,
  TERRAIN_DEBUFFS, MAP_SYMBOLS, DAMAGE_FORMULA, AI_LEVELS
};
