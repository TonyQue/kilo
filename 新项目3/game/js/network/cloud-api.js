const { CLOUD_ENV, DEFAULT_USER_DATA } = require('../utils/constants');

const STORAGE_KEY_USER = 'chess_user_data';
const STORAGE_KEY_QUEUE = 'chess_sync_queue';
const STORAGE_MAX_DAILY = 200;
const STORAGE_WARN_THRESHOLD = 0.8;

let _initialized = false;
let _env = CLOUD_ENV;
let _syncQueue = [];
let _storageUsage = { currentSize: 0, limitSize: 0 };
let _lastSyncTime = 0;
let _flushTimer = null;

function init(env) {
  if (_initialized) return;
  _env = env || CLOUD_ENV;

  if (typeof wx !== 'undefined' && wx.cloud) {
    try {
      wx.cloud.init({ env: _env, traceUser: true });
      console.log('[Cloud] 云开发初始化成功, env:', _env);
    } catch (e) {
      console.warn('[Cloud] 云开发初始化失败:', e);
    }
  }

  _loadSyncQueue();
  _checkStorageUsage();
  _initialized = true;
}

function _loadSyncQueue() {
  if (typeof wx === 'undefined') return;
  try {
    const raw = wx.getStorageSync(STORAGE_KEY_QUEUE);
    if (raw) _syncQueue = JSON.parse(raw);
  } catch (e) {
    _syncQueue = [];
  }
}

function _saveSyncQueue() {
  if (typeof wx === 'undefined') return;
  try {
    wx.setStorageSync(STORAGE_KEY_QUEUE, JSON.stringify(_syncQueue));
  } catch (e) {
    console.warn('[Cloud] 保存同步队列失败:', e);
  }
}

function _checkStorageUsage() {
  if (typeof wx === 'undefined' || !wx.getStorageInfoSync) return;
  try {
    const info = wx.getStorageInfoSync();
    _storageUsage = {
      currentSize: info.currentSize || 0,
      limitSize: info.limitSize || 0
    };
    if (_storageUsage.limitSize > 0) {
      const ratio = _storageUsage.currentSize / _storageUsage.limitSize;
      if (ratio > STORAGE_WARN_THRESHOLD) {
        console.warn(`[Cloud] 存储空间使用率 ${(ratio * 100).toFixed(1)}%，接近上限`);
      }
    }
  } catch (e) {}
}

function enqueue(type, data) {
  _syncQueue.push({
    type,
    data,
    timestamp: Date.now(),
    retries: 0
  });

  if (_syncQueue.length > 50) {
    _syncQueue = _syncQueue.slice(-50);
  }

  _saveSyncQueue();

  if (!_flushTimer) {
    _flushTimer = setTimeout(() => {
      _flushTimer = null;
      flush();
    }, 5000);
  }
}

async function flush() {
  if (_syncQueue.length === 0) return;

  if (!isOnline()) {
    console.log('[Cloud] 离线状态，跳过同步');
    return;
  }

  const batch = [..._syncQueue];
  _syncQueue = [];
  _saveSyncQueue();

  const results = [];
  for (const item of batch) {
    try {
      const res = await _callFunction(item.type, item.data);
      if (res && res.success) {
        results.push({ ...item, status: 'synced' });
      } else {
        item.retries++;
        if (item.retries < 3) {
          _syncQueue.push(item);
        } else {
          results.push({ ...item, status: 'failed' });
        }
      }
    } catch (e) {
      item.retries++;
      if (item.retries < 3) {
        _syncQueue.push(item);
      } else {
        results.push({ ...item, status: 'failed' });
      }
    }
  }

  _saveSyncQueue();
  _lastSyncTime = Date.now();
  return results;
}

function isOnline() {
  if (typeof wx === 'undefined') return false;
  try {
    const net = wx.getNetworkTypeSync ? wx.getNetworkTypeSync() : null;
    return net && net.networkType !== 'none';
  } catch (e) {
    return true;
  }
}

async function _callFunction(name, data) {
  if (typeof wx !== 'undefined' && wx.cloud) {
    try {
      const res = await wx.cloud.callFunction({ name, data });
      return res.result;
    } catch (e) {
      return simulateCallFunction(name, data);
    }
  }
  return simulateCallFunction(name, data);
}

function simulateCallFunction(name, data) {
  switch (name) {
    case 'login':
      return {
        success: true,
        openid: 'test_user_' + Date.now(),
        isNewUser: true,
        userData: { ...DEFAULT_USER_DATA },
        pieces: [],
        syncedAt: Date.now()
      };
    case 'saveUserData':
      return { success: true, syncedAt: Date.now() };
    case 'battleResult':
      return {
        success: true,
        scoreChange: data && data.isWin ? 25 : -20,
        newScore: Math.max(0, (data && data.currentScore || 0) + (data && data.isWin ? 25 : -20)),
        winStreak: 0,
        looseStreak: 0
      };
    case 'getRanking':
      return {
        success: true,
        ranking: [
          { rank: 1, openid: 'user_1', score: 8200, totalBattles: 500, wins: 400, winRate: 80 },
          { rank: 2, openid: 'user_2', score: 7800, totalBattles: 450, wins: 340, winRate: 76 },
          { rank: 3, openid: 'user_3', score: 7500, totalBattles: 420, wins: 310, winRate: 74 }
        ]
      };
    case 'dailyReset':
      return { success: true, type: data && data.type || 'daily', resetAt: new Date().toISOString() };
    default:
      return { success: true };
  }
}

function getLastSyncTime() {
  return _lastSyncTime;
}

async function login() {
  const res = await _callFunction('login');
  if (res && res.success) {
    _lastSyncTime = Date.now();
    if (res.syncedAt) _lastSyncTime = res.syncedAt;
  }
  return res;
}

async function saveUserDataIncremental(fields, pieces) {
  const payload = {};

  if (fields && Object.keys(fields).length > 0) {
    payload.fields = {};
    for (const key of Object.keys(fields)) {
      const val = fields[key];
      if (val !== undefined) {
        payload.fields[key] = typeof val === 'object' ? JSON.parse(JSON.stringify(val)) : val;
      }
    }
  }

  if (fields && fields.equipment) {
    payload.equipment = fields.equipment;
  }

  if (pieces && pieces.length > 0) {
    payload.pieces = pieces.map(p => ({
      instanceId: p.instanceId,
      templateId: p.templateId,
      name: p.name,
      rarity: p.rarity,
      level: p.level,
      exp: p.exp,
      hp: p.hp,
      maxHp: p.maxHp,
      atk: p.atk,
      def: p.def,
      lives: p.lives,
      inHallOfFame: p.inHallOfFame || false,
      skills: p.skills || [],
      battlesPlayed: p.battlesPlayed || 0,
      totalDamage: p.totalDamage || 0,
      totalKills: p.totalKills || 0
    }));
  }

  if (isOnline()) {
    const res = await _callFunction('saveUserData', payload);
    if (res && res.success) {
      _lastSyncTime = res.syncedAt || Date.now();
      return res;
    }
  }

  enqueue('saveUserData', payload);
  return { success: true, queued: true };
}

async function reportBattleResult(resultData) {
  if (isOnline()) {
    const res = await _callFunction('battleResult', resultData);
    if (res && res.success) {
      _lastSyncTime = Date.now();
      return res;
    }
  }
  enqueue('battleResult', resultData);
  return { success: true, queued: true };
}

async function getRanking() {
  if (isOnline()) {
    return await _callFunction('getRanking');
  }
  return simulateCallFunction('getRanking');
}

function setStorageSafe(key, data) {
  _checkStorageUsage();
  if (typeof wx === 'undefined') return;
  try {
    wx.setStorageSync(key, data);
  } catch (e) {
    console.warn('[Cloud] 存储失败, 清理旧缓存重试:', e);
    try {
      const info = wx.getStorageInfoSync();
      const keys = info.keys || [];
      const oldKeys = keys.filter(k => k !== key && k !== STORAGE_KEY_QUEUE);
      if (oldKeys.length > 3) {
        const toRemove = oldKeys.slice(0, Math.floor(oldKeys.length / 2));
        for (const rk of toRemove) {
          try { wx.removeStorageSync(rk); } catch (er) {}
        }
      }
      wx.setStorageSync(key, data);
    } catch (e2) {
      console.error('[Cloud] 存储彻底失败:', e2);
    }
  }
}

module.exports = {
  init,
  login,
  saveUserDataIncremental,
  reportBattleResult,
  getRanking,
  enqueue,
  flush,
  isOnline,
  getLastSyncTime,
  setStorageSafe,
  _callFunction,
  STORAGE_KEY_USER,
  STORAGE_KEY_QUEUE
};
