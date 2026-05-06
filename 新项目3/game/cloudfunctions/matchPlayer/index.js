const cloud = require('wx-server-sdk');
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });
const db = cloud.database();

exports.main = async (event, context) => {
  const { OPENID } = cloud.getWXContext();
  const { rankScore, rankTier } = event;

  try {
    const rangeMin = Math.max(0, rankScore - 300);
    const rangeMax = rankScore + 300;

    const matchRes = await db.collection('matchQueue').where({
      _openid: db.command.neq(OPENID),
      rankScore: db.command.gte(rangeMin).and(db.command.lte(rangeMax)),
      status: 'waiting',
      createdAt: db.command.gte(Date.now() - 60000)
    }).orderBy('createdAt', 'asc').limit(1).get();

    if (matchRes.data.length > 0) {
      const opponent = matchRes.data[0];

      await db.collection('matchQueue').doc(opponent._id).update({
        data: { status: 'matched', matchedAt: db.serverDate() }
      });

      return {
        success: true,
        isAI: false,
        opponent: {
          openid: opponent._openid,
          rankScore: opponent.rankScore,
          rankTier: opponent.rankTier
        },
        matchId: `match_${OPENID}_${opponent._openid}_${Date.now()}`
      };
    }

    await db.collection('matchQueue').add({
      data: {
        _openid: OPENID,
        rankScore,
        rankTier,
        status: 'waiting',
        createdAt: Date.now()
      }
    });

    return {
      success: true,
      isAI: true,
      opponent: {
        name: 'AI对手',
        rankScore: rankScore,
        rankTier: rankTier
      },
      matchId: `ai_match_${OPENID}_${Date.now()}`,
      message: '暂时没有匹配到真人对手，已分配AI对手'
    };
  } catch (e) {
    return { success: false, error: e.message };
  }
};
