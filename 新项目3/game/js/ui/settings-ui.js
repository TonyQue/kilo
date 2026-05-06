class SettingsUI {
  constructor(renderer, callbacks) {
    this.r = renderer;
    this.callbacks = callbacks || {};
  }

  draw() {
    const r = this.r;
    r.clear();
    r.drawTitle('设 置', 40);
    r.drawText('设置功能将在后续版本实现', r.padding, 120, { color: '#666', size: 14 });
  }

  handleTap(x, y) { return false; }
  handleKey(key) { return false; }
}

module.exports = SettingsUI;
