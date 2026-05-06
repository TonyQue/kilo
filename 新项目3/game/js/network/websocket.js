class WebSocketManager {
  constructor() {
    this.connected = false;
    this.listeners = {};
  }

  connect(url) {
    console.log('[WS] 预留WebSocket连接:', url);
    this.connected = true;
  }

  on(event, callback) {
    this.listeners[event] = callback;
  }

  send(data) {
    console.log('[WS] 预留发送数据:', data);
  }

  disconnect() {
    this.connected = false;
  }
}

module.exports = WebSocketManager;
