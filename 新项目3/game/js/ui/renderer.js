const { RACE_NAMES, RACE_SYMBOLS, RARITY_NAMES, RARITY_COLORS } = require('../utils/constants');

class Renderer {
  constructor() {
    this.canvas = null;
    this.ctx = null;
    this.width = 375;
    this.height = 667;
    this.safeAreaTop = 0;
    this.safeAreaBottom = 0;
    this.extraTopPadding = 30;
    this.availableHeight = 667;
    this.fontSize = 16;
    this.lineHeight = 24;
    this.charWidth = 10;
    this.padding = 10;
    this.bgColor = '#1a1a2e';
    this.textColor = '#e0e0e0';
    this.accentColor = '#e94560';
    this.secondaryColor = '#0f3460';
    this._transformApplied = false;
  }

  init() {
    try {
      if (typeof wx !== 'undefined' && wx.getSystemInfoSync) {
        const info = wx.getSystemInfoSync();
        this.width = info.windowWidth || 375;
        this.height = info.windowHeight || 667;
        if (info.safeArea && info.safeArea.top > 0) {
          this.safeAreaTop = info.safeArea.top;
        } else if (info.statusBarHeight) {
          this.safeAreaTop = info.statusBarHeight;
        }
        this.safeAreaTop += this.extraTopPadding;
        this.availableHeight = this.height - this.safeAreaTop;
      }
    } catch (e) {
      console.warn('[Renderer] 获取系统信息失败:', e);
    }

    try {
      if (typeof wx !== 'undefined' && wx.createCanvas) {
        this.canvas = wx.createCanvas();
        if (this.canvas && this.canvas.getContext) {
          this.ctx = this.canvas.getContext('2d');
        }
      }
    } catch (e) {
      console.warn('[Renderer] Canvas创建失败:', e);
      this.canvas = { width: this.width, height: this.height };
      this.ctx = null;
    }

    if (!this.canvas) {
      this.canvas = { width: this.width, height: this.height };
    }
    this.setFont();
  }

  setFont(size) {
    if (!this.ctx) return;
    this.ctx.font = `${size || this.fontSize}px "PingFang SC", "Microsoft YaHei", monospace`;
    this.ctx.textBaseline = 'top';
  }

  clear(color) {
    if (!this.ctx) return;
    this.ctx.setTransform(1, 0, 0, 1, 0, 0);
    this.ctx.fillStyle = color || this.bgColor;
    this.ctx.fillRect(0, 0, this.width, this.height);
  }

  startY() {
    return this.padding + this.safeAreaTop;
  }

  drawText(text, x, y, options = {}) {
    if (!this.ctx) return;
    this.ctx.fillStyle = options.color || this.textColor;
    this.setFont(options.size || this.fontSize);
    this.ctx.textAlign = options.align || 'left';
    this.ctx.fillText(text, x, y);
  }

  drawBox(x, y, w, h, color = this.secondaryColor, borderColor = null) {
    if (!this.ctx) return;
    if (color) {
      this.ctx.fillStyle = color;
      this.ctx.fillRect(x, y, w, h);
    }
    if (borderColor) {
      this.ctx.strokeStyle = borderColor;
      this.ctx.lineWidth = 1;
      this.ctx.strokeRect(x, y, w, h);
    }
  }

  drawButton(x, y, w, h, text, color = this.accentColor, textColor = '#ffffff') {
    if (!this.ctx) return;
    this.drawBox(x, y, w, h, color);
    this.ctx.fillStyle = textColor;
    this.setFont(16);
    this.ctx.textAlign = 'center';
    this.ctx.textBaseline = 'middle';
    this.ctx.fillText(text, x + w / 2, y + h / 2);
    this.ctx.textBaseline = 'top';
    return { x, y, w, h, text };
  }

  drawTitle(title, y) {
    this.drawText(`═══ ${title} ═══`, this.width / 2, y, {
      color: this.accentColor, size: 20, align: 'center'
    });
  }

  drawHPBar(x, y, w, h, current, max, fgColor, bgColor) {
    if (!this.ctx) return;
    const ratio = Math.max(0, Math.min(1, current / max));
    this.ctx.fillStyle = bgColor || '#333';
    this.ctx.fillRect(x, y, w, h);
    this.ctx.fillStyle = fgColor || '#4caf50';
    this.ctx.fillRect(x, y, w * ratio, h);
    this.ctx.strokeStyle = '#666';
    this.ctx.lineWidth = 1;
    this.ctx.strokeRect(x, y, w, h);
  }

  drawRarityLabel(x, y, rarity) {
    const color = RARITY_COLORS[rarity] || '#999';
    const name = RARITY_NAMES[rarity] || rarity;
    this.drawText(`[${name}]`, x, y, { color, size: 12 });
  }

  drawPieceCard(x, y, w, h, pieceData, isSelected) {
    const bgColor = isSelected ? '#16213e' : '#1a1a2e';
    const borderColor = isSelected ? this.accentColor : '#333';
    this.drawBox(x, y, w, h, bgColor, borderColor);
    if (!pieceData) return;
    const rarityColor = RARITY_COLORS[pieceData.rarity] || '#999';
    const raceSymbol = RACE_SYMBOLS[pieceData.race] || '?';
    this.drawText(`${raceSymbol} ${pieceData.name}`, x + 5, y + 5, { color: rarityColor, size: 14 });
    this.drawRarityLabel(x + 5, y + 24, pieceData.rarity);
    if (pieceData.level !== undefined) {
      this.drawText(`Lv.${pieceData.level}`, x + w - 40, y + 5, { color: '#aaa', size: 12 });
    }
    const attrY = y + 42;
    const attrStr = `HP:${pieceData.hp||pieceData.maxHp||'?'} ATK:${pieceData.atk||'?'} DEF:${pieceData.def||'?'}`;
    this.drawText(attrStr, x + 5, attrY, { color: '#ccc', size: 11 });
    if (pieceData.lives !== undefined) {
      this.drawText('❤️'.repeat(Math.max(0, pieceData.lives)), x + 5, attrY + 16, { size: 12 });
    }
    if (pieceData.desc) {
      this.drawText(pieceData.desc.substring(0, 16) + (pieceData.desc.length > 16 ? '…' : ''), x + 5, attrY + 34, { color: '#888', size: 10 });
    }
  }

  drawGridList(items, startX, startY, cardWidth, cardHeight, cols, gap, renderItem, selectedIndex) {
    let x = startX;
    let y = startY;
    items.forEach((item, i) => {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const px = x + col * (cardWidth + gap);
      const py = y + row * (cardHeight + gap);
      renderItem(px, py, cardWidth, cardHeight, item, selectedIndex === i);
    });
  }

  setTapHandler(callback) {
    this._tapHandler = callback;
    if (typeof wx === 'undefined' || this._listenersReady) return;
    this._listenersReady = true;

    let lastTouch = 0;
    const handleTouch = (e) => {
      const touch = e && e.touches ? e.touches[0] : null;
      if (!touch || !this._tapHandler) return;
      const now = Date.now();
      if (now - lastTouch < 100) return;
      lastTouch = now;
      const cx = touch.clientX !== undefined ? touch.clientX : touch.x;
      const cy = touch.clientY !== undefined ? touch.clientY : touch.y;
      this._tapHandler(cx, cy);
    };

    wx.onTouchStart((e) => {
      const t = e && e.touches ? e.touches[0] : null;
      if (t) {
        console.log('[Touch] start', t.x || t.clientX, t.y || t.clientY);
        console.log('[Touch] handler', this._tapHandler ? 'set' : 'null');
      }
      try { handleTouch(e); } catch (ex) { console.error('[Touch] err', ex); }
    });
    wx.onTouchEnd((e) => {
      const t = e && e.touches ? e.touches[0] : null;
      if (t) console.log('[Touch] end', t.x || t.clientX, t.y || t.clientY);
      try { handleTouch(e); } catch (ex) { console.error('[Touch] err', ex); }
    });
  }

  clearTapHandler() {
    this._tapHandler = null;
  }

  drawConsoleText(lines) {
    console.log('\n' + lines.join('\n'));
  }
}

module.exports = Renderer;
