const cloud = require('wx-server-sdk');
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });
const db = cloud.database();

exports.main = async (event, context) => {
  try {
    const rankingRes = await db.collection('users')
      .orderBy('rankScore', 'desc')
      .limit(100)
      .field({
        _openid: true,
        rankScore: true,
        totalBattles: true,
        wins: true
      })
      .get();

    const ranking = rankingRes.data.map((user, index) => {
      const winRate = user.totalBattles > 0
        ? Math.round((user.wins / user.totalBattles) * 100)
        : 0;
      return {
        rank: index + 1,
        openid: user._openid,
        score: user.rankScore || 0,
        totalBattles: user.totalBattles || 0,
        wins: user.wins || 0,
        winRate: winRate
      };
    });

    return { success: true, ranking };
  } catch (e) {
    return { success: false, error: e.message };
  }
};
