(function () {
  'use strict';

  var UNITS = {
    main: { id: 'main', role: '步兵', icon: 'shield', atk: 10, def: 15, cost: { ic: 24, mp: 2, qi: 0 } },
    elite: { id: 'elite', role: '精锐', icon: 'swords', atk: 20, def: 11, cost: { ic: 50, mp: 4, qi: 0 } },
    mystic: { id: 'mystic', role: '玄兵', icon: 'sparkles', atk: 17, def: 13, cost: { ic: 40, mp: 3, qi: 2 } }
  };

  var FOCUS_PATTERN = {
    industry: [
      { turns: 3, effects: { mods: { icMult: 0.15 } } },
      { turns: 3, effects: { mods: { mpMult: 0.2 } } },
      { turns: 4, effects: { mods: { icMult: 0.1 }, units: { main: 2 } } }
    ],
    military: [
      { turns: 3, effects: { mods: { atk: 0.1 } } },
      { turns: 3, effects: { mods: { def: 0.15 } } },
      { turns: 4, effects: { mods: { atk: 0.1 }, units: { elite: 1 } } }
    ],
    mystic: [
      { turns: 3, effects: { mods: { qiFlat: 1 } } },
      { turns: 3, effects: { mods: { ppFlat: 1 } } },
      { turns: 4, effects: { mods: { atk: 0.08, def: 0.08 }, units: { mystic: 2 } } }
    ]
  };

  var BRANCH_NAMES = {
    industry: '经世',
    military: '军备',
    mystic: '玄道'
  };

  function makeFocuses(cfg) {
    var out = [];
    ['industry', 'military', 'mystic'].forEach(function (branch) {
      FOCUS_PATTERN[branch].forEach(function (pattern, index) {
        var item = cfg[branch][index];
        out.push({
          id: branch + '-' + (index + 1),
          branch: branch,
          tier: index + 1,
          name: item[0],
          desc: item[1],
          turns: pattern.turns,
          effects: pattern.effects,
          routeGroup: index >= 1 ? 'national-path' : null
        });
      });
    });
    return out;
  }

  function u(main, elite, mystic) {
    return { main: main || 0, elite: elite || 0, mystic: mystic || 0 };
  }

  var REPUBLIC = {
    id: 'republic',
    name: '高武民国',
    subtitle: '1936 · 龙脉觉醒',
    year: 1936,
    startMonth: 0,
    maxTurns: 24,
    seal: '民国',
    intro: '1936 年，末法时代忽然松动。昆仑地脉一夜复苏，失传的吐纳术、剑诀与炼器法重现江湖。四路军阀割据一方，武林门派、洞天福地、海外异士纷纷入局。枪炮仍在，宗师也已下山。',
    highlights: ['西安惊变：少帅通电与华山剑帖同时抵达', '卢沟桥枪声：武林大会共商大义', '龙脉觉醒：抢占洞天福地，淬炼军阵'],
    startRes: { ic: 70, pp: 12, mp: 24, qi: 5, food: 18, pay: 14 },
    units: {
      main: { name: '步兵师', short: '步', desc: '廉价可靠的常规部队，守土有余，攻坚不足。' },
      elite: { name: '重装师', short: '精', desc: '枪炮齐备的攻坚主力，进攻极强，防御偏弱。' },
      mystic: { name: '武修营', short: '玄', desc: '由拳社与武馆高手编成的特殊部队，攻守均衡。' }
    },
    factions: [
      {
        id: 'fengtian', name: '奉天军政府', leader: '张北辰', color: '#5b9bd5', capital: 'fengtian',
        mods: { icMult: 0.2 }, bonus: '工业收入 +20%',
        blurb: '关外第一工业重镇，枪炮与铁甲之下，武学一度式微。如今八卦掌宗师入幕，兵工厂夜夜炉火不熄。',
        aiBias: ['industry', 'military', 'mystic'],
        heroes: [
          { id: 'gongyunhe', name: '宫云鹤', title: '八卦掌宗师', realm: '化劲', desc: '游身八卦，掌风如刀。随军出征时大幅提升攻势。', atk: 0.16, def: 0.06 },
          { id: 'tiebilu', name: '铁臂刘', title: '形意拳名家', realm: '暗劲', desc: '半步崩拳，守如山岳。坐镇防线时坚不可摧。', atk: 0.1, def: 0.13 }
        ]
      },
      {
        id: 'jinsui', name: '晋绥公署', leader: '阎镇山', color: '#d4a84b', capital: 'taiyuan',
        mods: { def: 0.15 }, bonus: '全军防御 +15%',
        blurb: '表里山河，易守难攻。全真道脉暗中护持，晋商的钱庄与道观里的丹炉一样兴旺。',
        aiBias: ['military', 'industry', 'mystic'],
        heroes: [
          { id: 'wangxuanzhen', name: '王玄真', title: '全真道人', realm: '炼神', desc: '以道法加固城防，布阵加持全军。', atk: 0.09, def: 0.18 },
          { id: 'yujizi', name: '玉机子', title: '全真剑修', realm: '剑罡', desc: '一剑破甲，锋芒难挡。', atk: 0.19, def: 0.05 }
        ]
      },
      {
        id: 'guixi', name: '桂系民团', leader: '李宗岳', color: '#55a884', capital: 'guangzhou',
        mods: { mpMult: 0.25, atk: 0.08 }, bonus: '人力 +25%，攻击 +8%',
        blurb: '狼兵悍勇，民团遍地。南拳宗师与壮拳高手坐镇一方，山歌里都带着火药味。',
        aiBias: ['military', 'industry', 'mystic'],
        heroes: [
          { id: 'huangfeihong', name: '黄飞鸿', title: '南拳宗师', realm: '宗师', desc: '洪拳虎鹤双形，既能为先锋，也能稳住阵脚。', atk: 0.12, def: 0.16 },
          { id: 'weitieshan', name: '韦铁山', title: '壮拳铁桥三', realm: '化劲', desc: '铁桥硬马，一双铁拳专破重甲。', atk: 0.18, def: 0.08 }
        ]
      },
      {
        id: 'chuanjun', name: '川军防区', leader: '刘锦堂', color: '#d0715a', capital: 'chengdu',
        mods: { qiFlat: 1, def: 0.05 }, bonus: '灵气 +1/月，防御 +5%',
        blurb: '青城天下幽，剑仙与唐门共守最后的洞天福地。川军装备平平，却没人敢小看山里的剑光。',
        aiBias: ['mystic', 'military', 'industry'],
        heroes: [
          { id: 'lixuanqing', name: '李玄清', title: '青城剑仙', realm: '剑仙', desc: '御剑青城云海，攻伐之力冠绝西南。', atk: 0.22, def: 0.06 },
          { id: 'tangyu', name: '唐雨', title: '唐门少主', realm: '暗器大家', desc: '满天花雨，毒针封路，守城时尤其难缠。', atk: 0.14, def: 0.12 }
        ]
      }
    ],
    regions: [
      { id: 'fengtian', name: '奉天', x: 508, y: 62, terrain: '平原', def: 1.05, yield: { ic: 6, mp: 3, qi: 0 }, vp: 2, owner: 'fengtian', units: u(3, 1, 1) },
      { id: 'beiping', name: '北平', x: 422, y: 128, terrain: '名城', def: 1.25, yield: { ic: 4, mp: 4, qi: 1 }, vp: 3, owner: 'fengtian', units: u(2) },
      { id: 'taiyuan', name: '太原', x: 330, y: 140, terrain: '山地', def: 1.3, yield: { ic: 4, mp: 3, qi: 1 }, vp: 2, owner: 'jinsui', units: u(3, 1, 1) },
      { id: 'xian', name: '西安', x: 280, y: 220, terrain: '名城', def: 1.25, yield: { ic: 4, mp: 4, qi: 1 }, vp: 3, owner: 'jinsui', units: u(2) },
      { id: 'nanjing', name: '南京', x: 446, y: 232, terrain: '名城', def: 1.3, yield: { ic: 5, mp: 3, qi: 1 }, vp: 3, owner: 'neutral', units: u(4, 2) },
      { id: 'shanghai', name: '上海', x: 512, y: 248, terrain: '名城', def: 1.15, yield: { ic: 7, mp: 4, qi: 0 }, vp: 3, owner: 'neutral', units: u(3, 1) },
      { id: 'wuhan', name: '武汉', x: 372, y: 275, terrain: '名城', def: 1.2, yield: { ic: 5, mp: 4, qi: 1 }, vp: 3, owner: 'neutral', units: u(3, 1) },
      { id: 'chengdu', name: '成都', x: 212, y: 302, terrain: '平原', def: 1.05, yield: { ic: 4, mp: 4, qi: 2 }, vp: 2, owner: 'chuanjun', units: u(3, 1, 1) },
      { id: 'chongqing', name: '重庆', x: 284, y: 340, terrain: '山地', def: 1.35, yield: { ic: 3, mp: 3, qi: 2 }, vp: 2, owner: 'chuanjun', units: u(2) },
      { id: 'changsha', name: '长沙', x: 416, y: 348, terrain: '平原', def: 1.05, yield: { ic: 4, mp: 4, qi: 1 }, vp: 2, owner: 'neutral', units: u(3, 1) },
      { id: 'guilin', name: '桂林', x: 362, y: 408, terrain: '山地', def: 1.3, yield: { ic: 3, mp: 4, qi: 1 }, vp: 2, owner: 'guixi', units: u(2) },
      { id: 'guangzhou', name: '广州', x: 466, y: 426, terrain: '名城', def: 1.15, yield: { ic: 6, mp: 4, qi: 0 }, vp: 3, owner: 'guixi', units: u(3, 1, 1) }
    ],
    edges: [
      ['fengtian', 'beiping'], ['beiping', 'taiyuan'], ['beiping', 'nanjing'],
      ['taiyuan', 'xian'], ['xian', 'chengdu'], ['xian', 'wuhan'],
      ['nanjing', 'shanghai'], ['nanjing', 'wuhan'], ['nanjing', 'changsha'],
      ['wuhan', 'changsha'], ['wuhan', 'chongqing'], ['chengdu', 'chongqing'],
      ['chongqing', 'changsha'], ['changsha', 'guilin'], ['changsha', 'guangzhou'],
      ['guilin', 'guangzhou']
    ],
    focuses: makeFocuses({
      industry: [
        ['兵工扩产', '接手关外与沿海的兵工厂，日夜赶工。'],
        ['壮丁集训', '把武馆弟子与农家青年一起编入预备役。'],
        ['实业救国', '钢铁、机车与军工一起上马，工业底盘彻底成型。']
      ],
      military: [
        ['整编新军', '统一番号与操典，把散兵游勇练成真正的军队。'],
        ['纵深防线', '依山傍水修筑工事，让每一寸土地都成为泥潭。'],
        ['重装突击', '集中火炮与精锐，撕开任何一条防线。']
      ],
      mystic: [
        ['寻访奇人', '派副官带着重礼，去名山大川里请隐世高人下山。'],
        ['国运龙脉', '请风水与钦天监旧人重定龙脉，稳住一方气运。'],
        ['天罡战阵', '将武修编入军阵，以灵气催动战阵，凡人亦可斩神。']
      ]
    }),
    events: [
      {
        id: 'xian_incident', turn: 3, title: '西安惊变',
        text: '少帅张北辰扣下南京特使，通电全国：停止内战，一致对外。消息传出，华山上的剑修与城头的士兵同时抬起了头。',
        options: [
          { label: '通电响应，共赴国难', result: '你的通电传遍大江南北，各地拳社、武馆青年纷纷来投。', effects: { res: { pp: 10, mp: 6 }, mods: { def: 0.06 } } },
          { label: '借势整军，扩充实力', result: '你以备战之名接管了数座兵工厂，枪炮与拳脚一起上膛。', effects: { res: { ic: 22, mp: 4 }, mods: { atk: 0.05 } } }
        ]
      },
      {
        id: 'lugou', turn: 8, title: '卢沟桥的枪声',
        text: '北地枪响，山河变色。江湖与庙堂都明白：这一战避不开。各路宗师联名送来英雄帖，请你共商大义。',
        options: [
          { label: '武林大会，共商大义', result: '群雄歃血为盟，武修与义士连夜开赴前线。', effects: { mods: { def: 0.08 }, res: { qi: 3 }, units: { mystic: 2 } } },
          { label: '整军经武，以战止战', result: '你把捐款全数换成了枪炮，又请宗师督训精锐。', effects: { mods: { atk: 0.08 }, units: { elite: 2 } } }
        ]
      },
      {
        id: 'dragon_vein', turn: 14, title: '龙脉觉醒',
        text: '昆仑地脉异动，灵气潮汐席卷九州。有人说末法时代到此为止，也有人说，乱世才刚开始。',
        options: [
          { label: '抢占洞天福地', result: '你的部队封锁了洞天入口，灵气如泉水般涌入辖区。', effects: { res: { qi: 6 }, mods: { qiFlat: 1 }, units: { mystic: 1 } } },
          { label: '以龙脉淬炼军阵', result: '龙气灌入军营，将士气血翻涌，枪炮也泛起了微光。', effects: { mods: { atk: 0.08, def: 0.04 }, units: { elite: 1 } } }
        ]
      },
      {
        id: 'huashan', random: true, title: '华山论剑',
        text: '天下宗师齐聚华山，胜者可得「天下第一」金匾，败者留下兵器与盘缠。你的探子已经在山脚支起了桌子。',
        options: [
          { label: '派宗师登台扬名', result: '金匾抬回城中，军民士气大振，慕名来投者络绎不绝。', effects: { res: { pp: 8 }, mods: { atk: 0.06 } } },
          { label: '设擂招揽豪杰', result: '你包下了山脚所有客栈，落败的高手被你尽数收入麾下。', effects: { res: { qi: 2 }, units: { mystic: 1 } } }
        ]
      },
      {
        id: 'meteor', random: true, title: '天降陨铁',
        text: '一块陨铁落入你的地盘，夜里泛着幽蓝寒光，铸兵师与炼器师同时红了眼。',
        options: [
          { label: '铸造神兵', result: '陨铁被锻成一批利刃与枪管，锋芒上隐约有雷纹流转。', effects: { res: { qi: 2 }, mods: { atk: 0.05 } } },
          { label: '出售换取军火', result: '洋行买办抢着出价，你的库房里多了一整车军火。', effects: { res: { ic: 32 } } }
        ]
      },
      {
        id: 'yellow_river', random: true, title: '黄河决口',
        text: '连日暴雨，黄河决口，官道成泽国，灾民涌向城池。军粮与民心都在告急。',
        options: [
          { label: '以工代赈，抢修大堤', result: '灾民有了饭吃，堤坝合龙那天，满城百姓为你立了长生牌位。', effects: { res: { ic: -18, pp: 8, mp: 6 } } },
          { label: '强征民夫，日夜抢险', result: '堤是保住了，但怨声载道，青壮也逃散了不少。', effects: { res: { ic: 8, mp: -4, pp: -4 }, mods: { def: 0.04 } } }
        ]
      },
      {
        id: 'golden_summit', random: true, title: '金顶佛光',
        text: '峨眉金顶佛光再现，山顶古碑浮现一段失传的吐纳诀。僧侣、军官与投机商同时望向云端。',
        options: [
          { label: '派心腹上山抄录', result: '吐纳诀被连夜刻印成册，军中多了一批能引气入体的好手。', effects: { res: { qi: 4 }, units: { mystic: 1 } } },
          { label: '与民同赏，收拢人心', result: '你下令封山三日，百姓只知佛光，不知碑文，对你感恩戴德。', effects: { res: { pp: 6, mp: 5 } } }
        ]
      },
      {
        id: 'spy_report', random: true, title: '敌军换防',
        text: '江湖线人送来密报：附近敌军正在换防，营中旗号一日三换，夜里连伙夫都在打瞌睡。',
        options: [
          { label: '点齐人马，趁夜奇袭', result: '你连夜调整部署，各部磨刀霍霍，只等一声令下。', effects: { mods: { atk: 0.05 }, res: { ic: 10 } } },
          { label: '将计就计，加固防线', result: '你在敌军必经之路上布下口袋阵，以逸待劳。', effects: { mods: { def: 0.07 }, res: { mp: 3 } } }
        ]
      }
    ]
  };

  var THREE_KINGDOMS = {
    id: 'three_kingdoms',
    name: '高武三国',
    subtitle: '190 · 群雄讨董',
    year: 190,
    startMonth: 0,
    maxTurns: 24,
    seal: '三国',
    intro: '初平元年，董卓乱政，关东群雄并起。与史书不同的是，这个时代的名将皆有万夫不当之勇，方士能呼风唤雨，传国玉玺里封着一条真龙。洛阳城外，十八路诸侯的旌旗与剑光遮天蔽日。',
    highlights: ['十八路诸侯讨董：会盟还是坐观', '传国玉玺现世：献玺正名或炼化龙气', '左慈授道：方士团与九鼎龙脉'],
    startRes: { ic: 70, pp: 12, mp: 24, qi: 5, food: 18, pay: 14 },
    units: {
      main: { name: '步卒营', short: '步', desc: '持盾结阵的常规步卒，守土有余，攻坚不足。' },
      elite: { name: '虎豹骑', short: '精', desc: '披甲执锐的精锐骑兵，冲锋陷阵，所向披靡。' },
      mystic: { name: '方士团', short: '玄', desc: '能画符布阵的玄门术士，攻守均衡，最耗灵气。' }
    },
    factions: [
      {
        id: 'caocao', name: '曹操', leader: '曹操', color: '#5b9bd5', capital: 'yanzhou',
        mods: { atk: 0.1, mpMult: 0.1 }, bonus: '攻击 +10%，人力 +10%',
        blurb: '唯才是举，兖徐之地兵精粮足。典韦与夏侯惇都已入帐，只等乱世给出一个舞台。',
        aiBias: ['military', 'industry', 'mystic'],
        heroes: [
          { id: 'dianwei', name: '典韦', title: '古之恶来', realm: '化劲巅峰', desc: '双戟八十斤，一夫当关。随军出征时攻击大增。', atk: 0.2, def: 0.06 },
          { id: 'xiahoudun', name: '夏侯惇', title: '独眼苍狼', realm: '暗劲', desc: '拔矢啖睛，悍不畏死，攻守皆有章法。', atk: 0.12, def: 0.1 }
        ]
      },
      {
        id: 'yuanshao', name: '袁绍', leader: '袁绍', color: '#d4a84b', capital: 'jizhou',
        mods: { icMult: 0.15, ppFlat: 1 }, bonus: '工业 +15%，政治点 +1/月',
        blurb: '四世三公，门生故吏遍天下。河北钱粮充足，颜良、张郃皆为当世名将。',
        aiBias: ['industry', 'military', 'mystic'],
        heroes: [
          { id: 'yanliang', name: '颜良', title: '河北刀圣', realm: '化劲', desc: '一刀断流，冲锋陷阵时锐不可当。', atk: 0.18, def: 0.06 },
          { id: 'zhanghe', name: '张郃', title: '巧变枪王', realm: '暗劲', desc: '善察地势，进可攻退可守。', atk: 0.1, def: 0.12 }
        ]
      },
      {
        id: 'sunjian', name: '孙坚', leader: '孙坚', color: '#d65f52', capital: 'jingzhou',
        mods: { atk: 0.15 }, bonus: '攻击 +15%',
        blurb: '江东猛虎，麾下儿郎个个能战。孙策已随父出征，父子二人就是一面最硬的旗帜。',
        aiBias: ['military', 'military', 'industry'],
        heroes: [
          { id: 'sunjian_hero', name: '孙坚', title: '江东猛虎', realm: '化劲', desc: '身先士卒，古锭刀下从不留活口。', atk: 0.15, def: 0.09 },
          { id: 'sunce', name: '孙策', title: '小霸王', realm: '暗劲', desc: '少年意气，枪出如龙，攻势凌厉。', atk: 0.18, def: 0.05 }
        ]
      },
      {
        id: 'dongzhuo', name: '董卓', leader: '董卓', color: '#a678c2', capital: 'luoyang',
        mods: { def: 0.2, qiFlat: 1 }, bonus: '防御 +20%，灵气 +1/月',
        blurb: '坐拥洛阳、长安与传国玉玺，西凉铁骑横行关中。更可怕的是，他帐下还有一位天骄级的吕布。',
        aiBias: ['mystic', 'military', 'industry'],
        heroes: [
          { id: 'lvbu', name: '吕布', title: '天骄·战神', realm: '天骄', desc: '人中吕布，马中赤兔。方天画戟所指，万军辟易。', atk: 0.25, def: 0.1 },
          { id: 'huaxiong', name: '华雄', title: '西凉刀魔', realm: '化劲', desc: '斩将夺旗如探囊取物，凶名可止小儿夜啼。', atk: 0.16, def: 0.07 }
        ]
      }
    ],
    regions: [
      { id: 'youzhou', name: '幽州', x: 505, y: 58, terrain: '平原', def: 1.05, yield: { ic: 3, mp: 4, qi: 1 }, vp: 2, owner: 'neutral', units: u(3, 1) },
      { id: 'jizhou', name: '冀州', x: 420, y: 118, terrain: '平原', def: 1.05, yield: { ic: 5, mp: 4, qi: 0 }, vp: 3, owner: 'yuanshao', units: u(3, 1, 1) },
      { id: 'bingzhou', name: '并州', x: 332, y: 124, terrain: '山地', def: 1.3, yield: { ic: 3, mp: 3, qi: 1 }, vp: 2, owner: 'yuanshao', units: u(2) },
      { id: 'yanzhou', name: '兖州', x: 420, y: 196, terrain: '平原', def: 1.1, yield: { ic: 5, mp: 4, qi: 0 }, vp: 3, owner: 'caocao', units: u(3, 1, 1) },
      { id: 'xuzhou', name: '徐州', x: 500, y: 204, terrain: '平原', def: 1.1, yield: { ic: 4, mp: 4, qi: 0 }, vp: 2, owner: 'caocao', units: u(2) },
      { id: 'luoyang', name: '洛阳', x: 340, y: 214, terrain: '名城', def: 1.3, yield: { ic: 5, mp: 3, qi: 2 }, vp: 3, owner: 'dongzhuo', units: u(3, 1, 1) },
      { id: 'changan', name: '长安', x: 260, y: 248, terrain: '名城', def: 1.25, yield: { ic: 4, mp: 3, qi: 2 }, vp: 3, owner: 'dongzhuo', units: u(2) },
      { id: 'jingzhou', name: '荆州', x: 346, y: 302, terrain: '平原', def: 1.1, yield: { ic: 4, mp: 4, qi: 1 }, vp: 3, owner: 'sunjian', units: u(3, 1, 1) },
      { id: 'jiangdong', name: '江东', x: 492, y: 306, terrain: '名城', def: 1.15, yield: { ic: 5, mp: 4, qi: 1 }, vp: 2, owner: 'sunjian', units: u(2) },
      { id: 'hanzhong', name: '汉中', x: 196, y: 316, terrain: '山地', def: 1.35, yield: { ic: 3, mp: 3, qi: 1 }, vp: 2, owner: 'neutral', units: u(3, 1) },
      { id: 'yizhou', name: '益州', x: 208, y: 388, terrain: '平原', def: 1.1, yield: { ic: 5, mp: 5, qi: 1 }, vp: 3, owner: 'neutral', units: u(4, 2) },
      { id: 'huainan', name: '淮南', x: 438, y: 368, terrain: '平原', def: 1.05, yield: { ic: 4, mp: 4, qi: 0 }, vp: 2, owner: 'neutral', units: u(3, 1) }
    ],
    edges: [
      ['youzhou', 'jizhou'], ['youzhou', 'bingzhou'], ['jizhou', 'bingzhou'],
      ['jizhou', 'yanzhou'], ['jizhou', 'luoyang'], ['bingzhou', 'luoyang'],
      ['bingzhou', 'changan'], ['yanzhou', 'xuzhou'], ['yanzhou', 'luoyang'],
      ['yanzhou', 'huainan'], ['xuzhou', 'huainan'], ['luoyang', 'changan'],
      ['luoyang', 'jingzhou'], ['changan', 'hanzhong'], ['hanzhong', 'yizhou'],
      ['hanzhong', 'jingzhou'], ['yizhou', 'jingzhou'], ['jingzhou', 'jiangdong'],
      ['jingzhou', 'huainan'], ['jiangdong', 'huainan']
    ],
    focuses: makeFocuses({
      industry: [
        ['屯田制', '兵农合一，让荒地重新长出粮食与兵源。'],
        ['兴修水利', '疏通河渠，仓廪充实，流民自然归附。'],
        ['九州工坊', '把冶铁、造船与军械统统收归官营，打造战争底座。']
      ],
      military: [
        ['青州募兵', '精选青州健儿，日夜操练军阵与武技。'],
        ['深沟高垒', '广筑营寨与烽燧，让敌人每前进一步都付出代价。'],
        ['虎豹骑成军', '以百人将补之，练出一支能正面凿穿敌阵的铁骑。']
      ],
      mystic: [
        ['寻访方士', '张榜求贤，请于吉、左慈一流的人物出山助阵。'],
        ['九鼎龙脉', '重铸九鼎，引地脉龙气入主城，镇压一方气运。'],
        ['天兵降世', '设坛祭天，请天兵天将入军阵，凡人也敢向宗师挥刀。']
      ]
    }),
    events: [
      {
        id: 'coalition', turn: 3, title: '十八路诸侯讨董',
        text: '关东诸侯会盟酸枣，共推袁绍为盟主，誓要讨伐董卓。檄文送到你的案头，墨迹里都带着刀剑的寒气。',
        options: [
          { label: '会盟讨逆，共举大义', result: '你的名字位列盟书，各地豪杰纷纷来投，军中士气高涨。', effects: { res: { pp: 8, mp: 4 }, units: { main: 1 } } },
          { label: '暗结盟友，坐观其变', result: '你一边送去粮草，一边低价收购流民与军械，闷声发大财。', effects: { res: { ic: 24, pp: 4 } } }
        ]
      },
      {
        id: 'jade_seal', turn: 8, title: '传国玉玺现世',
        text: '洛阳井中打捞出一方玉玺，上刻「受命于天，既寿永昌」，玉中隐有龙影游动。方士说，这是真龙被封在里面的缘故。',
        options: [
          { label: '献玺正名，号令天下', result: '使者捧着玉玺绕城一周，万民跪拜，你的声望如日中天。', effects: { res: { pp: 12, qi: 3 }, mods: { def: 0.05 } } },
          { label: '自留玉玺，炼化龙气', result: '密室中龙吟三日不绝，玉玺化为齑粉，你的军中多了几道龙气。', effects: { res: { qi: 5 }, mods: { atk: 0.06, def: 0.03 } } }
        ]
      },
      {
        id: 'zuoci', turn: 14, title: '左慈授道',
        text: '一位瞎眼老道登门，自称左慈，袖中飞出白鹤，掌中生出莲藕。他说与你有缘，愿传一门道法。',
        options: [
          { label: '拜师学艺，广选门徒', result: '老道留下三卷符箓之法，你的军中多了一支能布阵的方士团。', effects: { res: { qi: 3 }, units: { mystic: 2 } } },
          { label: '只求太平要术残卷', result: '残卷共九页，你参悟了其中三页，胸中已有山河阵图。', effects: { res: { qi: 5 }, mods: { def: 0.08 } } }
        ]
      },
      {
        id: 'qinggang', random: true, title: '青釭剑出世',
        text: '一名铸剑师声称得天上陨铁，可铸削铁如泥的青釭剑。他开价不菲，但只说了一句：剑成之日，可斩宗师。',
        options: [
          { label: '重金求剑', result: '剑成之日，铸剑师以身殉炉。你握剑四顾，锋芒竟映出万军。', effects: { res: { ic: -25, qi: 1 }, mods: { atk: 0.06 }, units: { elite: 1 } } },
          { label: '铸剑为犁，休养生息', result: '你把铁料拿去做农具与箭镞，百姓称颂，府库也丰盈了不少。', effects: { res: { ic: 20, mp: 5 } } }
        ]
      },
      {
        id: 'yellow_turbans', random: true, title: '黄巾余部来投',
        text: '一支黄巾余部占据山谷，为首者自称能呼风唤雨。他们愿归顺你，只求一口饱饭与一条活路。',
        options: [
          { label: '收编为军，整训部伍', result: '数千黄巾被编入行伍，其中不乏粗通吐纳的太平道弟子。', effects: { res: { mp: -2 }, units: { main: 2 } } },
          { label: '择其精锐，授以军职', result: '你只挑出最悍勇的百余人，余者给粮遣散，人人称你仁义。', effects: { res: { pp: 4 }, units: { elite: 1 } } }
        ]
      },
      {
        id: 'peach_garden', random: true, title: '桃园结义',
        text: '城郊桃林花开如雪，几位意气相投的豪杰在园中焚香结拜，愿随明主建功立业。',
        options: [
          { label: '广结豪杰，收拢人心', result: '你亲往桃园主盟，消息传开，四方游侠纷纷来投。', effects: { res: { pp: 8, mp: 5 } } },
          { label: '招揽义勇，充实军伍', result: '结义兄弟带着乡勇入营，营中操练声震彻四野。', effects: { res: { mp: 4 }, units: { main: 1 } } }
        ]
      },
      {
        id: 'grotto', random: true, title: '洞天福地开启',
        text: '终南山中一处洞天开启，霞光三日不散。方士说里面藏着上古炼气士的洞府，也藏着守门的傀儡。',
        options: [
          { label: '遣方士入洞天探索', result: '方士们带回几箱玉简与一炉未熄的丹火，修为大进。', effects: { res: { qi: 5 }, units: { mystic: 1 } } },
          { label: '封禁洞天，以安民心', result: '你派兵守住山口，百姓以为神迹，你的威望更上一层。', effects: { res: { pp: 5 }, mods: { def: 0.05 } } }
        ]
      },
      {
        id: 'plague', random: true, title: '瘟疫流行',
        text: '入春之后瘟疫蔓延，军营中也有人发热咳血。方士说这是阴气作祟，需以符水与草药并治。',
        options: [
          { label: '设坛祈福，开仓施药', result: '你请来方士设坛，又开仓放粮，疫情很快平息，百姓感恩。', effects: { res: { qi: -2, mp: 4, pp: 6 } } },
          { label: '封锁染病营寨', result: '疫情被强行压下，虽折损了些人手，军营却保住了战力。', effects: { res: { mp: -4, ic: -8 }, mods: { def: 0.04 } } }
        ]
      },
      {
        id: 'night_raid', random: true, title: '夜袭敌营',
        text: '探马回报，敌军大营今夜防备松懈，营门外只有几个打盹的哨兵，营中却堆满了粮草。',
        options: [
          { label: '点齐人马，趁夜劫营', result: '你精选勇士夜袭，火光冲天而起，敌军粮草尽成灰烬。', effects: { mods: { atk: 0.05 }, res: { ic: 12 } } },
          { label: '按兵不动，加固寨墙', result: '你怀疑其中有诈，下令加高寨墙，果然三日后敌军来犯无功而返。', effects: { mods: { def: 0.07 }, res: { mp: 3 } } }
        ]
      }
    ]
  };

  var TANG = {
    id: 'tang',
    name: '仙武大唐',
    subtitle: '755 · 霓裳与剑仙',
    year: 755,
    startMonth: 0,
    maxTurns: 24,
    seal: '大唐',
    intro: '天宝十四载，渔阳鼙鼓将响未响。长安的霓裳羽衣曲仍在飘荡，蜀山剑修却已望见北方煞气冲天。这是一个剑仙与陌刀并存的大唐：诗仙能御剑，胡将身负狼神血脉，昆仑墟中的上古仙门正准备重开。',
    highlights: ['渔阳鼙鼓：范阳铁骑与长安剑仙的对决', '马嵬驿兵变：军心与仙缘如何取舍', '昆仑墟现世：举国探索或封印上古仙门'],
    startRes: { ic: 70, pp: 12, mp: 24, qi: 5, food: 18, pay: 14 },
    units: {
      main: { name: '陌刀队', short: '陌', desc: '如墙而进，人马俱碎。攻守均衡的唐军基础战力。' },
      elite: { name: '神策军', short: '神', desc: '披明光铠的精锐，冲锋陷阵，势如破竹。' },
      mystic: { name: '剑修营', short: '剑', desc: '御剑凌空的修行者，攻守兼备，需以灵气供养。' }
    },
    factions: [
      {
        id: 'tang', name: '大唐朝廷', leader: '李隆基', color: '#d4a84b', capital: 'changan',
        mods: { ppFlat: 1, icMult: 0.15 }, bonus: '政治点 +1/月，工业 +15%',
        blurb: '开元盛世的家底仍在，长安城内有百万人口与天下最精良的工坊。李白醉卧酒肆，郭子仪在朔方练兵。',
        aiBias: ['industry', 'mystic', 'military'],
        heroes: [
          { id: 'libai', name: '李白', title: '青莲剑仙', realm: '剑仙', desc: '十步杀一人，千里不留行。御剑出征时攻势无双。', atk: 0.22, def: 0.05 },
          { id: 'guoziyi', name: '郭子仪', title: '朔方军神', realm: '宗师', desc: '用兵持重，守如磐石，是唐军最可靠的脊梁。', atk: 0.1, def: 0.18 }
        ]
      },
      {
        id: 'fanyang', name: '范阳军', leader: '安禄山', color: '#83a85c', capital: 'fanyang',
        mods: { atk: 0.15, mpMult: 0.1 }, bonus: '攻击 +15%，人力 +10%',
        blurb: '范阳、平卢、河东三镇节度使，麾下铁骑天下精锐。安禄山身负狼神血脉，史思明掌中一杆幽冥枪。',
        aiBias: ['military', 'military', 'industry'],
        heroes: [
          { id: 'anlushan', name: '安禄山', title: '狼神血脉', realm: '天骄', desc: '体魄异于常人，战场上如狼入羊群。', atk: 0.18, def: 0.09 },
          { id: 'shisiming', name: '史思明', title: '幽冥枪', realm: '化劲', desc: '枪出如鬼火，攻势狠辣，令人防不胜防。', atk: 0.16, def: 0.07 }
        ]
      },
      {
        id: 'tubo', name: '吐蕃', leader: '赤松德赞', color: '#d0715a', capital: 'luoxie',
        mods: { def: 0.15, qiFlat: 1 }, bonus: '防御 +15%，灵气 +1/月',
        blurb: '高原龙脉孕育出强横的体魄与密宗秘法。莲花生大士坐镇逻些，论钦陵的铁骑让四方胆寒。',
        aiBias: ['mystic', 'military', 'industry'],
        heroes: [
          { id: 'lianhuasheng', name: '莲花生', title: '密宗祖师', realm: '宗师', desc: '以密法护持军阵，守御之力极强。', atk: 0.09, def: 0.2 },
          { id: 'lunqinling', name: '论钦陵', title: '高原战神', realm: '化劲', desc: '纵横高原数十年，攻伐经验无人能及。', atk: 0.18, def: 0.07 }
        ]
      },
      {
        id: 'huihu', name: '回纥汗国', leader: '磨延啜', color: '#55a8a0', capital: 'mobei',
        mods: { atk: 0.08, def: 0.08, mpMult: 0.15 }, bonus: '攻击 +8%，防御 +8%，人力 +15%',
        blurb: '草原铁骑来去如风，萨满大祭司能通天地。回纥人只认强者，也最懂得在乱世中下注。',
        aiBias: ['military', 'industry', 'mystic'],
        heroes: [
          { id: 'moyanchuo', name: '磨延啜', title: '苍狼可汗', realm: '化劲', desc: '弯刀所指，部众景从，攻守皆宜。', atk: 0.15, def: 0.1 },
          { id: 'saman', name: '萨满大祭司', title: '通天巫', realm: '通灵', desc: '以图腾与铜铃召唤风雪，护佑全军。', atk: 0.08, def: 0.16 }
        ]
      }
    ],
    regions: [
      { id: 'luoxie', name: '逻些', x: 122, y: 352, terrain: '高原', def: 1.4, yield: { ic: 2, mp: 3, qi: 2 }, vp: 2, owner: 'tubo', units: u(3, 1, 1) },
      { id: 'hexi', name: '河西', x: 204, y: 232, terrain: '戈壁', def: 1.1, yield: { ic: 3, mp: 3, qi: 1 }, vp: 2, owner: 'tubo', units: u(2) },
      { id: 'shuofang', name: '朔方', x: 300, y: 158, terrain: '平原', def: 1.05, yield: { ic: 3, mp: 4, qi: 1 }, vp: 2, owner: 'huihu', units: u(2) },
      { id: 'mobei', name: '漠北', x: 360, y: 62, terrain: '草原', def: 1.05, yield: { ic: 2, mp: 5, qi: 1 }, vp: 2, owner: 'huihu', units: u(3, 1, 1) },
      { id: 'taiyuan', name: '太原', x: 394, y: 148, terrain: '山地', def: 1.3, yield: { ic: 4, mp: 4, qi: 1 }, vp: 2, owner: 'fanyang', units: u(2) },
      { id: 'fanyang', name: '范阳', x: 486, y: 104, terrain: '名城', def: 1.2, yield: { ic: 6, mp: 4, qi: 0 }, vp: 3, owner: 'fanyang', units: u(3, 1, 1) },
      { id: 'changan', name: '长安', x: 272, y: 244, terrain: '名城', def: 1.3, yield: { ic: 6, mp: 4, qi: 2 }, vp: 3, owner: 'tang', units: u(3, 1, 1) },
      { id: 'luoyang', name: '洛阳', x: 380, y: 248, terrain: '名城', def: 1.3, yield: { ic: 5, mp: 4, qi: 1 }, vp: 3, owner: 'tang', units: u(2) },
      { id: 'chengdu', name: '成都', x: 192, y: 344, terrain: '平原', def: 1.1, yield: { ic: 5, mp: 4, qi: 2 }, vp: 2, owner: 'neutral', units: u(3, 1) },
      { id: 'xiangyang', name: '襄阳', x: 326, y: 330, terrain: '名城', def: 1.25, yield: { ic: 4, mp: 4, qi: 0 }, vp: 2, owner: 'neutral', units: u(3, 1) },
      { id: 'yangzhou', name: '扬州', x: 472, y: 312, terrain: '平原', def: 1.1, yield: { ic: 6, mp: 4, qi: 0 }, vp: 3, owner: 'neutral', units: u(4, 2) },
      { id: 'guangzhou', name: '广州', x: 438, y: 424, terrain: '名城', def: 1.15, yield: { ic: 5, mp: 4, qi: 1 }, vp: 2, owner: 'neutral', units: u(3, 1) }
    ],
    edges: [
      ['luoxie', 'hexi'], ['luoxie', 'chengdu'], ['hexi', 'shuofang'],
      ['hexi', 'changan'], ['shuofang', 'mobei'], ['shuofang', 'changan'],
      ['shuofang', 'taiyuan'], ['mobei', 'fanyang'], ['fanyang', 'taiyuan'],
      ['fanyang', 'luoyang'], ['taiyuan', 'changan'], ['taiyuan', 'luoyang'],
      ['changan', 'luoyang'], ['changan', 'xiangyang'], ['changan', 'chengdu'],
      ['luoyang', 'xiangyang'], ['luoyang', 'yangzhou'], ['xiangyang', 'yangzhou'],
      ['xiangyang', 'guangzhou'], ['yangzhou', 'guangzhou']
    ],
    focuses: makeFocuses({
      industry: [
        ['均田劝农', '重新丈量土地，让流民有田可种，府库有粮可征。'],
        ['江淮漕运', '疏通运河与漕渠，把江南的粮米与税银源源不断运来。'],
        ['天下工坊', '将少府监与各地作坊整合，打造横跨天下的军工体系。']
      ],
      military: [
        ['陌刀成军', '精选壮士，授以陌刀阵法，如墙而进，人马俱碎。'],
        ['神策军', '以内廷精锐为骨，炼出一支攻守兼备的禁军。'],
        ['天可汗亲军', '集中天下精兵与骑将，编成一支可正面凿阵的铁军。']
      ],
      mystic: [
        ['寻访剑仙', '派使者上蜀山、访青城，请剑修下山入世。'],
        ['炼丹服气', '开炉炼丹，广收灵材，让军中将校也能引气入体。'],
        ['剑仙军团', '以剑修编营，御剑结阵，凡人军阵亦可斩妖除魔。']
      ]
    }),
    events: [
      {
        id: 'yuyang', turn: 3, title: '渔阳鼙鼓',
        text: '范阳起兵的消息传入长安，霓裳羽衣曲正奏到第三叠。有人摔了酒杯，有人却看见北方天穹裂开一道血口。',
        options: [
          { label: '勤王讨逆，号令天下', result: '勤王诏书传遍州县，各地团练与剑修纷纷响应。', effects: { res: { pp: 8, mp: 4 }, units: { main: 2 } } },
          { label: '合纵连横，借力打力', result: '你派密使联络回纥与各方节度，未战先得一批兵甲钱粮。', effects: { res: { pp: 8, ic: 20 } } }
        ]
      },
      {
        id: 'mawei', turn: 8, title: '马嵬驿',
        text: '六军不发，请诛杨氏。驿站的灯火下，禁军将领按刀而立，随行的剑修却抬头望向夜空：北方有剑光正急速靠近。',
        options: [
          { label: '赦免将士，整军再战', result: '你亲自走到军前，与士卒同食一锅粥，禁军山呼万岁。', effects: { res: { pp: 6 }, mods: { def: 0.08 } } },
          { label: '请剑仙稳定军心', result: '一道剑光横贯长空，六军震慑，再无人敢言退。', effects: { res: { qi: -2 }, units: { elite: 2 } } }
        ]
      },
      {
        id: 'sword_immortal', turn: 14, title: '剑仙下山',
        text: '青莲剑仙御剑而来，衣袂上还沾着酒气。他说天下将乱，剑修不能再袖手旁观，但你得先回答他一个问题：学剑，为何？',
        options: [
          { label: '为苍生，请剑仙助阵', result: '李白大笑，掷剑入云。你的军中多了一支御剑而行的剑修营。', effects: { res: { qi: 3 }, units: { mystic: 2 } } },
          { label: '为传道，请剑仙开宗', result: '剑仙在城中讲剑三日，满城桃李，蜀山剑诀由此流入民间。', effects: { res: { qi: 5, pp: 6 } } }
        ]
      },
      {
        id: 'neon_robe', random: true, title: '霓裳羽衣曲',
        text: '教坊重排霓裳羽衣曲，舞袖翻飞如云，据说曲中暗合周天星斗，听久了能让人气血通畅。',
        options: [
          { label: '大宴群臣，与民同乐', result: '长安城中灯火三日不熄，士民归心，投军者络绎不绝。', effects: { res: { pp: 8, mp: 3 } } },
          { label: '以曲炼丹，参悟音律', result: '乐师与方士合奏七日，丹炉中凝出几粒带着异香的丹药。', effects: { res: { qi: 4, ic: -10 } } }
        ]
      },
      {
        id: 'plank_road', random: true, title: '蜀道天梯',
        text: '入蜀栈道年久失修，商旅断绝。剑修说可以飞剑运粮，只是费用高昂；工部则说，修一条栈道可利百年。',
        options: [
          { label: '征发民夫，修筑栈道', result: '栈道修通，蜀中粮米顺流而下，商队与军粮都活了起来。', effects: { res: { ic: -15, mp: 5 }, mods: { atk: 0.05 } } },
          { label: '以剑修开路，速运军粮', result: '数十道剑光昼夜穿梭，蜀中军粮三日便运抵前线。', effects: { res: { qi: -2 }, units: { elite: 1 } } }
        ]
      },
      {
        id: 'anxi', random: true, title: '安西求援',
        text: '安西都护府的求援文书穿越万里黄沙而来，纸页上带着血与沙。使者说，将士们只想知道，长安是否还记得他们。',
        options: [
          { label: '发兵救援，不弃寸土', result: '援军与粮草踏上西行之路，安西将士的哭声传遍了整座军营。', effects: { res: { ic: -20, pp: 10 }, units: { main: 2 } } },
          { label: '飞剑传书，命其坚守', result: '一道剑光掠过大漠，安西都护府奉诏固守，边军士气大振。', effects: { res: { qi: -2, pp: 6 }, mods: { def: 0.05 } } }
        ]
      },
      {
        id: 'granary', random: true, title: '江南漕运',
        text: '江南漕船陆续抵达，粮仓却传来鼠患与亏空的传闻。转运使急得满头是汗，请求你亲自定夺。',
        options: [
          { label: '整顿漕运，清查亏空', result: '你派亲信彻查账册，追回大批粮米与银钱。', effects: { res: { ic: 25 } } },
          { label: '开仓放粮，赈济灾民', result: '粮船直接驶向灾区，万民称颂，青壮纷纷投军。', effects: { res: { pp: 8, mp: 4 } } }
        ]
      },
      {
        id: 'evil_star', random: true, title: '妖星现世',
        text: '钦天监连夜入宫：西北方有妖星犯紫微，主刀兵与邪祟。有方士说，这是上古妖门将开的征兆。',
        options: [
          { label: '设坛禳星，安抚人心', result: '城中设坛七日，佛号与钟磬声不绝，百姓安心，军心渐定。', effects: { res: { qi: -2 }, mods: { def: 0.08 } } },
          { label: '招揽星象师，参详天机', result: '你重金留下几位星象师，他们为你推演出几条敌军的行军路线。', effects: { res: { pp: 5 }, mods: { atk: 0.05 } } }
        ]
      },
      {
        id: 'kunlun', random: true, title: '昆仑墟现世',
        text: '昆仑山巅云海裂开，露出一片残破的仙家宫阙。有人看见御剑的仙人，也有人看见宫门前沉睡的青铜巨兽。',
        options: [
          { label: '举国之力，探索昆仑', result: '你派出的队伍带回几件上古法器与一批愿意出山的剑修。', effects: { res: { qi: 4 }, units: { mystic: 2 } } },
          { label: '封印入口，以绝后患', result: '你命人筑起镇魔台，昆仑墟重归云海，国运却由此稳固。', effects: { mods: { def: 0.12 }, res: { mp: 6 } } }
        ]
      }
    ]
  };

  var CHU_HAN = {
    id: 'chu_han',
    name: '高武楚汉',
    subtitle: '前206 · 兵家与黄石传承',
    year: 206,
    bc: true,
    startMonth: 0,
    maxTurns: 24,
    seal: '楚汉',
    intro: '秦失其鹿，天下共逐。项羽以霸王之姿裂土封侯，刘邦暗藏黄石天书入汉中，齐地墨家机关城与南越百越巫门同时入局。这个时代既有兵家战阵，也有剑修斩将、墨者守城与诸侯争鼎。',
    highlights: ['彭城之战：霸王铁骑与诸侯联军的正面碰撞', '黄石天书：兵家传承与墨家机关同时现世', '垓下之围：历史终局能否被武道改写'],
    startRes: { ic: 68, pp: 12, mp: 24, qi: 5, food: 20, pay: 15 },
    units: {
      main: { name: '诸侯步卒', short: '步', desc: '据关守仓的常规军阵，稳定可靠。' },
      elite: { name: '霸王铁骑', short: '骑', desc: '重甲长戟，专为正面破阵而建。' },
      mystic: { name: '兵家玄士', short: '玄', desc: '通晓阵法与机关的修行者，以灵气催动奇门。' }
    },
    factions: [
      {
        id: 'xichu', name: '西楚', leader: '项羽', color: '#d76a5a', capital: 'pengcheng',
        mods: { atk: 0.18, mpMult: 0.1 }, bonus: '攻击 +18%，人力 +10%',
        blurb: '力拔山兮气盖世。霸王与虞姬并肩，楚地铁骑纵横中原，诸侯闻戟声而色变。',
        aiBias: ['military', 'military', 'industry'],
        heroes: [
          { id: 'ch_xiangyu', name: '项羽', title: '西楚霸王', realm: '天骄', desc: '重瞳开阖，戟落如雷。随军出征时攻击大幅提升。', atk: 0.26, def: 0.1 },
          { id: 'ch_yuji', name: '虞姬', title: '剑舞绝尘', realm: '剑罡', desc: '双剑随舞，既能护阵，也能在乱军中取敌将首级。', atk: 0.14, def: 0.14 }
        ]
      },
      {
        id: 'han', name: '汉军', leader: '刘邦', color: '#5b9bd5', capital: 'hanzhong',
        mods: { ppFlat: 1, def: 0.1 }, bonus: '政治点 +1/月，防御 +10%',
        blurb: '明修栈道，暗度陈仓。韩信将兵，张良运筹，黄石老人留下的天书正在改变兵家传承。',
        aiBias: ['industry', 'military', 'mystic'],
        heroes: [
          { id: 'ch_hanxin', name: '韩信', title: '兵仙', realm: '宗师', desc: '多多益善，背水列阵。驻防时尤善以少胜多。', atk: 0.2, def: 0.13 },
          { id: 'ch_zhangliang', name: '张良', title: '黄石传人', realm: '炼神', desc: '运筹帷幄，以奇门遁甲扰乱敌阵。', atk: 0.1, def: 0.19 }
        ]
      },
      {
        id: 'qi', name: '齐国', leader: '田荣', color: '#d4a84b', capital: 'linzi',
        mods: { icMult: 0.16, def: 0.08 }, bonus: '工业 +16%，防御 +8%',
        blurb: '临淄富庶，墨家余脉在城中筑起机关与守城器械，鲁仲连一纸书信可抵十万雄兵。',
        aiBias: ['industry', 'mystic', 'military'],
        heroes: [
          { id: 'ch_tianrong', name: '田荣', title: '齐地霸主', realm: '化劲', desc: '据城自守，熟稔齐地军阵，攻守均衡。', atk: 0.14, def: 0.12 },
          { id: 'ch_luzhonglian', name: '鲁仲连', title: '墨侠纵横', realm: '暗劲', desc: '以机关与辩术周旋诸侯，守城时可稳固全线。', atk: 0.08, def: 0.17 }
        ]
      },
      {
        id: 'nanyue', name: '南越', leader: '赵佗', color: '#55a884', capital: 'panyu',
        mods: { qiFlat: 1, mpMult: 0.15 }, bonus: '灵气 +1/月，人力 +15%',
        blurb: '百越群山藏灵脉，瘴雨深处有巫门与墨家女巨子。赵佗闭关自守，只待中原两败俱伤。',
        aiBias: ['mystic', 'industry', 'military'],
        heroes: [
          { id: 'ch_zhaotuo', name: '赵佗', title: '南越武王', realm: '化劲', desc: '老成持重，善守岭南关隘。', atk: 0.12, def: 0.16 },
          { id: 'ch_moju', name: '墨家女巨子', title: '机关守城师', realm: '炼神', desc: '以机关兽与连弩护城，守御之力冠绝南越。', atk: 0.1, def: 0.2 }
        ]
      }
    ],
    regions: [
      { id: 'pengcheng', name: '彭城', x: 452, y: 252, terrain: '名城', def: 1.25, yield: { ic: 5, mp: 4, qi: 1 }, vp: 3, owner: 'xichu', units: u(3, 1, 1) },
      { id: 'julu', name: '巨鹿', x: 458, y: 174, terrain: '平原', def: 1.1, yield: { ic: 4, mp: 4, qi: 0 }, vp: 2, owner: 'xichu', units: u(2, 1) },
      { id: 'hanzhong', name: '汉中', x: 188, y: 310, terrain: '山地', def: 1.35, yield: { ic: 3, mp: 4, qi: 2 }, vp: 2, owner: 'han', units: u(3, 1, 1) },
      { id: 'xingyang', name: '荥阳', x: 372, y: 256, terrain: '关隘', def: 1.3, yield: { ic: 4, mp: 4, qi: 0 }, vp: 2, owner: 'han', units: u(2, 1) },
      { id: 'linzi', name: '临淄', x: 512, y: 142, terrain: '名城', def: 1.2, yield: { ic: 6, mp: 4, qi: 1 }, vp: 3, owner: 'qi', units: u(3, 1, 1) },
      { id: 'handan', name: '邯郸', x: 420, y: 126, terrain: '平原', def: 1.1, yield: { ic: 4, mp: 4, qi: 0 }, vp: 2, owner: 'qi', units: u(2) },
      { id: 'panyu', name: '番禺', x: 416, y: 428, terrain: '密林', def: 1.2, yield: { ic: 4, mp: 4, qi: 2 }, vp: 2, owner: 'nanyue', units: u(3, 1, 1) },
      { id: 'kuiji', name: '会稽', x: 536, y: 344, terrain: '水乡', def: 1.15, yield: { ic: 4, mp: 4, qi: 1 }, vp: 2, owner: 'nanyue', units: u(2, 1) },
      { id: 'xianyang', name: '咸阳', x: 258, y: 232, terrain: '名城', def: 1.3, yield: { ic: 5, mp: 3, qi: 2 }, vp: 3, owner: 'neutral', units: u(3, 1, 1) },
      { id: 'luoyang', name: '洛阳', x: 346, y: 214, terrain: '名城', def: 1.25, yield: { ic: 5, mp: 4, qi: 1 }, vp: 3, owner: 'neutral', units: u(3, 1) },
      { id: 'jiangling', name: '江陵', x: 326, y: 318, terrain: '水乡', def: 1.15, yield: { ic: 4, mp: 4, qi: 1 }, vp: 2, owner: 'neutral', units: u(3, 1) },
      { id: 'gaixia', name: '垓下', x: 462, y: 332, terrain: '平原', def: 1.1, yield: { ic: 3, mp: 4, qi: 1 }, vp: 2, owner: 'neutral', units: u(4, 2) }
    ],
    edges: [
      ['hanzhong', 'xianyang'], ['hanzhong', 'jiangling'], ['xianyang', 'luoyang'],
      ['xianyang', 'jiangling'], ['luoyang', 'xingyang'], ['luoyang', 'handan'],
      ['handan', 'linzi'], ['handan', 'julu'], ['julu', 'linzi'], ['julu', 'pengcheng'],
      ['xingyang', 'pengcheng'], ['xingyang', 'jiangling'], ['pengcheng', 'gaixia'],
      ['pengcheng', 'kuiji'], ['gaixia', 'kuiji'], ['gaixia', 'jiangling'],
      ['gaixia', 'panyu'], ['jiangling', 'panyu'], ['kuiji', 'panyu']
    ],
    focuses: makeFocuses({
      industry: [
        ['约法三章', '废除苛法，安抚关中百姓，让人心与粮仓一同归附。'],
        ['关中屯田', '军士且耕且守，荒地重新长出军粮与兵源。'],
        ['巴蜀漕运', '修栈道、疏水道，把巴蜀钱粮源源不断送往前线。']
      ],
      military: [
        ['楚军锐士', '精选力能扛鼎的勇士，编成重甲冲击军阵。'],
        ['甬道护粮', '沿河筑垒护住粮道，让大军深入敌境也不断炊。'],
        ['十面埋伏', '演练多路合围与夜袭战法，专破名将精兵。']
      ],
      mystic: [
        ['黄石授书', '寻访黄石遗脉，参悟兵家天书中的奇门阵图。'],
        ['墨家机关', '招揽墨者制造连弩、云梯与机关守城兽。'],
        ['兵家玄阵', '以灵气催动军阵，让凡人士卒也能抗衡宗师。']
      ]
    }),
    events: [
      {
        id: 'ch_pengcheng', turn: 3, title: '彭城之战', random: false,
        text: '诸侯联军趁楚军主力北征，席卷彭城。项羽率三万铁骑回师，虞姬的剑光已映在泗水之上。',
        options: [
          { label: '霸王回师，正面破阵', result: '楚骑如雷贯入联军侧翼，半日之间山河变色。', effects: { res: { food: 6, pay: 5, qi: 2 }, state: { morale: 7 }, mods: { atk: 0.05 } } },
          { label: '请墨家守城，拖垮联军', result: '机关弩车封死街巷，联军粮尽自退。', effects: { res: { ic: 16, food: 8 }, state: { legitimacy: 4 }, mods: { def: 0.05 } } }
        ]
      },
      {
        id: 'ch_xingyang', turn: 8, title: '荥阳对峙', random: false,
        text: '楚汉隔鸿沟相望，甬道屡遭骑兵截断。张良献上一卷黄石残篇，说可筑阵护粮。',
        options: [
          { label: '筑甬道，稳守粮线', result: '粮车昼夜不绝，守军士气重新稳住。', effects: { res: { food: 12, pay: 5 }, state: { morale: 5 }, mods: { def: 0.06 } } },
          { label: '夜渡鸿沟，奇袭楚营', result: '玄士引雷破栅，楚军粮草被焚去大半。', effects: { res: { qi: 3, pay: 4 }, state: { corruption: -3 }, mods: { atk: 0.06 } } }
        ]
      },
      {
        id: 'ch_gaixia', turn: 14, title: '垓下之围', random: false,
        text: '四面楚歌起于夜色，诸侯军阵连绵百里。有兵家宗师说，这一战本可结束乱世，也可能让武道凌驾王权。',
        options: [
          { label: '合围定鼎，结束战乱', result: '垓下灯火连营，天下诸侯第一次看见统一的可能。', effects: { res: { pp: 9, food: 8 }, state: { legitimacy: 8 }, units: { elite: 1 } } },
          { label: '请霸王突围，另开决战', result: '一骑破阵而出，历史被硬生生撕开一道新的岔路。', effects: { res: { qi: 4, pay: 3 }, state: { morale: 6 }, mods: { atk: 0.07 } } }
        ]
      },
      {
        id: 'ch_yuefa', random: true, title: '约法三章',
        text: '关中父老捧酒相迎，请你的军队承诺不掠百姓、不毁田舍。',
        options: [
          { label: '当众立约，秋毫无犯', result: '百姓奔走相告，关中人心中第一次有了明主。', effects: { res: { food: 10, mp: 4 }, state: { morale: 7, legitimacy: 4 } } },
          { label: '收编秦库，扩充军资', result: '府库充实，却也留下几分贪墨的阴影。', effects: { res: { ic: 22, food: 6 }, state: { corruption: 4 } } }
        ]
      },
      {
        id: 'ch_mo_city', random: true, title: '墨家机关城',
        text: '山谷中现出一座会自行转动的木城，墨者守在门前，只问来者是否愿意止战。',
        options: [
          { label: '与墨者立约，请其守城', result: '机关兽入营助战，城墙一夜增高三尺。', effects: { res: { ic: -10, qi: 3 }, state: { legitimacy: 3 }, mods: { def: 0.07 } } },
          { label: '学其机关术，编入军工', result: '工匠带回一批连弩图纸，军工产量明显上升。', effects: { res: { ic: 18 }, mods: { icMult: 0.04 } } }
        ]
      },
      {
        id: 'ch_huangshi', random: true, title: '黄石天书',
        text: '桥下老人再传一卷兵法，书页空白，只有持卷者以灵气观之才现字迹。',
        options: [
          { label: '静心参悟兵家奇门', result: '你从空白书页中看见山川与兵阵重叠，胸中豁然开朗。', effects: { res: { qi: 4 }, state: { legitimacy: 3 }, mods: { atk: 0.04, def: 0.03 } } },
          { label: '把天书拓印给诸军校尉', result: '兵家阵法不再只属于少数人，各军战力稳步提升。', effects: { res: { pp: 7, pay: 5 }, units: { elite: 1 } } }
        ]
      }
    ]
  };

  var JINGKANG = {
    id: 'jingkang',
    name: '高武靖康',
    subtitle: '1126 · 武林群雄护南渡',
    year: 1126,
    startMonth: 0,
    maxTurns: 24,
    seal: '靖康',
    intro: '靖康元年，金骑南下，汴京危如累卵。朝廷倚仗城防与火药，武林门派却掌握着内功、枪阵与护城大阵。宗泽守东京，岳飞初露锋芒，西夏与金国也在争夺西北灵脉。国难当前，江湖与庙堂必须决定谁先放下旧怨。',
    highlights: ['汴京保卫战：火炮、宗泽与少林武僧同守孤城', '靖康之变：护驾南渡或死守旧都', '黄天荡水战：宗师与楼船封锁大江'],
    startRes: { ic: 70, pp: 13, mp: 25, qi: 5, food: 21, pay: 15 },
    units: {
      main: { name: '厢军步卒', short: '步', desc: '守城经验丰富的宋军基础部队。' },
      elite: { name: '背嵬精骑', short: '精', desc: '严整精锐，既能冲阵也能护住中军。' },
      mystic: { name: '武林义军', short: '义', desc: '各派高手组成的护城队，擅长守御与破阵。' }
    },
    factions: [
      {
        id: 'song', name: '北宋朝廷', leader: '赵桓', color: '#5b9bd5', capital: 'bianjing',
        mods: { icMult: 0.15, def: 0.1 }, bonus: '工业 +15%，防御 +10%',
        blurb: '汴京有百万军民与天下最精良的军器监，宗泽白发守城，刘锜率八字军死战不退。',
        aiBias: ['industry', 'military', 'mystic'],
        heroes: [
          { id: 'jk_zongze', name: '宗泽', title: '东京留守', realm: '宗师', desc: '老当益壮，守城如铁，军中威望极高。', atk: 0.11, def: 0.2 },
          { id: 'jk_liuqi', name: '刘锜', title: '八字军统帅', realm: '化劲', desc: '顺昌一战成名，善以精锐破敌骑。', atk: 0.17, def: 0.1 }
        ]
      },
      {
        id: 'jin', name: '金国铁骑', leader: '完颜宗望', color: '#83a85c', capital: 'huining',
        mods: { atk: 0.18, mpMult: 0.12 }, bonus: '攻击 +18%，人力 +12%',
        blurb: '女真铁骑自白山黑水间卷来，完颜宗弼与娄室皆为当世名将，萨满战鼓能令军阵不溃。',
        aiBias: ['military', 'military', 'industry'],
        heroes: [
          { id: 'jk_wuzhu', name: '完颜宗弼', title: '金兀术', realm: '化劲', desc: '铁浮屠统领，冲锋陷阵时铁甲如潮。', atk: 0.2, def: 0.08 },
          { id: 'jk_loushi', name: '完颜娄室', title: '白山战将', realm: '暗劲', desc: '追亡逐北，最善击溃敌军后阵。', atk: 0.16, def: 0.08 }
        ]
      },
      {
        id: 'wulin', name: '武林群雄', leader: '周侗', color: '#d4a84b', capital: 'xiangyang',
        mods: { qiFlat: 1, def: 0.12 }, bonus: '灵气 +1/月，防御 +12%',
        blurb: '少林、武当、全真与江湖义士结盟，岳飞枪挑金牌，周侗坐镇襄阳，誓守汉家山河。',
        aiBias: ['mystic', 'military', 'industry'],
        heroes: [
          { id: 'jk_yuefei', name: '岳飞', title: '精忠枪圣', realm: '宗师', desc: '沥泉枪出如龙，军阵与武道合一。', atk: 0.24, def: 0.12 },
          { id: 'jk_zhou', name: '周侗', title: '陕西铁臂', realm: '化劲', desc: '桃李满天下，临阵时能稳住全军士气。', atk: 0.14, def: 0.15 }
        ]
      },
      {
        id: 'xixia', name: '西夏', leader: '李乾顺', color: '#d0715a', capital: 'xingqing',
        mods: { def: 0.16, mpMult: 0.1 }, bonus: '防御 +16%，人力 +10%',
        blurb: '贺兰山下，西夏铁鹞子与密宗国师并立。中原大乱之际，河西走廊的灵脉成了必争之地。',
        aiBias: ['mystic', 'military', 'industry'],
        heroes: [
          { id: 'jk_tuoba', name: '拓跋苍', title: '铁鹞子统领', realm: '化劲', desc: '重甲连环，守隘时骑兵如墙。', atk: 0.15, def: 0.14 },
          { id: 'jk_guoshi', name: '西夏国师', title: '贺兰密僧', realm: '炼神', desc: '以密法加持城防，削弱来犯之敌。', atk: 0.09, def: 0.19 }
        ]
      }
    ],
    regions: [
      { id: 'bianjing', name: '汴京', x: 410, y: 232, terrain: '名城', def: 1.35, yield: { ic: 6, mp: 4, qi: 1 }, vp: 3, owner: 'song', units: u(3, 1, 1) },
      { id: 'xiangzhou', name: '相州', x: 446, y: 190, terrain: '平原', def: 1.1, yield: { ic: 4, mp: 4, qi: 0 }, vp: 2, owner: 'song', units: u(2, 1) },
      { id: 'huining', name: '会宁', x: 542, y: 72, terrain: '雪原', def: 1.2, yield: { ic: 3, mp: 5, qi: 1 }, vp: 2, owner: 'jin', units: u(3, 1, 1) },
      { id: 'taiyuan', name: '太原', x: 346, y: 158, terrain: '山地', def: 1.35, yield: { ic: 4, mp: 4, qi: 1 }, vp: 2, owner: 'jin', units: u(2, 1) },
      { id: 'zhending', name: '真定', x: 430, y: 160, terrain: '平原', def: 1.1, yield: { ic: 4, mp: 4, qi: 0 }, vp: 2, owner: 'jin', units: u(2) },
      { id: 'xiangyang', name: '襄阳', x: 334, y: 316, terrain: '名城', def: 1.35, yield: { ic: 4, mp: 4, qi: 2 }, vp: 3, owner: 'wulin', units: u(3, 1, 1) },
      { id: 'linan', name: '临安', x: 504, y: 334, terrain: '名城', def: 1.2, yield: { ic: 6, mp: 4, qi: 1 }, vp: 3, owner: 'wulin', units: u(2, 1) },
      { id: 'xingqing', name: '兴庆', x: 188, y: 176, terrain: '高原', def: 1.3, yield: { ic: 3, mp: 4, qi: 2 }, vp: 2, owner: 'xixia', units: u(3, 1, 1) },
      { id: 'yanan', name: '延安', x: 244, y: 210, terrain: '山地', def: 1.3, yield: { ic: 3, mp: 4, qi: 1 }, vp: 2, owner: 'xixia', units: u(2) },
      { id: 'luoyang', name: '洛阳', x: 342, y: 228, terrain: '名城', def: 1.25, yield: { ic: 5, mp: 3, qi: 1 }, vp: 3, owner: 'neutral', units: u(3, 1) },
      { id: 'zhuxianzhen', name: '朱仙镇', x: 414, y: 276, terrain: '平原', def: 1.1, yield: { ic: 4, mp: 4, qi: 1 }, vp: 2, owner: 'neutral', units: u(3, 1) },
      { id: 'huangtiandang', name: '黄天荡', x: 504, y: 290, terrain: '水乡', def: 1.25, yield: { ic: 4, mp: 4, qi: 1 }, vp: 2, owner: 'neutral', units: u(4, 2) }
    ],
    edges: [
      ['huining', 'zhending'], ['huining', 'taiyuan'], ['zhending', 'taiyuan'],
      ['zhending', 'xiangzhou'], ['zhending', 'bianjing'], ['zhending', 'luoyang'],
      ['taiyuan', 'yanan'], ['taiyuan', 'luoyang'], ['yanan', 'xingqing'],
      ['yanan', 'luoyang'], ['xingqing', 'luoyang'], ['luoyang', 'bianjing'],
      ['luoyang', 'xiangyang'], ['bianjing', 'xiangzhou'], ['bianjing', 'zhuxianzhen'],
      ['bianjing', 'xiangyang'], ['zhuxianzhen', 'xiangyang'], ['zhuxianzhen', 'huangtiandang'],
      ['xiangyang', 'huangtiandang'], ['xiangyang', 'linan'], ['huangtiandang', 'linan']
    ],
    focuses: makeFocuses({
      industry: [
        ['汴京军器监', '重整军器监，昼夜赶制火药、神臂弓与重甲。'],
        ['漕运南粮', '打通汴河与江南漕运，让前线永远不缺粮草与军饷。'],
        ['江南工坊', '把临安、泉州的工坊收归统筹，重建南方军工体系。']
      ],
      military: [
        ['东京保卫战', '征发军民加固城防，组织弓弩手与民壮同守孤城。'],
        ['八字军', '招募志愿将士，面刺赤心，练成一支死战不退的精兵。'],
        ['背嵬军', '以骑步协同为核心，训练可与铁浮屠正面交锋的王牌。']
      ],
      mystic: [
        ['少林武库', '请少林高僧开武库，把护寺棍阵改编为军阵。'],
        ['全真护国醮', '设坛护国，借山川灵脉稳固城防与军心。'],
        ['武林盟约', '召集各派掌门共立盟书，让江湖义士有统一号令。']
      ]
    }),
    events: [
      {
        id: 'jk_bianjing', turn: 3, title: '汴京被围', random: false,
        text: '金军铁骑列阵城下，火炮与投石机日夜轰鸣。宗泽登上城头，请武林群雄共守最后一道外壕。',
        options: [
          { label: '火炮与宗师同守城头', result: '火光映亮汴京城墙，金军第一次在城下付出惨重代价。', effects: { res: { food: 8, pay: 5, qi: 2 }, state: { morale: 7 }, mods: { def: 0.06 } } },
          { label: '开城门夜袭金营', result: '岳飞率精骑突入敌营，烧毁粮车与攻城器械。', effects: { res: { pay: 4, qi: 3 }, state: { legitimacy: 5 }, mods: { atk: 0.06 } } }
        ]
      },
      {
        id: 'jk_nandu', turn: 8, title: '靖康之变', random: false,
        text: '汴京外城失守，朝堂乱作一团。有人请皇帝固守待援，有人请武林护送宗室南渡，另立新都。',
        options: [
          { label: '护送宗室南渡，保存社稷', result: '大江之上船队绵延，武林高手沿岸护送，朝廷火种得以延续。', effects: { res: { food: 10, pp: 8 }, state: { legitimacy: 6 }, units: { main: 2 } } },
          { label: '死守汴京，等待勤王军', result: '城墙在炮火中屹立，各地勤王军开始向旧都汇聚。', effects: { res: { pay: 6, qi: 3 }, state: { morale: 8 }, mods: { def: 0.08 } } }
        ]
      },
      {
        id: 'jk_huangtiandang', turn: 14, title: '黄天荡水战', random: false,
        text: '金军舟师被困黄天荡，江面雾起。梁红玉亲擂战鼓，水寨与武林船帮准备封死出口。',
        options: [
          { label: '联舟锁江，水陆合击', result: '鼓声震彻大江，金军船队被火筏与铁索困在芦荡之中。', effects: { res: { food: 8, pay: 6 }, state: { morale: 7 }, units: { elite: 1 } } },
          { label: '放其归路，伏击北撤之敌', result: '你放出一道缺口，却在两岸每一处渡口都埋下伏兵。', effects: { res: { pp: 7, qi: 3 }, state: { legitimacy: 5 }, mods: { atk: 0.05 } } }
        ]
      },
      {
        id: 'jk_damo', random: true, title: '达摩洞异象',
        text: '嵩山古洞石壁自行渗出金光，少林僧众说这是祖师留下的护国伏魔功。',
        options: [
          { label: '请高僧下山授艺', result: '一批军士学会护体真气，守城时人人能多扛三箭。', effects: { res: { qi: 3, food: 5 }, state: { legitimacy: 4 }, mods: { def: 0.06 } } },
          { label: '封洞护持，只取药经', result: '武僧带回药方与丹丸，军中伤病明显减少。', effects: { res: { food: 8, pay: 4 }, state: { morale: 5 } } }
        ]
      },
      {
        id: 'jk_liangshan', random: true, title: '梁山泊义军',
        text: '水泊好汉遣使来见，愿以舟师助战，只求朝廷赦免旧罪并给一纸军粮。',
        options: [
          { label: '招安义军，编入水师', result: '梁山水手熟悉港汊，水师一夜之间多了数十条快船。', effects: { res: { food: -6, mp: 5 }, state: { legitimacy: 3 }, units: { main: 1 } } },
          { label: '只借水路，不涉招安', result: '义军送来粮船与向导，双方暂以义气相交。', effects: { res: { food: 11, pay: 4 }, state: { morale: 4 } } }
        ]
      },
      {
        id: 'jk_gold_token', random: true, title: '金牌急召',
        text: '宫中使者一日连发数道金牌，催促前线宗师回朝。营中将领面面相觑，军心开始浮动。',
        options: [
          { label: '当众拒绝金牌，军令从权', result: '你说出那句将在外君命有所不受，全军欢声雷动。', effects: { res: { pp: -3, pay: 5 }, state: { morale: 6 }, mods: { atk: 0.05 } } },
          { label: '奉诏回朝，整肃朝局', result: '你带着亲军回朝清理主和派，朝堂终于恢复秩序。', effects: { res: { pp: 9, food: 5 }, state: { legitimacy: 6, corruption: -4 } } }
        ]
      }
    ]
  };

  var SUI_MO = {
    id: 'sui_mo',
    name: '高武隋末',
    subtitle: '617 · 门阀佛道争天下',
    year: 617,
    startMonth: 0,
    maxTurns: 24,
    seal: '隋末',
    intro: '大业十三年，雁门之外的烽烟已经烧到中原。瓦岗军据洛口仓聚众数十万，唐国公府坐镇关中，夏王窦建德经营河北，王世充挟僧兵死守洛阳。门阀、佛门、道门与起义军都在寻找同一样东西：足以改朝换代的粮仓、铁骑与灵脉。',
    highlights: ['洛口仓之争：粮仓决定群雄谁能活下去', '虎牢关会战：双锏、玄甲与僧兵的正面碰撞', '河北争鼎：门阀联姻与道门龙脉的选择'],
    startRes: { ic: 70, pp: 13, mp: 25, qi: 5, food: 21, pay: 15 },
    units: {
      main: { name: '关陇府兵', short: '府', desc: '来自军府与坞堡的基础步卒，守土稳定。' },
      elite: { name: '玄甲锐骑', short: '甲', desc: '人马俱甲的精锐骑兵，擅长正面破阵。' },
      mystic: { name: '佛道护法', short: '护', desc: '僧兵与道门羽士组成的特殊军阵，能布阵守城。' }
    },
    factions: [
      {
        id: 'wagang', name: '瓦岗军', leader: '李密', color: '#d76a5a', capital: 'wagang',
        mods: { atk: 0.15, mpMult: 0.15 }, bonus: '攻击 +15%，人力 +15%',
        blurb: '瓦岗寨聚山东豪杰，秦琼双锏冠绝一时。占据洛口仓后，义军第一次拥有问鼎天下的粮草。',
        aiBias: ['military', 'industry', 'military'],
        heroes: [
          { id: 'sui_limi', name: '李密', title: '魏公', realm: '宗师', desc: '善抚士卒、调度诸将，能使瓦岗军一夜成军。', atk: 0.16, def: 0.12 },
          { id: 'sui_qinqiong', name: '秦琼', title: '双锏神将', realm: '化劲', desc: '双锏破甲，临阵先登，最善正面冲阵。', atk: 0.22, def: 0.08 }
        ]
      },
      {
        id: 'tang', name: '唐国公府', leader: '李渊', color: '#5b9bd5', capital: 'changan',
        mods: { icMult: 0.16, ppFlat: 1 }, bonus: '工业 +16%，政治点 +1/月',
        blurb: '关陇门阀与太原铁骑合流，李世民亲率玄甲军纵横中原。楼观道脉愿以关中龙脉换取护国盟约。',
        aiBias: ['industry', 'military', 'mystic'],
        heroes: [
          { id: 'sui_liyuan', name: '李渊', title: '唐国公', realm: '炼神', desc: '出身关陇贵胄，善用门阀与人心，政治优势极高。', atk: 0.1, def: 0.15 },
          { id: 'sui_lishimin', name: '李世民', title: '天策上将', realm: '宗师', desc: '玄甲军所向披靡，既善冲锋，也能在乱军中破敌中军。', atk: 0.25, def: 0.1 }
        ]
      },
      {
        id: 'xia', name: '夏王义军', leader: '窦建德', color: '#d4a84b', capital: 'leshou',
        mods: { mpMult: 0.22, def: 0.08 }, bonus: '人力 +22%，防御 +8%',
        blurb: '窦建德在河北劝课农桑，义军军纪严明。程咬金三板斧与乡民铁骑，是夏国最可靠的锋刃。',
        aiBias: ['industry', 'military', 'industry'],
        heroes: [
          { id: 'sui_doujiande', name: '窦建德', title: '夏王', realm: '宗师', desc: '仁厚而得民心，行军时粮草与兵源源源不断。', atk: 0.13, def: 0.16 },
          { id: 'sui_chengyaojin', name: '程咬金', title: '三板斧猛将', realm: '暗劲', desc: '斧势刚猛，最善在野战中以力破巧。', atk: 0.21, def: 0.07 }
        ]
      },
      {
        id: 'zheng', name: '郑国', leader: '王世充', color: '#55a884', capital: 'luoyang',
        mods: { def: 0.18, qiFlat: 1 }, bonus: '防御 +18%，灵气 +1/月',
        blurb: '王世充挟洛阳坚城与佛门僧兵，又网罗江湖奇人。红线女夜入侯门，佛塔之下藏着护城阵眼。',
        aiBias: ['mystic', 'military', 'industry'],
        heroes: [
          { id: 'sui_wangshichong', name: '王世充', title: '郑帝', realm: '炼神', desc: '善守洛阳，借僧兵与城防消耗来犯之敌。', atk: 0.09, def: 0.19 },
          { id: 'sui_hongxiannv', name: '红线女', title: '江湖奇侠', realm: '化劲', desc: '飞檐走壁，夜入敌营如履平地，专长破坏与奇袭。', atk: 0.14, def: 0.1 }
        ]
      }
    ],
    regions: [
      { id: 'wagang', name: '瓦岗', x: 428, y: 228, terrain: '平原', def: 1.15, yield: { ic: 4, mp: 5, qi: 1 }, vp: 2, owner: 'wagang', units: u(3, 1, 1) },
      { id: 'liyang', name: '黎阳', x: 442, y: 190, terrain: '粮仓', def: 1.2, yield: { ic: 4, mp: 5, qi: 0 }, vp: 2, owner: 'wagang', units: u(2, 1) },
      { id: 'changan', name: '长安', x: 270, y: 246, terrain: '名城', def: 1.35, yield: { ic: 6, mp: 4, qi: 2 }, vp: 3, owner: 'tang', units: u(3, 1, 1) },
      { id: 'taiyuan', name: '太原', x: 340, y: 150, terrain: '山地', def: 1.3, yield: { ic: 4, mp: 4, qi: 1 }, vp: 2, owner: 'tang', units: u(2, 1) },
      { id: 'leshou', name: '乐寿', x: 482, y: 142, terrain: '平原', def: 1.15, yield: { ic: 5, mp: 5, qi: 1 }, vp: 2, owner: 'xia', units: u(3, 1, 1) },
      { id: 'youzhou', name: '幽州', x: 516, y: 100, terrain: '关隘', def: 1.25, yield: { ic: 4, mp: 4, qi: 1 }, vp: 2, owner: 'xia', units: u(2, 1) },
      { id: 'luoyang', name: '洛阳', x: 368, y: 238, terrain: '名城', def: 1.35, yield: { ic: 6, mp: 4, qi: 2 }, vp: 3, owner: 'zheng', units: u(3, 1, 1) },
      { id: 'hulao', name: '虎牢关', x: 398, y: 254, terrain: '关隘', def: 1.45, yield: { ic: 3, mp: 4, qi: 1 }, vp: 2, owner: 'zheng', units: u(3, 1) },
      { id: 'jiangdu', name: '江都', x: 512, y: 314, terrain: '水乡', def: 1.2, yield: { ic: 6, mp: 4, qi: 0 }, vp: 3, owner: 'neutral', units: u(3, 1) },
      { id: 'xiangyang', name: '襄阳', x: 350, y: 304, terrain: '名城', def: 1.3, yield: { ic: 4, mp: 4, qi: 1 }, vp: 2, owner: 'neutral', units: u(3, 1) },
      { id: 'jiangling', name: '江陵', x: 334, y: 344, terrain: '水乡', def: 1.2, yield: { ic: 4, mp: 4, qi: 1 }, vp: 2, owner: 'neutral', units: u(2, 1) },
      { id: 'baling', name: '巴陵', x: 374, y: 386, terrain: '湖泽', def: 1.18, yield: { ic: 3, mp: 4, qi: 1 }, vp: 2, owner: 'neutral', units: u(2) }
    ],
    edges: [
      ['changan', 'taiyuan'], ['changan', 'xiangyang'], ['taiyuan', 'luoyang'],
      ['taiyuan', 'youzhou'], ['leshou', 'youzhou'], ['leshou', 'liyang'],
      ['leshou', 'luoyang'], ['liyang', 'wagang'], ['liyang', 'hulao'],
      ['wagang', 'hulao'], ['wagang', 'luoyang'], ['luoyang', 'hulao'],
      ['luoyang', 'xiangyang'], ['hulao', 'xiangyang'], ['hulao', 'jiangdu'],
      ['xiangyang', 'jiangling'], ['xiangyang', 'jiangdu'], ['jiangling', 'baling'],
      ['jiangling', 'jiangdu'], ['baling', 'jiangdu']
    ],
    focuses: makeFocuses({
      industry: [
        ['洛口仓城', '扩建洛口仓与转运码头，让军粮可以支撑长期大战。'],
        ['河东盐铁', '收拢河东盐池与铁矿，以盐利换军费、以精铁铸兵甲。'],
        ['运河漕运', '疏浚运河与粮道，把关东、河北的财赋送往前线。']
      ],
      military: [
        ['瓦岗锐骑', '从山东豪杰中精选骑手，建立机动灵活的义军骑兵。'],
        ['玄甲军', '以精铁打造人马重甲，训练能正面冲垮敌阵的王牌。'],
        ['虎牢关城', '增筑关墙与瓮城，让洛阳东面的门户固若金汤。']
      ],
      mystic: [
        ['佛门僧兵', '请嵩山与洛阳高僧编练僧兵，以护城阵守护要地。'],
        ['楼观道脉', '迎楼观道士入幕，借关中龙脉为军阵加持。'],
        ['运河龙脉', '沿运河灵脉布置镇水阵，稳固粮道与城防。']
      ]
    }),
    events: [
      {
        id: 'sui_luokou', turn: 3, title: '洛口仓之争', random: false,
        text: '洛口仓门大开，百万石粮米足以养活数十万大军。瓦岗诸将与门阀使者同时抵达仓城，谁都不肯空手而归。',
        options: [
          { label: '开仓散粮，广纳义士', result: '仓门一开，饥民与豪杰从四面八方涌来，瓦岗声势震动中原。', effects: { res: { food: 12, mp: 8 }, state: { morale: 7, legitimacy: 3 } } },
          { label: '封仓配给，先供大军', result: '军粮被牢牢控制在手中，各营士气稳定，只是民间多有怨言。', effects: { res: { food: 8, pay: 6 }, state: { corruption: 3 }, mods: { def: 0.04 } } }
        ]
      },
      {
        id: 'sui_hulao', turn: 8, title: '虎牢关会战', random: false,
        text: '虎牢关下旌旗蔽日，玄甲军与瓦岗锐骑隔关对峙。王世充的僧兵在城头结阵，红线女却已潜入关内。',
        options: [
          { label: '列阵攻关，以正兵决胜', result: '战鼓声中两军主力撞在一起，关墙上下杀声震天。', effects: { res: { pay: 5, qi: 2 }, state: { morale: 6 }, units: { elite: 1 }, mods: { atk: 0.05 } } },
          { label: '里应外合，夜袭关城', result: '关内火光突起，佛门阵眼被破，守军顿时大乱。', effects: { res: { qi: 3, pp: 6 }, state: { corruption: -3 }, mods: { atk: 0.03, def: 0.04 } } }
        ]
      },
      {
        id: 'sui_hebei', turn: 14, title: '河北争鼎', random: false,
        text: '河北诸郡联名送来劝进表，门阀愿意出粮出兵，却要求保留世袭与佛寺田产。与此同时，楼观道使带来关中龙脉将醒的消息。',
        options: [
          { label: '与门阀盟誓，先定河北', result: '世族子弟与乡兵一同入营，河北粮道迅速恢复，政令也少了阻力。', effects: { res: { ic: 18, food: 10 }, state: { legitimacy: 6 }, units: { main: 1 } } },
          { label: '清查寺田，均给流民', result: '佛寺田产被重新丈量，流民得田后纷纷参军，只是地方怨气暗生。', effects: { res: { mp: 10, food: 8 }, state: { morale: 8, corruption: -4 }, mods: { mpMult: 0.04 } } }
        ]
      },
      {
        id: 'sui_fohui', random: true, title: '嵩山佛会',
        text: '嵩山法会上，僧众为乱世该护国还是避世争论不休。一位老僧捧出寺中封存多年的护法金身。',
        options: [
          { label: '请僧兵下山护城', result: '数百武僧披甲入营，守城阵法立即多了一层变化。', effects: { res: { food: 5, qi: 3 }, state: { legitimacy: 3 }, mods: { def: 0.05 } } },
          { label: '捐资修寺，换取药经', result: '寺庙回赠药方与药材，军中伤病明显减少。', effects: { res: { ic: -8, food: 8 }, state: { morale: 4 } } }
        ]
      },
      {
        id: 'sui_clan', random: true, title: '关陇门阀',
        text: '几家关陇大族设宴相邀，席间不谈兵事，只问新朝建立后由谁执掌选官与盐铁。',
        options: [
          { label: '允诺门阀，换取钱粮', result: '世家送来大批钱粮与子弟，你的军中多了不少熟悉政务的人才。', effects: { res: { ic: 20, pay: 6 }, state: { corruption: 4 }, mods: { icMult: 0.03 } } },
          { label: '只取才能，限制世袭', result: '寒门士子得到拔擢，门阀虽不悦，却不敢公开反对。', effects: { res: { pp: 8, mp: 4 }, state: { legitimacy: 5, corruption: -2 } } }
        ]
      },
      {
        id: 'sui_canal', random: true, title: '运河异象',
        text: '运河水面夜间泛起青光，船夫说水底有古阵转动，能使粮船逆流而行。',
        options: [
          { label: '派玄士入水探阵', result: '玄士带回一块刻着水纹的阵石，粮道上的灵气明显变浓。', effects: { res: { qi: 4, food: 6 }, mods: { qiFlat: 1 } } },
          { label: '封锁河段，详查实情', result: '你查出是旧隋水师暗藏机关，缴获了一批运粮船与图纸。', effects: { res: { ic: 16, food: 8 }, units: { main: 1 } } }
        ]
      }
    ]
  };

  var MINGMO = {
    id: 'mingmo',
    name: '高武明末',
    subtitle: '1643 · 边军流寇与关外铁骑',
    year: 1643,
    startMonth: 0,
    maxTurns: 24,
    seal: '明末',
    intro: '崇祯十六年，大明内外交困。孙传庭与卢象升率边军苦苦支撑，李自成的大顺军席卷中原，皇太极与多尔衮在关外整编铁骑，东林武林盟则守住了江南的最后一片文脉。当火器、铁路与宗门绝学同时出现在战场上，每个人都必须决定：天下究竟由谁来救。',
    highlights: ['京师告急：边军火炮与东林剑侠同守危城', '山海关抉择：关外铁骑、边军与大顺军三方角力', '南都风云：东林武林盟能否保住半壁江山'],
    startRes: { ic: 68, pp: 12, mp: 24, qi: 5, food: 20, pay: 15 },
    units: {
      main: { name: '边镇步卒', short: '边', desc: '久经战阵的边军步卒，守城经验丰富。' },
      elite: { name: '关宁铁骑', short: '骑', desc: '披甲持械的精锐骑兵，适合突击与追击败军。' },
      mystic: { name: '武林义士', short: '侠', desc: '各派弟子组成的特殊队伍，擅长夜袭与守城。' }
    },
    factions: [
      {
        id: 'ming', name: '大明边军', leader: '崇祯帝', color: '#5b9bd5', capital: 'beijing',
        mods: { def: 0.18, icMult: 0.1 }, bonus: '防御 +18%，工业 +10%',
        blurb: '京营与九边精锐两面受敌，孙传庭守潼关，卢象升血战巨鹿。火器与忠勇尚能支撑一时，却难解粮饷两缺。',
        aiBias: ['military', 'industry', 'military'],
        heroes: [
          { id: 'mm_sunchuanting', name: '孙传庭', title: '秦军统帅', realm: '宗师', desc: '善守关隘，能把疲惫边军组织成铜墙铁壁。', atk: 0.15, def: 0.18 },
          { id: 'mm_luxiangsheng', name: '卢象升', title: '天雄军主帅', realm: '化劲', desc: '临阵不退，率天雄军直冲敌阵时可令全军振奋。', atk: 0.21, def: 0.12 }
        ]
      },
      {
        id: 'dashun', name: '大顺军', leader: '李自成', color: '#d76a5a', capital: 'xian',
        mods: { atk: 0.16, mpMult: 0.16 }, bonus: '攻击 +16%，人力 +16%',
        blurb: '均田免赋的旗号传遍中原，饥民从者如流。红娘子率女营夜袭官仓，大顺军正在逼近北京的最后屏障。',
        aiBias: ['military', 'military', 'industry'],
        heroes: [
          { id: 'mm_lizicheng', name: '李自成', title: '闯王', realm: '宗师', desc: '善于发动百姓与收编义军，军粮和人力越打越多。', atk: 0.2, def: 0.1 },
          { id: 'mm_hongniangzi', name: '红娘子', title: '红巾女将', realm: '暗劲', desc: '轻功绝顶，最善潜入敌营焚粮斩将。', atk: 0.15, def: 0.1 }
        ]
      },
      {
        id: 'qing', name: '关外铁骑', leader: '皇太极', color: '#83a85c', capital: 'shengjing',
        mods: { atk: 0.2, mpMult: 0.12 }, bonus: '攻击 +20%，人力 +12%',
        blurb: '八旗铁骑与萨满战鼓威震辽东。皇太极统筹诸部，多尔衮统军入关，白山黑水间的灵脉为铁甲加持。',
        aiBias: ['military', 'mystic', 'industry'],
        heroes: [
          { id: 'mm_hongtaiji', name: '皇太极', title: '大清皇帝', realm: '宗师', desc: '善用诸部与汉臣，政治与军略并重。', atk: 0.18, def: 0.15 },
          { id: 'mm_dorgun', name: '多尔衮', title: '摄政王', realm: '天骄', desc: '统率八旗铁骑冲阵，锋锐冠绝关外。', atk: 0.26, def: 0.08 }
        ]
      },
      {
        id: 'donglin', name: '东林武林盟', leader: '史可法', color: '#d4a84b', capital: 'nanjing',
        mods: { qiFlat: 1, def: 0.14 }, bonus: '灵气 +1/月，防御 +14%',
        blurb: '江南书院与武林门派结盟，以气节相砥砺。史可法督师扬州，顾炎武奔走天下，试图为乱世留下文明火种。',
        aiBias: ['mystic', 'industry', 'military'],
        heroes: [
          { id: 'mm_shikefa', name: '史可法', title: '扬州督师', realm: '宗师', desc: '孤城死守，文人风骨与铁血军阵合而为一。', atk: 0.12, def: 0.22 },
          { id: 'mm_guyanwu', name: '顾炎武', title: '亭林剑儒', realm: '炼神', desc: '知行合一，以经世之学整顿军政与地方民心。', atk: 0.1, def: 0.15 }
        ]
      }
    ],
    regions: [
      { id: 'beijing', name: '北京', x: 438, y: 146, terrain: '名城', def: 1.35, yield: { ic: 6, mp: 4, qi: 1 }, vp: 3, owner: 'ming', units: u(3, 1, 1) },
      { id: 'ningyuan', name: '宁远', x: 492, y: 158, terrain: '关隘', def: 1.4, yield: { ic: 4, mp: 4, qi: 1 }, vp: 2, owner: 'ming', units: u(3, 1) },
      { id: 'taiyuan', name: '太原', x: 340, y: 172, terrain: '山地', def: 1.3, yield: { ic: 4, mp: 4, qi: 1 }, vp: 2, owner: 'ming', units: u(2, 1) },
      { id: 'xian', name: '西安', x: 286, y: 246, terrain: '名城', def: 1.3, yield: { ic: 5, mp: 4, qi: 1 }, vp: 3, owner: 'dashun', units: u(3, 1, 1) },
      { id: 'kaifeng', name: '开封', x: 386, y: 250, terrain: '平原', def: 1.2, yield: { ic: 5, mp: 5, qi: 0 }, vp: 2, owner: 'dashun', units: u(3, 1) },
      { id: 'shengjing', name: '盛京', x: 536, y: 104, terrain: '名城', def: 1.3, yield: { ic: 5, mp: 5, qi: 1 }, vp: 3, owner: 'qing', units: u(3, 1, 1) },
      { id: 'monan', name: '漠南', x: 344, y: 92, terrain: '草原', def: 1.1, yield: { ic: 3, mp: 5, qi: 1 }, vp: 2, owner: 'qing', units: u(2, 1) },
      { id: 'nanjing', name: '南京', x: 462, y: 322, terrain: '名城', def: 1.35, yield: { ic: 6, mp: 4, qi: 1 }, vp: 3, owner: 'donglin', units: u(3, 1, 1) },
      { id: 'yangzhou', name: '扬州', x: 470, y: 286, terrain: '水乡', def: 1.25, yield: { ic: 5, mp: 4, qi: 1 }, vp: 2, owner: 'donglin', units: u(2, 1) },
      { id: 'wuchang', name: '武昌', x: 374, y: 326, terrain: '名城', def: 1.25, yield: { ic: 5, mp: 4, qi: 1 }, vp: 2, owner: 'donglin', units: u(2, 1) },
      { id: 'shanhaiguan', name: '山海关', x: 478, y: 160, terrain: '关隘', def: 1.5, yield: { ic: 3, mp: 4, qi: 1 }, vp: 3, owner: 'neutral', units: u(4, 2) },
      { id: 'chengdu', name: '成都', x: 218, y: 352, terrain: '平原', def: 1.2, yield: { ic: 5, mp: 5, qi: 2 }, vp: 2, owner: 'neutral', units: u(3, 1) }
    ],
    edges: [
      ['shengjing', 'shanhaiguan'], ['shengjing', 'ningyuan'], ['shengjing', 'monan'],
      ['shanhaiguan', 'ningyuan'], ['shanhaiguan', 'beijing'], ['ningyuan', 'beijing'],
      ['monan', 'beijing'], ['monan', 'taiyuan'], ['beijing', 'taiyuan'],
      ['beijing', 'kaifeng'], ['taiyuan', 'xian'], ['taiyuan', 'kaifeng'],
      ['xian', 'kaifeng'], ['xian', 'chengdu'], ['xian', 'wuchang'],
      ['kaifeng', 'wuchang'], ['kaifeng', 'yangzhou'], ['wuchang', 'yangzhou'],
      ['wuchang', 'chengdu'], ['wuchang', 'nanjing'], ['yangzhou', 'nanjing']
    ],
    focuses: makeFocuses({
      industry: [
        ['京城火器局', '重整神机营与火器工坊，让火炮重新开上城头。'],
        ['漕运盐课', '清理漕粮与盐税，为边军筹措军饷。'],
        ['江南织造', '把江南织造与海外贸易收归统筹，重建财税命脉。']
      ],
      military: [
        ['关宁铁骑', '整编关宁军马队，训练能与八旗正面交锋的骑兵。'],
        ['天雄军', '从河北乡勇中选拔精锐，组成纪律严明的援军。'],
        ['九边烽燧', '修复长城烽燧与关隘，让边军能够彼此呼应。']
      ],
      mystic: [
        ['东林剑会', '召集江南剑侠共立盟约，以武学守护文脉。'],
        ['辽东萨满阵', '收拢辽东灵脉与萨满战鼓，以秘法稳固军心。'],
        ['均田玄令', '借民间教门与武林声望推行均田，聚拢流民之心。']
      ]
    }),
    events: [
      {
        id: 'mm_beijing', turn: 3, title: '京师告急', random: false,
        text: '大顺军前锋已过居庸关，京城粮价一日三涨。朝堂有人主张南迁，有人请边军回援，东林武林盟则送来一封血书。',
        options: [
          { label: '固守京师，诏令勤王', result: '勤王诏书飞传天下，边军与武林义士开始向北京集结。', effects: { res: { food: 10, pay: 5 }, state: { morale: 7, legitimacy: 4 }, mods: { def: 0.06 } } },
          { label: '护送朝廷南迁，保存中枢', result: '车驾沿运河南下，江南的钱粮与文官体系重新运转起来。', effects: { res: { ic: 18, pp: 7 }, state: { legitimacy: 5 }, units: { main: 1 } } }
        ]
      },
      {
        id: 'mm_shanhaiguan', turn: 8, title: '山海关抉择', random: false,
        text: '山海关外八旗列阵，关内大顺军使者催开关门。守关将领只问一句：究竟为谁守这天下？',
        options: [
          { label: '闭关拒敌，联合边军', result: '关门轰然落下，关宁铁骑与武林高手同登城头。', effects: { res: { food: 8, pay: 6, qi: 2 }, state: { morale: 6 }, units: { elite: 1 }, mods: { def: 0.05 } } },
          { label: '开关出击，以战止战', result: '关门大开，精锐骑兵直冲敌阵，关外烟尘遮天蔽日。', effects: { res: { pay: 5, qi: 3 }, state: { legitimacy: 4 }, mods: { atk: 0.07 } } }
        ]
      },
      {
        id: 'mm_nanjing', turn: 14, title: '南都风云', random: false,
        text: '江南士绅拥立新君，东林武林盟与旧朝权臣争持不下。南京城头的剑光与奏章一同飞向你的案前。',
        options: [
          { label: '拥立新君，重整朝纲', result: '新朝在南京立起旗帜，江南钱粮与人心重新归拢。', effects: { res: { pp: 9, food: 10 }, state: { legitimacy: 8, corruption: -3 }, units: { main: 1 } } },
          { label: '由武林盟监国，广开言路', result: '各派掌门与士绅共议国事，朝堂虽嘈杂，百姓却看到了新的气象。', effects: { res: { pp: 6, qi: 3 }, state: { morale: 8 }, mods: { qiFlat: 1 } } }
        ]
      },
      {
        id: 'mm_swords', random: true, title: '东林剑会',
        text: '江南各派在秦淮河畔举行剑会，有人愿北上抗敌，有人坚持先清君侧。',
        options: [
          { label: '请剑侠北上助战', result: '数十名剑侠踏上北上的船，军中多了一支来去如风的奇兵。', effects: { res: { food: 5, qi: 3 }, units: { mystic: 1 }, mods: { atk: 0.04 } } },
          { label: '留镇江南，训练乡勇', result: '剑会改为武馆讲武，江南各地很快练出一批守土乡勇。', effects: { res: { mp: 8, pp: 4 }, state: { morale: 4 }, mods: { def: 0.04 } } }
        ]
      },
      {
        id: 'mm_grain', random: true, title: '流民军粮',
        text: '中原流民涌向军营，愿以劳力换一口粮食。军中粮官却担心粮草不够支撑到年底。',
        options: [
          { label: '以工代赈，编入屯田', result: '流民在荒地间开渠筑垒，军营周围很快出现新的粮田。', effects: { res: { food: 12, mp: 8 }, state: { morale: 5 } } },
          { label: '挑选青壮，余者遣散', result: '军中补入一批精壮，但粮食压力与民间怨气仍未消散。', effects: { res: { mp: 10, food: 4 }, state: { corruption: 3 }, units: { main: 1 } } }
        ]
      },
      {
        id: 'mm_saman', random: true, title: '关外萨满',
        text: '辽东雪原上，萨满战鼓连续三夜不歇。派出的斥候带回一块刻着狼纹的寒铁。',
        options: [
          { label: '仿制战鼓，振奋军心', result: '鼓声入营，将士血脉偾张，连伤兵都握紧了兵刃。', effects: { res: { pay: 5, qi: 2 }, state: { morale: 6 }, mods: { atk: 0.04 } } },
          { label: '把寒铁送入军器监', result: '寒铁铸成一批新式刀甲，边军装备焕然一新。', effects: { res: { ic: 16 }, mods: { def: 0.04 }, units: { elite: 1 } } }
        ]
      }
    ]
  };

  var TAIPING = {
    id: 'taiping',
    name: '高武太平天国',
    subtitle: '1851 · 教门湘军与西洋枪队',
    year: 1851,
    startMonth: 0,
    maxTurns: 24,
    seal: '太平',
    intro: '咸丰元年，金田村竖起太平旗号。拜上帝教的信众、湘乡的团练、上海的洋枪队与隐世宗门同时被卷入这场席卷半壁江山的战争。石达开与苏三娘率太平军北上，曾国藩、左宗棠练兵湘楚，而洋炮与飞剑将在长江两岸相遇。',
    highlights: ['金田揭竿：教门信众与江湖义军合流', '湘江血战：湘军水师对决太平军', '天京风云：西洋枪炮与隐世宗门介入战局'],
    startRes: { ic: 68, pp: 12, mp: 25, qi: 5, food: 21, pay: 15 },
    units: {
      main: { name: '团练乡勇', short: '勇', desc: '临时招募的乡勇与团练，守土顽强。' },
      elite: { name: '洋枪队', short: '枪', desc: '接受西式操练的精锐部队，火力凶猛。' },
      mystic: { name: '宗门弟子', short: '宗', desc: '隐世宗门派出的武修，擅长奇袭与护阵。' }
    },
    factions: [
      {
        id: 'taiping', name: '太平天国', leader: '洪秀全', color: '#d76a5a', capital: 'tianjing',
        mods: { mpMult: 0.2, atk: 0.1 }, bonus: '人力 +20%，攻击 +10%',
        blurb: '拜上帝教信众从广西一路北上，石达开用兵如神，苏三娘率女营冲锋。人人相信天命在身，军中士气极高。',
        aiBias: ['military', 'military', 'industry'],
        heroes: [
          { id: 'tp_shidakai', name: '石达开', title: '翼王', realm: '宗师', desc: '十九岁统军，机动灵活，善在绝境中反败为胜。', atk: 0.23, def: 0.1 },
          { id: 'tp_susanniang', name: '苏三娘', title: '女营统帅', realm: '化劲', desc: '飞刀夜袭，率女营深入敌后烧毁粮械。', atk: 0.16, def: 0.11 }
        ]
      },
      {
        id: 'xiang', name: '湘军', leader: '咸丰帝', color: '#5b9bd5', capital: 'changsha',
        mods: { def: 0.18, icMult: 0.12 }, bonus: '防御 +18%，工业 +12%',
        blurb: '曾国藩以乡谊与理学编练湘军，结硬寨、打呆仗。左宗棠招募楚勇，洋务工匠为军中打造新式火炮。',
        aiBias: ['industry', 'military', 'industry'],
        heroes: [
          { id: 'xg_zengguofan', name: '曾国藩', title: '湘军统帅', realm: '宗师', desc: '结硬寨、打呆仗，所守之地稳如磐石。', atk: 0.13, def: 0.21 },
          { id: 'xg_zuozongtang', name: '左宗棠', title: '楚军主帅', realm: '化劲', desc: '用兵果决，楚军进攻时锐不可当。', atk: 0.22, def: 0.1 }
        ]
      },
      {
        id: 'western', name: '西洋枪队', leader: '上海洋枪会', color: '#55a884', capital: 'shanghai',
        mods: { atk: 0.17, icMult: 0.15 }, bonus: '攻击 +17%，工业 +15%',
        blurb: '租界商团与雇佣军官带来后装步枪和线列战术。华尔与戈登训练常胜军，火炮与蒸汽船改变了战场。',
        aiBias: ['industry', 'military', 'industry'],
        heroes: [
          { id: 'tw_wallace', name: '华尔', title: '常胜军统领', realm: '暗劲', desc: '以洋枪线列与近战刀术结合，冲锋果断。', atk: 0.2, def: 0.09 },
          { id: 'tw_gordon', name: '戈登', title: '洋枪教官', realm: '化劲', desc: '善于组织炮阵与攻坚，攻城时火力尤为猛烈。', atk: 0.24, def: 0.08 }
        ]
      },
      {
        id: 'mystic', name: '隐世宗门', leader: '玄门宗主', color: '#d4a84b', capital: 'wudang',
        mods: { qiFlat: 1, def: 0.15 }, bonus: '灵气 +1/月，防御 +15%',
        blurb: '武当、青城与龙虎山不愿见神州灵脉被战火焚尽，派出弟子守护洞天。他们既可与朝廷合作，也可能支持能结束乱世的一方。',
        aiBias: ['mystic', 'military', 'mystic'],
        heroes: [
          { id: 'tm_xuanzhen', name: '玄真道长', title: '武当护法', realm: '炼神', desc: '以太极阵守护要地，能抵消猛烈炮火。', atk: 0.11, def: 0.2 },
          { id: 'tm_tianshi', name: '龙虎天师', title: '正一传人', realm: '宗师', desc: '符箓雷法冠绝江南，可借山川灵脉增强军势。', atk: 0.18, def: 0.14 }
        ]
      }
    ],
    regions: [
      { id: 'tianjing', name: '天京', x: 456, y: 314, terrain: '名城', def: 1.3, yield: { ic: 6, mp: 4, qi: 1 }, vp: 3, owner: 'taiping', units: u(3, 1, 1) },
      { id: 'anchang', name: '安庆', x: 418, y: 316, terrain: '名城', def: 1.25, yield: { ic: 5, mp: 4, qi: 1 }, vp: 2, owner: 'taiping', units: u(2, 1) },
      { id: 'jiujiang', name: '九江', x: 420, y: 350, terrain: '水乡', def: 1.2, yield: { ic: 4, mp: 4, qi: 1 }, vp: 2, owner: 'taiping', units: u(2, 1) },
      { id: 'changsha', name: '长沙', x: 372, y: 382, terrain: '名城', def: 1.3, yield: { ic: 5, mp: 5, qi: 1 }, vp: 3, owner: 'xiang', units: u(3, 1, 1) },
      { id: 'wuchang', name: '武昌', x: 368, y: 330, terrain: '名城', def: 1.25, yield: { ic: 5, mp: 4, qi: 1 }, vp: 3, owner: 'xiang', units: u(3, 1) },
      { id: 'anqing', name: '安庆水师', x: 398, y: 300, terrain: '水乡', def: 1.2, yield: { ic: 4, mp: 4, qi: 1 }, vp: 2, owner: 'xiang', units: u(2, 1) },
      { id: 'shanghai', name: '上海', x: 530, y: 332, terrain: '名城', def: 1.25, yield: { ic: 8, mp: 4, qi: 0 }, vp: 3, owner: 'western', units: u(3, 1, 1) },
      { id: 'guangzhou', name: '广州', x: 466, y: 448, terrain: '名城', def: 1.2, yield: { ic: 7, mp: 5, qi: 0 }, vp: 3, owner: 'western', units: u(3, 1) },
      { id: 'wudang', name: '武当', x: 304, y: 318, terrain: '山地', def: 1.4, yield: { ic: 3, mp: 4, qi: 2 }, vp: 2, owner: 'mystic', units: u(2, 1, 1) },
      { id: 'chengdu', name: '成都', x: 216, y: 356, terrain: '平原', def: 1.2, yield: { ic: 5, mp: 5, qi: 2 }, vp: 2, owner: 'mystic', units: u(2, 1) },
      { id: 'yangzhou', name: '扬州', x: 472, y: 280, terrain: '水乡', def: 1.2, yield: { ic: 5, mp: 4, qi: 1 }, vp: 2, owner: 'neutral', units: u(3, 1) },
      { id: 'guilin', name: '桂林', x: 316, y: 414, terrain: '山地', def: 1.3, yield: { ic: 4, mp: 4, qi: 1 }, vp: 2, owner: 'neutral', units: u(3, 1) }
    ],
    edges: [
      ['guilin', 'changsha'], ['guilin', 'guangzhou'], ['guilin', 'wudang'],
      ['changsha', 'wuchang'], ['changsha', 'jiujiang'], ['changsha', 'anqing'],
      ['wuchang', 'anqing'], ['wuchang', 'jiujiang'], ['wuchang', 'yangzhou'],
      ['wuchang', 'wudang'], ['wuchang', 'chengdu'], ['wudang', 'chengdu'],
      ['anqing', 'jiujiang'], ['anqing', 'anchang'], ['anqing', 'yangzhou'],
      ['jiujiang', 'anchang'], ['jiujiang', 'tianjing'], ['anchang', 'tianjing'],
      ['tianjing', 'yangzhou'], ['tianjing', 'shanghai'], ['yangzhou', 'shanghai'],
      ['shanghai', 'guangzhou']
    ],
    focuses: makeFocuses({
      industry: [
        ['江南制造局', '仿造洋枪、火炮与蒸汽船，建立近代军工体系。'],
        ['长江漕运', '控制沿江码头与粮仓，让南北物资水路畅通。'],
        ['盐茶专卖', '整顿盐茶税课，为长期战争筹措稳定军饷。']
      ],
      military: [
        ['湘军水师', '打造炮船与水营，沿长江争夺制水权。'],
        ['常胜军操典', '聘请洋员训练线列步兵，提高全军火力与纪律。'],
        ['太平女营', '整编女兵与民团，守卫后方并支援前线。']
      ],
      mystic: [
        ['武当剑阵', '请武当道长下山布阵，让普通乡勇也能结阵御敌。'],
        ['龙虎雷坛', '设坛借江南灵脉，以雷符强化军阵与城防。'],
        ['隐世盟约', '召集青城、武当与江湖散修，共守神州洞天。']
      ]
    }),
    events: [
      {
        id: 'tp_jintian', turn: 3, title: '金田揭竿', random: false,
        text: '金田村外聚集了数万信众与乡民，旗帜在雨中展开。有人主张立即北上，有人建议先与当地团练谈判。',
        options: [
          { label: '即刻北上，趁势攻城', result: '队伍冒着大雨冲出山谷，太平军的旗号第一次震动广西。', effects: { res: { mp: 10, pay: 5 }, state: { morale: 8 }, mods: { atk: 0.05 } } },
          { label: '先整编乡民，稳住粮道', result: '各营按乡里编组，粮草和伤员都有人照应，军纪大为改善。', effects: { res: { food: 12, pp: 5 }, state: { legitimacy: 5 }, units: { main: 1 } } }
        ]
      },
      {
        id: 'tp_xiangjiang', turn: 8, title: '湘江血战', random: false,
        text: '湘军水师沿江而下，炮船与太平军船队在湘江相遇。两岸宗门弟子各为其主，剑光与炮火交织。',
        options: [
          { label: '水陆并进，强渡湘江', result: '炮声震彻江面，太平军冒着弹雨抢上对岸，阵地上尸横遍野。', effects: { res: { pay: 4, qi: 2 }, state: { morale: 7 }, mods: { atk: 0.06 } } },
          { label: '夜凿船底，火攻水师', result: '数十条火船顺流而下，湘军水师一时陷入火海。', effects: { res: { food: 8, qi: 3 }, state: { corruption: -2 }, units: { elite: 1 } } }
        ]
      },
      {
        id: 'tp_tianjing', turn: 14, title: '天京风云', random: false,
        text: '天京城内诸王意见不一，城外洋枪队与湘军炮声渐近。武当与龙虎山使者同时登门，愿为守城出一份力。',
        options: [
          { label: '诸王同心，固守天京', result: '诸王在城头歃血为盟，城中百姓与守军同登城墙。', effects: { res: { food: 10, pay: 6 }, state: { legitimacy: 7, morale: 5 }, mods: { def: 0.06 } } },
          { label: '请宗门布阵，反攻外围', result: '太极阵与雷符同时亮起，守军趁势杀出重围。', effects: { res: { qi: 4, pp: 7 }, units: { mystic: 1 }, mods: { atk: 0.05, def: 0.04 } } }
        ]
      },
      {
        id: 'tp_rifles', random: true, title: '洋枪操典',
        text: '几名洋员带着新式步枪来到营外，愿意教授线列射击，但要求用白银支付军饷。',
        options: [
          { label: '聘请教官，整练新军', result: '营中响起整齐的枪声，一支按照西式操典训练的部队初具规模。', effects: { res: { ic: -12, pay: 5 }, units: { elite: 1 }, mods: { atk: 0.05 } } },
          { label: '只购枪械，自行仿造', result: '工匠拆解枪机，画出第一批可自行制造的零件图。', effects: { res: { ic: 16 }, mods: { icMult: 0.04 } } }
        ]
      },
      {
        id: 'tp_wudang', random: true, title: '武当剑约',
        text: '武当山门前的古松无风自响，道长请来者共守一炉灵茶，谈论宗门是否该入世。',
        options: [
          { label: '请弟子下山助军', result: '一批年轻道士加入军中，以剑阵补足火器阵地的空隙。', effects: { res: { food: 5, qi: 3 }, units: { mystic: 1 }, mods: { def: 0.05 } } },
          { label: '护住洞天，换取灵药', result: '宗门赠予灵药与符纸，军中伤病与疲惫明显减轻。', effects: { res: { food: 9, pay: 4, qi: 2 }, state: { morale: 4 } } }
        ]
      },
      {
        id: 'tp_women', random: true, title: '女营请战',
        text: '女营将士请求承担一次独立任务，营中老兵担心她们经验不足。',
        options: [
          { label: '准其夜袭敌仓', result: '女营趁夜翻墙而入，烧毁敌军粮械后全身而退。', effects: { res: { food: 8, pay: 3 }, state: { morale: 5 }, mods: { atk: 0.04 } } },
          { label: '留作城防预备队', result: '女营在城内演练守城与救护，成为防线最可靠的后备力量。', effects: { res: { mp: 7, food: 6 }, state: { legitimacy: 3 }, mods: { def: 0.04 } } }
        ]
      }
    ]
  };

  var HERO_SKILLS = {
    gongyunhe: { name: '游身八卦掌', desc: '下一次进攻攻击 +18%。', type: 'assault', cooldown: 3, cost: { qi: 2 }, value: 0.18 },
    tiebilu: { name: '半步崩山', desc: '为驻防地块附加 +16% 临时守备，持续至本月结束。', type: 'guard', cooldown: 3, cost: { qi: 2 }, value: 0.16 },
    wangxuanzhen: { name: '全真镇岳阵', desc: '为驻防地块附加 +18% 临时守备，持续至本月结束。', type: 'guard', cooldown: 3, cost: { qi: 3 }, value: 0.18 },
    yujizi: { name: '天罡破锋剑', desc: '下一次进攻攻击 +22%。', type: 'assault', cooldown: 3, cost: { qi: 2 }, value: 0.22 },
    huangfeihong: { name: '虎鹤回春势', desc: '立即获得人力 +8、政治点 +3。', type: 'rally', cooldown: 3, cost: { qi: 2 }, grant: { mp: 8, pp: 3 } },
    weitieshan: { name: '铁桥断甲', desc: '破坏相邻敌军 1 个编制。', type: 'sabotage', cooldown: 2, cost: { qi: 2 } },
    lixuanqing: { name: '青城万剑诀', desc: '下一次进攻攻击 +26%。', type: 'assault', cooldown: 4, cost: { qi: 3 }, value: 0.26 },
    tangyu: { name: '满天花雨', desc: '破坏相邻敌军 1 个编制。', type: 'sabotage', cooldown: 3, cost: { qi: 2 } },
    dianwei: { name: '古戟震营', desc: '下一次进攻攻击 +22%。', type: 'assault', cooldown: 3, cost: { qi: 2 }, value: 0.22 },
    xiahoudun: { name: '拔矢啖睛', desc: '自身立即获得 50 点历练，可能突破境界。', type: 'breakthrough', cooldown: 4, cost: { qi: 2 }, xp: 50 },
    yanliang: { name: '断流刀', desc: '下一次进攻攻击 +20%。', type: 'assault', cooldown: 3, cost: { qi: 2 }, value: 0.2 },
    zhanghe: { name: '巧变奇谋', desc: '立即获得政治点 +6、工业 +12。', type: 'insight', cooldown: 3, cost: { qi: 2 }, grant: { pp: 6, ic: 12 } },
    sunjian_hero: { name: '江东破阵', desc: '下一次进攻攻击 +20%。', type: 'assault', cooldown: 3, cost: { qi: 2 }, value: 0.2 },
    sunce: { name: '霸王突阵', desc: '下一次进攻攻击 +24%。', type: 'assault', cooldown: 3, cost: { qi: 2 }, value: 0.24 },
    lvbu: { name: '无双戟', desc: '下一次进攻攻击 +32%。', type: 'assault', cooldown: 4, cost: { qi: 3 }, value: 0.32 },
    huaxiong: { name: '西凉血刃', desc: '破坏相邻敌军 1 个编制。', type: 'sabotage', cooldown: 2, cost: { qi: 2 } },
    libai: { name: '青莲剑歌', desc: '下一次进攻攻击 +30%。', type: 'assault', cooldown: 4, cost: { qi: 3 }, value: 0.3 },
    guoziyi: { name: '朔方镇军', desc: '为驻防地块附加 +20% 临时守备，持续至本月结束。', type: 'guard', cooldown: 3, cost: { qi: 2 }, value: 0.2 },
    anlushan: { name: '狼神咆哮', desc: '立即获得人力 +10。', type: 'rally', cooldown: 3, cost: { qi: 2 }, grant: { mp: 10 } },
    shisiming: { name: '幽冥鬼枪', desc: '破坏相邻敌军 1 个编制。', type: 'sabotage', cooldown: 3, cost: { qi: 2 } },
    lianhuasheng: { name: '密宗金刚阵', desc: '为驻防地块附加 +22% 临时守备，持续至本月结束。', type: 'guard', cooldown: 3, cost: { qi: 3 }, value: 0.22 },
    lunqinling: { name: '高原战法', desc: '自身立即获得 50 点历练，可能突破境界。', type: 'breakthrough', cooldown: 4, cost: { qi: 2 }, xp: 50 },
    moyanchuo: { name: '苍狼号令', desc: '立即获得人力 +8、政治点 +3。', type: 'rally', cooldown: 3, cost: { qi: 2 }, grant: { mp: 8, pp: 3 } },
    saman: { name: '通天风雪', desc: '立即获得灵气 +4、政治点 +4。', type: 'insight', cooldown: 3, cost: { qi: 2 }, grant: { qi: 4, pp: 4 } },
    ch_xiangyu: { name: '霸王破军戟', desc: '下一次进攻攻击 +34%。', type: 'assault', cooldown: 4, cost: { qi: 3 }, value: 0.34 },
    ch_yuji: { name: '虞姬回风剑', desc: '为驻防地块附加 +18% 临时守备，持续至本月结束。', type: 'guard', cooldown: 3, cost: { qi: 2 }, value: 0.18 },
    ch_hanxin: { name: '背水奇阵', desc: '立即获得政治点 +6、人力 +6。', type: 'insight', cooldown: 3, cost: { qi: 2 }, grant: { pp: 6, mp: 6 } },
    ch_zhangliang: { name: '黄石天书', desc: '立即获得灵气 +4、政治点 +5。', type: 'insight', cooldown: 3, cost: { qi: 2 }, grant: { qi: 4, pp: 5 } },
    ch_tianrong: { name: '临淄死士', desc: '立即获得人力 +9、军饷 +4。', type: 'rally', cooldown: 3, cost: { qi: 2 }, grant: { mp: 9, pay: 4 } },
    ch_luzhonglian: { name: '墨守孤城', desc: '为驻防地块附加 +20% 临时守备，持续至本月结束。', type: 'guard', cooldown: 3, cost: { qi: 3 }, value: 0.2 },
    ch_zhaotuo: { name: '百越山林阵', desc: '破坏相邻敌军 1 个编制。', type: 'sabotage', cooldown: 3, cost: { qi: 2 } },
    ch_moju: { name: '机关守城兽', desc: '为驻防地块附加 +22% 临时守备，持续至本月结束。', type: 'guard', cooldown: 4, cost: { qi: 3 }, value: 0.22 },
    jk_zongze: { name: '东京铁壁', desc: '为驻防地块附加 +22% 临时守备，持续至本月结束。', type: 'guard', cooldown: 4, cost: { qi: 3 }, value: 0.22 },
    jk_liuqi: { name: '八字军破阵', desc: '下一次进攻攻击 +22%。', type: 'assault', cooldown: 3, cost: { qi: 2 }, value: 0.22 },
    jk_wuzhu: { name: '铁浮屠冲锋', desc: '下一次进攻攻击 +28%。', type: 'assault', cooldown: 4, cost: { qi: 3 }, value: 0.28 },
    jk_loushi: { name: '白山奔袭', desc: '破坏相邻敌军 1 个编制。', type: 'sabotage', cooldown: 3, cost: { qi: 2 } },
    jk_yuefei: { name: '沥泉枪', desc: '下一次进攻攻击 +32%。', type: 'assault', cooldown: 4, cost: { qi: 3 }, value: 0.32 },
    jk_zhou: { name: '关中授艺', desc: '立即获得人力 +8、政治点 +3。', type: 'rally', cooldown: 3, cost: { qi: 2 }, grant: { mp: 8, pp: 3 } },
    jk_tuoba: { name: '铁鹞连环阵', desc: '为驻防地块附加 +20% 临时守备，持续至本月结束。', type: 'guard', cooldown: 3, cost: { qi: 2 }, value: 0.2 },
    jk_guoshi: { name: '贺兰密法', desc: '立即获得灵气 +4、政治点 +4。', type: 'insight', cooldown: 3, cost: { qi: 2 }, grant: { qi: 4, pp: 4 } },
    sui_limi: { name: '瓦岗号令', desc: '立即获得人力 +9、政治点 +3。', type: 'rally', cooldown: 3, cost: { qi: 2 }, grant: { mp: 9, pp: 3 } },
    sui_qinqiong: { name: '双锏破阵', desc: '下一次进攻攻击 +24%。', type: 'assault', cooldown: 3, cost: { qi: 2 }, value: 0.24 },
    sui_liyuan: { name: '关陇世族', desc: '立即获得政治点 +6、工业 +12。', type: 'insight', cooldown: 3, cost: { qi: 2 }, grant: { pp: 6, ic: 12 } },
    sui_lishimin: { name: '玄甲天策', desc: '下一次进攻攻击 +30%。', type: 'assault', cooldown: 4, cost: { qi: 3 }, value: 0.3 },
    sui_doujiande: { name: '河北仁政', desc: '立即获得粮草 +10、军饷 +4。', type: 'rally', cooldown: 3, cost: { qi: 2 }, grant: { food: 10, pay: 4 } },
    sui_chengyaojin: { name: '三板斧', desc: '下一次进攻攻击 +25%。', type: 'assault', cooldown: 3, cost: { qi: 2 }, value: 0.25 },
    sui_wangshichong: { name: '僧兵护城', desc: '为驻防地块附加 +22% 临时守备，持续至本月结束。', type: 'guard', cooldown: 4, cost: { qi: 3 }, value: 0.22 },
    sui_hongxiannv: { name: '红线盗符', desc: '破坏相邻敌军 1 个编制。', type: 'sabotage', cooldown: 2, cost: { qi: 2 } },
    mm_sunchuanting: { name: '潼关死守', desc: '为驻防地块附加 +22% 临时守备，持续至本月结束。', type: 'guard', cooldown: 4, cost: { qi: 3 }, value: 0.22 },
    mm_luxiangsheng: { name: '天雄血战', desc: '下一次进攻攻击 +26%。', type: 'assault', cooldown: 3, cost: { qi: 3 }, value: 0.26 },
    mm_lizicheng: { name: '均田免赋', desc: '立即获得粮草 +12、人力 +8。', type: 'rally', cooldown: 3, cost: { qi: 2 }, grant: { food: 12, mp: 8 } },
    mm_hongniangzi: { name: '红巾夜袭', desc: '破坏相邻敌军 1 个编制。', type: 'sabotage', cooldown: 2, cost: { qi: 2 } },
    mm_hongtaiji: { name: '满洲八旗', desc: '立即获得人力 +8、政治点 +5。', type: 'insight', cooldown: 3, cost: { qi: 2 }, grant: { mp: 8, pp: 5 } },
    mm_dorgun: { name: '铁骑入关', desc: '下一次进攻攻击 +32%。', type: 'assault', cooldown: 4, cost: { qi: 3 }, value: 0.32 },
    mm_shikefa: { name: '扬州孤城', desc: '为驻防地块附加 +24% 临时守备，持续至本月结束。', type: 'guard', cooldown: 4, cost: { qi: 3 }, value: 0.24 },
    mm_guyanwu: { name: '天下兴亡', desc: '立即获得政治点 +7、工业 +12。', type: 'insight', cooldown: 3, cost: { qi: 2 }, grant: { pp: 7, ic: 12 } },
    tp_shidakai: { name: '翼王破阵', desc: '下一次进攻攻击 +28%。', type: 'assault', cooldown: 4, cost: { qi: 3 }, value: 0.28 },
    tp_susanniang: { name: '女营飞刀', desc: '破坏相邻敌军 1 个编制。', type: 'sabotage', cooldown: 2, cost: { qi: 2 } },
    xg_zengguofan: { name: '结硬寨', desc: '为驻防地块附加 +22% 临时守备，持续至本月结束。', type: 'guard', cooldown: 4, cost: { qi: 3 }, value: 0.22 },
    xg_zuozongtang: { name: '楚军西征', desc: '下一次进攻攻击 +26%。', type: 'assault', cooldown: 3, cost: { qi: 3 }, value: 0.26 },
    tw_wallace: { name: '洋枪齐射', desc: '下一次进攻攻击 +24%。', type: 'assault', cooldown: 3, cost: { qi: 2 }, value: 0.24 },
    tw_gordon: { name: '常胜炮阵', desc: '破坏相邻敌军 1 个编制。', type: 'sabotage', cooldown: 3, cost: { qi: 3 } },
    tm_xuanzhen: { name: '武当太极阵', desc: '为驻防地块附加 +24% 临时守备，持续至本月结束。', type: 'guard', cooldown: 4, cost: { qi: 3 }, value: 0.24 },
    tm_tianshi: { name: '龙虎雷符', desc: '立即获得灵气 +5、政治点 +4。', type: 'insight', cooldown: 3, cost: { qi: 2 }, grant: { qi: 5, pp: 4 } }
  };

  var REGION_TRAITS = {
    republic: {
      fengtian: ['factory', 'rail'],
      beiping: ['sect', 'trade'],
      taiyuan: ['pass', 'factory'],
      xian: ['pass', 'sect'],
      nanjing: ['trade', 'granary'],
      shanghai: ['trade', 'factory'],
      wuhan: ['trade', 'rail'],
      chengdu: ['granary', 'sect'],
      chongqing: ['pass', 'spirit'],
      changsha: ['granary', 'rail'],
      guilin: ['spirit', 'sect'],
      guangzhou: ['trade', 'factory']
    },
    three_kingdoms: {
      youzhou: ['pass', 'rail'],
      jizhou: ['granary'],
      bingzhou: ['pass', 'spirit'],
      yanzhou: ['granary', 'trade'],
      xuzhou: ['rail', 'granary'],
      luoyang: ['trade', 'factory'],
      changan: ['trade', 'sect'],
      jingzhou: ['granary', 'rail'],
      jiangdong: ['trade', 'factory'],
      hanzhong: ['pass', 'granary'],
      yizhou: ['granary', 'sect'],
      huainan: ['granary', 'spirit']
    },
    tang: {
      luoxie: ['sect', 'spirit'],
      hexi: ['trade', 'rail'],
      shuofang: ['pass', 'rail'],
      mobei: ['spirit', 'pass'],
      taiyuan: ['pass', 'factory'],
      fanyang: ['factory', 'rail'],
      changan: ['trade', 'sect'],
      luoyang: ['trade', 'factory'],
      chengdu: ['granary', 'sect'],
      xiangyang: ['pass', 'rail'],
      yangzhou: ['trade', 'granary'],
      guangzhou: ['trade', 'factory']
    },
    chu_han: {
      pengcheng: ['trade', 'granary'],
      julu: ['pass', 'granary'],
      hanzhong: ['pass', 'sect'],
      xingyang: ['pass', 'granary'],
      linzi: ['factory', 'sect'],
      handan: ['factory', 'granary'],
      panyu: ['sect', 'spirit'],
      kuiji: ['trade', 'spirit'],
      xianyang: ['trade', 'sect'],
      luoyang: ['trade', 'rail'],
      jiangling: ['granary', 'spirit'],
      gaixia: ['pass', 'granary']
    },
    jingkang: {
      bianjing: ['factory', 'trade'],
      xiangzhou: ['granary'],
      huining: ['pass', 'spirit'],
      taiyuan: ['pass', 'sect'],
      zhending: ['granary'],
      xiangyang: ['sect', 'pass'],
      linan: ['trade', 'factory'],
      xingqing: ['spirit', 'pass'],
      yanan: ['pass', 'granary'],
      luoyang: ['trade', 'rail'],
      zhuxianzhen: ['granary'],
      huangtiandang: ['trade', 'rail']
    },
    sui_mo: {
      wagang: ['granary', 'sect'],
      liyang: ['granary', 'rail'],
      changan: ['trade', 'sect'],
      taiyuan: ['pass', 'factory'],
      leshou: ['granary'],
      youzhou: ['pass', 'spirit'],
      luoyang: ['trade', 'sect'],
      hulao: ['pass', 'factory'],
      jiangdu: ['trade', 'rail'],
      xiangyang: ['pass', 'granary'],
      jiangling: ['granary', 'spirit'],
      baling: ['spirit', 'granary']
    },
    mingmo: {
      beijing: ['factory', 'trade'],
      ningyuan: ['pass', 'factory'],
      taiyuan: ['pass', 'factory'],
      xian: ['pass', 'granary'],
      kaifeng: ['granary', 'trade'],
      shengjing: ['factory', 'spirit'],
      monan: ['pass', 'spirit'],
      nanjing: ['trade', 'granary'],
      yangzhou: ['trade', 'granary'],
      wuchang: ['rail', 'granary'],
      shanhaiguan: ['pass', 'rail'],
      chengdu: ['granary', 'sect']
    },
    taiping: {
      tianjing: ['trade', 'factory'],
      anchang: ['granary'],
      jiujiang: ['pass', 'granary'],
      changsha: ['granary', 'sect'],
      wuchang: ['rail', 'trade'],
      anqing: ['pass', 'granary'],
      shanghai: ['factory', 'trade'],
      guangzhou: ['trade', 'factory'],
      wudang: ['sect', 'spirit'],
      chengdu: ['granary', 'sect'],
      yangzhou: ['trade', 'granary'],
      guilin: ['pass', 'spirit']
    }
  };

  var EVENT_CHAINS = {
    republic: {
      xian_incident: {
        id: 'ch_xian_huashan', chain: true, title: '华山剑帖',
        text: '西安通电传遍天下后，一封以剑气刻成的剑帖落在你的案头。华山五峰同时亮起剑光，各方宗师请你派代表上山，决定武林是否随少帅一同出关。',
        options: [
          { label: '应邀上山，共立盟约', result: '华山之巅群剑齐鸣，武林盟约就此写成，义士与剑修一同下山。', effects: { res: { pp: 5, qi: 2 }, units: { mystic: 1 }, mods: { atk: 0.04 } }, historyShift: 1 },
          { label: '只取剑诀，不涉江湖', result: '使者带回半卷华山剑诀，也带回满城议论：乱世里，没有人能真正置身事外。', effects: { res: { ic: 15, mp: 4 }, mods: { def: 0.05 } }, historyShift: 1 }
        ]
      },
      lugou: {
        id: 'ch_lugou_oath', chain: true, title: '武林大会盟约',
        text: '卢沟桥枪声之后，各派掌门在北平城外歃血为盟。有人主张倾巢北上，有人主张把武馆弟子编入地方民团。盟约只有一份，落笔便再无反悔。',
        options: [
          { label: '倾巢北上，血战前线', result: '各派高手组成先锋队北上，枪炮与刀剑第一次并肩推进。', effects: { res: { mp: 5, pp: 4 }, units: { elite: 1, mystic: 1 }, mods: { atk: 0.05 } }, historyShift: 2 },
          { label: '留守地方，广办民团', result: '武馆成为征兵与练兵的骨架，各地民团迅速成军。', effects: { res: { mp: 10 }, units: { main: 2 }, mods: { def: 0.04 } }, historyShift: 1 }
        ]
      },
      dragon_vein: {
        id: 'ch_dragon_vein_forge', chain: true, title: '洞天淬军',
        text: '昆仑洞天的灵潮涌入几座军营，兵工厂的炉火竟被染成金色。炼器师说，这是百年难遇的淬兵时机；钦天监却警告，龙脉不可轻动。',
        options: [
          { label: '开炉淬兵，强化武修', result: '玄兵甲胄在龙气中重新锻成，军阵里隐约有雷声滚动。', effects: { res: { qi: 3 }, units: { mystic: 2 }, mods: { atk: 0.06, def: 0.03 } }, historyShift: 1 },
          { label: '封炉养脉，稳固国运', result: '龙脉被完整保留下来，山川灵机反哺军中与民生。', effects: { res: { qi: 5, pp: 5 }, mods: { qiFlat: 1, def: 0.04 } }, historyShift: 1 }
        ]
      }
    },
    three_kingdoms: {
      coalition: {
        id: 'ch_hulao_duel', chain: true, title: '虎牢关宗师会战',
        text: '十八路诸侯被挡在虎牢关外，关上突然传来震天戟鸣。吕布单骑立于阵前，向联军所有宗师下了战书。诸侯面面相觑，谁都不敢先动。',
        options: [
          { label: '遣宗师应战，争天下名', result: '虎牢关前刀光戟影连战半日，诸侯军心大振，西凉军的锋芒第一次被压住。', effects: { res: { pp: 7, qi: 2 }, mods: { atk: 0.06 }, units: { elite: 1 } }, historyShift: 2 },
          { label: '避其锋芒，袭其粮道', result: '你趁西凉军被会战吸引，派轻骑烧毁数座粮营，联军得以稳住阵线。', effects: { res: { ic: 18, mp: 5 }, mods: { def: 0.05 } }, historyShift: 1 }
        ]
      },
      jade_seal: {
        id: 'ch_seal_clash', chain: true, title: '传国玉玺争夺',
        text: '洛阳井底出土的传国玉玺震动了天下。有人说玉玺上刻着先秦练气士留下的镇国秘文，也有人说，第一个握住它的人会被天命反噬。',
        options: [
          { label: '抢先夺玺，奉天承运', result: '你命精锐夜袭洛阳，将玉玺护送回营。天命之说传遍四方，来投者络绎不绝。', effects: { res: { pp: 10, qi: 3 }, mods: { atk: 0.05, def: 0.03 } }, historyShift: 2 },
          { label: '散布消息，坐观群雄相争', result: '真假玉玺的消息飞遍天下，各路诸侯彼此猜忌，你则趁机收拢粮草与兵甲。', effects: { res: { ic: 16, mp: 6 }, mods: { atk: 0.04 } }, historyShift: 1 }
        ]
      },
      zuoci: {
        id: 'ch_zuoci_sect', chain: true, title: '道门分歧',
        text: '左慈座下弟子分成两派：一派主张把符箓与丹法送入军中，以术济世；另一派主张封山自守，不让仙道卷入兵祸。两派都来请你的使者表态。',
        options: [
          { label: '扶持入世一脉，以术济军', result: '道门弟子开始在营中画符、炼丹、布阵，玄兵的战力迅速提升。', effects: { res: { qi: 4 }, units: { mystic: 2 }, mods: { atk: 0.04, def: 0.03 } }, historyShift: 1 },
          { label: '尊重封山一脉，换取灵药', result: '山中长老赠你一批灵药与灵材，军中将士气血渐旺。', effects: { res: { qi: 5, pp: 4 }, mods: { qiFlat: 1, def: 0.05 } }, historyShift: 1 }
        ]
      }
    },
    tang: {
      yuyang: {
        id: 'ch_changan_sword', chain: true, title: '长安剑帖',
        text: '渔阳鼙鼓传至长安后，城头忽然落下七封剑帖。剑帖上的气息有正有邪，分别来自青莲、蜀山和几处隐世剑冢。剑修们说，长安城要选一个新的守剑人。',
        options: [
          { label: '以剑认主，请青莲入城', result: '李白御剑绕城三周，剑气化作长虹，长安城头的阴云被一分为二。', effects: { res: { qi: 3, pp: 5 }, units: { mystic: 2 }, mods: { atk: 0.05 } }, historyShift: 2 },
          { label: '封存剑帖，交工部铸兵', result: '工部将剑帖熔入炉中，铸出的兵刃寒光如水，陌刀军如虎添翼。', effects: { res: { ic: 18 }, units: { elite: 1 }, mods: { def: 0.04 } }, historyShift: 1 }
        ]
      },
      mawei: {
        id: 'ch_shuofang_aid', chain: true, title: '朔方求援',
        text: '郭子仪自朔方送来血书，称叛军主力已逼近河北，若无援军，北线将全线震动。与此同时，灵武方向又有使者催促你速立新君。',
        options: [
          { label: '先发精兵，稳住朔方', result: '你命精锐昼夜北上，朔方军心大定，郭子仪亲自回书致谢。', effects: { res: { ic: -12, pp: 7 }, units: { elite: 1, main: 1 }, mods: { def: 0.06 } }, historyShift: 2 },
          { label: '先定名分，号令诸镇', result: '新君诏书传遍关陇，各地节度使暂时奉诏，资源与人心逐渐归拢。', effects: { res: { pp: 9, mp: 5 }, mods: { atk: 0.04 } }, historyShift: 1 }
        ]
      },
      sword_immortal: {
        id: 'ch_zhenguo_sword', chain: true, title: '镇国剑阵',
        text: '青莲剑仙在长安城外布下一座横跨百里的剑阵，阵眼却需要一位宗师亲自坐镇。剑阵可护一城，却也会让坐镇者与人间兵祸结下因果。',
        options: [
          { label: '请宗师坐镇阵眼', result: '剑阵启动，百道剑光直冲云霄。此后敌军每望长安，都先看见天边那一道不落的剑光。', effects: { res: { qi: 2, pp: 6 }, mods: { def: 0.1 }, units: { mystic: 1 } }, historyShift: 2 },
          { label: '以军阵代阵眼，广布剑修', result: '你把剑阵拆分为数座小型剑阵，交给各地军队掌握，剑修不再只是少数人的传承。', effects: { res: { qi: 4, mp: 6 }, mods: { atk: 0.04, def: 0.04 }, units: { elite: 1 } }, historyShift: 1 }
        ]
      }
    },
    chu_han: {
      ch_pengcheng: {
        id: 'ch_pengcheng_chain', chain: true, title: '彭城余波',
        text: '彭城战后，诸侯使者在泗水边搭起盟帐。有人愿交出粮仓换一条生路，也有人请兵家宗师主持合纵，重画天下疆界。',
        options: [
          { label: '收拢诸侯，共尊盟主', result: '诸侯在盟书上按下印玺，彭城周边的小国开始向胜者输送粮草。', effects: { res: { food: 10, pp: 6 }, state: { legitimacy: 5 }, units: { main: 1 } }, historyShift: 1 },
          { label: '以武力重整河山', result: '盟帐被推到一边，铁骑沿着泗水继续追击，天下诸侯第一次真正惧怕你的兵锋。', effects: { res: { pay: 5, qi: 2 }, state: { morale: 6 }, mods: { atk: 0.06 } }, historyShift: 2 }
        ]
      },
      ch_xingyang: {
        id: 'ch_xingyang_chain', chain: true, title: '黄石奇门',
        text: '荥阳城外的黄石残篇忽然自行翻页，空白处浮出一条穿山越岭的粮道。军中玄士说，若沿此路布阵，可绕过鸿沟直抵敌后。',
        options: [
          { label: '沿古阵筑甬道，稳粮安军', result: '新粮道避开骑兵袭扰，粮车每夜都能安然抵达前线。', effects: { res: { food: 14, pay: 5 }, mods: { def: 0.05, qiFlat: 1 } }, historyShift: 1 },
          { label: '借奇门潜军，奇袭后方', result: '一支玄士与铁骑沿山道无声东出，敌军后营骤起大火。', effects: { res: { qi: 4, pp: 5 }, units: { elite: 1 }, mods: { atk: 0.06 } }, historyShift: 2 }
        ]
      },
      ch_gaixia: {
        id: 'ch_gaixia_chain', chain: true, title: '乌江渡口',
        text: '垓下硝烟未散，乌江渡口的船夫仍守在岸边。兵家宗师、诸侯使者与败军残部都在等待，历史将在这里写下最后一句。',
        options: [
          { label: '渡江收拢残部，另立基业', result: '船队离岸时，身后追兵只能望江兴叹。江东的粮仓与山林再次燃起复起的旗号。', effects: { res: { food: 10, mp: 8, qi: 2 }, state: { morale: 7 } }, historyShift: 2 },
          { label: '止戈于江，接受天下归心', result: '你下令封存兵甲，诸侯与百姓终于迎来了久违的喘息。', effects: { res: { pp: 10, pay: 5 }, state: { legitimacy: 8, morale: 4 } }, historyShift: 1 }
        ]
      }
    },
    jingkang: {
      jk_bianjing: {
        id: 'jk_bianjing_chain', chain: true, title: '汴京夜火',
        text: '金营后方的火光映红了半边天。武林义军从暗渠潜入，看见成排的火炮与火药车；城中却同时传来急报，外城一段墙垣已经塌陷。',
        options: [
          { label: '焚其火炮，解城头之急', result: '火药车连环炸开，金军攻城阵地在夜色中化为一片火海。', effects: { res: { pay: 5, qi: 3 }, units: { mystic: 1 }, mods: { def: 0.05 } }, historyShift: 2 },
          { label: '先救百姓，护送其入内城', result: '义军背出老幼，城中哭声渐渐止住，守军也因此重新稳住阵脚。', effects: { res: { food: 8, mp: 6 }, state: { morale: 7, legitimacy: 4 } }, historyShift: 1 }
        ]
      },
      jk_nandu: {
        id: 'jk_nandu_chain', chain: true, title: '大江护驾',
        text: '大江上大雾弥漫，金军快船追到江心。宗室船队只有几艘官船，岸上却有许多不肯离去的百姓与江湖义士。',
        options: [
          { label: '宗师登船护驾，先保社稷', result: '剑光在雾中连成一道白线，追兵船头纷纷断裂，朝廷的车驾终于渡过长江。', effects: { res: { pp: 8, qi: 3 }, state: { legitimacy: 6 }, mods: { def: 0.05 } }, historyShift: 2 },
          { label: '分船载民，军与百姓同渡', result: '船队冒着箭雨往返数次，渡口百姓记住了这支不弃民的队伍。', effects: { res: { food: 10, mp: 8 }, state: { morale: 8 } }, historyShift: 1 }
        ]
      },
      jk_huangtiandang: {
        id: 'jk_huangtiandang_chain', chain: true, title: '金山擂鼓',
        text: '黄天荡外，金山寺的晨钟刚刚响起。梁红玉披甲登台，武林船帮从芦苇深处推出一排蒙着湿牛皮的火船。',
        options: [
          { label: '擂鼓合击，封死江口', result: '战鼓压过炮声，火船顺流撞入敌阵，江面被浓烟与浪花吞没。', effects: { res: { food: 8, pay: 6 }, state: { morale: 7 }, units: { elite: 1 } }, historyShift: 1 },
          { label: '请剑修断缆，活捉敌舰', result: '数道剑光掠过江面，敌舰铁索与船桨齐齐断裂，整支水师失去行动能力。', effects: { res: { qi: 4, pp: 7 }, units: { mystic: 1 }, mods: { atk: 0.05 } }, historyShift: 2 }
        ]
      }
    },
    sui_mo: {
      sui_luokou: {
        id: 'sui_luokou_chain', chain: true, title: '洛口开仓',
        text: '洛口仓的仓门在晨雾中打开，仓城外的百姓排成长龙。门阀管事与义军将领各执一册账本，谁也不愿把粮仓交给对方。',
        options: [
          { label: '设仓司共管，按户给粮', result: '新设的仓司由义军、乡老与降吏共同执掌，粮仓没有再被豪强独占。', effects: { res: { food: 12, pp: 6 }, state: { morale: 6, legitimacy: 4 } }, historyShift: 1 },
          { label: '尽取府库，先养精兵', result: '仓中粮米被迅速分发到各营，瓦岗军的战马与甲胄焕然一新。', effects: { res: { food: 8, pay: 6 }, units: { elite: 1 }, mods: { atk: 0.05 } }, historyShift: 2 }
        ]
      },
      sui_hulao: {
        id: 'sui_hulao_chain', chain: true, title: '虎牢破阵',
        text: '虎牢关门的铁闩断成两截，关内佛塔上的铜铃却无风自响。守将退入内城，红线女留下的暗号在城墙下闪烁。',
        options: [
          { label: '穷追猛打，拿下洛阳', result: '大军沿关道直逼洛阳，郑国守军来不及重整，中原门户洞开。', effects: { res: { pay: 6, pp: 7 }, state: { morale: 7 }, mods: { atk: 0.04 } }, historyShift: 2 },
          { label: '止兵安民，接收关城', result: '你命军士不得劫掠，商旅与农户很快重新出现在关道上。', effects: { res: { ic: 18, food: 10 }, state: { legitimacy: 5 } }, historyShift: 1 }
        ]
      },
      sui_hebei: {
        id: 'sui_hebei_chain', chain: true, title: '河北盟书',
        text: '河北各郡的盟书送到帐前，墨迹未干。佛寺与门阀都希望保住旧日产业，流民却只问新朝能否分给他们一块田地。',
        options: [
          { label: '定租庸调，田赋一体', result: '新制把荒地分给流民，也承认寺田与世族的部分旧产，河北很快恢复秩序。', effects: { res: { food: 12, ic: 12 }, state: { morale: 6, corruption: -2 } }, historyShift: 1 },
          { label: '以宗门镇脉，立新朝气象', result: '楼观道脉在太行布下镇脉阵，龙气沿河北平原缓缓升腾。', effects: { res: { qi: 5, pp: 5 }, mods: { qiFlat: 1, def: 0.04 } }, historyShift: 2 }
        ]
      }
    },
    mingmo: {
      mm_beijing: {
        id: 'mm_beijing_chain', chain: true, title: '煤山风雨',
        text: '京城钟声在夜里响了三次，煤山方向雷雨交加。东林剑侠与边军将领同时请求入宫，要在天亮前决定朝廷的命运。',
        options: [
          { label: '开内库发饷，死守京城', result: '内库银锭被抬上城头，守军领到欠饷后爆发出久违的呼声。', effects: { res: { pay: 8, food: 8 }, state: { morale: 8, corruption: -3 }, mods: { def: 0.06 } }, historyShift: 1 },
          { label: '护送太子出城，保留火种', result: '一队剑侠护着太子从水门离开，北京城的陷落不再意味着明朝彻底终结。', effects: { res: { pp: 8, qi: 3 }, state: { legitimacy: 6 }, units: { mystic: 1 } }, historyShift: 2 }
        ]
      },
      mm_shanhaiguan: {
        id: 'mm_shanhaiguan_chain', chain: true, title: '天下第一关',
        text: '山海关上的大炮已经发红，关外八旗与关内大顺军同时派出使者。守军将士望着两面截然不同的旗帜，等待最后一道军令。',
        options: [
          { label: '联一方击另一方，先解近危', result: '关门外马队与关内步卒短暂并肩，敌军侧翼被撕开一道缺口，三方格局随之改写。', effects: { res: { food: 10, pay: 6, qi: 2 }, state: { legitimacy: 5 }, units: { elite: 1 } }, historyShift: 2 },
          { label: '闭关自守，拒两方于门外', result: '关门封死，炮口同时指向内外。关城成为一块谁也无法轻易吞下的硬骨。', effects: { res: { ic: 16, food: 8 }, state: { morale: 6 }, mods: { def: 0.07 } }, historyShift: 1 }
        ]
      },
      mm_nanjing: {
        id: 'mm_nanjing_chain', chain: true, title: '秦淮剑盟',
        text: '秦淮河上灯火未歇，东林士子与江湖掌门在船中会盟。有人请武林盟公开支持新朝，也有人主张把剑会改为民间学堂。',
        options: [
          { label: '剑盟入朝，整军抗敌', result: '各派高手接受朝廷旗号，江南的防线一夜之间多了无数双眼睛与快剑。', effects: { res: { pp: 8, qi: 3 }, units: { mystic: 1 }, mods: { def: 0.05 } }, historyShift: 2 },
          { label: '兴办武学，藏兵于民', result: '武馆与书院合办讲武堂，江南百姓开始学习守城与救护。', effects: { res: { mp: 10, pp: 5 }, state: { morale: 7 }, mods: { mpMult: 0.04 } }, historyShift: 1 }
        ]
      }
    },
    taiping: {
      tp_jintian: {
        id: 'tp_jintian_chain', chain: true, title: '永安建制',
        text: '队伍进入永安州城，诸王在旧衙门中商议官制与军纪。教门信众希望封王定都，乡勇则更关心下一站该向哪里进军。',
        options: [
          { label: '分封诸王，整章建制', result: '新的旗号与官制在永安颁布，队伍不再是流民，而是一支有组织的政权军。', effects: { res: { pp: 8, food: 8 }, state: { legitimacy: 6 } }, historyShift: 1 },
          { label: '不停留，轻装北上', result: '大军在黎明前撤出永安，湘江水路已在眼前。', effects: { res: { mp: 8, pay: 5 }, state: { morale: 6 }, units: { elite: 1 } }, historyShift: 2 }
        ]
      },
      tp_xiangjiang: {
        id: 'tp_xiangjiang_chain', chain: true, title: '江上火攻',
        text: '湘江两岸芦苇被夜风压弯，水师战船首尾相连。宗门弟子说江底灵脉正随潮水翻涌，可以借势推动火船。',
        options: [
          { label: '借灵脉起风，火船齐发', result: '江面忽然刮起逆风，火船像离弦之箭冲入敌阵，水师阵形彻底崩散。', effects: { res: { qi: 4, food: 8 }, units: { elite: 1 }, mods: { atk: 0.05 } }, historyShift: 2 },
          { label: '收拢船户，组建江防', result: '沿岸船户被编入水营，熟悉水道的向导让粮船再也不会迷航。', effects: { res: { food: 12, pp: 5 }, mods: { def: 0.05 } }, historyShift: 1 }
        ]
      },
      tp_tianjing: {
        id: 'tp_tianjing_chain', chain: true, title: '天京破围',
        text: '天京城外的炮声忽然稀疏下来，湘军与洋枪队的营地却接连起火。城中百姓提灯登上城墙，等待守军最后的决定。',
        options: [
          { label: '倾城出击，逐敌于江外', result: '城门齐开，守军与女营沿堤杀出，敌军围城阵地在晨光中土崩瓦解。', effects: { res: { pay: 6, mp: 8 }, state: { morale: 8 }, units: { elite: 1 } }, historyShift: 2 },
          { label: '固城安民，重建仓廪', result: '你没有继续追击，而是修复被烧毁的街市与粮仓，天京重新恢复生气。', effects: { res: { food: 12, ic: 14 }, state: { legitimacy: 6, corruption: -3 } }, historyShift: 1 }
        ]
      }
    }
  };

  function enrichScenario(scn) {
    var traitMap = REGION_TRAITS[scn.id] || {};
    scn.regions.forEach(function (r) {
      r.traits = traitMap[r.id] || [];
    });

    scn.factions.forEach(function (f) {
      (f.heroes || []).forEach(function (h) {
        var skill = HERO_SKILLS[h.id];
        if (skill) h.skill = skill;
      });
    });

    var links = EVENT_CHAINS[scn.id] || {};
    Object.keys(links).forEach(function (sourceId) {
      var source = scn.events.find(function (e) { return e.id === sourceId; });
      var chain = links[sourceId];
      if (!source || !chain) return;
      source.options.forEach(function (opt, index) {
        opt.next = chain.id;
        opt.nextDelay = index === 0 ? 1 : 2;
        opt.historyShift = index === 0 ? 1 : 2;
        opt.hint = index === 0 ? '将触发后续历史连锁' : '稍后触发另一走向的连锁';
      });
      scn.events.push(chain);
    });
  }

  [REPUBLIC, THREE_KINGDOMS, TANG, CHU_HAN, JINGKANG, SUI_MO, MINGMO, TAIPING].forEach(enrichScenario);

  window.GAME_DATA = {
    units: UNITS,
    branchNames: BRANCH_NAMES,
    scenarios: [REPUBLIC, THREE_KINGDOMS, TANG, CHU_HAN, JINGKANG, SUI_MO, MINGMO, TAIPING]
  };
})();
