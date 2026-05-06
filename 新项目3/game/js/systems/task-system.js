class TaskSystem {
  constructor() {
    this.dailyTasks = [];
    this.weeklyTasks = [];
    this.seasonalTasks = [];
    this.achievements = [];
    this._onProgress = null;
    this._lastDailyReset = 0;
    this._lastWeeklyReset = 0;
  }

  init(userData) {
    this.dailyTasks = this._createDailyTasks();
    this.weeklyTasks = this._createWeeklyTasks();
    this.seasonalTasks = this._createSeasonalTasks();
    this.achievements = this._createAchievements();

    if (userData) {
      this._lastDailyReset = userData._lastDailyReset || 0;
      this._lastWeeklyReset = userData._lastWeeklyReset || 0;
      this.restoreProgress(userData);
      this.checkAndReset();
    }
  }

  _createDailyTasks() {
    return [
      { id: 'd1', type: 'daily', name: '初战告捷', desc: '完成1场战斗', reward: { coins: 10 }, progress: 0, target: 1, claimed: false },
      { id: 'd2', type: 'daily', name: '棋逢对手', desc: '完成3场战斗', reward: { coins: 20, gachaCoins: 1 }, progress: 0, target: 3, claimed: false },
      { id: 'd3', type: 'daily', name: '连胜勇士', desc: '取得1场胜利', reward: { coins: 15, gachaCoins: 1 }, progress: 0, target: 1, claimed: false },
      { id: 'd4', type: 'daily', name: '存活达人', desc: '单场存活5轮以上', reward: { coins: 10 }, progress: 0, target: 1, claimed: false },
      { id: 'd5', type: 'daily', name: '每日活跃', desc: '累计进行3场战斗', reward: { coins: 25 }, progress: 0, target: 3, claimed: false }
    ];
  }

  _createWeeklyTasks() {
    return [
      { id: 'w1', type: 'weekly', name: '百战老兵', desc: '本周完成10场战斗', reward: { coins: 100, gachaCoins: 5 }, progress: 0, target: 10, claimed: false },
      { id: 'w2', type: 'weekly', name: '常胜将军', desc: '本周获得5场胜利', reward: { coins: 150, gachaCoins: 3 }, progress: 0, target: 5, claimed: false },
      { id: 'w3', type: 'weekly', name: '装备收集者', desc: '本周购买3件装备', reward: { coins: 80, soulStones: 1 }, progress: 0, target: 3, claimed: false },
      { id: 'w4', type: 'weekly', name: '技能大师', desc: '本周让棋子学会3个技能', reward: { coins: 120 }, progress: 0, target: 3, claimed: false },
      { id: 'w5', type: 'weekly', name: '段位冲刺', desc: '本周提升段位积分100', reward: { coins: 200, gachaCoins: 10 }, progress: 0, target: 100, claimed: false }
    ];
  }

  _createSeasonalTasks() {
    return [
      { id: 's1', type: 'seasonal', name: '征戰四方', desc: '本赛季完成100场战斗', reward: { coins: 500, gachaCoins: 20, soulStones: 5 }, progress: 0, target: 100, claimed: false },
      { id: 's2', type: 'seasonal', name: '战无不胜', desc: '本赛季获得50场胜利', reward: { coins: 800, gachaCoins: 30 }, progress: 0, target: 50, claimed: false },
      { id: 's3', type: 'seasonal', name: '装备大师', desc: '本赛季收集20件装备', reward: { coins: 400, gachaCoins: 15 }, progress: 0, target: 20, claimed: false },
      { id: 's4', type: 'seasonal', name: '名人堂', desc: '本赛季3个棋子进入名人堂', reward: { coins: 300, soulStones: 3 }, progress: 0, target: 3, claimed: false },
      { id: 's5', type: 'seasonal', name: '段位達人', desc: '本赛季段位达到黄金', reward: { coins: 600, gachaCoins: 25, soulStones: 5 }, progress: 0, target: 1, claimed: false },
      { id: 's6', type: 'seasonal', name: '传说之路', desc: '本赛季段位达到大师', reward: { coins: 1000, gachaCoins: 50, soulStones: 10 }, progress: 0, target: 1, claimed: false },
      { id: 's7', type: 'seasonal', name: '全种族制霸', desc: '使用全部6种族各获胜5场', reward: { coins: 800, gachaCoins: 40 }, progress: 0, target: 30, claimed: false },
      { id: 's8', type: 'seasonal', name: '王者之巅', desc: '本赛季段位达到帝皇', reward: { coins: 2000, gachaCoins: 100, soulStones: 20 }, progress: 0, target: 1, claimed: false }
    ];
  }

  _createAchievements() {
    return [
      { id: 'a1', name: '初次战斗', desc: '完成第一场战斗', reward: { coins: 50 }, progress: 0, target: 1, claimed: false },
      { id: 'a2', name: '百战之身', desc: '累计战斗100场', reward: { coins: 200, gachaCoins: 10 }, progress: 0, target: 100, claimed: false },
      { id: 'a3', name: '千锤百炼', desc: '累计战斗1000场', reward: { coins: 1000, gachaCoins: 50, soulStones: 10 }, progress: 0, target: 1000, claimed: false },
      { id: 'a4', name: '首胜', desc: '获得第一场胜利', reward: { coins: 50 }, progress: 0, target: 1, claimed: false },
      { id: 'a5', name: '常胜之师', desc: '累计获得50场胜利', reward: { coins: 300, gachaCoins: 10 }, progress: 0, target: 50, claimed: false },
      { id: 'a6', name: '百胜将军', desc: '累计获得100场胜利', reward: { coins: 500, gachaCoins: 25, soulStones: 5 }, progress: 0, target: 100, claimed: false },
      { id: 'a7', name: '连胜3', desc: '获得3连胜', reward: { coins: 100, gachaCoins: 5 }, progress: 0, target: 3, claimed: false },
      { id: 'a8', name: '连胜5', desc: '获得5连胜', reward: { coins: 200, gachaCoins: 10 }, progress: 0, target: 5, claimed: false },
      { id: 'a9', name: '连胜10', desc: '获得10连胜', reward: { coins: 500, gachaCoins: 30, soulStones: 3 }, progress: 0, target: 10, claimed: false },
      { id: 'a10', name: '青铜段位', desc: '段位达到青铜', reward: { coins: 50 }, progress: 0, target: 1, claimed: false },
      { id: 'a11', name: '白银段位', desc: '段位达到白银', reward: { coins: 100, gachaCoins: 5 }, progress: 0, target: 1, claimed: false },
      { id: 'a12', name: '黄金段位', desc: '段位达到黄金', reward: { coins: 200, gachaCoins: 10 }, progress: 0, target: 1, claimed: false },
      { id: 'a13', name: '钻石段位', desc: '段位达到钻石', reward: { coins: 300, gachaCoins: 20, soulStones: 3 }, progress: 0, target: 1, claimed: false },
      { id: 'a14', name: '大师段位', desc: '段位达到大师', reward: { coins: 500, gachaCoins: 30, soulStones: 5 }, progress: 0, target: 1, claimed: false },
      { id: 'a15', name: '宗师段位', desc: '段位达到宗师', reward: { coins: 800, gachaCoins: 50, soulStones: 8 }, progress: 0, target: 1, claimed: false },
      { id: 'a16', name: '王者段位', desc: '段位达到王者', reward: { coins: 1200, gachaCoins: 80, soulStones: 12 }, progress: 0, target: 1, claimed: false },
      { id: 'a17', name: '帝皇段位', desc: '段位达到帝皇', reward: { coins: 2000, gachaCoins: 150, soulStones: 20 }, progress: 0, target: 1, claimed: false },
      { id: 'a18', name: '收藏家', desc: '收集10个不同的棋子', reward: { coins: 100, gachaCoins: 5 }, progress: 0, target: 10, claimed: false },
      { id: 'a19', name: '收藏大师', desc: '收集30个不同的棋子', reward: { coins: 300, gachaCoins: 15 }, progress: 0, target: 30, claimed: false },
      { id: 'a20', name: '全图鉴', desc: '收集全部72个棋子', reward: { coins: 1000, gachaCoins: 100, soulStones: 30 }, progress: 0, target: 72, claimed: false },
      { id: 'a21', name: '烈焰之魂', desc: '收集全部烈焰族棋子', reward: { coins: 150, gachaCoins: 10 }, progress: 0, target: 12, claimed: false },
      { id: 'a22', name: '寒霜之心', desc: '收集全部寒霜族棋子', reward: { coins: 150, gachaCoins: 10 }, progress: 0, target: 12, claimed: false },
      { id: 'a23', name: '风暴之眼', desc: '收集全部风暴族棋子', reward: { coins: 150, gachaCoins: 10 }, progress: 0, target: 12, claimed: false },
      { id: 'a24', name: '磐石之志', desc: '收集全部磐石族棋子', reward: { coins: 150, gachaCoins: 10 }, progress: 0, target: 12, claimed: false },
      { id: 'a25', name: '翠林之息', desc: '收集全部翠林族棋子', reward: { coins: 150, gachaCoins: 10 }, progress: 0, target: 12, claimed: false },
      { id: 'a26', name: '暗影之刃', desc: '收集全部暗影族棋子', reward: { coins: 150, gachaCoins: 10 }, progress: 0, target: 12, claimed: false },
      { id: 'a27', name: '装备新手', desc: '获得第一件装备', reward: { coins: 50 }, progress: 0, target: 1, claimed: false },
      { id: 'a28', name: '装备收集者', desc: '收集10件装备', reward: { coins: 150, gachaCoins: 5 }, progress: 0, target: 10, claimed: false },
      { id: 'a29', name: '装备大师', desc: '收集30件装备', reward: { coins: 300, gachaCoins: 15, soulStones: 3 }, progress: 0, target: 30, claimed: false },
      { id: 'a30', name: '装备宗师', desc: '收集全部93件装备', reward: { coins: 1000, gachaCoins: 80, soulStones: 20 }, progress: 0, target: 93, claimed: false },
      { id: 'a31', name: '扭蛋新手', desc: '进行10次扭蛋', reward: { coins: 50 }, progress: 0, target: 10, claimed: false },
      { id: 'a32', name: '扭蛋达人', desc: '进行100次扭蛋', reward: { coins: 200, gachaCoins: 10 }, progress: 0, target: 100, claimed: false },
      { id: 'a33', name: '扭蛋狂人', desc: '进行500次扭蛋', reward: { coins: 500, gachaCoins: 50, soulStones: 10 }, progress: 0, target: 500, claimed: false },
      { id: 'a34', name: '传说降临', desc: '抽出第一个传说棋子', reward: { coins: 200, gachaCoins: 20 }, progress: 0, target: 1, claimed: false },
      { id: 'a35', name: '传说收藏家', desc: '抽出5个传说棋子', reward: { coins: 500, gachaCoins: 50, soulStones: 10 }, progress: 0, target: 5, claimed: false },
      { id: 'a36', name: '等级提升', desc: '任意棋子达到5级', reward: { coins: 100, gachaCoins: 5 }, progress: 0, target: 5, claimed: false },
      { id: 'a37', name: '满级荣耀', desc: '任意棋子达到10级', reward: { coins: 300, gachaCoins: 15, soulStones: 3 }, progress: 0, target: 10, claimed: false },
      { id: 'a38', name: '全员满级', desc: '所有棋子达到10级', reward: { coins: 2000, gachaCoins: 100, soulStones: 50 }, progress: 0, target: 72, claimed: false },
      { id: 'a39', name: '名人堂初入', desc: '第一个棋子进入名人堂', reward: { coins: 100 }, progress: 0, target: 1, claimed: false },
      { id: 'a40', name: '永垂不朽', desc: '10个棋子进入名人堂', reward: { coins: 300, soulStones: 5 }, progress: 0, target: 10, claimed: false },
      { id: 'a41', name: '杀手本能', desc: '累计击杀100个敌人', reward: { coins: 200, gachaCoins: 10 }, progress: 0, target: 100, claimed: false },
      { id: 'a42', name: '万人斩', desc: '累计击杀1000个敌人', reward: { coins: 500, gachaCoins: 30, soulStones: 10 }, progress: 0, target: 1000, claimed: false },
      { id: 'a43', name: '伤害输出', desc: '累计造成10000点伤害', reward: { coins: 200, gachaCoins: 10 }, progress: 0, target: 10000, claimed: false },
      { id: 'a44', name: '毁灭之力', desc: '累计造成100000点伤害', reward: { coins: 500, gachaCoins: 30, soulStones: 10 }, progress: 0, target: 100000, claimed: false },
      { id: 'a45', name: '地形大师', desc: '在全部5种地形上各战斗10场', reward: { coins: 300, gachaCoins: 15 }, progress: 0, target: 50, claimed: false },
      { id: 'a46', name: '全种族精通', desc: '使用全部6种族各战斗20场', reward: { coins: 500, gachaCoins: 25, soulStones: 5 }, progress: 0, target: 120, claimed: false },
      { id: 'a47', name: '赛季新兵', desc: '完成一个赛季任务', reward: { coins: 100, gachaCoins: 5 }, progress: 0, target: 1, claimed: false },
      { id: 'a48', name: '赛季老兵', desc: '完成全部赛季任务', reward: { coins: 1000, gachaCoins: 80, soulStones: 20 }, progress: 0, target: 8, claimed: false },
      { id: 'a49', name: '成就猎人', desc: '完成10个成就', reward: { coins: 200, gachaCoins: 10 }, progress: 0, target: 10, claimed: false },
      { id: 'a50', name: '成就大师', desc: '完成30个成就', reward: { coins: 500, gachaCoins: 30, soulStones: 10 }, progress: 0, target: 30, claimed: false },
      { id: 'a51', name: '成就王者', desc: '完成全部53个成就', reward: { coins: 2000, gachaCoins: 200, soulStones: 50 }, progress: 0, target: 53, claimed: false },
      { id: 'a52', name: '灵魂重生', desc: '使用灵魂石复活一个棋子', reward: { coins: 100, soulStones: 1 }, progress: 0, target: 1, claimed: false },
      { id: 'a53', name: '无畏者', desc: '在棋子全部阵亡的情况下反败为胜', reward: { coins: 300, gachaCoins: 20, soulStones: 5 }, progress: 0, target: 1, claimed: false }
    ];
  }

  checkAndReset() {
    const now = Date.now();
    const oneDay = 24 * 60 * 60 * 1000;
    const oneWeek = 7 * oneDay;

    if (now - this._lastDailyReset >= oneDay) {
      this._lastDailyReset = now;
      this.dailyTasks = this._createDailyTasks();
    }

    if (now - this._lastWeeklyReset >= oneWeek) {
      this._lastWeeklyReset = now;
      this.weeklyTasks = this._createWeeklyTasks();
    }
  }

  forceDailyReset() {
    this._lastDailyReset = Date.now();
    this.dailyTasks = this._createDailyTasks();
  }

  forceWeeklyReset() {
    this._lastWeeklyReset = Date.now();
    this.weeklyTasks = this._createWeeklyTasks();
  }

  getDailyResetTimeRemaining() {
    const oneDay = 24 * 60 * 60 * 1000;
    const elapsed = Date.now() - this._lastDailyReset;
    return Math.max(0, oneDay - elapsed);
  }

  getWeeklyResetTimeRemaining() {
    const oneWeek = 7 * 24 * 60 * 60 * 1000;
    const elapsed = Date.now() - this._lastWeeklyReset;
    return Math.max(0, oneWeek - elapsed);
  }

  formatTimeRemaining(ms) {
    if (ms <= 0) return '已刷新';
    const totalMinutes = Math.ceil(ms / (60 * 1000));
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    if (hours > 0) return `${hours}小时${minutes}分`;
    return `${minutes}分`;
  }

  restoreProgress(userData) {
    if (userData.dailyTasks) {
      for (const saved of userData.dailyTasks) {
        const match = this.dailyTasks.find(t => t.id === saved.id);
        if (match) {
          match.progress = saved.progress || 0;
          match.claimed = saved.claimed || false;
        }
      }
    }
    if (userData.weeklyTasks) {
      for (const saved of userData.weeklyTasks) {
        const match = this.weeklyTasks.find(t => t.id === saved.id);
        if (match) {
          match.progress = saved.progress || 0;
          match.claimed = saved.claimed || false;
        }
      }
    }
    if (userData.achievements) {
      for (const saved of userData.achievements) {
        const match = this.achievements.find(t => t.id === saved.id);
        if (match) {
          match.progress = saved.progress || 0;
          match.claimed = saved.claimed || false;
        }
      }
    }
  }

  getSerializableState() {
    return {
      dailyTasks: this.dailyTasks.map(t => ({ id: t.id, progress: t.progress, claimed: t.claimed })),
      weeklyTasks: this.weeklyTasks.map(t => ({ id: t.id, progress: t.progress, claimed: t.claimed })),
      achievements: this.achievements.map(t => ({ id: t.id, progress: t.progress, claimed: t.claimed }))
    };
  }

  updateProgress(taskId, amount) {
    const all = [...this.dailyTasks, ...this.weeklyTasks, ...this.seasonalTasks, ...this.achievements];
    const task = all.find(t => t.id === taskId);
    if (task && !task.claimed) {
      task.progress = Math.min(task.progress + amount, task.target);
      if (task.progress >= task.target && this._onProgress) {
        this._onProgress(task);
      }
      return task.progress >= task.target;
    }
    return false;
  }

  updateProgressByType(taskType, taskId, amount) {
    let pool;
    switch (taskType) {
      case 'daily': pool = this.dailyTasks; break;
      case 'weekly': pool = this.weeklyTasks; break;
      case 'seasonal': pool = this.seasonalTasks; break;
      case 'achievement': pool = this.achievements; break;
      default: return false;
    }
    const task = pool.find(t => t.id === taskId);
    if (task && !task.claimed) {
      task.progress = Math.min(task.progress + amount, task.target);
      if (task.progress >= task.target && this._onProgress) {
        this._onProgress(task);
      }
      return task.progress >= task.target;
    }
    return false;
  }

  claimReward(task) {
    if (task.claimed) return { success: false, reason: '已领取' };
    if (task.progress < task.target) return { success: false, reason: '未完成' };
    task.claimed = true;
    return { success: true, reward: task.reward };
  }

  canClaim(task) {
    return !task.claimed && task.progress >= task.target;
  }

  getCompletedTasks(pool) {
    return pool.filter(t => t.progress >= t.target && !t.claimed);
  }

  getClaimedTasks(pool) {
    return pool.filter(t => t.claimed);
  }

  getCompletionPercentage(pool) {
    if (pool.length === 0) return 0;
    const completed = pool.filter(t => t.claimed).length;
    return Math.round((completed / pool.length) * 100);
  }

  getTotalAchievementsCompleted() {
    return this.achievements.filter(a => a.claimed).length;
  }

  onProgress(callback) {
    this._onProgress = callback;
  }

  checkBattleRelated(userData, battleResult, roundsSurvived, isWin, allDiedThenWon) {
    this.checkAndReset();

    this.updateProgress('d1', 1);
    this.updateProgress('d2', 1);
    this.updateProgress('d5', 1);
    this.updateProgress('w1', 1);
    this.updateProgress('s1', 1);
    this.updateProgress('a1', 1);
    this.updateProgress('a2', 1);
    this.updateProgress('a3', 1);

    if (isWin) {
      this.updateProgress('d3', 1);
      this.updateProgress('w2', 1);
      this.updateProgress('s2', 1);
      this.updateProgress('a4', 1);
      this.updateProgress('a5', 1);
      this.updateProgress('a6', 1);
      if (userData.consecutiveWins >= 3) this.updateProgress('a7', 1);
      if (userData.consecutiveWins >= 5) this.updateProgress('a8', 1);
      if (userData.consecutiveWins >= 10) this.updateProgress('a9', 1);
    }

    if (roundsSurvived >= 5) this.updateProgress('d4', 1);

    if (allDiedThenWon) this.updateProgress('a53', 1);

    const rankScore = userData.rankScore || 0;
    if (rankScore >= 0) this.updateProgress('a10', 1);
    if (rankScore >= 400) this.updateProgress('a11', 1);
    if (rankScore >= 1000) this.updateProgress('a12', 1);
    if (rankScore >= 2000) this.updateProgress('a13', 1);
    if (rankScore >= 3500) this.updateProgress('a14', 1);
    if (rankScore >= 5000) this.updateProgress('a15', 1);
    if (rankScore >= 6500) this.updateProgress('a16', 1);
    if (rankScore >= 8000) this.updateProgress('a17', 1);

    const seasonCompleted = this.seasonalTasks.filter(t => t.claimed).length;
    this.updateProgress('a47', seasonCompleted >= 1 ? 1 : 0);
    this.updateProgress('a48', seasonCompleted >= 8 ? 1 : 0);

    const achCompleted = this.achievements.filter(a => a.claimed).length;
    this.updateProgress('a49', achCompleted >= 10 ? 1 : 0);
    this.updateProgress('a50', achCompleted >= 30 ? 1 : 0);
    this.updateProgress('a51', achCompleted >= 53 ? 1 : 0);
  }

  checkGachaRelated(totalPulls, hasLegendary) {
    this.checkAndReset();
    this.updateProgress('a31', totalPulls >= 10 ? 10 : totalPulls);
    if (totalPulls >= 10) this.updateProgressByType('achievement', 'a31', 10);
    if (totalPulls >= 100) this.updateProgressByType('achievement', 'a32', 100);
    if (totalPulls >= 500) this.updateProgressByType('achievement', 'a33', 500);
    if (hasLegendary) this.updateProgress('a34', 1);
    this.updateProgress('a35', hasLegendary ? 1 : 0);
  }

  checkEquipmentRelated(equipmentCount) {
    this.checkAndReset();
    if (equipmentCount >= 1) this.updateProgress('a27', 1);
    if (equipmentCount >= 10) this.updateProgressByType('achievement', 'a28', 10);
    if (equipmentCount >= 30) this.updateProgressByType('achievement', 'a29', 30);
    if (equipmentCount >= 93) this.updateProgressByType('achievement', 'a30', 93);
  }

  checkPieceRelated(ownedCountByRace, maxLevel, hallOfFameCount, killCount, damageTotal) {
    this.checkAndReset();
    const totalOwned = Object.values(ownedCountByRace).reduce((a, b) => a + b, 0);
    if (totalOwned >= 10) this.updateProgress('a18', totalOwned >= 10 ? 1 : 0);
    if (totalOwned >= 30) this.updateProgressByType('achievement', 'a19', 30);
    if (totalOwned >= 72) this.updateProgressByType('achievement', 'a20', 72);

    for (const race of ['fire', 'frost', 'storm', 'stone', 'nature', 'shadow']) {
      const count = ownedCountByRace[race] || 0;
      if (count >= 12) {
        const raceAchIds = { fire: 'a21', frost: 'a22', storm: 'a23', stone: 'a24', nature: 'a25', shadow: 'a26' };
        this.updateProgressByType('achievement', raceAchIds[race], 12);
      }
    }

    if (maxLevel >= 5) this.updateProgress('a36', 5);
    if (maxLevel >= 10) this.updateProgressByType('achievement', 'a37', 10);

    if (hallOfFameCount >= 1) this.updateProgress('a39', 1);
    if (hallOfFameCount >= 10) this.updateProgressByType('achievement', 'a40', 10);

    if (killCount >= 100) this.updateProgress('a41', killCount >= 100 ? 1 : 0);
    if (killCount >= 1000) this.updateProgressByType('achievement', 'a42', 1000);

    if (damageTotal >= 10000) this.updateProgress('a43', damageTotal >= 10000 ? 1 : 0);
    if (damageTotal >= 100000) this.updateProgressByType('achievement', 'a44', 100000);
  }
}

module.exports = TaskSystem;
