const cloud = require('wx-server-sdk');
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });
const db = cloud.database();
const _ = db.command;

exports.main = async (event, context) => {
  const { OPENID } = cloud.getWXContext();
  if (!OPENID) return { success: false, error: '无法获取用户OPENID' };

  const { isWin, rounds, opponentId, damageDealt, damageTaken, kills, piecesState } = event;

  try {
    const userRes = await db.collection('users').where({ _openid: OPENID }).get();
    if (userRes.data.length === 0) {
      return { success: false, error: '用户不存在' };
    }

    const user = userRes.data[0];
    let scoreChange = isWin ? 25 : -20;

    if (rounds <= 3) {
      scoreChange = isWin ? 35 : -30;
    } else if (rounds >= 5) {
      scoreChange = isWin ? 20 : -10;
    }

    if (!isWin && (user.consecutiveLosses || 0) >= 3) {
      const protect = (user.consecutiveLosses || 0) >= 5 ? 10 : (user.consecutiveLosses || 0) >= 4 ? 8 : 5;
      scoreChange += protect;
    }

    const newScore = Math.max(0, (user.rankScore || 0) + scoreChange);
    const newConsecutiveWins = isWin ? (user.consecutiveWins || 0) + 1 : 0;
    const newConsecutiveLosses = isWin ? 0 : (user.consecutiveLosses || 0) + 1;

    if (isWin && newConsecutiveWins >= 2) {
      const bonus = newConsecutiveWins >= 4 ? 15 : newConsecutiveWins >= 3 ? 10 : 5;
      scoreChange += bonus;
    }

    const result = {
      rankScore: newScore,
      totalBattles: _.inc(1),
      wins: isWin ? _.inc(1) : user.wins,
      consecutiveWins: newConsecutiveWins,
      consecutiveLosses: newConsecutiveLosses,
      updatedAt: db.serverDate()
    };

    if (isWin) result.wins = _.inc(1);

    await db.collection('users').where({ _openid: OPENID }).update({ data: result });

    await db.collection('battle_logs').add({
      data: {
        _openid: OPENID,
        isWin,
        rounds,
        opponentId: opponentId || 'AI',
        damageDealt: damageDealt || 0,
        damageTaken: damageTaken || 0,
        kills: kills || 0,
        scoreChange,
        newScore,
        createdAt: db.serverDate()
      }
    });

    if (piecesState && piecesState.length > 0) {
      const existingRes = await db.collection('pieces').where({ _openid: OPENID }).get();
      const existingMap = {};
      for (const p of existingRes.data) {
        existingMap[p.instanceId] = p._id;
      }

      for (const piece of piecesState) {
        if (existingMap[piece.instanceId]) {
          await db.collection('pieces').doc(existingMap[piece.instanceId]).update({
            data: {
              level: piece.level,
              exp: piece.exp,
              hp: piece.hp,
              maxHp: piece.maxHp,
              atk: piece.atk,
              def: piece.def,
              lives: piece.lives,
              inHallOfFame: piece.inHallOfFame || false,
              battlesPlayed: piece.battlesPlayed || 0,
              totalDamage: piece.totalDamage || 0,
              totalKills: piece.totalKills || 0,
              updatedAt: db.serverDate()
            }
          });
        }
      }
    }

    return {
      success: true,
      scoreChange,
      newScore,
      winStreak: newConsecutiveWins,
      looseStreak: newConsecutiveLosses
    };
  } catch (e) {
    return { success: false, error: e.message };
  }
};
