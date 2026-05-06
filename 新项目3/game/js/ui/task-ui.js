const { RACE_NAMES, RACE_SYMBOLS } = require('../utils/constants');

class TaskUI {
  constructor(renderer, callbacks) {
    this.r = renderer;
    this.callbacks = callbacks || {};
    this.buttons = [];
    this.tab = 'daily';
    this.taskSystem = null;
    this.userData = null;
    this.page = 0;
    this.PAGE_SIZE = 8;
  }

  draw(taskSystem, userData) {
    this.taskSystem = taskSystem;
    this.userData = userData;
    this.buttons = [];
    const r = this.r;
    r.clear();
    let y = r.startY();

    r.drawText('← 返回', r.padding, y, { color: '#aaa', size: 14 });
    this.buttons.push({ x: r.padding, y, w: 60, h: 24, action: 'back' });
    r.drawTitle('任 务 中 心', y);
    y += 46;

    const tabs = [
      { id: 'daily', label: '每日', color: '#27ae60' },
      { id: 'weekly', label: '每周', color: '#2980b9' },
      { id: 'seasonal', label: '赛季', color: '#8e44ad' },
      { id: 'achievement', label: '成就', color: '#f39c12' }
    ];

    let tx = r.padding;
    for (const tab of tabs) {
      const isActive = this.tab === tab.id;
      const color = isActive ? tab.color : '#555';
      r.drawText(isActive ? `[${tab.label}]` : ` ${tab.label} `, tx, y, { color, size: 14 });
      this.buttons.push({ x: tx, y: y - 4, w: 56, h: 24, action: `tab_${tab.id}` });
      tx += 60;
    }

    if (this.taskSystem && (this.tab === 'daily' || this.tab === 'weekly')) {
      const remaining = this.tab === 'daily'
        ? this.taskSystem.getDailyResetTimeRemaining()
        : this.taskSystem.getWeeklyResetTimeRemaining();
      const timeStr = this.taskSystem.formatTimeRemaining(remaining);
      r.drawText(`重置: ${timeStr}`, r.width - r.padding - 80, y - 4, { color: '#888', size: 10 });
    }
    y += 30;

    const pool = this.getTaskPool();
    if (!pool) {
      r.drawText('加载中...', r.padding, y, { color: '#666', size: 14 });
      return;
    }

    const btnW = r.width - r.padding * 2;
    const completed = pool.filter(t => t.claimed).length;
    const total = pool.length;
    const pct = total > 0 ? Math.round((completed / total) * 100) : 0;

    r.drawText(`完成: ${completed}/${total} (${pct}%)`, r.padding, y, { color: '#aaa', size: 12 });
    y += 22;

    const lastSorted = [
      ...pool.filter(t => !t.claimed).sort((a, b) => {
        const aComp = a.progress >= a.target ? 1 : 0;
        const bComp = b.progress >= b.target ? 1 : 0;
        if (aComp !== bComp) return bComp - aComp;
        return 0;
      }),
      ...pool.filter(t => t.claimed)
    ];

    const totalPages = Math.max(1, Math.ceil(lastSorted.length / this.PAGE_SIZE));
    this.page = Math.min(this.page, totalPages - 1);
    const startIdx = this.page * this.PAGE_SIZE;
    const shown = lastSorted.slice(startIdx, startIdx + this.PAGE_SIZE);

    for (const task of shown) {
      const isCompleted = task.progress >= task.target;
      const isClaimed = task.claimed;
      const height = 52;
      const bgColor = isClaimed ? '#0a1a0a' : isCompleted ? '#1a2a1a' : '#1a1a2e';
      const borderColor = isClaimed ? '#2a5a2a' : isCompleted ? '#4caf50' : '#333';

      r.drawBox(r.padding, y, btnW, height, bgColor, borderColor);

      const nameColor = isClaimed ? '#666' : isCompleted ? '#4caf50' : '#e0e0e0';
      r.drawText(task.name, r.padding + 6, y + 4, { color: nameColor, size: 13 });

      const descStr = `${task.desc} (${task.progress}/${task.target})`;
      r.drawText(descStr, r.padding + 6, y + 22, { color: isClaimed ? '#444' : '#888', size: 11 });

      const progress = task.target > 0 ? Math.min(1, task.progress / task.target) : 0;
      r.drawHPBar(r.padding + btnW - 82, y + 8, 76, 8, task.progress, task.target, isCompleted ? '#4caf50' : '#3498db', '#333');

      if (isCompleted && !isClaimed) {
        r.drawText('领取', r.padding + btnW - 46, y + 22, { color: '#ffd700', size: 12 });
        this.buttons.push({ x: r.padding + btnW - 50, y: y + 18, w: 46, h: 22, action: `claim_${task.id}` });
      } else if (isClaimed) {
        r.drawText('✓', r.padding + btnW - 24, y + 8, { color: '#4caf50', size: 16 });
      }

      if (task.reward) {
        const rewardParts = [];
        if (task.reward.coins) rewardParts.push(`💰${task.reward.coins}`);
        if (task.reward.gachaCoins) rewardParts.push(`🎫${task.reward.gachaCoins}`);
        if (task.reward.soulStones) rewardParts.push(`💎${task.reward.soulStones}`);
        if (rewardParts.length > 0) {
          r.drawText(rewardParts.join(' '), r.padding + 86, y + 4, { color: '#f0c040', size: 10 });
        }
      }

      y += height + 4;
    }

    if (pool.length === 0) {
      r.drawText('暂无任务数据', r.padding, y + 10, { color: '#666', size: 14 });
    }

    if (totalPages > 1) {
      y += 6;
      const pageStr = `第 ${this.page + 1} / ${totalPages} 页`;
      r.drawText(pageStr, r.width / 2, y, { color: '#888', size: 11, align: 'center' });

      if (this.page > 0) {
        r.drawText('◀ 上一页', r.padding, y, { color: '#3498db', size: 12 });
        this.buttons.push({ x: r.padding, y: y - 4, w: 70, h: 20, action: 'prevPage' });
      }
      if (this.page < totalPages - 1) {
        r.drawText('下一页 ▶', r.width - r.padding - 70, y, { color: '#3498db', size: 12 });
        this.buttons.push({ x: r.width - r.padding - 70, y: y - 4, w: 70, h: 20, action: 'nextPage' });
      }
    }

    if (this.tab === 'achievement') {
      y += totalPages > 1 ? 24 : 14;
      r.drawText(`成就点数: ${completed}/${total}`, r.width / 2, y, { color: '#f39c12', size: 13, align: 'center' });
    }

    if (typeof wx === 'undefined') {
      this.renderConsoleFallback(pool, lastSorted.length);
    }
  }

  getTaskPool() {
    if (!this.taskSystem) return null;
    switch (this.tab) {
      case 'daily': return this.taskSystem.dailyTasks;
      case 'weekly': return this.taskSystem.weeklyTasks;
      case 'seasonal': return this.taskSystem.seasonalTasks;
      case 'achievement': return this.taskSystem.achievements;
      default: return this.taskSystem.dailyTasks;
    }
  }

  renderConsoleFallback(pool, totalCount) {
    const tabNames = { daily: '每日任务', weekly: '每周任务', seasonal: '赛季任务', achievement: '成就' };
    const lines = [
      '',
      '═══════════════════════════════════════',
      `         ${tabNames[this.tab] || '任务'}`,
      '═══════════════════════════════════════',
    ];

    const startIdx = this.page * this.PAGE_SIZE;
    for (const task of (pool || []).slice(startIdx, startIdx + this.PAGE_SIZE)) {
      const mark = task.claimed ? '✓' : task.progress >= task.target ? '!' : ' ';
      lines.push(`  [${mark}] ${task.name} (${task.progress}/${task.target})`);
    }
    lines.push('');
    if (totalCount > this.PAGE_SIZE) {
      lines.push(`  第${this.page + 1}页 / 共${Math.ceil(totalCount / this.PAGE_SIZE)}页`);
    }
    lines.push('  [1] 每日  [2] 每周  [3] 赛季  [4] 成就');
    lines.push('  [5] 上一页  [6] 下一页');
    lines.push('  [0] ← 返回');
    this.r.drawConsoleText(lines);
  }

  handleTap(x, y) {
    for (const btn of this.buttons) {
      if (x >= btn.x && x <= btn.x + btn.w && y >= btn.y && y <= btn.y + btn.h) {
        const action = btn.action;
        if (action === 'back') {
          this.page = 0;
          if (this.callbacks.back) this.callbacks.back();
          return true;
        }
        if (action.startsWith('tab_')) {
          this.tab = action.replace('tab_', '');
          this.page = 0;
          if (this.taskSystem) this.draw(this.taskSystem, this.userData);
          return true;
        }
        if (action.startsWith('claim_')) {
          const taskId = action.replace('claim_', '');
          this.handleClaim(taskId);
          return true;
        }
        if (action === 'prevPage') {
          this.page = Math.max(0, this.page - 1);
          if (this.taskSystem) this.draw(this.taskSystem, this.userData);
          return true;
        }
        if (action === 'nextPage') {
          const pool = this.getTaskPool();
          const maxPage = pool ? Math.ceil(pool.length / this.PAGE_SIZE) - 1 : 0;
          this.page = Math.min(maxPage, this.page + 1);
          if (this.taskSystem) this.draw(this.taskSystem, this.userData);
          return true;
        }
      }
    }
    return false;
  }

  handleClaim(taskId) {
    const all = [];
    if (this.taskSystem) {
      all.push(...this.taskSystem.dailyTasks, ...this.taskSystem.weeklyTasks,
        ...this.taskSystem.seasonalTasks, ...this.taskSystem.achievements);
    }
    const task = all.find(t => t.id === taskId);
    if (!task) return;

    const result = this.taskSystem.claimReward(task);
    if (result.success && this.userData) {
      if (result.reward.coins) this.userData.coins = (this.userData.coins || 0) + result.reward.coins;
      if (result.reward.gachaCoins) this.userData.gachaCoins = (this.userData.gachaCoins || 0) + result.reward.gachaCoins;
      if (result.reward.soulStones) this.userData.soulStones = (this.userData.soulStones || 0) + result.reward.soulStones;
    }
    if (this.taskSystem) this.draw(this.taskSystem, this.userData);
  }

  handleKey(key) {
    switch (key) {
      case '0':
        this.page = 0;
        if (this.callbacks.back) this.callbacks.back();
        return true;
      case '1': this.tab = 'daily'; this.page = 0; if (this.taskSystem) this.draw(this.taskSystem, this.userData); return true;
      case '2': this.tab = 'weekly'; this.page = 0; if (this.taskSystem) this.draw(this.taskSystem, this.userData); return true;
      case '3': this.tab = 'seasonal'; this.page = 0; if (this.taskSystem) this.draw(this.taskSystem, this.userData); return true;
      case '4': this.tab = 'achievement'; this.page = 0; if (this.taskSystem) this.draw(this.taskSystem, this.userData); return true;
      case '5':
        this.page = Math.max(0, this.page - 1);
        if (this.taskSystem) this.draw(this.taskSystem, this.userData);
        return true;
      case '6': {
        const pool = this.getTaskPool();
        const maxPage = pool ? Math.ceil(pool.length / this.PAGE_SIZE) - 1 : 0;
        this.page = Math.min(maxPage, this.page + 1);
        if (this.taskSystem) this.draw(this.taskSystem, this.userData);
        return true;
      }
    }
    return false;
  }
}

module.exports = TaskUI;
