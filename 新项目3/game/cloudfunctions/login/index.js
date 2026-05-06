const cloud = require('wx-server-sdk');
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });
const db = cloud.database();

exports.main = async (event, context) => {
  const { OPENID } = cloud.getWXContext();
  if (!OPENID) return { success: false, error: '无法获取用户OPENID' };

  try {
    const userRes = await db.collection('users').where({ _openid: OPENID }).get();
    let userData, isNewUser = false;

    if (userRes.data.length === 0) {
      isNewUser = true;
      userData = {
        _openid: OPENID,
        coins: 100,
        gachaCoins: 5,
        soulStones: 0,
        rankScore: 0,
        totalBattles: 0,
        wins: 0,
        gachaPulls: { fire: 0, frost: 0, storm: 0, stone: 0, nature: 0, shadow: 0 },
        currentRaceTheme: null,
        themeUpdateTime: Date.now(),
        firstLogin: true,
        createdAt: db.serverDate(),
        updatedAt: db.serverDate()
      };
      await db.collection('users').add({ data: userData });
    } else {
      userData = userRes.data[0];
    }

    let pieces = [];
    if (!isNewUser) {
      const pieceRes = await db.collection('pieces')
        .where({ _openid: OPENID })
        .orderBy('updatedAt', 'desc')
        .get();
      pieces = pieceRes.data.map(p => {
        const { _id, _openid, createdAt, updatedAt, ...rest } = p;
        return rest;
      });
    }

    return {
      success: true,
      openid: OPENID,
      isNewUser,
      userData,
      pieces,
      syncedAt: Date.now(),
      weeklyTheme: null
    };
  } catch (e) {
    return { success: false, error: e.message };
  }
};
