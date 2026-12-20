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
    startRes: { ic: 70, pp: 12, mp: 24, qi: 5 },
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
    startRes: { ic: 70, pp: 12, mp: 24, qi: 5 },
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
    startRes: { ic: 70, pp: 12, mp: 24, qi: 5 },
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
    saman: { name: '通天风雪', desc: '立即获得灵气 +4、政治点 +4。', type: 'insight', cooldown: 3, cost: { qi: 2 }, grant: { qi: 4, pp: 4 } }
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

  [REPUBLIC, THREE_KINGDOMS, TANG].forEach(enrichScenario);

  window.GAME_DATA = {
    units: UNITS,
    branchNames: BRANCH_NAMES,
    scenarios: [REPUBLIC, THREE_KINGDOMS, TANG]
  };
})();
