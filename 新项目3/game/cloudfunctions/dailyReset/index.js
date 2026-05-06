const cloud = require('wx-server-sdk');
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });
const db = cloud.database();

exports.main = async (event, context) => {
  const type = event.type || 'daily';

  try {
    if (type === 'daily') {
      await db.collection('tasks').where({ type: 'daily' }).update({
        data: {
          completed: false,
          progress: 0,
          resetAt: db.serverDate()
        }
      });
    }

    if (type === 'weekly') {
      const raceList = ['fire', 'frost', 'storm', 'stone', 'nature', 'shadow'];
      const weekNumber = Math.floor(Date.now() / (7 * 24 * 60 * 60 * 1000));
      const currentTheme = raceList[weekNumber % raceList.length];

      await db.collection('tasks').where({ type: 'weekly' }).update({
        data: {
          completed: false,
          progress: 0,
          resetAt: db.serverDate()
        }
      });

      await db.collection('config').where({ key: 'weeklyTheme' }).update({
        data: {
          value: currentTheme,
          updatedAt: db.serverDate()
        }
      });
    }

    return { success: true, type, resetAt: new Date().toISOString() };
  } catch (e) {
    return { success: false, error: e.message };
  }
};
