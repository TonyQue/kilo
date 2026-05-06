const RACE_PREFIXES = {
  universal: 'G', fire: 'F', frost: 'Fr', storm: 'S', stone: 'St', nature: 'N', shadow: 'Sh'
};

const EQUIPMENT_DATA = {
  universal: [
    { id: 'G-C01', name: '短剑', race: 'universal', rarity: 'common', type: 'weapon', price: 25, stats: { atk: 8 }, desc: '一柄普通的短剑', specialEffect: null },
    { id: 'G-C02', name: '长弓', race: 'universal', rarity: 'common', type: 'weapon', price: 30, stats: { atk: 6 }, desc: '一把普通的长弓，射程较远', specialEffect: { type: 'rangeBonus', value: 1 } },
    { id: 'G-C03', name: '皮甲', race: 'universal', rarity: 'common', type: 'armor', price: 25, stats: { hp: 50 }, desc: '普通的皮制护甲', specialEffect: null },
    { id: 'G-C04', name: '锁甲', race: 'universal', rarity: 'common', type: 'armor', price: 35, stats: { hp: 40, def: 5 }, desc: '铁环编织的锁甲', specialEffect: null },
    { id: 'G-C05', name: '布鞋', race: 'universal', rarity: 'common', type: 'accessory', price: 20, stats: { mov: 1 }, desc: '普通的布鞋', specialEffect: null },
    { id: 'G-C06', name: '皮靴', race: 'universal', rarity: 'common', type: 'accessory', price: 30, stats: { mov: 1 }, desc: '结实的皮靴', specialEffect: { type: 'dodgeChance', value: 0.05 } },
    { id: 'G-R01', name: '铁剑', race: 'universal', rarity: 'rare', type: 'weapon', price: 60, stats: { atk: 15 }, desc: '精铁打造的长剑', specialEffect: null },
    { id: 'G-R02', name: '淬毒匕首', race: 'universal', rarity: 'rare', type: 'weapon', price: 65, stats: { atk: 12 }, desc: '淬有剧毒的匕首', specialEffect: { type: 'poisonOnHit', value: 0.05 } },
    { id: 'G-R03', name: '战甲', race: 'universal', rarity: 'rare', type: 'armor', price: 60, stats: { hp: 100, def: 8 }, desc: '战场上的标准战甲', specialEffect: null },
    { id: 'G-R04', name: '敏捷护符', race: 'universal', rarity: 'rare', type: 'accessory', price: 55, stats: {}, desc: '提升佩戴者敏捷的护符', specialEffect: { type: 'dodgeChance', value: 0.10 } },
    { id: 'G-E01', name: '钢剑', race: 'universal', rarity: 'epic', type: 'weapon', price: 120, stats: { atk: 25 }, desc: '百炼钢剑，削铁如泥', specialEffect: { type: 'critRate', value: 0.15 } },
    { id: 'G-E02', name: '骑士胸甲', race: 'universal', rarity: 'epic', type: 'armor', price: 130, stats: { hp: 180, def: 15 }, desc: '骑士专用的精良胸甲', specialEffect: { type: 'critDmgReduction', value: 0.30 } },
    { id: 'G-E03', name: '疾风之靴', race: 'universal', rarity: 'epic', type: 'accessory', price: 110, stats: { mov: 2 }, desc: '注入风之力的靴子', specialEffect: { type: 'dodgeChance', value: 0.15 } },
    { id: 'G-L01', name: '神圣之剑', race: 'universal', rarity: 'legendary', type: 'weapon', price: 280, stats: { atk: 40 }, desc: '圣光灌注的神剑', specialEffect: { type: 'lifeSteal', value: 0.10 }, activeSkill: { name: '神圣一击', desc: '造成200%攻击伤害，治疗己方生命最低棋子20%最大生命', cooldown: 5 } },
    { id: 'G-L02', name: '龙鳞胸甲', race: 'universal', rarity: 'legendary', type: 'armor', price: 300, stats: { hp: 300, def: 25 }, desc: '龙鳞锻造的胸甲', specialEffect: { type: 'lowHpDmgReduction', value: 0.30 }, activeSkill: { name: '龙息护体', desc: '获得150%生命的护盾，持续2回合', cooldown: 6 } }
  ],
  fire: [
    { id: 'F-C01', name: '火焰短剑', race: 'fire', rarity: 'common', type: 'weapon', price: 30, stats: { atk: 10 }, desc: '剑身缠绕火焰的短剑', specialEffect: { type: 'burnChance', value: 0.03 } },
    { id: 'F-C02', name: '火焰长弓', race: 'fire', rarity: 'common', type: 'weapon', price: 35, stats: { atk: 8 }, desc: '箭矢附有火星的长弓', specialEffect: { type: 'rangeBonus', value: 1 } },
    { id: 'F-C03', name: '火焰皮甲', race: 'fire', rarity: 'common', type: 'armor', price: 30, stats: { hp: 60 }, desc: '耐火的皮甲', specialEffect: { type: 'fireResist', value: 0.10 } },
    { id: 'F-C04', name: '火焰锁甲', race: 'fire', rarity: 'common', type: 'armor', price: 40, stats: { hp: 50, def: 5 }, desc: '火焰纹饰的锁甲', specialEffect: null },
    { id: 'F-C05', name: '火焰布鞋', race: 'fire', rarity: 'common', type: 'accessory', price: 25, stats: { mov: 1 }, desc: '轻便的布鞋', specialEffect: null },
    { id: 'F-C06', name: '火焰皮靴', race: 'fire', rarity: 'common', type: 'accessory', price: 35, stats: { mov: 1 }, desc: '结实的皮靴', specialEffect: { type: 'dodgeChance', value: 0.05 } },
    { id: 'F-R01', name: '烈焰剑', race: 'fire', rarity: 'rare', type: 'weapon', price: 65, stats: { atk: 18 }, desc: '缠绕烈焰的长剑', specialEffect: { type: 'burnDamageBoost', value: 0.30 } },
    { id: 'F-R02', name: '烈焰法杖', race: 'fire', rarity: 'rare', type: 'weapon', price: 70, stats: { atk: 15 }, desc: '蕴含火焰之力的法杖', specialEffect: { type: 'rangeBonus', value: 1 } },
    { id: 'F-R03', name: '烈焰战甲', race: 'fire', rarity: 'rare', type: 'armor', price: 70, stats: { hp: 120, def: 10 }, desc: '烈焰淬炼的战甲', specialEffect: { type: 'burnDurationBoost', value: 1 } },
    { id: 'F-R04', name: '烈焰护符', race: 'fire', rarity: 'rare', type: 'accessory', price: 60, stats: { atk: 8 }, desc: '散发烈焰气息的护符', specialEffect: { type: 'lowHpAtkBoost', value: 0.10 } },
    { id: 'F-E01', name: '焚烬之刃', race: 'fire', rarity: 'epic', type: 'weapon', price: 130, stats: { atk: 30 }, desc: '能焚尽一切的利刃', specialEffect: { type: 'burnDamageBoost', value: 0.50 }, extraEffects: [{ type: 'critRate', value: 0.10 }], activeSkill: { name: '烈焰斩', desc: '对1列敌人造成100%攻击伤害，附加3层灼烧', cooldown: 5 } },
    { id: 'F-E02', name: '凤凰羽衣', race: 'fire', rarity: 'epic', type: 'armor', price: 140, stats: { hp: 200, def: 18 }, desc: '凤凰羽毛编织的羽衣', specialEffect: { type: 'reviveChance', value: 0.30 } },
    { id: 'F-L01', name: '凤凰之羽', race: 'fire', rarity: 'legendary', type: 'accessory', price: 300, stats: { hp: 150, atk: 25 }, desc: '凤凰涅槃时留下的神羽', specialEffect: { type: 'reviveChance', value: 0.50 }, extraEffects: [{ type: 'maxReviveOnce', value: 1 }], activeSkill: { name: '涅槃', desc: '立即复活并恢复50%生命，驱散所有负面状态', cooldown: 8 } }
  ],
  frost: [
    { id: 'Fr-C01', name: '冰霜短剑', race: 'frost', rarity: 'common', type: 'weapon', price: 30, stats: { atk: 10 }, desc: '寒气缠绕的短剑', specialEffect: { type: 'slowChance', value: 0.10 } },
    { id: 'Fr-C02', name: '冰霜长弓', race: 'frost', rarity: 'common', type: 'weapon', price: 35, stats: { atk: 8 }, desc: '箭矢附有寒气的长弓', specialEffect: { type: 'rangeBonus', value: 1 } },
    { id: 'Fr-C03', name: '冰霜皮甲', race: 'frost', rarity: 'common', type: 'armor', price: 30, stats: { hp: 60 }, desc: '抵御寒冷的皮甲', specialEffect: { type: 'frostResist', value: 0.10 } },
    { id: 'Fr-C04', name: '冰霜锁甲', race: 'frost', rarity: 'common', type: 'armor', price: 40, stats: { hp: 50, def: 5 }, desc: '冰霜纹饰的锁甲', specialEffect: null },
    { id: 'Fr-C05', name: '冰霜布鞋', race: 'frost', rarity: 'common', type: 'accessory', price: 25, stats: { mov: 1 }, desc: '轻便的布鞋', specialEffect: null },
    { id: 'Fr-C06', name: '冰霜皮靴', race: 'frost', rarity: 'common', type: 'accessory', price: 35, stats: { mov: 1 }, desc: '结实的皮靴', specialEffect: { type: 'dodgeChance', value: 0.05 } },
    { id: 'Fr-R01', name: '寒霜剑', race: 'frost', rarity: 'rare', type: 'weapon', price: 65, stats: { atk: 18 }, desc: '凝结寒霜的长剑', specialEffect: { type: 'freezeChance', value: 0.10 } },
    { id: 'Fr-R02', name: '寒霜法杖', race: 'frost', rarity: 'rare', type: 'weapon', price: 70, stats: { atk: 15 }, desc: '蕴含冰霜之力的法杖', specialEffect: { type: 'rangeBonus', value: 1 } },
    { id: 'Fr-R03', name: '寒霜战甲', race: 'frost', rarity: 'rare', type: 'armor', price: 70, stats: { hp: 120, def: 10 }, desc: '寒霜淬炼的战甲', specialEffect: { type: 'freezeDurationBoost', value: 1 } },
    { id: 'Fr-R04', name: '寒霜护符', race: 'frost', rarity: 'rare', type: 'accessory', price: 60, stats: { def: 8 }, desc: '散发寒气的护符', specialEffect: { type: 'slowAttacker', value: 0.20 } },
    { id: 'Fr-E01', name: '永冻之刃', race: 'frost', rarity: 'epic', type: 'weapon', price: 130, stats: { atk: 30 }, desc: '永不融化的冰刃', specialEffect: { type: 'freezeChance', value: 0.15 }, extraEffects: [{ type: 'dmgToFrozen', value: 0.30 }], activeSkill: { name: '冰封', desc: '冻结单体目标2回合', cooldown: 5 } },
    { id: 'Fr-E02', name: '冰晶胸甲', race: 'frost', rarity: 'epic', type: 'armor', price: 140, stats: { hp: 200, def: 18 }, desc: '冰晶凝结的胸甲', specialEffect: { type: 'freezeOnHit', value: 0.15 } },
    { id: 'Fr-L01', name: '永恒冻土', race: 'frost', rarity: 'legendary', type: 'accessory', price: 300, stats: { hp: 150, def: 20 }, desc: '永冻之土凝结的宝珠', specialEffect: { type: 'frozenBurn', value: 0.10 }, activeSkill: { name: '绝对零度', desc: '冻结所有敌人1回合，被冻结目标额外受到50%伤害', cooldown: 7 } }
  ],
  storm: [
    { id: 'S-C01', name: '疾风短剑', race: 'storm', rarity: 'common', type: 'weapon', price: 30, stats: { atk: 10 }, desc: '轻如疾风的短剑', specialEffect: { type: 'extraActionChance', value: 0.10 } },
    { id: 'S-C02', name: '疾风长弓', race: 'storm', rarity: 'common', type: 'weapon', price: 35, stats: { atk: 8 }, desc: '箭矢可穿透目标的长弓', specialEffect: { type: 'pierceShot', value: 1 } },
    { id: 'S-C03', name: '疾风皮甲', race: 'storm', rarity: 'common', type: 'armor', price: 30, stats: { hp: 60 }, desc: '轻便的皮甲', specialEffect: { type: 'moveSpeed', value: 0.5 } },
    { id: 'S-C04', name: '疾风锁甲', race: 'storm', rarity: 'common', type: 'armor', price: 40, stats: { hp: 50, def: 5 }, desc: '疾风纹饰的锁甲', specialEffect: { type: 'dodgeChance', value: 0.05 } },
    { id: 'S-C05', name: '疾风布鞋', race: 'storm', rarity: 'common', type: 'accessory', price: 25, stats: { mov: 1 }, desc: '轻便的布鞋', specialEffect: null },
    { id: 'S-C06', name: '疾风皮靴', race: 'storm', rarity: 'common', type: 'accessory', price: 35, stats: { mov: 1 }, desc: '结实的皮靴', specialEffect: { type: 'dodgeChance', value: 0.08 } },
    { id: 'S-R01', name: '风暴剑', race: 'storm', rarity: 'rare', type: 'weapon', price: 65, stats: { atk: 18 }, desc: '缠绕风暴的长剑', specialEffect: { type: 'extraActionOnKill', value: 1 } },
    { id: 'S-R02', name: '风暴法杖', race: 'storm', rarity: 'rare', type: 'weapon', price: 70, stats: { atk: 15 }, desc: '蕴含风暴之力的法杖', specialEffect: { type: 'bounceAttack', value: 1 } },
    { id: 'S-R03', name: '风暴战甲', race: 'storm', rarity: 'rare', type: 'armor', price: 70, stats: { hp: 120, def: 10 }, desc: '风暴淬炼的战甲', specialEffect: { type: 'dodgeChance', value: 0.10 } },
    { id: 'S-R04', name: '风暴护符', race: 'storm', rarity: 'rare', type: 'accessory', price: 60, stats: { mov: 1 }, desc: '蕴含风暴之力的护符', specialEffect: { type: 'dodgeChance', value: 0.12 } },
    { id: 'S-E01', name: '雷霆之刃', race: 'storm', rarity: 'epic', type: 'weapon', price: 130, stats: { atk: 30 }, desc: '雷霆缠绕的利刃', specialEffect: { type: 'lightningDmgBoost', value: 0.40 }, extraEffects: [{ type: 'critRate', value: 0.10 }], activeSkill: { name: '闪电冲击', desc: '瞬移至目标身边造成150%攻击伤害，然后瞬移回原位', cooldown: 4 } },
    { id: 'S-E02', name: '风神胸甲', race: 'storm', rarity: 'epic', type: 'armor', price: 140, stats: { hp: 200, def: 18 }, desc: '风神赐福的胸甲', specialEffect: { type: 'healOnKill', value: 0.15 } },
    { id: 'S-L01', name: '雷霆之心', race: 'storm', rarity: 'legendary', type: 'accessory', price: 300, stats: { atk: 25 }, desc: '雷霆之力凝聚的宝石', specialEffect: { type: 'doubleActionOnKill', value: 1 }, extraEffects: [{ type: 'dodgeChance', value: 0.15 }], activeSkill: { name: '雷霆万钧', desc: '对所有敌人造成80%攻击伤害，30%概率使其沉默1回合', cooldown: 6 } }
  ],
  stone: [
    { id: 'St-C01', name: '岩壁短剑', race: 'stone', rarity: 'common', type: 'weapon', price: 30, stats: { atk: 10 }, desc: '沉重的短剑', specialEffect: { type: 'stunChance', value: 0.10 } },
    { id: 'St-C02', name: '岩壁长弓', race: 'stone', rarity: 'common', type: 'weapon', price: 35, stats: { atk: 8 }, desc: '箭矢沉重的长弓', specialEffect: { type: 'dmgBoost', value: 0.10 } },
    { id: 'St-C03', name: '岩壁皮甲', race: 'stone', rarity: 'common', type: 'armor', price: 30, stats: { hp: 60 }, desc: '坚固的皮甲', specialEffect: { type: 'dmgReduction', value: 0.05 } },
    { id: 'St-C04', name: '岩壁锁甲', race: 'stone', rarity: 'common', type: 'armor', price: 40, stats: { hp: 50, def: 5 }, desc: '岩石纹饰的锁甲', specialEffect: null },
    { id: 'St-C05', name: '岩壁布鞋', race: 'stone', rarity: 'common', type: 'accessory', price: 25, stats: { mov: 1 }, desc: '轻便的布鞋', specialEffect: null },
    { id: 'St-C06', name: '岩壁皮靴', race: 'stone', rarity: 'common', type: 'accessory', price: 35, stats: { mov: 1 }, desc: '结实的皮靴', specialEffect: { type: 'dodgeChance', value: 0.05 } },
    { id: 'St-R01', name: '磐石剑', race: 'stone', rarity: 'rare', type: 'weapon', price: 65, stats: { atk: 18 }, desc: '磐石般沉重的剑', specialEffect: { type: 'dmgBoost', value: 0.10 } },
    { id: 'St-R02', name: '磐石法杖', race: 'stone', rarity: 'rare', type: 'weapon', price: 70, stats: { atk: 15 }, desc: '蕴含大地之力的法杖', specialEffect: { type: 'stunChance', value: 0.10 } },
    { id: 'St-R03', name: '磐石战甲', race: 'stone', rarity: 'rare', type: 'armor', price: 70, stats: { hp: 120, def: 10 }, desc: '磐石般坚固的战甲', specialEffect: { type: 'dmgReduction', value: 0.10 } },
    { id: 'St-R04', name: '磐石护符', race: 'stone', rarity: 'rare', type: 'accessory', price: 60, stats: { hp: 80 }, desc: '磐石雕刻的护符', specialEffect: { type: 'deathImmunity', value: 0.15 } },
    { id: 'St-E01', name: '撼地之锤', race: 'stone', rarity: 'epic', type: 'weapon', price: 130, stats: { atk: 30 }, desc: '能撼动大地的战锤', specialEffect: { type: 'stunChance', value: 0.20 }, extraEffects: [{ type: 'stunDurationBoost', value: 1 }], activeSkill: { name: '地裂', desc: '对2格内敌人造成100%伤害，并使其眩晕1回合', cooldown: 5 } },
    { id: 'St-E02', name: '山岭胸甲', race: 'stone', rarity: 'epic', type: 'armor', price: 140, stats: { hp: 200, def: 18 }, desc: '山岭巨人般的胸甲', specialEffect: { type: 'bigHitReduction', value: 0.20 } },
    { id: 'St-L01', name: '不灭石躯', race: 'stone', rarity: 'legendary', type: 'armor', price: 300, stats: { hp: 250, def: 30 }, desc: '永不磨灭的石之铠甲', specialEffect: { type: 'deathImmunity', value: 2 }, activeSkill: { name: '山崩', desc: '使2×2范围内敌人眩晕2回合，并造成80%伤害', cooldown: 7 } }
  ],
  nature: [
    { id: 'N-C01', name: '藤蔓短剑', race: 'nature', rarity: 'common', type: 'weapon', price: 30, stats: { atk: 10 }, desc: '缠绕藤蔓的短剑', specialEffect: { type: 'rootChance', value: 0.10 } },
    { id: 'N-C02', name: '藤蔓长弓', race: 'nature', rarity: 'common', type: 'weapon', price: 35, stats: { atk: 8 }, desc: '箭矢带有藤蔓的长弓', specialEffect: { type: 'slowChance', value: 0.10 } },
    { id: 'N-C03', name: '藤蔓皮甲', race: 'nature', rarity: 'common', type: 'armor', price: 30, stats: { hp: 60 }, desc: '自然编织的皮甲', specialEffect: { type: 'regenPerTurnPct', value: 0.01 } },
    { id: 'N-C04', name: '藤蔓锁甲', race: 'nature', rarity: 'common', type: 'armor', price: 40, stats: { hp: 50, def: 5 }, desc: '藤蔓纹饰的锁甲', specialEffect: null },
    { id: 'N-C05', name: '藤蔓布鞋', race: 'nature', rarity: 'common', type: 'accessory', price: 25, stats: { mov: 1 }, desc: '轻便的布鞋', specialEffect: null },
    { id: 'N-C06', name: '藤蔓皮靴', race: 'nature', rarity: 'common', type: 'accessory', price: 35, stats: { mov: 1 }, desc: '结实的皮靴', specialEffect: { type: 'dodgeChance', value: 0.05 } },
    { id: 'N-R01', name: '翠林剑', race: 'nature', rarity: 'rare', type: 'weapon', price: 65, stats: { atk: 18 }, desc: '翠林之力灌注的长剑', specialEffect: { type: 'lifeSteal', value: 0.08 } },
    { id: 'N-R02', name: '翠林法杖', race: 'nature', rarity: 'rare', type: 'weapon', price: 70, stats: { atk: 15 }, desc: '蕴含自然之力的法杖', specialEffect: { type: 'healBoost', value: 0.20 } },
    { id: 'N-R03', name: '翠林战甲', race: 'nature', rarity: 'rare', type: 'armor', price: 70, stats: { hp: 120, def: 10 }, desc: '翠林淬炼的战甲', specialEffect: { type: 'regenPerTurnPct', value: 0.03 } },
    { id: 'N-R04', name: '翠林护符', race: 'nature', rarity: 'rare', type: 'accessory', price: 60, stats: { hp: 60 }, desc: '自然之力编织的护符', specialEffect: { type: 'healBoost', value: 0.15 } },
    { id: 'N-E01', name: '荆棘之刃', race: 'nature', rarity: 'epic', type: 'weapon', price: 130, stats: { atk: 30 }, desc: '布满荆棘的利刃', specialEffect: { type: 'dmgReflect', value: 0.20 }, activeSkill: { name: '生命绽放', desc: '每回合恢复15%最大生命，持续4回合', cooldown: 5 } },
    { id: 'N-E02', name: '自然胸甲', race: 'nature', rarity: 'epic', type: 'armor', price: 140, stats: { hp: 200, def: 18 }, desc: '自然之力灌注的胸甲', specialEffect: { type: 'reviveChance', value: 0.20 } },
    { id: 'N-L01', name: '世界树之触', race: 'nature', rarity: 'legendary', type: 'accessory', price: 300, stats: { hp: 200 }, desc: '世界树的嫩枝', specialEffect: { type: 'healBoost', value: 0.30 }, extraEffects: [{ type: 'allyReviveOnDeath', value: 0.40 }], activeSkill: { name: '世界之息', desc: '复活1个已死亡的友方棋子并恢复50%生命，驱散所有负面状态', cooldown: 7 } }
  ],
  shadow: [
    { id: 'Sh-C01', name: '暗影短剑', race: 'shadow', rarity: 'common', type: 'weapon', price: 30, stats: { atk: 10 }, desc: '暗影缠绕的短剑', specialEffect: { type: 'critRate', value: 0.08 } },
    { id: 'Sh-C02', name: '暗影长弓', race: 'shadow', rarity: 'common', type: 'weapon', price: 35, stats: { atk: 8 }, desc: '暗影箭矢的长弓', specialEffect: { type: 'bonusDmgBeforeAction', value: 0.15 } },
    { id: 'Sh-C03', name: '暗影皮甲', race: 'shadow', rarity: 'common', type: 'armor', price: 30, stats: { hp: 60 }, desc: '融入暗影的皮甲', specialEffect: { type: 'dodgeChance', value: 0.05 } },
    { id: 'Sh-C04', name: '暗影锁甲', race: 'shadow', rarity: 'common', type: 'armor', price: 40, stats: { hp: 50, def: 5 }, desc: '暗影纹饰的锁甲', specialEffect: null },
    { id: 'Sh-C05', name: '暗影布鞋', race: 'shadow', rarity: 'common', type: 'accessory', price: 25, stats: { mov: 1 }, desc: '轻便的布鞋', specialEffect: null },
    { id: 'Sh-C06', name: '暗影皮靴', race: 'shadow', rarity: 'common', type: 'accessory', price: 35, stats: { mov: 1 }, desc: '结实的皮靴', specialEffect: { type: 'dodgeChance', value: 0.08 } },
    { id: 'Sh-R01', name: '暗影剑', race: 'shadow', rarity: 'rare', type: 'weapon', price: 65, stats: { atk: 18 }, desc: '暗影之力灌注的长剑', specialEffect: { type: 'critRate', value: 0.12 } },
    { id: 'Sh-R02', name: '暗影法杖', race: 'shadow', rarity: 'rare', type: 'weapon', price: 70, stats: { atk: 15 }, desc: '蕴含暗影之力的法杖', specialEffect: { type: 'backstabDmg', value: 0.25 } },
    { id: 'Sh-R03', name: '暗影战甲', race: 'shadow', rarity: 'rare', type: 'armor', price: 70, stats: { hp: 120, def: 10 }, desc: '暗影淬炼的战甲', specialEffect: { type: 'healOnKillPct', value: 0.15 } },
    { id: 'Sh-R04', name: '暗影护符', race: 'shadow', rarity: 'rare', type: 'accessory', price: 60, stats: { atk: 10 }, desc: '暗影之力编织的护符', specialEffect: { type: 'backstabDmg', value: 0.30 } },
    { id: 'Sh-E01', name: '夜刃', race: 'shadow', rarity: 'epic', type: 'weapon', price: 130, stats: { atk: 30 }, desc: '夜色中闪光的利刃', specialEffect: { type: 'backstabDmg', value: 0.50 }, extraEffects: [{ type: 'critRate', value: 0.10 }], activeSkill: { name: '死亡标记', desc: '标记目标3回合，期间受到所有伤害+30%', cooldown: 4 } },
    { id: 'Sh-E02', name: '虚空胸甲', race: 'shadow', rarity: 'epic', type: 'armor', price: 140, stats: { hp: 200, def: 18 }, desc: '虚空之力编织的胸甲', specialEffect: { type: 'healOnKillMaxHp', value: 0.25 } },
    { id: 'Sh-L01', name: '暗影收割者', race: 'shadow', rarity: 'legendary', type: 'weapon', price: 300, stats: { atk: 40 }, desc: '收割生命的暗影之刃', specialEffect: { type: 'critRate', value: 0.15 }, extraEffects: [{ type: 'critDmgBoost', value: 0.40 }, { type: 'healOnKillPct', value: 0.30 }], activeSkill: { name: '收割', desc: '造成250%攻击伤害，若击杀则减少所有技能冷却3回合并恢复50%生命', cooldown: 6 } }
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
