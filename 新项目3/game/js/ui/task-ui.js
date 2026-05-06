class TaskUI {
  constructor(renderer, callbacks) {
    this.r = renderer;
    this.callbacks = callbacks || {};
  }

  draw() {
    const r = this.r;
    r.clear();
    r.drawTitle('每 日 任 务', 40);
    r.drawText('此功能将在P4阶段完整实现', r.padding, 120, { color: '#666', size: 14 });
  }

  handleTap(x, y) { return false; }
  handleKey(key) { return false; }
}

module.exports = TaskUI;
