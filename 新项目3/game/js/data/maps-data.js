const MAPS_DATA = {
  terrains: [
    {
      id: 'open',
      name: '开阔地',
      desc: '无特殊效果',
      debuffDesc: '无',
      symbol: '·'
    },
    {
      id: 'canyon',
      name: '峡谷',
      desc: '中间有狭长通道，两侧为深渊',
      debuffDesc: '每回合两端随机崩塌1格，踩入扣15%生命',
      symbol: '░'
    },
    {
      id: 'mountain',
      name: '山地',
      desc: '有高低差，近战伤害+10%，远程射程-1',
      debuffDesc: '雷电随机劈中1格，造成20%最大生命伤害',
      symbol: '▲'
    },
    {
      id: 'forest',
      name: '森林',
      desc: '移动-1，但闪避+15%',
      debuffDesc: '迷雾扩散，远程命中率-30%',
      symbol: '♣'
    },
    {
      id: 'ruins',
      name: '废墟',
      desc: '障碍物密集，战斗更局部化',
      debuffDesc: '每回合随机引爆1处残骸，造成25%最大生命伤害',
      symbol: '▓'
    }
  ]
};

module.exports = { MAPS_DATA };
