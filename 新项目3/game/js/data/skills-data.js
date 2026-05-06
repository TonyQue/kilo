const SKILLS_DATA = {
  universal: [
    { id: 'U-C01', name: '强力打击', type: 'active', rarity: 'common', desc: '对目标造成120%攻击力伤害', cooldown: 2 },
    { id: 'U-C02', name: '铁壁防御', type: 'active', rarity: 'common', desc: '获得[最大生命×20%]护盾，持续2回合', cooldown: 3 },
    { id: 'U-C03', name: '疾风步', type: 'active', rarity: 'common', desc: '移动力+2，持续1回合', cooldown: 3 },
    { id: 'U-R01', name: '生命汲取', type: 'active', rarity: 'rare', desc: '造成80%攻击伤害，并恢复等量生命', cooldown: 3 },
    { id: 'U-R02', name: '战吼', type: 'active', rarity: 'rare', desc: '提升自身15%攻击力，持续2回合', cooldown: 3 },
    { id: 'U-R03', name: '闪电反击', type: 'passive', rarity: 'rare', desc: '受到攻击时自动反击，造成50%攻击伤害' },
    { id: 'U-R04', name: '破甲', type: 'active', rarity: 'rare', desc: '降低目标30%防御，持续2回合', cooldown: 4 },
    { id: 'U-R05', name: '连击', type: 'active', rarity: 'rare', desc: '同一目标连续攻击2次，每次60%攻击', cooldown: 3 },
    { id: 'U-E01', name: '雷霆一击', type: 'active', rarity: 'epic', desc: '造成200%攻击力伤害，若击杀则刷新冷却', cooldown: 5 },
    { id: 'U-E02', name: '不屈意志', type: 'passive', rarity: 'epic', desc: '生命低于30%时，防御+50%' },
    { id: 'U-E03', name: '狂暴', type: 'active', rarity: 'epic', desc: '生命越低伤害越高，每低10%生命+10%伤害', cooldown: 4 },
    { id: 'U-L01', name: '神圣庇护', type: 'active', rarity: 'legendary', desc: '免疫所有伤害1回合', cooldown: 6 },
    { id: 'U-L02', name: '毁灭打击', type: 'active', rarity: 'legendary', desc: '造成300%攻击伤害，并使目标易伤20%，持续2回合', cooldown: 6 }
  ],
  fire: [
    { id: 'F-C01', name: '火星迸发', type: 'active', rarity: 'common', desc: '对单体造成100%攻击伤害，有20%概率附加灼烧(每回合5%伤害，持续2回合)', cooldown: 2 },
    { id: 'F-C02', name: '热浪护体', type: 'passive', rarity: 'common', desc: '受到近战攻击时，反弹10%伤害给攻击者' },
    { id: 'F-R01', name: '烈焰冲刺', type: 'active', rarity: 'rare', desc: '向前冲刺1格，对路径上敌人造成60%攻击伤害', cooldown: 3 },
    { id: 'F-R02', name: '灼烧之触', type: 'active', rarity: 'rare', desc: '攻击附带灼烧，每回合造成10%攻击伤害，持续3回合', cooldown: 3 },
    { id: 'F-E01', name: '烈焰爆发', type: 'active', rarity: 'epic', desc: '对3×3范围内敌人造成80%攻击伤害', cooldown: 4 },
    { id: 'F-E02', name: '焚尽', type: 'active', rarity: 'epic', desc: '目标身上每有1层灼烧，额外造成20%伤害', cooldown: 4 },
    { id: 'F-L01', name: '凤凰涅槃', type: 'active', rarity: 'legendary', desc: '死亡时复活并恢复50%生命，每场战斗限1次', cooldown: 8 }
  ],
  frost: [
    { id: 'Fr-C01', name: '寒气', type: 'active', rarity: 'common', desc: '对单体造成100%攻击伤害，有20%概率减速(移动-1)，持续2回合', cooldown: 2 },
    { id: 'Fr-C02', name: '霜甲', type: 'passive', rarity: 'common', desc: '受到攻击时，有15%概率使攻击者减速(移动-1)，持续1回合' },
    { id: 'Fr-R01', name: '霜冻', type: 'passive', rarity: 'rare', desc: '普通攻击有25%概率冻结目标1回合' },
    { id: 'Fr-R02', name: '冰墙', type: 'active', rarity: 'rare', desc: '在指定位置生成冰墙，阻挡移动和远程，持续3回合', cooldown: 4 },
    { id: 'Fr-E01', name: '寒冰箭', type: 'active', rarity: 'epic', desc: '对单体造成150%攻击伤害，冻结目标2回合', cooldown: 5 },
    { id: 'Fr-E02', name: '绝对零度', type: 'active', rarity: 'epic', desc: '冻结所有敌方棋子1回合，已冻结目标额外受50%伤害', cooldown: 6 },
    { id: 'Fr-L01', name: '永冻领域', type: 'active', rarity: 'legendary', desc: '以自身为中心形成冻土，持续3回合，范围内敌人移速-1且无法闪避', cooldown: 7 }
  ],
  storm: [
    { id: 'S-C01', name: '风刃', type: 'active', rarity: 'common', desc: '对单体造成100%攻击伤害，可越过障碍物', cooldown: 2 },
    { id: 'S-C02', name: '气流感知', type: 'passive', rarity: 'common', desc: '闪避率+10%，受到攻击前有20%概率闪避' },
    { id: 'S-R01', name: '风之迅捷', type: 'active', rarity: 'rare', desc: '移动时无视障碍物，持续2回合', cooldown: 3 },
    { id: 'S-R02', name: '连锁闪电', type: 'active', rarity: 'rare', desc: '攻击弹射至2个相邻目标，各造成60%伤害', cooldown: 3 },
    { id: 'S-E01', name: '闪电冲击', type: 'active', rarity: 'epic', desc: '瞬移至任意敌人身边造成120%攻击伤害，然后瞬移回原位', cooldown: 4 },
    { id: 'S-E02', name: '风暴之眼', type: 'active', rarity: 'epic', desc: '每击杀1个敌人，额外行动1次(每回合限2次)', cooldown: 5 },
    { id: 'S-L01', name: '雷霆万钧', type: 'active', rarity: 'legendary', desc: '对所有敌方棋子造成80%攻击伤害，30%概率使其沉默1回合', cooldown: 6 }
  ],
  stone: [
    { id: 'St-C01', name: '石拳', type: 'active', rarity: 'common', desc: '对单体造成100%攻击伤害，有20%概率使目标眩晕1回合', cooldown: 2 },
    { id: 'St-C02', name: '岩肤', type: 'passive', rarity: 'common', desc: '受到伤害时，有15%概率减少30%伤害' },
    { id: 'St-R01', name: '岩石护甲', type: 'active', rarity: 'rare', desc: '获得30%最大生命的护盾，持续3回合', cooldown: 4 },
    { id: 'St-R02', name: '地裂', type: 'active', rarity: 'rare', desc: '对2格内敌人造成100%伤害，并使其移动-1，持续2回合', cooldown: 3 },
    { id: 'St-E01', name: '撼地', type: 'active', rarity: 'epic', desc: '震击地面，使2×2范围内敌人眩晕1回合，并造成80%伤害', cooldown: 5 },
    { id: 'St-E02', name: '山岭巨人', type: 'active', rarity: 'epic', desc: '生命+30%，防御+20%，持续3回合，但移动-1', cooldown: 6 },
    { id: 'St-L01', name: '不灭石躯', type: 'active', rarity: 'legendary', desc: '免疫接下来2次致命伤害，第2次存活后恢复30%生命', cooldown: 8 }
  ],
  nature: [
    { id: 'N-C01', name: '藤蔓缠绕', type: 'active', rarity: 'common', desc: '对单体造成100%攻击伤害，有20%概率禁锢(无法移动)1回合', cooldown: 2 },
    { id: 'N-C02', name: '自然呼吸', type: 'passive', rarity: 'common', desc: '每回合恢复3%最大生命' },
    { id: 'N-R01', name: '愈合', type: 'active', rarity: 'rare', desc: '恢复目标30%最大生命', cooldown: 3 },
    { id: 'N-R02', name: '荆棘之甲', type: 'active', rarity: 'rare', desc: '反弹受到伤害的25%给攻击者，持续3回合', cooldown: 4 },
    { id: 'N-E01', name: '生命绽放', type: 'active', rarity: 'epic', desc: '每回合恢复15%最大生命，持续4回合', cooldown: 5 },
    { id: 'N-E02', name: '森林之怒', type: 'active', rarity: 'epic', desc: '对2×2范围内敌人造成80%伤害，并使其每回合减少5%生命，持续2回合', cooldown: 5 },
    { id: 'N-L01', name: '世界树之触', type: 'active', rarity: 'legendary', desc: '复活1个已死亡的友方棋子，并恢复其50%生命', cooldown: 7 }
  ],
  shadow: [
    { id: 'Sh-C01', name: '暗袭', type: 'active', rarity: 'common', desc: '对单体造成100%攻击伤害，若目标未行动过，伤害+30%', cooldown: 2 },
    { id: 'Sh-C02', name: '暗影之息', type: 'passive', rarity: 'common', desc: '暴击率+5%，击杀敌人时恢复10%当前生命' },
    { id: 'Sh-R01', name: '背刺', type: 'active', rarity: 'rare', desc: '从侧后方攻击时，伤害+50%', cooldown: 3 },
    { id: 'Sh-R02', name: '暗影步', type: 'active', rarity: 'rare', desc: '瞬移至任意空格，攻击后返回原位', cooldown: 3 },
    { id: 'Sh-E01', name: '死亡标记', type: 'active', rarity: 'epic', desc: '标记1个目标，受到所有伤害+30%，持续3回合', cooldown: 4 },
    { id: 'Sh-E02', name: '暗影杀手', type: 'active', rarity: 'epic', desc: '接下来的2次攻击必定暴击，击杀后刷新冷却', cooldown: 5 },
    { id: 'Sh-L01', name: '收割者', type: 'active', rarity: 'legendary', desc: '造成200%攻击伤害，若击杀则恢复50%生命并减少所有技能冷却2回合', cooldown: 6 }
  ]
};

const RACE_SKILL_POOLS = {};
for (const race of ['fire', 'frost', 'storm', 'stone', 'nature', 'shadow']) {
  RACE_SKILL_POOLS[race] = {
    universal: SKILLS_DATA.universal,
    racial: SKILLS_DATA[race]
  };
}

module.exports = { SKILLS_DATA, RACE_SKILL_POOLS };
