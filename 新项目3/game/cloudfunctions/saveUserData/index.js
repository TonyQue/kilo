const cloud = require('wx-server-sdk');
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });
const db = cloud.database();

exports.main = async (event, context) => {
  const { OPENID } = cloud.getWXContext();
  if (!OPENID) return { success: false, error: '无法获取用户OPENID' };

  const { fields, pieces } = event;

  try {
    if (pieces && pieces.length > 0) {
      const existingRes = await db.collection('pieces').where({ _openid: OPENID }).get();
      const existingMap = {};
      for (const p of existingRes.data) {
        existingMap[p.instanceId] = p._id;
      }

      const batch = db.collection('pieces');
      for (const piece of pieces) {
        if (existingMap[piece.instanceId]) {
          await batch.doc(existingMap[piece.instanceId]).update({
            data: {
              level: piece.level,
              exp: piece.exp,
              hp: piece.hp,
              maxHp: piece.maxHp,
              atk: piece.atk,
              def: piece.def,
              lives: piece.lives,
              inHallOfFame: piece.inHallOfFame || false,
              skills: piece.skills || [],
              battlesPlayed: piece.battlesPlayed || 0,
              totalDamage: piece.totalDamage || 0,
              totalKills: piece.totalKills || 0,
              updatedAt: db.serverDate()
            }
          });
        } else {
          await batch.add({
            data: {
              _openid: OPENID,
              ...piece,
              createdAt: db.serverDate(),
              updatedAt: db.serverDate()
            }
          });
        }
      }
    }

    if (fields && Object.keys(fields).length > 0) {
      await db.collection('users').where({ _openid: OPENID }).update({
        data: {
          ...fields,
          updatedAt: db.serverDate()
        }
      });
    }

    return { success: true, syncedAt: Date.now() };
  } catch (e) {
    return { success: false, error: e.message };
  }
};
