class TaskSystem {
  constructor() {
    this.dailyTasks = [];
    this.weeklyTasks = [];
    this.achievements = [];
  }

  init() {
    this.dailyTasks = [
      { id: 'd1', name: '初战告捷', desc: '完成1场战斗', reward: 2, progress: 0, target: 1 },
      { id: 'd2', name: '棋逢对手', desc: '完成3场战斗', reward: 3, progress: 0, target: 3 },
      { id: 'd3', name: '连胜勇士', desc: '取得1场胜利', reward: 2, progress: 0, target: 1 },
      { id: 'd4', name: '存活达人', desc: '单场存活5轮以上', reward: 3, progress: 0, target: 1 },
      { id: 'd5', name: '每日活跃', desc: '累计战斗8分钟', reward: 1, progress: 0, target: 1 }
    ];
  }

  updateProgress(taskId, amount) {
    const all = [...this.dailyTasks, ...this.weeklyTasks];
    const task = all.find(t => t.id === taskId);
    if (task) {
      task.progress = Math.min(task.progress + amount, task.target);
      return task.progress >= task.target;
    }
    return false;
  }
}

module.exports = TaskSystem;
