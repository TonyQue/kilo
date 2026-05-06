const RARITY = { COMMON: 'common', RARE: 'rare', EPIC: 'epic', LEGENDARY: 'legendary' };

const EQUIPMENT_DATA = {
  universal: [
    { id: 'U-EQ-C01', name: '训练木剑', race: 'universal', rarity: 'common', type: 'weapon', price: 50, stats: { atk: 3 }, desc: '新兵训练用的木剑，聊胜于无', specialEffect: null },
    { id: 'U-EQ-C02', name: '布甲', race: 'universal', rarity: 'common', type: 'armor', price: 50, stats: { def: 2 }, desc: '普通的布制护甲，提供基本防护', specialEffect: null },
    { id: 'U-EQ-C03', name: '铁质护肩', race: 'universal', rarity: 'common', type: 'armor', price: 60, stats: { def: 3, hp: 10 }, desc: '铁铸护肩，能抵挡部分伤害', specialEffect: null },
    { id: 'U-EQ-C04', name: '草鞋', race: 'universal', rarity: 'common', type: 'accessory', price: 30, stats: { mov: 1 }, desc: '轻便的草鞋，行走如飞', specialEffect: null },
    { id: 'U-EQ-C05', name: '体力腰带', race: 'universal', rarity: 'common', type: 'accessory', price: 40, stats: { hp: 20 }, desc: '束紧腰带激发身体潜能', specialEffect: null },
    { id: 'U-EQ-R01', name: '精钢长剑', race: 'universal', rarity: 'rare', type: 'weapon', price: 150, stats: { atk: 7 }, desc: '百炼精钢打造的长剑，削铁如泥', specialEffect: { type: 'armorPen', value: 0.10 } },
    { id: 'U-EQ-R02', name: '锁子甲', race: 'universal', rarity: 'rare', type: 'armor', price: 150, stats: { def: 6, hp: 15 }, desc: '精铁锁甲，出色的防护力', specialEffect: { type: 'dmgReduction', value: 0.05 } },
    { id: 'U-EQ-R03', name: '力量指环', race: 'universal', rarity: 'rare', type: 'accessory', price: 120, stats: { atk: 5 }, desc: '蕴藏力量的指环', specialEffect: { type: 'critRate', value: 0.03 } },
    { id: 'U-EQ-R04', name: '守护披风', race: 'universal', rarity: 'rare', type: 'armor', price: 130, stats: { def: 4, hp: 25 }, desc: '附魔披风，提供额外守护', specialEffect: { type: 'shieldOnStart', value: 0.10 } },
    { id: 'U-EQ-R05', name: '精准护目镜', race: 'universal', rarity: 'rare', type: 'accessory', price: 120, stats: { atk: 3 }, desc: '提升远程攻击的精准度', specialEffect: { type: 'accuracy', value: 0.10 } },
    { id: 'U-EQ-E01', name: '龙鳞剑', race: 'universal', rarity: 'epic', type: 'weapon', price: 400, stats: { atk: 15, hp: 20 }, desc: '龙鳞锻造的利剑，附有龙威', specialEffect: { type: 'lifeSteal', value: 0.08 } },
    { id: 'U-EQ-E02', name: '秘银铠甲', race: 'universal', rarity: 'epic', type: 'armor', price: 400, stats: { def: 12, hp: 40 }, desc: '秘银打造的铠甲，轻若鸿毛坚若磐石', specialEffect: { type: 'dmgReflect', value: 0.10 } },
    { id: 'U-EQ-E03', name: '虚空之靴', race: 'universal', rarity: 'epic', type: 'accessory', price: 350, stats: { mov: 2, atk: 5 }, desc: '蕴含虚空之力的靴子', specialEffect: { type: 'extraMove', value: 1 } },
    { id: 'U-EQ-L01', name: '神王之冠', race: 'universal', rarity: 'legendary', type: 'accessory', price: 1000, stats: { hp: 60, atk: 10, def: 8, mov: 1 }, desc: '远古神王遗留的冠冕，拥有无穷力量', specialEffect: { type: 'allStatsPct', value: 0.10 } },
    { id: 'U-EQ-L02', name: '混沌之刃', race: 'universal', rarity: 'legendary', type: 'weapon', price: 1200, stats: { atk: 25 }, desc: '混沌初开时诞生的利刃，无坚不摧', specialEffect: { type: 'trueDamage', value: 0.15 } }
  ],
  fire: [
    { id: 'F-EQ-C01', name: '焰铁短刀', race: 'fire', rarity: 'common', type: 'weapon', price: 50, stats: { atk: 4 }, desc: '焰铁打造的短刀，微微发烫', specialEffect: null },
    { id: 'F-EQ-C02', name: '耐火皮甲', race: 'fire', rarity: 'common', type: 'armor', price: 50, stats: { def: 3, hp: 5 }, desc: '经过耐火处理的皮甲', specialEffect: null },
    { id: 'F-EQ-C03', name: '燧石护符', race: 'fire', rarity: 'common', type: 'accessory', price: 40, stats: { atk: 2 }, desc: '内含燧石的小护符，温暖如火', specialEffect: null },
    { id: 'F-EQ-C04', name: '火绒手套', race: 'fire', rarity: 'common', type: 'armor', price: 45, stats: { def: 2 }, desc: '特殊编织的手套，易燃但不伤手', specialEffect: { type: 'burnChance', value: 0.05 } },
    { id: 'F-EQ-R01', name: '烈焰长剑', race: 'fire', rarity: 'rare', type: 'weapon', price: 150, stats: { atk: 8 }, desc: '剑身缠绕火焰的长剑', specialEffect: { type: 'burnChance', value: 0.15 } },
    { id: 'F-EQ-R02', name: '凤凰羽衣', race: 'fire', rarity: 'rare', type: 'armor', price: 160, stats: { def: 5, hp: 20 }, desc: '凤凰羽毛编织的羽衣', specialEffect: { type: 'fireResist', value: 0.15 } },
    { id: 'F-EQ-R03', name: '余烬之戒', race: 'fire', rarity: 'rare', type: 'accessory', price: 130, stats: { atk: 4, hp: 10 }, desc: '用不灭余烬打造的戒指', specialEffect: { type: 'burnDamage', value: 0.20 } },
    { id: 'F-EQ-R04', name: '熔火护腿', race: 'fire', rarity: 'rare', type: 'armor', price: 140, stats: { def: 5 }, desc: '熔岩中锻造的护腿', specialEffect: { type: 'fireAura', value: 3 } },
    { id: 'F-EQ-E01', name: '日炎战斧', race: 'fire', rarity: 'epic', type: 'weapon', price: 420, stats: { atk: 14, hp: 15 }, desc: '蕴含太阳之力的战斧', specialEffect: { type: 'aoeBurn', value: 0.25 } },
    { id: 'F-EQ-E02', name: '烈焰之心', race: 'fire', rarity: 'epic', type: 'accessory', price: 380, stats: { atk: 8, hp: 30 }, desc: '跳动的火焰之心，赋予持有者烈焰之力', specialEffect: { type: 'lowHpBonus', value: 0.15 } },
    { id: 'F-EQ-E03', name: '龙焰铠甲', race: 'fire', rarity: 'epic', type: 'armor', price: 400, stats: { def: 10, hp: 35 }, desc: '龙焰淬炼的重铠', specialEffect: { type: 'fireShield', value: 0.12 } },
    { id: 'F-EQ-L01', name: '阿波羅之弓', race: 'fire', rarity: 'legendary', type: 'weapon', price: 1100, stats: { atk: 22, hp: 25 }, desc: '太阳神之弓，箭矢如烈日般灼烧一切', specialEffect: { type: 'burnAll', value: 0.30 } },
    { id: 'F-EQ-L02', name: '凤凰涅槃冠', race: 'fire', rarity: 'legendary', type: 'accessory', price: 1200, stats: { hp: 50, atk: 10, def: 5 }, desc: '凤凰涅槃时留下的冠冕，拥有重生之力', specialEffect: { type: 'reviveOnce', value: 0.40 } }
  ],
  frost: [
    { id: 'Fr-EQ-C01', name: '冰晶匕首', race: 'frost', rarity: 'common', type: 'weapon', price: 50, stats: { atk: 3 }, desc: '冰晶凝结的匕首，锋利而寒冷', specialEffect: null },
    { id: 'Fr-EQ-C02', name: '雪狼皮甲', race: 'frost', rarity: 'common', type: 'armor', price: 50, stats: { def: 3, hp: 5 }, desc: '雪狼皮缝制的皮甲', specialEffect: null },
    { id: 'Fr-EQ-C03', name: '冰珠项链', race: 'frost', rarity: 'common', type: 'accessory', price: 40, stats: { hp: 15 }, desc: '冰珠串成的项链，触感冰凉', specialEffect: null },
    { id: 'Fr-EQ-C04', name: '霜纹护腕', race: 'frost', rarity: 'common', type: 'armor', price: 45, stats: { def: 2 }, desc: '刻有霜纹的护腕', specialEffect: { type: 'freezeChance', value: 0.05 } },
    { id: 'Fr-EQ-R01', name: '寒冰战锤', race: 'frost', rarity: 'rare', type: 'weapon', price: 150, stats: { atk: 7, hp: 10 }, desc: '凝结万载寒冰的战锤', specialEffect: { type: 'freezeChance', value: 0.12 } },
    { id: 'Fr-EQ-R02', name: '冰鳞甲', race: 'frost', rarity: 'rare', type: 'armor', price: 160, stats: { def: 6, hp: 15 }, desc: '冰龙鳞片制成的铠甲', specialEffect: { type: 'frostResist', value: 0.15 } },
    { id: 'Fr-EQ-R03', name: '寒冰之核', race: 'frost', rarity: 'rare', type: 'accessory', price: 130, stats: { def: 4, hp: 20 }, desc: '极寒之地的冰核，散发凛冽寒气', specialEffect: { type: 'slowOnHit', value: 0.20 } },
    { id: 'Fr-EQ-R04', name: '雪地长靴', race: 'frost', rarity: 'rare', type: 'accessory', price: 120, stats: { mov: 1, def: 2 }, desc: '适合雪地行军的长靴', specialEffect: { type: 'immuneSlow', value: 1 } },
    { id: 'Fr-EQ-E01', name: '永冻之枪', race: 'frost', rarity: 'epic', type: 'weapon', price: 420, stats: { atk: 13, hp: 20 }, desc: '冰封万物的长枪', specialEffect: { type: 'freezeOnCrit', value: 0.50 } },
    { id: 'Fr-EQ-E02', name: '冰霜之心', race: 'frost', rarity: 'epic', type: 'accessory', price: 380, stats: { def: 6, hp: 35 }, desc: '凛冬之心，持有者免疫冰冻并增强冰系伤害', specialEffect: { type: 'immuneFreeze', value: 1 } },
    { id: 'Fr-EQ-E03', name: '极寒之拥', race: 'frost', rarity: 'epic', type: 'armor', price: 400, stats: { def: 10, hp: 30 }, desc: '拥抱极寒的铠甲，冻结靠近的敌人', specialEffect: { type: 'freezeAura', value: 0.10 } },
    { id: 'Fr-EQ-L01', name: '冰川巨盾', race: 'frost', rarity: 'legendary', type: 'armor', price: 1100, stats: { def: 18, hp: 50 }, desc: '万载冰川铸就的巨盾，无可撼动', specialEffect: { type: 'dmgReduction', value: 0.20 } },
    { id: 'Fr-EQ-L02', name: '绝对零度宝珠', race: 'frost', rarity: 'legendary', type: 'accessory', price: 1200, stats: { atk: 8, def: 8, hp: 40 }, desc: '蕴含绝对零度的宝珠，冰封一切', specialEffect: { type: 'freezeAllOnKill', value: 1 } }
  ],
  storm: [
    { id: 'S-EQ-C01', name: '雷击木棍', race: 'storm', rarity: 'common', type: 'weapon', price: 50, stats: { atk: 3 }, desc: '被雷击过的木棍，残留雷电之力', specialEffect: null },
    { id: 'S-EQ-C02', name: '轻羽披风', race: 'storm', rarity: 'common', type: 'armor', price: 50, stats: { def: 2, mov: 1 }, desc: '羽毛编织的披风，轻盈无比', specialEffect: null },
    { id: 'S-EQ-C03', name: '风语吊坠', race: 'storm', rarity: 'common', type: 'accessory', price: 40, stats: { atk: 2 }, desc: '能听见风之低语的吊坠', specialEffect: null },
    { id: 'S-EQ-C04', name: '闪电护符', race: 'storm', rarity: 'common', type: 'accessory', price: 45, stats: { atk: 2, mov: 1 }, desc: '微弱的闪电护符', specialEffect: { type: 'dodgeChance', value: 0.03 } },
    { id: 'S-EQ-R01', name: '雷霆之刃', race: 'storm', rarity: 'rare', type: 'weapon', price: 150, stats: { atk: 8, mov: 1 }, desc: '缠绕雷霆的利刃', specialEffect: { type: 'critRate', value: 0.05 } },
    { id: 'S-EQ-R02', name: '雷电铠甲', race: 'storm', rarity: 'rare', type: 'armor', price: 160, stats: { def: 4, hp: 15 }, desc: '充入雷电之力的铠甲', specialEffect: { type: 'thunderResist', value: 0.15 } },
    { id: 'S-EQ-R03', name: '疾风之靴', race: 'storm', rarity: 'rare', type: 'accessory', price: 140, stats: { mov: 2, atk: 2 }, desc: '蕴含风之力的靴子，跑如疾风', specialEffect: { type: 'extraMove', value: 1 } },
    { id: 'S-EQ-R04', name: '风暴护目镜', race: 'storm', rarity: 'rare', type: 'accessory', price: 120, stats: { atk: 3 }, desc: '风暴中也能清晰视物的护目镜', specialEffect: { type: 'accuracy', value: 0.10 } },
    { id: 'S-EQ-E01', name: '奔雷剑', race: 'storm', rarity: 'epic', type: 'weapon', price: 420, stats: { atk: 14, mov: 1 }, desc: '剑出如雷霆万钧', specialEffect: { type: 'extraActionOnKill', value: 1 } },
    { id: 'S-EQ-E02', name: '云隐披风', race: 'storm', rarity: 'epic', type: 'armor', price: 380, stats: { def: 6, hp: 25 }, desc: '融入云层的披风，身形若隐若现', specialEffect: { type: 'dodgeChance', value: 0.08 } },
    { id: 'S-EQ-E03', name: '雷神之锤', race: 'storm', rarity: 'epic', type: 'weapon', price: 450, stats: { atk: 16 }, desc: '雷神遗落人间的战锤', specialEffect: { type: 'aoeOnCrit', value: 0.50 } },
    { id: 'S-EQ-L01', name: '风神之翼', race: 'storm', rarity: 'legendary', type: 'accessory', price: 1100, stats: { mov: 3, atk: 8, def: 4 }, desc: '风神之翼，翱翔九天', specialEffect: { type: 'flyMovement', value: 1 } },
    { id: 'S-EQ-L02', name: '宙斯之雷', race: 'storm', rarity: 'legendary', type: 'weapon', price: 1300, stats: { atk: 24, mov: 1 }, desc: '众神之王的雷霆之力', specialEffect: { type: 'chainLightning', value: 0.40 } }
  ],
  stone: [
    { id: 'St-EQ-C01', name: '石锤', race: 'stone', rarity: 'common', type: 'weapon', price: 50, stats: { atk: 4, hp: 5 }, desc: '粗犷的石锤，势大力沉', specialEffect: null },
    { id: 'St-EQ-C02', name: '石板甲', race: 'stone', rarity: 'common', type: 'armor', price: 55, stats: { def: 4, hp: 10 }, desc: '石板拼接的重甲', specialEffect: null },
    { id: 'St-EQ-C03', name: '岩石护符', race: 'stone', rarity: 'common', type: 'accessory', price: 40, stats: { def: 3 }, desc: '岩石雕刻的护符，坚固厚重', specialEffect: null },
    { id: 'St-EQ-C04', name: '大地之靴', race: 'stone', rarity: 'common', type: 'accessory', price: 45, stats: { def: 2, hp: 10 }, desc: '连接大地的靴子', specialEffect: null },
    { id: 'St-EQ-R01', name: '碎岩战斧', race: 'stone', rarity: 'rare', type: 'weapon', price: 150, stats: { atk: 8, hp: 15 }, desc: '能劈开岩石的战斧', specialEffect: { type: 'armorPen', value: 0.15 } },
    { id: 'St-EQ-R02', name: '花岗岩铠甲', race: 'stone', rarity: 'rare', type: 'armor', price: 170, stats: { def: 8, hp: 25 }, desc: '花岗岩般坚不可摧的铠甲', specialEffect: { type: 'dmgReduction', value: 0.08 } },
    { id: 'St-EQ-R03', name: '山岭护肩', race: 'stone', rarity: 'rare', type: 'armor', price: 150, stats: { def: 6, hp: 20 }, desc: '山岭巨人的护肩', specialEffect: { type: 'taunt', value: 1 } },
    { id: 'St-EQ-R04', name: '地脉指环', race: 'stone', rarity: 'rare', type: 'accessory', price: 130, stats: { hp: 30, def: 3 }, desc: '连接地脉的指环', specialEffect: { type: 'regenPerTurn', value: 5 } },
    { id: 'St-EQ-E01', name: '大地之锤', race: 'stone', rarity: 'epic', type: 'weapon', price: 420, stats: { atk: 12, hp: 30, def: 5 }, desc: '大地之力灌注的战锤', specialEffect: { type: 'stunChance', value: 0.20 } },
    { id: 'St-EQ-E02', name: '玄武甲', race: 'stone', rarity: 'epic', type: 'armor', price: 450, stats: { def: 14, hp: 40 }, desc: '玄武神兽的甲壳', specialEffect: { type: 'dmgReduction', value: 0.12 } },
    { id: 'St-EQ-E03', name: '不灭石心', race: 'stone', rarity: 'epic', type: 'accessory', price: 380, stats: { hp: 50, def: 5 }, desc: '永不磨灭的石头心脏', specialEffect: { type: 'reviveOnce', value: 0.30 } },
    { id: 'St-EQ-L01', name: '盖亚之盾', race: 'stone', rarity: 'legendary', type: 'armor', price: 1200, stats: { def: 20, hp: 60 }, desc: '大地母神盖亚的盾牌，不可摧毁', specialEffect: { type: 'invincibleShield', value: 1 } },
    { id: 'St-EQ-L02', name: '泰坦之力', race: 'stone', rarity: 'legendary', type: 'weapon', price: 1100, stats: { atk: 18, hp: 50, def: 8 }, desc: '远古泰坦的力量结晶', specialEffect: { type: 'giantForm', value: 0.20 } }
  ],
  nature: [
    { id: 'N-EQ-C01', name: '藤蔓鞭', race: 'nature', rarity: 'common', type: 'weapon', price: 50, stats: { atk: 3 }, desc: '坚韧的藤蔓编织成的鞭子', specialEffect: null },
    { id: 'N-EQ-C02', name: '树皮甲', race: 'nature', rarity: 'common', type: 'armor', price: 50, stats: { def: 3, hp: 8 }, desc: '千年树皮制作的铠甲', specialEffect: null },
    { id: 'N-EQ-C03', name: '生命种子', race: 'nature', rarity: 'common', type: 'accessory', price: 40, stats: { hp: 15 }, desc: '蕴含生命力的种子', specialEffect: null },
    { id: 'N-EQ-C04', name: '翠蔓护腕', race: 'nature', rarity: 'common', type: 'armor', price: 45, stats: { def: 2, hp: 5 }, desc: '翠绿藤蔓编织的护腕', specialEffect: { type: 'regenPerTurn', value: 2 } },
    { id: 'N-EQ-R01', name: '荆棘长矛', race: 'nature', rarity: 'rare', type: 'weapon', price: 150, stats: { atk: 7, hp: 10 }, desc: '布满荆棘的长矛', specialEffect: { type: 'lifeSteal', value: 0.05 } },
    { id: 'N-EQ-R02', name: '精灵轻甲', race: 'nature', rarity: 'rare', type: 'armor', price: 160, stats: { def: 5, hp: 20 }, desc: '精灵打造的轻甲,与自然共鸣', specialEffect: { type: 'dodgeChance', value: 0.05 } },
    { id: 'N-EQ-R03', name: '自然之环', race: 'nature', rarity: 'rare', type: 'accessory', price: 140, stats: { hp: 25, atk: 3 }, desc: '自然之力编织的花环', specialEffect: { type: 'regenPerTurn', value: 5 } },
    { id: 'N-EQ-R04', name: '森林斗篷', race: 'nature', rarity: 'rare', type: 'armor', price: 140, stats: { def: 4, hp: 20 }, desc: '融入森林的斗篷', specialEffect: { type: 'healOnKill', value: 0.10 } },
    { id: 'N-EQ-E01', name: '生命之杖', race: 'nature', rarity: 'epic', type: 'weapon', price: 420, stats: { atk: 10, hp: 35 }, desc: '生命之树的树枝制成的法杖', specialEffect: { type: 'healAllyOnAttack', value: 0.10 } },
    { id: 'N-EQ-E02', name: '翡翠铠甲', race: 'nature', rarity: 'epic', type: 'armor', price: 400, stats: { def: 8, hp: 40 }, desc: '翡翠雕琢的铠甲,生机盎然', specialEffect: { type: 'regenPerTurn', value: 10 } },
    { id: 'N-EQ-E03', name: '自然恩赐', race: 'nature', rarity: 'epic', type: 'accessory', price: 380, stats: { hp: 45, def: 4, atk: 4 }, desc: '大自然赐福的圣物', specialEffect: { type: 'reviveAllyOnDeath', value: 0.30 } },
    { id: 'N-EQ-L01', name: '世界树之叶', race: 'nature', rarity: 'legendary', type: 'accessory', price: 1100, stats: { hp: 80, atk: 6, def: 6 }, desc: '世界树的嫩叶,蕴含无尽生机', specialEffect: { type: 'regenPerTurn', value: 15 } },
    { id: 'N-EQ-L02', name: '生命之源', race: 'nature', rarity: 'legendary', type: 'weapon', price: 1200, stats: { atk: 16, hp: 50, def: 6 }, desc: '生命源泉凝结的法杖,生死人肉白骨', specialEffect: { type: 'fullHealOnKill', value: 1 } }
  ],
  shadow: [
    { id: 'Sh-EQ-C01', name: '黑曜匕首', race: 'shadow', rarity: 'common', type: 'weapon', price: 50, stats: { atk: 4 }, desc: '黑曜石打磨的匕首,锋利而致命', specialEffect: null },
    { id: 'Sh-EQ-C02', name: '暗影斗篷', race: 'shadow', rarity: 'common', type: 'armor', price: 50, stats: { def: 2, hp: 5 }, desc: '融入阴影的斗篷', specialEffect: null },
    { id: 'Sh-EQ-C03', name: '夜明珠', race: 'shadow', rarity: 'common', type: 'accessory', price: 40, stats: { atk: 2 }, desc: '黑暗中发光的珠子', specialEffect: null },
    { id: 'Sh-EQ-C04', name: '影之护符', race: 'shadow', rarity: 'common', type: 'accessory', price: 45, stats: { atk: 2, mov: 1 }, desc: '暗影凝结的护符', specialEffect: { type: 'critRate', value: 0.03 } },
    { id: 'Sh-EQ-R01', name: '暗影之刃', race: 'shadow', rarity: 'rare', type: 'weapon', price: 150, stats: { atk: 9 }, desc: '淬入暗影的利刃', specialEffect: { type: 'critRate', value: 0.06 } },
    { id: 'Sh-EQ-R02', name: '幽魂披风', race: 'shadow', rarity: 'rare', type: 'armor', price: 160, stats: { def: 4, hp: 10 }, desc: '幽魂编织的披风', specialEffect: { type: 'dodgeChance', value: 0.05 } },
    { id: 'Sh-EQ-R03', name: '暗影步靴', race: 'shadow', rarity: 'rare', type: 'accessory', price: 140, stats: { mov: 1, atk: 4 }, desc: '在阴影中穿梭的靴子', specialEffect: { type: 'shadowStep', value: 1 } },
    { id: 'Sh-EQ-R04', name: '沉默面具', race: 'shadow', rarity: 'rare', type: 'accessory', price: 130, stats: { atk: 3, def: 3 }, desc: '令敌人沉默的恐怖面具', specialEffect: { type: 'silenceOnHit', value: 0.10 } },
    { id: 'Sh-EQ-E01', name: '弑君者', race: 'shadow', rarity: 'epic', type: 'weapon', price: 450, stats: { atk: 16 }, desc: '沾染王者之血的匕首', specialEffect: { type: 'execute', value: 0.15 } },
    { id: 'Sh-EQ-E02', name: '暗影帷幕', race: 'shadow', rarity: 'epic', type: 'armor', price: 380, stats: { def: 6, hp: 20 }, desc: '暗影织就的帷幕', specialEffect: { type: 'firstHitImmunity', value: 1 } },
    { id: 'Sh-EQ-E03', name: '死亡徽记', race: 'shadow', rarity: 'epic', type: 'accessory', price: 400, stats: { atk: 8, hp: 15 }, desc: '死神留下的徽记', specialEffect: { type: 'markOnHit', value: 0.20 } },
    { id: 'Sh-EQ-L01', name: '影之哀伤', race: 'shadow', rarity: 'legendary', type: 'weapon', price: 1200, stats: { atk: 26 }, desc: '承载无尽哀伤的影之剑', specialEffect: { type: 'backstab', value: 0.50 } },
    { id: 'Sh-EQ-L02', name: '暗影神石', race: 'shadow', rarity: 'legendary', type: 'accessory', price: 1100, stats: { atk: 12, def: 6, hp: 30 }, desc: '暗影位面的神石', specialEffect: { type: 'invisibility', value: 1 } }
  ]
};

const ALL_EQUIPMENT = [];
for (const race of Object.keys(EQUIPMENT_DATA)) {
  for (const eq of EQUIPMENT_DATA[race]) {
    ALL_EQUIPMENT.push(eq);
  }
}

const EQUIPMENT_BY_ID = {};
for (const eq of ALL_EQUIPMENT) {
  EQUIPMENT_BY_ID[eq.id] = eq;
}

const EQUIPMENT_BY_RACE = {};
for (const race of Object.keys(EQUIPMENT_DATA)) {
  EQUIPMENT_BY_RACE[race] = EQUIPMENT_DATA[race];
}

module.exports = { EQUIPMENT_DATA, ALL_EQUIPMENT, EQUIPMENT_BY_ID, EQUIPMENT_BY_RACE };
