const Renderer = require('./ui/renderer');
const MainMenuUI = require('./ui/main-menu');
const GachaUI = require('./ui/gacha-ui');
const BattlePrepUI = require('./ui/battle-prep');
const BattleViewUI = require('./ui/battle-view');
const BattleResultUI = require('./ui/battle-result');
const TaskUI = require('./ui/task-ui');
const RankUI = require('./ui/rank-ui');
const SettingsUI = require('./ui/settings-ui');
const EquipmentUI = require('./ui/equipment-ui');
const PieceCore = require('./core/piece-core');
const GachaCore = require('./core/gacha-core');
const BattleCore = require('./core/battle-core');
const EquipmentCore = require('./core/equipment-core');
const RankSystem = require('./systems/rank-system');
const TaskSystem = require('./systems/task-system');
const SeasonSystem = require('./systems/season-system');
const MatchSystem = require('./systems/match-system');
const CloudAPI = require('./network/cloud-api');
const { DEFAULT_USER_DATA, CLOUD_ENV } = require('./utils/constants');
const { RACES } = require('./utils/constants');

const App = {
  renderer: null,
  pieceCore: null,
  gachaCore: null,
  battleCore: null,
  equipmentCore: null,
  rankSystem: null,
  taskSystem: null,
  seasonSystem: null,
  matchSystem: null,

  ui: {},
  userData: null,
  ownedPieces: [],
  currentUI: 'main',
  currentBattle: null,
  currentBattleState: null,

  tournament: null,

  init() {
    try {
      console.log('[App] step 1/8: 创建Renderer');
      this.renderer = new Renderer();
      console.log('[App] step 2/8: 初始化Renderer');
      this.renderer.init();
    } catch (e) {
      console.error('[App] Renderer初始化失败:', e);
      throw e;
    }

    try {
      console.log('[App] step 3/8: 创建核心模块');
      this.pieceCore = new PieceCore();
      this.gachaCore = new GachaCore();
      this.battleCore = new BattleCore();
      this.equipmentCore = new EquipmentCore();
      this.rankSystem = new RankSystem();
      this.taskSystem = new TaskSystem();
      this.seasonSystem = new SeasonSystem();
      this.matchSystem = new MatchSystem();
    } catch (e) {
      console.error('[App] 核心模块创建失败:', e);
      throw e;
    }

    try {
      console.log('[App] step 4/8: 初始化云API');
      CloudAPI.init();
    } catch (e) {
      console.warn('[App] 云API初始化失败(非致命):', e);
    }

    try {
      console.log('[App] step 5/8: 加载用户数据');
      this.loadUserData();
    } catch (e) {
      console.error('[App] 加载用户数据失败:', e);
      throw e;
    }

    try {
      console.log('[App] step 6/8: 初始化UI');
      this.initializeUI();
    } catch (e) {
      console.error('[App] UI初始化失败:', e);
      throw e;
    }

    try {
      console.log('[App] step 7/8: 显示主菜单');
      this.showMainMenu();
    } catch (e) {
      console.error('[App] 显示主菜单失败:', e);
      throw e;
    }

    try {
      console.log('[App] step 8/8: 绑定输入');
      this.bindInput();
    } catch (e) {
      console.warn('[App] 绑定输入失败(非致命):', e);
    }

    console.log('[App] 初始化全部完成');
  },

  loadUserData() {
    let saved = null;
    try {
      if (typeof wx !== 'undefined') {
        const raw = wx.getStorageSync(CloudAPI.STORAGE_KEY_USER);
        if (raw) saved = JSON.parse(raw);
      }
    } catch (e) {
      console.warn('[App] 读取存档失败:', e);
    }

    if (saved && saved.pieces) {
      this.userData = saved;
      this.ownedPieces = (saved.pieces || []).map(p => ({
        ...p,
        skills: p.skills || [],
        equipment: p.equipment || []
      }));
      this.gachaCore.getThemeFromStorage(saved);
    } else {
      this.userData = JSON.parse(JSON.stringify(DEFAULT_USER_DATA));
      this.ownedPieces = [];
      this.initNewUser();
    }

    this.userData.rankTitle = this.rankSystem.getRankTitle(this.userData.rankScore);
    if (!this.userData._lastSyncTime) this.userData._lastSyncTime = 0;

    this.taskSystem.init(this.userData);
    this.taskSystem.onProgress((task) => {
      console.log('[Task] 任务完成:', task.name);
    });

    this.syncFromCloud();
  },

  initNewUser() {
    const initialPiecesData = this.gachaCore.createInitialPieces();
    for (const template of initialPiecesData) {
      const piece = this.pieceCore.createPlayerPiece(template.id);
      if (piece) {
        this.ownedPieces.push(piece);
      }
    }
    this.userData.pieces = this.ownedPieces;
    this.userData.gachaCoins = DEFAULT_USER_DATA.gachaCoins;
    this.userData.coins = DEFAULT_USER_DATA.coins;
    this.userData.soulStones = 0;
    this.userData.firstLogin = false;

    this.gachaCore.setThemeByDate(Date.now());
    this.userData.currentRaceTheme = this.gachaCore.getCurrentTheme();
    this.userData.themeUpdateTime = Date.now();
  },

  async syncFromCloud() {
    if (!CloudAPI.isOnline()) return;
    try {
      const res = await CloudAPI.login();
      if (res && res.success && !res.isNewUser) {
        const cloudTime = res.syncedAt || 0;
        if (cloudTime > (this.userData._lastSyncTime || 0)) {
          if (res.userData) {
            for (const key of ['rankScore', 'totalBattles', 'wins', 'coins', 'gachaCoins', 'soulStones']) {
              if (res.userData[key] !== undefined) {
                this.userData[key] = res.userData[key];
              }
            }
            this.userData.rankTitle = this.rankSystem.getRankTitle(this.userData.rankScore);
          }
          if (res.pieces && res.pieces.length > 0) {
            const localMap = {};
            for (const p of this.ownedPieces) localMap[p.instanceId] = true;
            for (const cp of res.pieces) {
              if (!localMap[cp.instanceId]) {
                this.ownedPieces.push(cp);
              }
            }
            this.userData.pieces = this.ownedPieces;
          }
          this.userData._lastSyncTime = cloudTime;
          this.saveUserDataLocal();
        }
      }
    } catch (e) {
      console.warn('[App] 云端同步失败(离线模式继续):', e);
    }
  },

  async syncAfterBattle(battle) {
    const piecesState = this.ownedPieces.map(p => ({
      instanceId: p.instanceId,
      templateId: p.templateId,
      name: p.name, race: p.race, rarity: p.rarity,
      level: p.level, exp: p.exp,
      hp: p.hp, maxHp: p.maxHp,
      atk: p.atk, def: p.def,
      lives: p.lives,
      inHallOfFame: p.inHallOfFame || false,
      skills: p.skills || [],
      equipment: p.equipment || [],
      battlesPlayed: p.battlesPlayed || 0,
      totalDamage: p.totalDamage || 0,
      totalKills: p.totalKills || 0
    }));

    const playerDmg = battle.playerUnits.reduce((s, u) => s + (u.totalDamage || 0), 0);
    const playerKills = battle.playerUnits.reduce((s, u) => s + (u.kills || 0), 0);
    const playerAliveCount = battle.playerUnits.filter(u => u.alive).length;

    await CloudAPI.reportBattleResult({
      isWin: battle.result === 'win',
      rounds: battle.round,
      damageDealt: playerDmg,
      damageTaken: 0,
      kills: playerKills,
      piecesState: piecesState,
      currentScore: this.userData.rankScore
    });

    CloudAPI.flush();
    this.userData._lastSyncTime = Date.now();
  },

  saveUserDataLocal() {
    const state = this.taskSystem.getSerializableState();
    const dataToSave = {
      ...this.userData,
      pieces: this.ownedPieces,
      dailyTasks: state.dailyTasks,
      weeklyTasks: state.weeklyTasks,
      achievements: state.achievements,
      _lastDailyReset: this.taskSystem._lastDailyReset,
      _lastWeeklyReset: this.taskSystem._lastWeeklyReset
    };
    CloudAPI.setStorageSafe(CloudAPI.STORAGE_KEY_USER, JSON.stringify(dataToSave));
  },

  saveUserData() {
    this.saveUserDataLocal();

    if (!CloudAPI.isOnline()) return;

    const excludedFields = ['pieces', 'rankTitle', '_lastSyncTime', 'firstLogin', 'battleHistory'];
    const changedFields = {};
    for (const key of Object.keys(this.userData)) {
      if (excludedFields.includes(key)) continue;
      if (key === 'gachaPulls' || key === 'shards' || key === 'dailyTasks' || key === 'weeklyTasks') {
        if (this.userData[key]) changedFields[key] = this.userData[key];
      } else if (typeof this.userData[key] !== 'object') {
        changedFields[key] = this.userData[key];
      }
    }

    CloudAPI.saveUserDataIncremental(changedFields, this.ownedPieces);
  },

  initializeUI() {
    this.ui = {
      mainMenu: new MainMenuUI(this.renderer, {
        startBattle: () => this.startBattle(),
        openGacha: () => this.showGacha(),
        openPieces: () => this.showPieces(),
        openTasks: () => this.showTasks(),
        openRanking: () => this.showRanking(),
        openEquipment: () => this.showEquipment()
      }),
      gacha: new GachaUI(this.renderer, {
        back: () => this.showMainMenu(),
        freePull: () => this.doFreePull(),
        paidPull: () => this.doPaidPull(),
        collection: () => this.showGachaCollection(),
        pullAgain: () => this.doFreePull(),
        backToGacha: () => this.showGacha()
      }),
      battlePrep: new BattlePrepUI(this.renderer, {
        back: () => this.showMainMenu(),
        startBattle: (indices) => this.doBattle(indices)
      }),
      battleView: new BattleViewUI(this.renderer, {
        skip: () => {
          if (this.ui.battleView.animationTimer) {
            clearTimeout(this.ui.battleView.animationTimer);
            this.ui.battleView.animationTimer = null;
          }
          this.ui.battleView.isAnimating = false;
          this.finishBattle();
        }
      }),
      battleResult: new BattleResultUI(this.renderer, {
        playAgain: () => this.startBattle(),
        backToMain: () => this.showMainMenu(),
        showDetail: () => this.showBattleDetail(),
        back: () => this.showBattleResult(),
        nextRound: () => this.nextRound()
      }),
      task: new TaskUI(this.renderer, {
        back: () => this.showMainMenu()
      }),
      rank: new RankUI(this.renderer, {
        back: () => this.showMainMenu(),
        fetchRanking: () => CloudAPI.getRanking()
      }),
      settings: new SettingsUI(this.renderer),
      equipment: new EquipmentUI(this.renderer, {
        back: () => this.showMainMenu(),
        refresh: () => this.showEquipment(),
        onBuy: () => { this.saveUserData(); this.showEquipment(); },
        onSell: () => { this.saveUserData(); this.showEquipment(); },
        onEquip: () => { this.saveUserData(); this.showEquipment(); }
      })
    };
  },

  showMainMenu() {
    this.currentUI = 'main';
    this.ui.mainMenu.draw(this.userData);
    this.renderer.setTapHandler((x, y) => {
      this.ui.mainMenu.handleTap(x, y);
    });
  },

  showGacha() {
    this.currentUI = 'gacha';
    this.ui.gacha.screen = 'main';
    this.ui.gacha.draw(this.gachaCore, this.userData, this.ownedPieces);
    this.renderer.setTapHandler((x, y) => {
      this.ui.gacha.handleTap(x, y);
    });
  },

  doFreePull() {
    if (!this.gachaCore.canPull(true, this.userData)) {
      console.log('[App] 扭蛋币不足!');
      return;
    }
    const result = this.gachaCore.pull(true, this.userData);
    this.handlePullResult(result);
  },

  doPaidPull() {
    if (!this.gachaCore.canPull(false, this.userData)) {
      console.log('[App] 扭蛋币不足!');
      return;
    }
    const result = this.gachaCore.pull(false, this.userData);
    this.handlePullResult(result);
  },

  handlePullResult(result) {
    const pieceTemplate = result.piece;
    const isDuplicate = this.gachaCore.checkDuplicate(pieceTemplate.id, this.ownedPieces);

    if (isDuplicate) {
      if (!this.userData.shards) this.userData.shards = { common: 0, rare: 0, epic: 0, legendary: 0 };
      this.userData.shards[pieceTemplate.rarity] = (this.userData.shards[pieceTemplate.rarity] || 0) + 1;
    } else {
      const newPiece = this.pieceCore.createPlayerPiece(pieceTemplate.id);
      if (newPiece) {
        this.ownedPieces.push(newPiece);
        this.userData.pieces = this.ownedPieces;
      }
    }

    const totalPulls = (this.userData.gachaPulls?.fire || 0) + (this.userData.gachaPulls?.frost || 0) +
      (this.userData.gachaPulls?.storm || 0) + (this.userData.gachaPulls?.stone || 0) +
      (this.userData.gachaPulls?.nature || 0) + (this.userData.gachaPulls?.shadow || 0);
    this.taskSystem.checkGachaRelated(totalPulls, pieceTemplate.rarity === 'legendary');

    this.saveUserData();

    this.ui.gacha.startPullAnimation(() => {
      this.ui.gacha.showResult({ ...pieceTemplate, isDuplicate });
      this.ui.gacha.draw(this.gachaCore, this.userData, this.ownedPieces);
      this.renderer.setTapHandler((x, y) => { this.ui.gacha.handleTap(x, y); });
    });

    this.ui.gacha.draw(this.gachaCore, this.userData, this.ownedPieces);
  },

  showPieces() {
    this.currentUI = 'gacha';
    this.ui.gacha.collectionFilter = 'all';
    this.ui.gacha.screen = 'collection';
    this.ui.gacha.draw(this.gachaCore, this.userData, this.ownedPieces);
    this.renderer.setTapHandler((x, y) => { this.ui.gacha.handleTap(x, y); });
  },

  showGachaCollection() {
    this.ui.gacha.collectionFilter = 'all';
    this.ui.gacha.screen = 'collection';
    this.ui.gacha.draw(this.gachaCore, this.userData, this.ownedPieces);
    this.renderer.setTapHandler((x, y) => { this.ui.gacha.handleTap(x, y); });
  },

  showTasks() {
    this.currentUI = 'task';
    this.ui.task.draw(this.taskSystem, this.userData);
    this.renderer.setTapHandler((x, y) => { this.ui.task.handleTap(x, y); });
  },

  showRanking() {
    this.currentUI = 'rank';
    CloudAPI.getRanking().then(data => {
      this.ui.rank.draw(this.userData, data, this.rankSystem);
      this.renderer.setTapHandler((x, y) => { this.ui.rank.handleTap(x, y); });
    }).catch(() => {
      this.ui.rank.draw(this.userData, null, this.rankSystem);
      this.renderer.setTapHandler((x, y) => { this.ui.rank.handleTap(x, y); });
    });
  },

  showEquipment() {
    this.currentUI = 'equipment';
    this.ui.equipment.draw(this.equipmentCore, this.userData, this.ownedPieces);
    this.renderer.setTapHandler((x, y) => { this.ui.equipment.handleTap(x, y); });
  },

  startBattle() {
    this.tournament = {
      active: true,
      round: 0,
      maxRounds: 10,
      wins: 0,
      mapSize: ['small', 'medium', 'large'][Math.floor(Math.random() * 3)]
    };
    this.ui.battlePrep.reset();
    this.currentUI = 'battlePrep';

    const tempBattle = this.battleCore.createBattle([], this.userData.rankTier, this.tournament.mapSize);

    this.ui.battlePrep.draw(this.ownedPieces, tempBattle, this.tournament);
    this.renderer.setTapHandler((x, y) => {
      this.ui.battlePrep.handleTap(x, y);
    });
  },

  doBattle(selectedIndices) {
    const alivePieces = this.ownedPieces.filter(p => !p.inHallOfFame && p.lives > 0);
    const selected = selectedIndices.map(i => alivePieces[i]).filter(Boolean);

    if (selected.length !== 3) return;

    this.tournament.round++;
    this.tournament.selectedIndices = selectedIndices;
    const mapSize = ['small', 'medium', 'large'][Math.floor(Math.random() * 3)];
    const tier = this.rankSystem.getTier(this.userData.rankScore);

    this.currentBattle = this.battleCore.createBattle(selected, tier.index, mapSize);
    this.currentBattleState = this.currentBattle;

    this.currentUI = 'battleView';
    this.runBattleLoop();
  },

  runBattleLoop() {
    const self = this;
    const battle = this.currentBattle;

    if (battle.finished) {
      this.finishBattle();
      return;
    }

    const intervalTime = 3000 / (this.ui.battleView.speed || 1);

    const runNextRound = () => {
      if (battle.finished) {
        self.finishBattle();
        return;
      }

      self.battleCore.executeRound(battle);

      self.ui.battleView.draw(battle);
      self.renderer.setTapHandler((x, y) => { self.ui.battleView.handleTap(x, y); });

      if (!battle.finished) {
        self.ui.battleView.startAnimation(battle, () => {
          self.battleTimer = setTimeout(runNextRound, intervalTime);
        });
      } else {
        const stopDelay = 500;
        setTimeout(() => self.finishBattle(), stopDelay);
      }
    };

    runNextRound();
  },

  finishBattle() {
    if (this.battleTimer) {
      clearTimeout(this.battleTimer);
      this.battleTimer = null;
    }

    const battle = this.currentBattle;
    if (!battle) return;

    const rewards = this.battleCore.calcRewards(battle);
    const mvp = this.battleCore.calcMVP(battle);

    this.userData.coins += rewards.coins;
    this.userData.gachaCoins += rewards.gachaCoins;
    this.userData.totalBattles = (this.userData.totalBattles || 0) + 1;

    let allPlayerDied = true;
    for (const unit of battle.playerUnits) {
      if (unit.alive) {
        allPlayerDied = false;
        const ownedPiece = this.ownedPieces.find(p => p.instanceId === unit.instanceId);
        if (ownedPiece) {
          const expGain = (unit.roundsSurvived || battle.round) * 5 + (battle.result === 'win' ? 15 : 0);
          this.pieceCore.addExp(ownedPiece, expGain);
          ownedPiece.totalDamage = (ownedPiece.totalDamage || 0) + (unit.totalDamage || 0);
          ownedPiece.totalKills = (ownedPiece.totalKills || 0) + (unit.kills || 0);
          ownedPiece.battlesPlayed = (ownedPiece.battlesPlayed || 0) + 1;
        }
      } else {
        const ownedPiece = this.ownedPieces.find(p => p.instanceId === unit.instanceId);
        if (ownedPiece) {
          this.pieceCore.loseLife(ownedPiece);
        }
      }
    }

    this.userData.rankTitle = this.rankSystem.getRankTitle(this.userData.rankScore);

    const isWin = battle.result === 'win';
    if (isWin) {
      this.tournament.wins++;
      this.userData.wins = (this.userData.wins || 0) + 1;
      if (!this.userData.consecutiveWins) this.userData.consecutiveWins = 0;
      this.userData.consecutiveWins++;
      this.userData.consecutiveLosses = 0;
    } else {
      if (!this.userData.consecutiveLosses) this.userData.consecutiveLosses = 0;
      this.userData.consecutiveLosses++;
      this.userData.consecutiveWins = 0;
    }

    const scoreChange = this.rankSystem.calcScoreChange(
      isWin, battle.round, this.userData.consecutiveWins,
      this.userData.totalBattles || 0, this.userData.rankScore || 0
    );
    this.userData.rankScore = Math.max(0, (this.userData.rankScore || 0) + scoreChange);

    const roundsSurvived = battle.playerUnits.filter(u => u.alive).reduce((max, u) => Math.max(max, u.roundsSurvived || 0), 0);
    this.taskSystem.checkBattleRelated(this.userData, battle, roundsSurvived, isWin, allPlayerDied && isWin);

    let snatchReward = null;
    if (isWin) {
      snatchReward = this.equipmentCore.generateSnatchReward(this.rankSystem.getTier(this.userData.rankScore).index);
      if (snatchReward) {
        if (!this.userData.equipment) this.userData.equipment = [];
        this.userData.equipment.push(snatchReward);
      }
    }

    this.taskSystem.checkEquipmentRelated(this.equipmentCore.getOwnedCount(this.userData));
    this.taskSystem.checkPieceRelated(
      this.getOwnedCountByRace(),
      this.getMaxPieceLevel(),
      this.getHallOfFameCount(),
      this.getTotalKills(),
      this.getTotalDamage()
    );

    this.saveUserDataLocal();
    this.syncAfterBattle(battle);

    if (isWin && this.tournament.round >= this.tournament.maxRounds) {
      this.tournament.active = false;
      this.ui.battleResult.setTournamentComplete(true);
      this.ui.battleResult.draw(battle, this.tournament);
      this.renderer.setTapHandler((x, y) => { this.ui.battleResult.handleTap(x, y); });
      this.currentUI = 'battleResult';
    } else if (isWin) {
      this.ui.battleResult.setTournamentComplete(false);
      this.ui.battleResult.draw(battle, this.tournament);
      this.renderer.setTapHandler((x, y) => { this.ui.battleResult.handleTap(x, y); });
      this.currentUI = 'battleResult';
    } else {
      this.tournament.active = false;
      this.ui.battleResult.setTournamentComplete(false);
      this.ui.battleResult.draw(battle, this.tournament);
      this.renderer.setTapHandler((x, y) => { this.ui.battleResult.handleTap(x, y); });
      this.currentUI = 'battleResult';
    }
  },

  nextRound() {
    if (!this.tournament || !this.tournament.active) return;
    this.ui.battlePrep.reset();
    this.ui.battlePrep.selectedIndices = this.tournament.selectedIndices || [];
    this.currentUI = 'battlePrep';

    const tempBattle = this.battleCore.createBattle([], this.userData.rankTier, this.tournament.mapSize);
    this.ui.battlePrep.draw(this.ownedPieces, tempBattle, this.tournament);
    this.renderer.setTapHandler((x, y) => {
      this.ui.battlePrep.handleTap(x, y);
    });
  },

  showBattleDetail() {
    if (!this.currentBattle) return;
    this.ui.battleResult.drawDetailedReport(this.currentBattle);
    this.renderer.setTapHandler((x, y) => { this.ui.battleResult.handleTap(x, y); });
  },

  showBattleResult() {
    if (!this.currentBattle) return;
    this.ui.battleResult.draw(this.currentBattle);
    this.renderer.setTapHandler((x, y) => { this.ui.battleResult.handleTap(x, y); });
    this.currentUI = 'battleResult';
  },

  getOwnedCountByRace() {
    const counts = { fire: 0, frost: 0, storm: 0, stone: 0, nature: 0, shadow: 0 };
    for (const p of this.ownedPieces) {
      if (counts[p.race] !== undefined) counts[p.race]++;
    }
    return counts;
  },

  getMaxPieceLevel() {
    let max = 1;
    for (const p of this.ownedPieces) {
      if (p.level > max) max = p.level;
    }
    return max;
  },

  getHallOfFameCount() {
    return this.ownedPieces.filter(p => p.inHallOfFame).length;
  },

  getTotalKills() {
    return this.ownedPieces.reduce((s, p) => s + (p.totalKills || 0), 0);
  },

  getTotalDamage() {
    return this.ownedPieces.reduce((s, p) => s + (p.totalDamage || 0), 0);
  },

  bindInput() {
    if (typeof wx !== 'undefined') {
      wx.onKeyboardInput((res) => {
        this.handleKeyInput(res.value);
      });
    }
    if (typeof process !== 'undefined' && process.stdin) {
      process.stdin.on('data', (data) => {
        this.handleKeyInput(data.toString().trim());
      });
    }
  },

  handleKeyInput(key) {
    switch (this.currentUI) {
      case 'main':
        this.ui.mainMenu.handleKey(key);
        break;
      case 'gacha':
        this.ui.gacha.handleKey(key);
        break;
      case 'battlePrep':
        this.ui.battlePrep.handleKey(key);
        break;
      case 'battleView':
        this.ui.battleView.handleKey(key);
        break;
      case 'battleResult':
        this.ui.battleResult.handleKey(key);
        break;
      case 'task':
        this.ui.task.handleKey(key);
        break;
      case 'rank':
        this.ui.rank.handleKey(key);
        break;
      case 'equipment':
        this.ui.equipment.handleKey(key);
        break;
    }
  }
};

module.exports = App;
