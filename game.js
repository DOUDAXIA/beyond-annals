(function () {
  'use strict';

  var DATA = window.GAME_DATA;
  var UNITS = DATA.units;
  var TYPES = ['main', 'elite', 'mystic'];
  var RANDOM_EVENT_TURNS = [5, 11, 17, 21];
  var UNIT_COLORS = { main: '#8fa3ba', elite: '#e0a84b', mystic: '#b497e0' };
  var MOD_META = {
    icMult: { label: '工业收入', pct: true },
    mpMult: { label: '人力收入', pct: true },
    atk: { label: '攻击', pct: true },
    def: { label: '防御', pct: true },
    qiFlat: { label: '灵气/月', pct: false },
    ppFlat: { label: '政治点/月', pct: false }
  };
  var RES_META = {
    ic: { label: '工业', icon: 'factory', color: '#d4a84b' },
    pp: { label: '政治点', icon: 'landmark', color: '#7fb1df' },
    mp: { label: '人力', icon: 'users', color: '#6fbf9c' },
    qi: { label: '灵气', icon: 'sparkles', color: '#b497e0' },
    food: { label: '粮草', icon: 'star', color: '#c8a15d' },
    pay: { label: '军饷', icon: 'crown', color: '#d9b65e' }
  };
  var STATE_META = {
    morale: { label: '民心', color: '#6fbf9c', good: 'high', note: '影响人力、工业与粮草收入' },
    corruption: { label: '腐败', color: '#e37d73', good: 'low', note: '过高会侵蚀工业、政治点与正统性' },
    legitimacy: { label: '正统性', color: '#d4a84b', good: 'high', note: '影响政治点、灵气与外交筹码' }
  };
  var BRANCH_META = {
    industry: { tag: '工', title: '经世 · 工业与人力', icon: 'factory' },
    military: { tag: '军', title: '军备 · 攻守与精锐', icon: 'swords' },
    mystic: { tag: '玄', title: '玄道 · 灵气与玄兵', icon: 'sparkles' }
  };
  var TRAIT_META = {
    factory: { label: '兵工', desc: '工业产出 +1/月' },
    granary: { label: '粮仓', desc: '人力产出 +1/月' },
    spirit: { label: '灵脉', desc: '灵气产出 +1/月' },
    trade: { label: '商埠', desc: '工业 +1/月，政治点 +1/月' },
    pass: { label: '关隘', desc: '本地防御 +10%' },
    rail: { label: '铁路', desc: '修筑工事成本 -25%' },
    sect: { label: '门派', desc: '驻防宗师攻守加成 +25%' }
  };
  var SKILL_TYPE_META = {
    assault: { label: '攻势', color: '#e37d73' },
    guard: { label: '守势', color: '#79aee0' },
    sabotage: { label: '破袭', color: '#d5a95d' },
    insight: { label: '谋略', color: '#8dbb9e' },
    rally: { label: '号令', color: '#d7bd78' },
    breakthrough: { label: '突破', color: '#c0a1e7' }
  };
  var BATTLE_TACTICS = {
    assault: {
      id: 'assault', name: '正面强攻', desc: '全线压上，无额外消耗或限制。',
      short: '无消耗', atkMult: 1, winLossMult: 1, loseLossMult: 1
    },
    flank: {
      id: 'flank', name: '两翼包抄', desc: '需至少 4 个编制；攻击 +18%，胜损降低但败损略高。',
      short: '需 4 编制', atkMult: 1.18, winLossMult: 0.9, loseLossMult: 1.1, minUnits: 4
    },
    night: {
      id: 'night', name: '夜袭奇兵', desc: '消耗 2 灵气；攻击 +22%，败损明显提高。',
      short: '灵气 -2', atkMult: 1.22, winLossMult: 1, loseLossMult: 1.18, cost: { qi: 2 }
    },
    duel: {
      id: 'duel', name: '宗师斩将', desc: '需未受伤且绝学就绪的驻防宗师，消耗 2 灵气；攻击 +30%，战后宗师进入冷却。',
      short: '宗师 + 灵气 -2', atkMult: 1.3, winLossMult: 0.95, loseLossMult: 1.08, cost: { qi: 2 }, requireHero: true
    },
    steady: {
      id: 'steady', name: '稳扎稳打', desc: '攻击 -12%，但胜损与败损都显著降低。',
      short: '低损失', atkMult: 0.88, winLossMult: 0.78, loseLossMult: 0.66
    }
  };
  var SPY_MISSIONS = {
    manual: {
      id: 'manual', name: '偷取秘籍', desc: '窃取敌国武库与宗门秘卷，获得灵气、政治点与宗师历练。',
      cost: { qi: 2, pp: 2 }, cooldown: 3
    },
    rail: {
      id: 'rail', name: '破坏铁路', desc: '瘫痪敌方枢纽三个月，使其出击与城防受损。',
      cost: { ic: 10, qi: 2 }, cooldown: 3
    },
    assassinate: {
      id: 'assassinate', name: '刺杀军师', desc: '令敌方一名宗师负伤三个月，并削减其政治点。',
      cost: { pp: 3, qi: 2 }, cooldown: 4
    },
    incite: {
      id: 'incite', name: '策反守将', desc: '策动接壤敌军倒戈，将一块边境地块转归我方。',
      cost: { food: 8, qi: 3 }, cooldown: 4
    }
  };
  var INTERNAL_ACTIONS = {
    relief: {
      id: 'relief', name: '开仓赈济', desc: '安抚百姓，提升民心与正统性。',
      cost: { food: 6 }, gain: { state: { morale: 10, legitimacy: 2 } }
    },
    payTroops: {
      id: 'payTroops', name: '整军发饷', desc: '足额发饷，稳定军心并提振民心。',
      cost: { pay: 6 }, gain: { state: { morale: 7, legitimacy: 1 } }
    },
    antiCorruption: {
      id: 'antiCorruption', name: '整顿吏治', desc: '清查贪墨与空饷，压低腐败、提升正统性。',
      cost: { pp: 3 }, gain: { state: { corruption: -11, legitimacy: 2 } }
    },
    proclaim: {
      id: 'proclaim', name: '宣示正统', desc: '昭告天下，以礼法与功业强化政权名分。',
      cost: { pp: 4, ic: 8 }, gain: { state: { legitimacy: 10, morale: 2 } }
    },
    requisition: {
      id: 'requisition', name: '临时征粮', desc: '快速补充粮草，但会损耗民心并滋生腐败。',
      cost: {}, gain: { res: { food: 12 }, state: { morale: -6, corruption: 2 } }
    }
  };
  var RANKS = {
    S: { title: '天可汗 · 史册之外', line: '你以一家之力横扫九州。史官落笔时手都在抖：这天下，怎么就这么姓了你的姓？' },
    A: { title: '一方霸主 · 问鼎在望', line: '你的名字已经和那些开国君主排在一起。只差一步，史书第一页就要换人写。' },
    B: { title: '乱世诸侯 · 站住脚跟', line: '史书写到你时用了整整三行，还配了一张不太像你的画像。' },
    C: { title: '史书边角 · 什么水平', line: '你在乱世里撑到了最后，但史官只留下一句：也曾起兵。' }
  };

  var ui = {
    screen: 'setup',
    setupScenarioId: DATA.scenarios[0].id,
    setupFactionId: DATA.scenarios[0].factions[0].id,
    tab: 'focus',
    stateView: 'internal',
    diploTarget: null,
    selectedRegion: null,
    targetHeroId: null,
    battle: null,
    move: null,
    modal: null
  };
  var G = null;
  var deferredInstallPrompt = null;

  function $(id) {
    return document.getElementById(id);
  }

  function qsa(selector, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(selector));
  }

  function icon(name, cls) {
    return '<svg class="icon ' + (cls || '') + '" aria-hidden="true"><use href="#i-' + name + '"></use></svg>';
  }

  function clamp(v, lo, hi) {
    return Math.min(hi, Math.max(lo, v));
  }

  function signed(n) {
    return (n >= 0 ? '+' : '') + n;
  }

  function signedPct(v) {
    var n = Math.round(v * 100);
    return (n >= 0 ? '+' : '') + n + '%';
  }

  function getScenario(id) {
    return DATA.scenarios.find(function (s) { return s.id === id; });
  }

  function factionById(scn, id) {
    return scn.factions.find(function (f) { return f.id === id; }) || null;
  }

  function factionName(scn, id) {
    if (id === 'neutral') return '中立守军';
    var f = factionById(scn, id);
    return f ? f.name : '未知势力';
  }

  function factionColor(scn, id) {
    if (id === 'neutral') return '#7b8794';
    var f = factionById(scn, id);
    return f ? f.color : '#7b8794';
  }

  function factionOf(scn, id) {
    if (id === 'neutral') {
      return { id: 'neutral', name: '中立守军', color: '#7b8794', leader: '—', mods: {}, heroes: [] };
    }
    return factionById(scn, id);
  }

  function regionDef(scn, id) {
    return scn.regions.find(function (r) { return r.id === id; });
  }

  function regionName(scn, id) {
    var r = regionDef(scn, id);
    return r ? r.name : '未知地块';
  }

  function heroDef(scn, id) {
    for (var i = 0; i < scn.factions.length; i++) {
      var list = scn.factions[i].heroes || [];
      for (var j = 0; j < list.length; j++) {
        if (list[j].id === id) return list[j];
      }
    }
    return null;
  }

  function focusDef(scn, id) {
    return scn.focuses.find(function (f) { return f.id === id; });
  }

  function normalizeUnits(units) {
    return {
      main: (units && units.main) || 0,
      elite: (units && units.elite) || 0,
      mystic: (units && units.mystic) || 0
    };
  }

  function emptyUnits() {
    return { main: 0, elite: 0, mystic: 0 };
  }

  function totalUnits(units) {
    return (units.main || 0) + (units.elite || 0) + (units.mystic || 0);
  }

  function neighbors(scn, regionId) {
    var out = [];
    scn.edges.forEach(function (e) {
      if (e[0] === regionId) out.push(e[1]);
      else if (e[1] === regionId) out.push(e[0]);
    });
    return out;
  }

  function isAdjacent(scn, a, b) {
    return scn.edges.some(function (e) {
      return (e[0] === a && e[1] === b) || (e[0] === b && e[1] === a);
    });
  }

  function ownedRegionIds(game, fid) {
    return game._scn.regions
      .filter(function (r) { return game.regions[r.id].owner === fid; })
      .map(function (r) { return r.id; });
  }

  function preferredOwnedRegion(game, fid) {
    var scn = game._scn;
    var owned = ownedRegionIds(game, fid);
    if (!owned.length) return null;
    var f = factionById(scn, fid);
    if (f && f.capital && owned.indexOf(f.capital) !== -1) return f.capital;
    owned.sort(function (a, b) { return regionDef(scn, b).vp - regionDef(scn, a).vp; });
    return owned[0];
  }

  function suppliedRegionSet(game, fid) {
    var scn = game._scn;
    var origin = preferredOwnedRegion(game, fid);
    var seen = {};
    if (!origin) return seen;
    var queue = [origin];
    seen[origin] = true;
    while (queue.length) {
      var cur = queue.shift();
      neighbors(scn, cur).forEach(function (nid) {
        if (seen[nid]) return;
        if (game.regions[nid].owner !== fid) return;
        seen[nid] = true;
        queue.push(nid);
      });
    }
    return seen;
  }

  function isRegionSupplied(game, fid, regionId) {
    if (!fid || fid === 'neutral') return true;
    return !!suppliedRegionSet(game, fid)[regionId];
  }

  function regionTraitYield(scn, rid) {
    var rdef = regionDef(scn, rid);
    var out = { ic: 0, mp: 0, qi: 0, pp: 0 };
    (rdef.traits || []).forEach(function (traitId) {
      if (traitId === 'factory') out.ic += 1;
      else if (traitId === 'granary') out.mp += 1;
      else if (traitId === 'spirit') out.qi += 1;
      else if (traitId === 'trade') {
        out.ic += 1;
        out.pp += 1;
      }
    });
    return out;
  }

  function fortCost(game, regionId) {
    var rdef = regionDef(game._scn, regionId);
    var reg = game.regions[regionId];
    if (!rdef || !reg) return { ic: 0, mp: 0 };
    var level = reg.fort || 0;
    var ic = 12 + level * 6;
    var mp = 1 + Math.floor(level / 2);
    if ((rdef.traits || []).indexOf('rail') !== -1) {
      ic = Math.round(ic * 0.75);
    }
    return { ic: ic, mp: mp };
  }

  function spawnRegionFor(game, fid) {
    var scn = game._scn;
    var owned = ownedRegionIds(game, fid);
    if (!owned.length) return null;
    var f = factionById(scn, fid);
    var best = null;
    var bestScore = -999;
    owned.forEach(function (rid) {
      var front = neighbors(scn, rid).filter(function (nid) {
        return game.regions[nid].owner !== fid;
      }).length;
      var score = front * 10 + (f && rid === f.capital ? 3 : 0) + totalUnits(game.regions[rid].units);
      if (score > bestScore) {
        bestScore = score;
        best = rid;
      }
    });
    return best;
  }

  function dateLabel(game) {
    var scn = game._scn;
    var total = scn.startMonth + (game.turn - 1);
    var month = (total % 12) + 1;
    if (scn.bc) {
      var bcYear = Math.abs(scn.year) - Math.floor(total / 12);
      if (bcYear <= 0) return '公元' + (1 - bcYear) + '年' + month + '月';
      return '公元前' + bcYear + '年' + month + '月';
    }
    return (scn.year + Math.floor(total / 12)) + '年' + month + '月';
  }

  function describeEffects(scn, effects) {
    var parts = [];
    if (!effects) return parts;
    if (effects.res) {
      Object.keys(effects.res).forEach(function (key) {
        var v = effects.res[key];
        if (v && RES_META[key]) parts.push(RES_META[key].label + ' ' + signed(v));
      });
    }
    if (effects.state) {
      Object.keys(effects.state).forEach(function (key) {
        var v = effects.state[key];
        if (v && STATE_META[key]) parts.push(STATE_META[key].label + ' ' + signed(v));
      });
    }
    if (effects.mods) {
      Object.keys(effects.mods).forEach(function (key) {
        var v = effects.mods[key];
        if (!v) return;
        var meta = MOD_META[key];
        if (!meta) return;
        parts.push(meta.label + ' ' + (meta.pct ? signedPct(v) : signed(v)));
      });
    }
    if (effects.units) {
      Object.keys(effects.units).forEach(function (key) {
        var v = effects.units[key];
        if (v) parts.push(scn.units[key].name + ' ×' + v);
      });
    }
    return parts;
  }

  function log(game, type, text) {
    game.log.push({ date: dateLabel(game), turn: game.turn, type: type, text: text });
    if (game.log.length > 90) game.log.shift();
  }

  function showToast(text) {
    var root = $('toast-root');
    if (!root) return;
    var node = document.createElement('div');
    node.className = 'toast';
    node.textContent = text;
    root.appendChild(node);
    window.setTimeout(function () {
      node.classList.add('toast-hide');
      window.setTimeout(function () {
        if (node.parentNode) node.parentNode.removeChild(node);
      }, 280);
    }, 2600);
  }

  /* ============================================================
     Engine
     ============================================================ */

  function initGame(scenarioId, factionId) {
    var scn = getScenario(scenarioId);
    var fac = factionById(scn, factionId) || scn.factions[0];
    var startState = scn.startState || {};
    var game = {
      _scn: scn,
      scenarioId: scn.id,
      playerId: fac.id,
      turn: 1,
      maxTurns: scn.maxTurns,
      factions: {},
      regions: {},
      heroes: {},
      log: [],
      usedEvents: [],
      scheduledEvents: [],
      activeEvent: null,
      pendingAI: false,
      gameOver: null,
      stats: {
        battlesWon: 0,
        battlesLost: 0,
        captured: 0,
        regionsLost: 0,
        unitsLost: 0,
        unitsKilled: 0,
        events: 0,
        historyShift: 0
      }
    };

    scn.factions.forEach(function (f) {
      var mods = { icMult: 0, mpMult: 0, atk: 0, def: 0, qiFlat: 0, ppFlat: 0 };
      Object.keys(f.mods || {}).forEach(function (k) { mods[k] = f.mods[k]; });
      var diplomacy = {};
      scn.factions.forEach(function (other) {
        if (other.id === f.id) return;
        diplomacy[other.id] = {
          relation: 32,
          alliance: false,
          truce: 0,
          giftTurn: 0,
          aidTurn: 0
        };
      });
      game.factions[f.id] = {
        id: f.id,
        res: {
          ic: scn.startRes.ic,
          pp: scn.startRes.pp,
          mp: scn.startRes.mp,
          qi: scn.startRes.qi,
          food: scn.startRes.food || 18,
          pay: scn.startRes.pay || 14
        },
        state: {
          morale: startState.morale || 68,
          corruption: startState.corruption || 12,
          legitimacy: startState.legitimacy || 58
        },
        mods: mods,
        diplomacy: diplomacy,
        stolenFrom: [],
        focus: { completed: [], active: null },
        assaultBonus: null,
        eliminated: false
      };
      (f.heroes || []).forEach(function (h) {
        game.heroes[h.id] = {
          id: h.id,
          factionId: f.id,
          assigned: null,
          alive: true,
          level: 1,
          xp: 0,
          cooldown: 0,
          wounded: 0
        };
      });
    });

    scn.regions.forEach(function (r) {
      game.regions[r.id] = {
        id: r.id,
        owner: r.owner,
        units: normalizeUnits(r.units),
        fort: 0,
        guardBonus: 0,
        guardTurns: 0,
        railDisabled: 0
      };
    });

    scn.factions.forEach(function (f) {
      var owned = ownedRegionIds(game, f.id);
      (f.heroes || []).forEach(function (h, index) {
        if (owned[index]) game.heroes[h.id].assigned = owned[index];
        else if (owned[0]) game.heroes[h.id].assigned = owned[0];
      });
    });

    log(game, 'sys', fac.name + ' 于 ' + dateLabel(game) + ' 正式起兵。二十四个月后，史书会记住谁的名字？');
    return game;
  }

  function calcIncome(game, fid) {
    var scn = game._scn;
    var st = game.factions[fid];
    var owned = ownedRegionIds(game, fid);
    var ic = 0;
    var mp = 0;
    var qi = 0;
    var ppTrait = 0;
    var granaries = 0;
    var railHubs = 0;
    owned.forEach(function (rid) {
      var yieldData = regionDef(scn, rid).yield;
      var bonus = regionTraitYield(scn, rid);
      ic += yieldData.ic;
      mp += yieldData.mp;
      qi += yieldData.qi;
      ic += bonus.ic;
      mp += bonus.mp;
      qi += bonus.qi;
      ppTrait += bonus.pp;
      var traits = regionDef(scn, rid).traits || [];
      if (traits.indexOf('granary') !== -1) granaries += 1;
      if (traits.indexOf('rail') !== -1) railHubs += 1;
    });
    var morale = st.state ? st.state.morale : 68;
    var corruption = st.state ? st.state.corruption : 12;
    var legitimacy = st.state ? st.state.legitimacy : 58;
    var moraleFactor = 0.86 + morale / 320;
    var cleanFactor = 1 - corruption / 280;
    var orderFactor = 0.9 + legitimacy / 520;
    var units = totalFactionUnits(game, fid);
    return {
      ic: Math.max(1, Math.round(ic * (1 + (st.mods.icMult || 0)) * moraleFactor * cleanFactor)),
      mp: Math.max(1, Math.round(mp * (1 + (st.mods.mpMult || 0)) * moraleFactor)),
      qi: Math.max(0, Math.round((qi + (st.mods.qiFlat || 0)) * orderFactor)),
      pp: Math.max(0, Math.floor((2 + (st.mods.ppFlat || 0) + ppTrait) * orderFactor)),
      food: Math.max(1, Math.round((mp * 0.58 + granaries * 1.4) * moraleFactor)),
      pay: Math.max(1, Math.round((ic * 0.2 + railHubs * 0.8) * cleanFactor)),
      upkeepFood: Math.ceil(units / 4),
      upkeepPay: Math.ceil(units / 5)
    };
  }

  function payCost(res, cost) {
    res.ic -= cost.ic || 0;
    res.pp -= cost.pp || 0;
    res.mp -= cost.mp || 0;
    res.qi -= cost.qi || 0;
    res.food -= cost.food || 0;
    res.pay -= cost.pay || 0;
  }

  function canAfford(res, cost) {
    return res.ic >= (cost.ic || 0) &&
      res.pp >= (cost.pp || 0) &&
      res.mp >= (cost.mp || 0) &&
      res.qi >= (cost.qi || 0) &&
      (res.food || 0) >= (cost.food || 0) &&
      (res.pay || 0) >= (cost.pay || 0);
  }

  function applyEffects(game, fid, effects) {
    var scn = game._scn;
    var st = game.factions[fid];
    var parts = [];
    if (!effects) return parts;

    if (effects.res) {
      Object.keys(effects.res).forEach(function (key) {
        var v = effects.res[key];
        if (!v) return;
        st.res[key] = Math.max(0, (st.res[key] || 0) + v);
        if (RES_META[key]) parts.push(RES_META[key].label + ' ' + signed(v));
      });
    }
    if (effects.state) {
      Object.keys(effects.state).forEach(function (key) {
        var v = effects.state[key];
        if (!v || !STATE_META[key]) return;
        st.state[key] = clamp((st.state[key] || 0) + v, 0, 100);
        parts.push(STATE_META[key].label + ' ' + signed(v));
      });
    }
    if (effects.mods) {
      Object.keys(effects.mods).forEach(function (key) {
        var v = effects.mods[key];
        if (!v) return;
        st.mods[key] = (st.mods[key] || 0) + v;
        var meta = MOD_META[key];
        if (meta) parts.push(meta.label + ' ' + (meta.pct ? signedPct(v) : signed(v)));
      });
    }
    if (effects.units) {
      var dest = spawnRegionFor(game, fid);
      if (dest) {
        Object.keys(effects.units).forEach(function (key) {
          var count = effects.units[key];
          if (!count) return;
          game.regions[dest].units[key] = (game.regions[dest].units[key] || 0) + count;
          parts.push(scn.units[key].name + ' ×' + count + '（部署至 ' + regionName(scn, dest) + '）');
        });
      }
    }
    return parts;
  }

  function costText(cost) {
    var parts = [];
    Object.keys(cost || {}).forEach(function (key) {
      if (!cost[key]) return;
      parts.push((RES_META[key] ? RES_META[key].label : key) + ' ' + cost[key]);
    });
    return parts.join(' / ') || '无消耗';
  }

  function internalAction(actionId) {
    if (!G || G.gameOver || G.activeEvent) return;
    var action = INTERNAL_ACTIONS[actionId];
    if (!action) return;
    var st = G.factions[G.playerId];
    if (!canAfford(st.res, action.cost || {})) {
      showToast('资源不足：' + action.name + ' 需要 ' + costText(action.cost));
      return;
    }
    payCost(st.res, action.cost || {});
    var parts = applyEffects(G, G.playerId, action.gain || {});
    log(G, 'sys', '内政「' + action.name + '」：' + (parts.join('，') || '政令已下达') + '。');
    showToast(action.name + ' 已完成');
    render();
  }

  function diploState(game, fid, otherId) {
    var st = game.factions[fid];
    if (!st || otherId === 'neutral' || !st.diplomacy) return null;
    if (!st.diplomacy[otherId]) {
      st.diplomacy[otherId] = {
        relation: 32,
        alliance: false,
        truce: 0,
        giftTurn: 0,
        aidTurn: 0
      };
    }
    return st.diplomacy[otherId];
  }

  function setRelation(game, a, b, value) {
    var next = clamp(Math.round(value), 0, 100);
    var da = diploState(game, a, b);
    var db = diploState(game, b, a);
    if (da) da.relation = next;
    if (db) db.relation = next;
  }

  function changeRelation(game, a, b, delta) {
    var da = diploState(game, a, b);
    if (!da) return 0;
    setRelation(game, a, b, da.relation + delta);
    return da.relation;
  }

  function setDiploFlag(game, a, b, key, value) {
    var da = diploState(game, a, b);
    var db = diploState(game, b, a);
    if (da) da[key] = value;
    if (db) db[key] = value;
  }

  function isDiplomacySafe(game, a, b) {
    if (!a || !b || a === 'neutral' || b === 'neutral' || a === b) return false;
    var da = diploState(game, a, b);
    var db = diploState(game, b, a);
    return !!((da && (da.alliance || da.truce > 0)) || (db && (db.alliance || db.truce > 0)));
  }

  function validDiploTargets(scn) {
    return scn.factions.filter(function (f) {
      return f.id !== G.playerId && G.factions[f.id] && !G.factions[f.id].eliminated;
    });
  }

  function ensureDiploTarget(scn) {
    var targets = validDiploTargets(scn);
    var found = targets.find(function (f) { return f.id === ui.diploTarget; });
    if (!found && targets.length) {
      ui.diploTarget = targets[0].id;
      found = targets[0];
    }
    return found || null;
  }

  function diplomacyAction(actionId, targetId) {
    if (!G || G.gameOver || G.activeEvent) return;
    var scn = G._scn;
    var target = factionById(scn, targetId);
    var targetSt = target ? G.factions[targetId] : null;
    if (!target || !targetSt || targetSt.eliminated) return;
    var st = G.factions[G.playerId];
    var rel = diploState(G, G.playerId, targetId);
    if (!rel) return;
    var changed = false;

    if (actionId === 'gift') {
      var giftCost = { ic: 12 };
      if (rel.giftTurn === G.turn) {
        showToast('本月已向该势力赠礼。');
        return;
      }
      if (!canAfford(st.res, giftCost)) {
        showToast('赠礼需要 ' + costText(giftCost));
        return;
      }
      payCost(st.res, giftCost);
      rel.giftTurn = G.turn;
      var relation = changeRelation(G, G.playerId, targetId, 18);
      log(G, 'sys', '向 ' + target.name + ' 赠礼（工业 -12），双方关系升至 ' + relation + '。');
      showToast('双方关系改善至 ' + relation);
      changed = true;
    } else if (actionId === 'truce') {
      var truceCost = { pp: 2 };
      if (rel.alliance) {
        showToast('双方已是同盟，无需另订互不侵犯。');
        return;
      }
      if (rel.relation < 45) {
        showToast('关系达到 45 后才能签订互不侵犯。');
        return;
      }
      if (!canAfford(st.res, truceCost)) {
        showToast('缔约需要 ' + costText(truceCost));
        return;
      }
      payCost(st.res, truceCost);
      setDiploFlag(G, G.playerId, targetId, 'truce', 5);
      changeRelation(G, G.playerId, targetId, 5);
      log(G, 'sys', '与 ' + target.name + ' 签订互不侵犯条约，有效期 5 个月（政治点 -2）。');
      showToast('互不侵犯条约生效 5 个月');
      changed = true;
    } else if (actionId === 'alliance') {
      var allianceCost = { pp: 4, ic: 6 };
      if (rel.alliance) {
        showToast('双方已结为同盟。');
        return;
      }
      if (rel.relation < 65) {
        showToast('关系达到 65 后才能缔结同盟。');
        return;
      }
      if (!canAfford(st.res, allianceCost)) {
        showToast('缔盟需要 ' + costText(allianceCost));
        return;
      }
      payCost(st.res, allianceCost);
      setDiploFlag(G, G.playerId, targetId, 'alliance', true);
      setDiploFlag(G, G.playerId, targetId, 'truce', 0);
      changeRelation(G, G.playerId, targetId, 8);
      log(G, 'sys', '与 ' + target.name + ' 缔结同盟，双方不得互相进攻（政治点 -4，工业 -6）。');
      showToast('同盟已缔结：' + target.name);
      changed = true;
    } else if (actionId === 'aid') {
      if (!rel.alliance) {
        showToast('只有同盟可以请求援军与物资。');
        return;
      }
      if (rel.aidTurn && G.turn - rel.aidTurn < 4) {
        showToast('该盟友正在筹备上一轮援助，4 个月后才能再次求援。');
        return;
      }
      var transferIc = Math.min(14, Math.max(0, Math.floor(targetSt.res.ic * 0.25)));
      var transferMp = Math.min(4, Math.max(0, Math.floor(targetSt.res.mp * 0.25)));
      var transferQi = Math.min(2, Math.max(0, Math.floor(targetSt.res.qi * 0.25)));
      if (transferIc + transferMp + transferQi <= 0) {
        showToast(target.name + ' 已无余力提供援助。');
        return;
      }
      targetSt.res.ic -= transferIc;
      targetSt.res.mp -= transferMp;
      targetSt.res.qi -= transferQi;
      st.res.ic += transferIc;
      st.res.mp += transferMp;
      st.res.qi += transferQi;
      rel.aidTurn = G.turn;
      changeRelation(G, G.playerId, targetId, -5);
      log(G, 'sys', target.name + ' 提供援助：工业 +' + transferIc + '、人力 +' + transferMp + '、灵气 +' + transferQi + '。');
      showToast('已获得 ' + target.name + ' 援助');
      changed = true;
    } else if (actionId === 'cede') {
      var rid = ui.selectedRegion;
      var reg = rid ? G.regions[rid] : null;
      var rdef = rid ? regionDef(scn, rid) : null;
      var playerFaction = factionById(scn, G.playerId);
      if (!reg || !rdef || reg.owner !== G.playerId) {
        showToast('请先在地图上选中一块己方地块。');
        return;
      }
      if (ownedRegionIds(G, G.playerId).length <= 1) {
        showToast('不能割让最后一块领土。');
        return;
      }
      if (playerFaction && playerFaction.capital === rid) {
        showToast('首都不可割让。');
        return;
      }
      reg.owner = targetId;
      reg.fort = 0;
      reg.guardBonus = 0;
      reg.guardTurns = 0;
      reg.railDisabled = 0;
      reg.units = normalizeUnits(reg.units);
      Object.keys(G.heroes).forEach(function (hid) {
        var h = G.heroes[hid];
        if (h.alive && h.factionId === G.playerId && h.assigned === rid) {
          h.assigned = preferredOwnedRegion(G, G.playerId);
          h.wounded = Math.max(h.wounded || 0, 1);
        }
      });
      setDiploFlag(G, G.playerId, targetId, 'alliance', true);
      setDiploFlag(G, G.playerId, targetId, 'truce', 0);
      setRelation(G, G.playerId, targetId, 78);
      st.state.legitimacy = clamp(st.state.legitimacy - 5, 0, 100);
      ui.selectedRegion = preferredOwnedRegion(G, G.playerId);
      log(G, 'sys', '将 ' + rdef.name + ' 割让给 ' + target.name + '，换取同盟与支持（正统性 -5）。');
      showToast('已割让 ' + rdef.name + ' 并缔结同盟');
      checkImmediateEnd(G);
      changed = true;
    }

    if (changed) render();
  }

  function spyTargetRegion(game, missionId, targetId) {
    var scn = game._scn;
    var owned = ownedRegionIds(game, targetId);
    if (missionId === 'incite') {
      var borders = [];
      owned.forEach(function (rid) {
        var touches = neighbors(scn, rid).some(function (nid) {
          return game.regions[nid].owner === game.playerId;
        });
        if (touches) borders.push(rid);
      });
      borders.sort(function (a, b) {
        return totalUnits(game.regions[a].units) - totalUnits(game.regions[b].units);
      });
      return borders[0] || null;
    }
    if (missionId === 'rail') {
      var rails = owned.filter(function (rid) {
        return (regionDef(scn, rid).traits || []).indexOf('rail') !== -1;
      });
      return rails[0] || null;
    }
    owned.sort(function (a, b) {
      return totalUnits(game.regions[b].units) - totalUnits(game.regions[a].units);
    });
    return owned[0] || null;
  }

  function spyMissionInspect(game, heroId, missionId, targetId) {
    var mission = SPY_MISSIONS[missionId];
    var h = game.heroes[heroId];
    var targetSt = game.factions[targetId];
    if (!mission) return { ok: false, reason: '未知密令' };
    if (!h || !h.alive || h.factionId !== game.playerId) return { ok: false, reason: '宗师不可用' };
    if (h.wounded > 0) return { ok: false, reason: '养伤中' };
    if (h.cooldown > 0) return { ok: false, reason: '休整 ' + h.cooldown + ' 月' };
    if (!targetSt || targetSt.eliminated) return { ok: false, reason: '目标已出局' };
    if (!canAfford(game.factions[game.playerId].res, mission.cost)) {
      return { ok: false, reason: '资源不足' };
    }
    var regionId = spyTargetRegion(game, missionId, targetId);
    if (!regionId && missionId !== 'assassinate' && missionId !== 'manual') {
      return { ok: false, reason: missionId === 'incite' ? '无接壤敌境' : '无可破坏枢纽' };
    }
    if (missionId === 'assassinate') {
      var hasHero = Object.keys(game.heroes).some(function (hid) {
        var other = game.heroes[hid];
        return other.alive && other.factionId === targetId && other.wounded <= 0;
      });
      if (!hasHero) return { ok: false, reason: '敌方已无宗师' };
    }
    return { ok: true, reason: '', mission: mission, state: h, target: targetSt, regionId: regionId };
  }

  function dispatchSpy(heroId, missionId, targetId) {
    if (!G || G.gameOver || G.activeEvent) return;
    var info = spyMissionInspect(G, heroId, missionId, targetId);
    if (!info.ok) {
      showToast(info.reason || '密令不可用');
      return;
    }
    var scn = G._scn;
    var st = G.factions[G.playerId];
    var targetSt = info.target;
    var targetDef = factionById(scn, targetId);
    var hdef = heroDef(scn, heroId);
    var mission = info.mission;
    payCost(st.res, mission.cost);
    var parts = [];

    if (missionId === 'manual') {
      var firstSteal = targetSt.stolenFrom.indexOf(G.playerId) === -1;
      targetSt.stolenFrom.push(G.playerId);
      if (firstSteal && st.mods.qiFlat < 3) {
        st.mods.qiFlat = (st.mods.qiFlat || 0) + 1;
        parts.push('灵气/月永久 +1');
      }
      st.res.qi += 3;
      st.res.pp += 4;
      parts.push('灵气 +3，政治点 +4');
      awardHeroXp(G, heroId, 35, true);
      changeRelation(G, G.playerId, targetId, -18);
    } else if (missionId === 'rail') {
      var railReg = G.regions[info.regionId];
      railReg.railDisabled = Math.max(railReg.railDisabled || 0, 3);
      railReg.fort = Math.max(0, (railReg.fort || 0) - 1);
      var railName = regionName(scn, info.regionId);
      parts.push(railName + ' 铁路瘫痪 3 月、工事 -1');
      changeRelation(G, G.playerId, targetId, -22);
      awardHeroXp(G, heroId, 36, true);
    } else if (missionId === 'assassinate') {
      var victimId = Object.keys(G.heroes).find(function (hid) {
        var other = G.heroes[hid];
        return other.alive && other.factionId === targetId && other.wounded <= 0;
      });
      if (victimId) {
        var victim = G.heroes[victimId];
        var victimDef = heroDef(scn, victimId);
        targetSt.res.pp = Math.max(0, targetSt.res.pp - 4);
        victim.wounded = Math.max(victim.wounded || 0, 3);
        if (victim.assigned) {
          Object.keys(G.heroes).forEach(function (hid) {
            var allyHero = G.heroes[hid];
            if (hid !== victimId && allyHero.alive && allyHero.factionId === targetId && allyHero.assigned === victim.assigned) {
              allyHero.cooldown = Math.max(allyHero.cooldown || 0, 2);
            }
          });
        }
        parts.push((victimDef ? victimDef.name : '敌方宗师') + ' 负伤 3 月，政治点 -4');
      }
      changeRelation(G, G.playerId, targetId, -28);
      awardHeroXp(G, heroId, 42, true);
    } else if (missionId === 'incite') {
      var regionId = info.regionId;
      var defected = G.regions[regionId];
      var defectedName = regionName(scn, regionId);
      Object.keys(G.heroes).forEach(function (hid) {
        var other = G.heroes[hid];
        if (other.alive && other.factionId === targetId && other.assigned === regionId) {
          other.assigned = preferredOwnedRegion(G, targetId);
          other.wounded = Math.max(other.wounded || 0, 2);
        }
      });
      defected.owner = G.playerId;
      defected.fort = Math.max(0, (defected.fort || 0) - 1);
      defected.guardBonus = 0;
      defected.guardTurns = 0;
      defected.railDisabled = 0;
      defected.units = normalizeUnits(defected.units);
      TYPES.forEach(function (type) {
        defected.units[type] = Math.min(defected.units[type], type === 'main' ? 2 : 1);
      });
      if (totalUnits(defected.units) === 0) defected.units.main = 1;
      parts.push(defectedName + ' 守军倒戈，地块转归我方');
      changeRelation(G, G.playerId, targetId, -35);
      handleElimination(G, targetId);
      if (!G.regions[ui.selectedRegion] || G.regions[ui.selectedRegion].owner !== G.playerId) {
        ui.selectedRegion = regionId;
      }
      awardHeroXp(G, heroId, 55, true);
      checkImmediateEnd(G);
    }

    info.state.cooldown = mission.cooldown;
    log(G, 'event', '【密探】' + (hdef ? hdef.name : '宗师') + ' 对 ' + targetDef.name + ' 执行「' + mission.name + '」：' + parts.join('，') + '。');
    showToast(hdef ? hdef.name + ' 完成密令：' + mission.name : '密令完成');
    render();
  }

  function advanceFocus(game, fid) {
    var st = game.factions[fid];
    var active = st.focus.active;
    if (!active) return null;
    active.progress = Math.min(active.turns, active.progress + 1);
    if (active.progress < active.turns) return null;

    var def = focusDef(game._scn, active.id);
    st.focus.completed.push(active.id);
    st.focus.active = null;
    var parts = applyEffects(game, fid, def.effects);
    if (fid === game.playerId) {
      log(game, 'event', '国策「' + def.name + '」完成：' + (parts.length ? parts.join('，') : '气运稳固') + '。');
    } else {
      log(game, 'ai', factionName(game._scn, fid) + ' 完成国策「' + def.name + '」。');
    }
    return def;
  }

  function focusRouteLock(game, fid, focus) {
    if (!focus.routeGroup) return null;
    var st = game.factions[fid];
    var completed = st.focus.completed;
    for (var i = 0; i < completed.length; i++) {
      var def = focusDef(game._scn, completed[i]);
      if (def && def.routeGroup === focus.routeGroup && def.branch !== focus.branch) {
        return def;
      }
    }
    return null;
  }

  function canStartFocus(game, fid, focus) {
    var st = game.factions[fid];
    if (st.focus.active) return false;
    if (st.focus.completed.indexOf(focus.id) !== -1) return false;
    if (focusRouteLock(game, fid, focus)) return false;
    if (focus.tier === 1) return true;
    return st.focus.completed.indexOf(focus.branch + '-' + (focus.tier - 1)) !== -1;
  }

  function startFocus(fid, focusId) {
    if (!G || G.gameOver || G.activeEvent) return;
    var scn = G._scn;
    var st = G.factions[fid];
    var def = focusDef(scn, focusId);
    if (!def) return;
    if (st.focus.active) {
      showToast('当前国策尚未完成，不能同时推进两项国策。');
      return;
    }
    if (!canStartFocus(G, fid, def)) return;
    st.focus.active = { id: def.id, turns: def.turns, progress: 0 };
    if (fid === G.playerId) {
      log(G, 'sys', '开始推进国策「' + def.name + '」，预计 ' + def.turns + ' 个月完成。');
      showToast('开始推进国策：' + def.name);
    }
    render();
  }

  function autoPickFocus(game, fid) {
    var scn = game._scn;
    var st = game.factions[fid];
    if (st.focus.active || st.eliminated) return;
    var fdef = factionById(scn, fid);
    if (!fdef) return;
    var prefs = [];
    (fdef.aiBias || ['industry', 'military', 'mystic']).forEach(function (b) {
      if (prefs.indexOf(b) === -1) prefs.push(b);
    });
    ['industry', 'military', 'mystic'].forEach(function (b) {
      if (prefs.indexOf(b) === -1) prefs.push(b);
    });

    for (var tier = 1; tier <= 3; tier++) {
      for (var i = 0; i < prefs.length; i++) {
        var branch = prefs[i];
        var focusId = branch + '-' + tier;
        var def = focusDef(scn, focusId);
        if (!def) continue;
        if (!canStartFocus(game, fid, def)) continue;
        st.focus.active = { id: def.id, turns: def.turns, progress: 0 };
        return;
      }
    }
  }

  function heroByIdInGame(game, fid, heroId) {
    var h = game.heroes[heroId];
    if (!h || !h.alive || h.factionId !== fid) return null;
    return heroDef(game._scn, heroId);
  }

  function heroModelAt(game, fid, regionId, includeWounded) {
    var ids = Object.keys(game.heroes);
    for (var i = 0; i < ids.length; i++) {
      var h = game.heroes[ids[i]];
      if (!h || !h.alive || h.factionId !== fid || h.assigned !== regionId) continue;
      if (!includeWounded && h.wounded > 0) return null;
      var def = heroDef(game._scn, ids[i]);
      if (def) return { def: def, state: h };
    }
    return null;
  }

  function heroAssignedAt(game, fid, regionId) {
    var model = heroModelAt(game, fid, regionId, false);
    return model ? model.def : null;
  }

  function heroXpNeed(level) {
    return 40 + Math.max(0, level - 1) * 25;
  }

  function heroLevelBonus(heroState) {
    if (!heroState) return 0;
    return Math.max(0, (heroState.level || 1) - 1) * 0.03;
  }

  function awardHeroXp(game, heroId, amount, quiet) {
    var h = game.heroes[heroId];
    if (!h || !h.alive || !amount) return [];
    var def = heroDef(game._scn, heroId);
    h.xp += amount;
    var notes = [];
    while (h.level < 5 && h.xp >= heroXpNeed(h.level)) {
      h.xp -= heroXpNeed(h.level);
      h.level += 1;
      if (def) {
        notes.push(def.name + ' 突破至 ' + h.level + ' 重境界，攻守加成 +3%');
      }
    }
    if (notes.length && !quiet && h.factionId === game.playerId) {
      log(game, 'event', '【宗师突破】' + notes.join('；') + '。');
    }
    return notes;
  }

  function findSabotageTarget(game, fid, regionId) {
    var scn = game._scn;
    var candidates = neighbors(scn, regionId).filter(function (nid) {
      return game.regions[nid].owner !== fid && totalUnits(game.regions[nid].units) > 0;
    });
    candidates.sort(function (a, b) {
      return totalUnits(game.regions[b].units) - totalUnits(game.regions[a].units);
    });
    return candidates[0] || null;
  }

  function heroSkillInspect(game, fid, heroId) {
    var h = game.heroes[heroId];
    var def = heroDef(game._scn, heroId);
    var skill = def && def.skill;
    if (!h || !h.alive || h.factionId !== fid || !def || !skill) {
      return { ok: false, reason: '绝学不可用' };
    }
    if (h.wounded > 0) return { ok: false, reason: '养伤中', state: h, def: def, skill: skill };
    if (h.cooldown > 0) return { ok: false, reason: '冷却 ' + h.cooldown + ' 月', state: h, def: def, skill: skill };
    if (skill.type === 'assault' || skill.type === 'guard' || skill.type === 'sabotage') {
      if (!h.assigned) return { ok: false, reason: '需先驻防地块', state: h, def: def, skill: skill };
    }
    var targetRegionId = null;
    if (skill.type === 'sabotage') {
      targetRegionId = findSabotageTarget(game, fid, h.assigned);
      if (!targetRegionId) return { ok: false, reason: '相邻无敌军', state: h, def: def, skill: skill };
    }
    if (!canAfford(game.factions[fid].res, skill.cost || {})) {
      return { ok: false, reason: '灵气不足', state: h, def: def, skill: skill };
    }
    return {
      ok: true,
      reason: '',
      state: h,
      def: def,
      skill: skill,
      targetRegionId: targetRegionId
    };
  }

  function executeHeroSkill(game, fid, heroId, isAI) {
    var info = heroSkillInspect(game, fid, heroId);
    if (!info.ok) return false;
    var st = game.factions[fid];
    var h = info.state;
    var skill = info.skill;
    var scn = game._scn;
    payCost(st.res, skill.cost || {});
    var parts = [];

    if (skill.type === 'assault') {
      var prev = st.assaultBonus ? st.assaultBonus.value : 0;
      var value = Math.min(0.5, prev + skill.value);
      st.assaultBonus = { value: value, label: skill.name };
      parts.push('下次进攻攻击 +' + Math.round(skill.value * 100) + '%');
    } else if (skill.type === 'guard') {
      var reg = game.regions[h.assigned];
      reg.guardBonus = Math.min(0.6, (reg.guardBonus || 0) + skill.value);
      // AI skills resolve before its own end-of-month cleanup, so its guard
      // must also survive the player's following turn.
      reg.guardTurns = Math.max(reg.guardTurns || 0, isAI ? 2 : 1);
      parts.push(regionName(scn, h.assigned) + ' 临时守备 +' + Math.round(skill.value * 100) + '%');
    } else if (skill.type === 'sabotage') {
      var target = game.regions[info.targetRegionId];
      var order = TYPES.slice().sort(function (a, b) { return UNITS[b].atk - UNITS[a].atk; });
      for (var i = 0; i < order.length; i++) {
        var type = order[i];
        if (target.units[type] > 0) {
          target.units[type] -= 1;
          parts.push('破坏 ' + regionName(scn, info.targetRegionId) + ' 的 ' + scn.units[type].name + ' ×1');
          break;
        }
      }
    } else if (skill.type === 'insight' || skill.type === 'rally') {
      parts = applyEffects(game, fid, { res: skill.grant || {} });
    } else if (skill.type === 'breakthrough') {
      var xpNotes = awardHeroXp(game, heroId, skill.xp || 40, isAI);
      parts.push(info.def.name + ' 历练 +' + (skill.xp || 40));
      if (xpNotes.length) parts.push(xpNotes.join('，'));
    }

    h.cooldown = skill.cooldown || 2;
    if (fid === game.playerId) {
      log(game, 'event', '【绝学·' + skill.name + '】' + info.def.name + ' 施放绝学：' + (parts.join('，') || skill.desc));
      if (!isAI) showToast(info.def.name + ' 施放「' + skill.name + '」');
    } else {
      log(game, 'ai', factionName(scn, fid) + ' 的 ' + info.def.name + ' 施放「' + skill.name + '」。');
    }
    return true;
  }

  function aiUseHeroSkills(game, fid) {
    var scn = game._scn;
    var fdef = factionById(scn, fid);
    if (!fdef) return;
    var st = game.factions[fid];
    (fdef.heroes || []).forEach(function (hdef) {
      var info = heroSkillInspect(game, fid, hdef.id);
      if (!info.ok) return;
      var skillCost = info.skill.cost || {};
      var reserve = info.skill.type === 'insight' || info.skill.type === 'rally' ? 2 : 0;
      if (st.res.qi < (skillCost.qi || 0) + reserve) return;
      if (info.skill.type === 'insight' || info.skill.type === 'rally') {
        if (Math.random() < 0.4) return;
      }
      executeHeroSkill(game, fid, hdef.id, true);
    });
  }

  function retreatHero(game, heroId) {
    var h = game.heroes[heroId];
    if (!h) return '';
    var def = heroDef(game._scn, heroId);
    var owned = ownedRegionIds(game, h.factionId);
    if (!owned.length) {
      h.assigned = null;
      h.alive = false;
      return def ? def.name + ' 力战隐退，从此江湖再无消息。' : '';
    }
    var f = factionById(game._scn, h.factionId);
    var dest = (f && f.capital && owned.indexOf(f.capital) !== -1) ? f.capital : owned[0];
    h.assigned = dest;
    h.wounded = Math.max(h.wounded || 0, 2);
    if (h.factionId === game.playerId && def) {
      return def.name + ' 负伤突围，退往 ' + regionName(game._scn, dest) + '。';
    }
    return '';
  }

  function calcAttack(game, fid, sourceId) {
    var src = game.regions[sourceId];
    var st = game.factions[fid];
    var scn = game._scn;
    var rdef = regionDef(scn, sourceId);
    var base = 0;
    TYPES.forEach(function (t) {
      base += (src.units[t] || 0) * UNITS[t].atk;
    });
    var heroModel = heroModelAt(game, fid, sourceId, false);
    var hero = heroModel ? heroModel.def : null;
    var hstate = heroModel ? heroModel.state : null;
    var levelBonus = heroLevelBonus(hstate);
    var heroBonus = hero ? hero.atk * (1 + levelBonus) : 0;
    var sectBonus = 0;
    if (hero && (rdef.traits || []).indexOf('sect') !== -1) {
      sectBonus = heroBonus * 0.25;
    }
    var assaultBonus = st.assaultBonus ? st.assaultBonus.value : 0;
    var bonus = (st.mods.atk || 0) + heroBonus + sectBonus + assaultBonus;
    var supplied = isRegionSupplied(game, fid, sourceId);
    var supplyPenalty = supplied ? 1 : 0.82;
    return {
      base: base,
      power: base * (1 + bonus) * supplyPenalty,
      hero: hero,
      heroState: hstate,
      heroLevel: hstate ? hstate.level : 1,
      levelBonus: hero ? levelBonus : 0,
      sectBonus: sectBonus,
      assaultBonus: assaultBonus,
      bonus: bonus,
      supplied: supplied,
      supplyPenalty: supplyPenalty
    };
  }

  function calcDefense(game, targetId) {
    var target = game.regions[targetId];
    var scn = game._scn;
    var def = regionDef(scn, targetId);
    var base = 0;
    TYPES.forEach(function (t) {
      base += (target.units[t] || 0) * UNITS[t].def;
    });
    var owner = target.owner;
    var mods = 0;
    var hero = null;
    var heroState = null;
    var levelBonus = 0;
    var sectBonus = 0;
    if (owner !== 'neutral') {
      var st = game.factions[owner];
      mods = st.mods.def || 0;
      var heroModel = heroModelAt(game, owner, targetId, false);
      hero = heroModel ? heroModel.def : null;
      heroState = heroModel ? heroModel.state : null;
      levelBonus = heroLevelBonus(heroState);
      if (hero) {
        var heroDefense = hero.def * (1 + levelBonus);
        if ((def.traits || []).indexOf('sect') !== -1) {
          sectBonus = heroDefense * 0.25;
        }
        mods += heroDefense + sectBonus;
      }
    }
    var fortBonus = (target.fort || 0) * 0.12;
    var passBonus = (def.traits || []).indexOf('pass') !== -1 ? 0.1 : 0;
    var guardBonus = target.guardTurns > 0 ? (target.guardBonus || 0) : 0;
    var supplied = owner === 'neutral' ? true : isRegionSupplied(game, owner, targetId);
    var supplyPenalty = supplied ? 1 : 0.82;
    mods += fortBonus + passBonus + guardBonus;
    return {
      base: base,
      power: base * (1 + mods) * def.def * supplyPenalty,
      hero: hero,
      heroState: heroState,
      heroLevel: heroState ? heroState.level : 1,
      levelBonus: hero ? levelBonus : 0,
      sectBonus: sectBonus,
      bonus: mods,
      terrain: def.def,
      fort: target.fort || 0,
      fortBonus: fortBonus,
      passBonus: passBonus,
      guardBonus: guardBonus,
      supplied: supplied,
      supplyPenalty: supplyPenalty
    };
  }

  function tacticAvailability(game, fid, sourceId, tacticId) {
    var tactic = BATTLE_TACTICS[tacticId];
    if (!tactic) return { ok: false, reason: '未知战法' };
    var src = game.regions[sourceId];
    if (!src || src.owner !== fid) return { ok: false, reason: '出发地已丢失' };
    if (tactic.minUnits && totalUnits(src.units) < tactic.minUnits) {
      return { ok: false, reason: '至少需 ' + tactic.minUnits + ' 个编制', tactic: tactic };
    }
    if (tactic.cost && !canAfford(game.factions[fid].res, tactic.cost)) {
      return { ok: false, reason: '资源不足', tactic: tactic };
    }
    if (tactic.requireHero) {
      var heroModel = heroModelAt(game, fid, sourceId, false);
      if (!heroModel) return { ok: false, reason: '需未受伤的驻防宗师', tactic: tactic };
      if (heroModel.state.cooldown > 0) {
        return { ok: false, reason: '宗师绝学冷却中', tactic: tactic };
      }
    }
    return { ok: true, reason: '', tactic: tactic };
  }

  function battleOdds(game, fid, sourceId, targetId, tacticId) {
    var wantedTactic = BATTLE_TACTICS[tacticId] ? tacticId : 'assault';
    var avail = tacticAvailability(game, fid, sourceId, wantedTactic);
    var tactic = avail.ok ? avail.tactic : BATTLE_TACTICS.assault;
    var atk = calcAttack(game, fid, sourceId);
    var def = calcDefense(game, targetId);
    atk.basePower = atk.power;
    atk.power *= tactic.atkMult;
    atk.tacticBonus = tactic.atkMult - 1;
    var ratio = atk.power / Math.max(1, def.power);
    var p = clamp(1 / (1 + Math.exp(-3.0 * Math.log(Math.max(0.05, ratio)))), 0.03, 0.97);
    var winLoss = clamp((0.40 / Math.max(0.5, ratio)) * 0.9 * tactic.winLossMult, 0.04, 0.72);
    var loseLoss = clamp((0.66 - (ratio - 0.55) * 0.3) * tactic.loseLossMult, 0.16, 0.92);
    return {
      attack: atk,
      defense: def,
      ratio: ratio,
      p: p,
      winLoss: winLoss,
      loseLoss: loseLoss,
      tactic: tactic,
      tacticRequested: wantedTactic,
      tacticOk: avail.ok,
      tacticReason: avail.reason
    };
  }

  function applyLoss(units, frac, minSurvive) {
    var out = normalizeUnits(units);
    var before = totalUnits(out);
    var lostTotal = 0;
    TYPES.forEach(function (t) {
      var c = out[t];
      if (!c) return;
      var lost = Math.floor(c * frac + Math.random());
      if (frac > 0.08 && lost === 0 && Math.random() < frac) lost = 1;
      lost = Math.min(c, Math.max(0, lost));
      out[t] = c - lost;
      lostTotal += lost;
    });
    if (lostTotal === 0 && frac > 0.05 && before > minSurvive) {
      for (var i = 0; i < TYPES.length; i++) {
        var t = TYPES[i];
        if (out[t] > 0) {
          out[t] -= 1;
          lostTotal += 1;
          break;
        }
      }
    }
    var total = totalUnits(out);
    if (total < minSurvive) {
      var need = minSurvive - total;
      var order = TYPES.slice().sort(function (a, b) { return out[b] - out[a]; });
      while (need > 0) {
        var progressed = false;
        for (var j = 0; j < order.length && need > 0; j++) {
          var type = order[j];
          if (out[type] < totalUnits(units)[type]) {
            out[type] += 1;
            need -= 1;
            progressed = true;
          }
        }
        if (!progressed) break;
      }
    }
    return out;
  }

  function handleElimination(game, fid) {
    if (!fid || fid === 'neutral') return;
    var st = game.factions[fid];
    if (!st || st.eliminated) return;
    if (ownedRegionIds(game, fid).length > 0) return;
    st.eliminated = true;
    Object.keys(game.heroes).forEach(function (hid) {
      if (game.heroes[hid].factionId === fid) {
        game.heroes[hid].alive = false;
        game.heroes[hid].assigned = null;
      }
    });
    log(game, fid === game.playerId ? 'loss' : 'ai', factionName(game._scn, fid) + ' 已被逐出天下，余部四散。');
  }

  function resolveBattle(game, fid, sourceId, targetId, tacticId) {
    var scn = game._scn;
    var src = game.regions[sourceId];
    var tgt = game.regions[targetId];
    if (!src || !tgt || src.owner !== fid || totalUnits(src.units) === 0) return null;

    var prevOwner = tgt.owner;
    var atkUnits = normalizeUnits(src.units);
    var defUnits = normalizeUnits(tgt.units);
    var beforeAtk = totalUnits(atkUnits);
    var beforeDef = totalUnits(defUnits);
    var odds = battleOdds(game, fid, sourceId, targetId, tacticId || 'assault');
    var tactic = odds.tactic;
    var atkHero = odds.attack.hero;
    var defHero = odds.defense.hero;
    var atkSt = game.factions[fid];
    var spentAssaultBonus = !!atkSt.assaultBonus;
    if (odds.tacticOk && tactic.cost) payCost(atkSt.res, tactic.cost);
    if (odds.tacticOk && tactic.requireHero && atkHero) {
      var duelHeroState = game.heroes[atkHero.id];
      if (duelHeroState) duelHeroState.cooldown = Math.max(duelHeroState.cooldown || 0, 2);
    }
    atkSt.assaultBonus = null;

    var win = Math.random() < odds.p;
    var result = {
      attacker: fid,
      defender: prevOwner,
      sourceId: sourceId,
      targetId: targetId,
      aPower: odds.attack.power,
      dPower: odds.defense.power,
      ratio: odds.ratio,
      p: odds.p,
      win: win,
      captured: false,
      atkLost: 0,
      defLost: 0,
      heroRetreat: '',
      heroWound: '',
      heroGrowth: '',
      tactic: tactic.name,
      tacticId: tactic.id
    };

    if (win) {
      var aFrac = clamp(odds.winLoss * (0.82 + Math.random() * 0.36), 0.04, 0.78);
      var survivors = applyLoss(atkUnits, aFrac, 1);
      result.atkLost = beforeAtk - totalUnits(survivors);
      result.defLost = beforeDef;
      src.units = emptyUnits();
      tgt.units = normalizeUnits(survivors);
      tgt.owner = fid;
      tgt.guardBonus = 0;
      tgt.guardTurns = 0;
      result.captured = true;

      if (atkHero) {
        var h = game.heroes[atkHero.id];
        if (h) h.assigned = targetId;
      }
      Object.keys(game.heroes).forEach(function (hid) {
        var hero = game.heroes[hid];
        if (hero.alive && hero.factionId === prevOwner && hero.assigned === targetId) {
          var note = retreatHero(game, hid);
          if (note) result.heroRetreat += note;
        }
      });
      handleElimination(game, prevOwner);
    } else {
      var aLossFrac = clamp(odds.loseLoss * (0.85 + Math.random() * 0.3), 0.15, 0.94);
      var steadyDefMult = tactic.id === 'steady' ? 0.78 : 1;
      var dLossFrac = clamp(0.28 * odds.ratio * (0.8 + Math.random() * 0.4) * steadyDefMult, 0.04, 0.42);
      var atkSurvivors = applyLoss(atkUnits, aLossFrac, 0);
      var defSurvivors = applyLoss(defUnits, dLossFrac, beforeDef > 0 ? 1 : 0);
      src.units = normalizeUnits(atkSurvivors);
      tgt.units = normalizeUnits(defSurvivors);
      result.atkLost = beforeAtk - totalUnits(src.units);
      result.defLost = beforeDef - totalUnits(tgt.units);
    }

    var xpNotes = [];
    if (atkHero) {
      var atkXp = win ? 25 : 18;
      xpNotes = xpNotes.concat(awardHeroXp(game, atkHero.id, atkXp, true));
      if (!win && Math.random() < 0.35) {
        var woundedHero = game.heroes[atkHero.id];
        if (woundedHero && woundedHero.alive) {
          woundedHero.wounded = Math.max(woundedHero.wounded || 0, fid === game.playerId ? 1 : 2);
          result.heroWound = atkHero.name + ' 负伤，需休养 1 个月。';
        }
      }
    }
    if (!win && defHero) {
      xpNotes = xpNotes.concat(awardHeroXp(game, defHero.id, 18, true));
    }
    result.heroGrowth = xpNotes.join('；');

    var attName = factionName(scn, fid);
    var defName = factionName(scn, prevOwner);
    var srcName = regionName(scn, sourceId);
    var tgtName = regionName(scn, targetId);
    var stats = game.stats;
    var battleTag = '【战法：' + tactic.name + '】';
    var growthNote = result.heroGrowth ? ' ' + result.heroGrowth + '。' : '';
    var woundNote = result.heroWound ? ' ' + result.heroWound : '';

    if (fid === game.playerId) {
      stats.unitsLost += result.atkLost;
      stats.unitsKilled += result.defLost;
      if (win) {
        stats.battlesWon += 1;
        stats.captured += 1;
        log(game, 'win', '我军自 ' + srcName + ' 进攻 ' + tgtName + '，击溃' + defName + '（歼敌 ' + result.defLost + '，折损 ' + result.atkLost + '）' + battleTag + '，占领 ' + tgtName + '。' + result.heroRetreat + growthNote + woundNote + (spentAssaultBonus ? ' 绝学攻势已消耗。' : ''));
      } else {
        stats.battlesLost += 1;
        log(game, 'loss', '我军自 ' + srcName + ' 进攻 ' + tgtName + ' 失利（折损 ' + result.atkLost + '，敌军折损 ' + result.defLost + '）' + battleTag + '，残部退回 ' + srcName + '。' + growthNote + woundNote + (spentAssaultBonus ? ' 绝学攻势已消耗。' : ''));
      }
    } else if (prevOwner === game.playerId) {
      stats.unitsLost += result.defLost;
      stats.unitsKilled += result.atkLost;
      if (!win) {
        stats.battlesWon += 1;
        log(game, 'win', attName + ' 进攻 ' + tgtName + '，被我军击退（歼敌 ' + result.atkLost + '，我军折损 ' + result.defLost + '）' + battleTag + '。' + growthNote);
      } else {
        stats.battlesLost += 1;
        stats.regionsLost += 1;
        log(game, 'loss', attName + ' 攻陷 ' + tgtName + '（我军折损 ' + result.defLost + '，敌军折损 ' + result.atkLost + '）' + battleTag + '。' + result.heroRetreat);
      }
    } else if (win) {
      log(game, 'ai', attName + ' 攻占 ' + tgtName + '（原属 ' + defName + '）' + battleTag + '。');
    }

    return result;
  }

  function checkImmediateEnd(game) {
    if (game.gameOver) return true;
    var scn = game._scn;
    var playerSt = game.factions[game.playerId];
    if (playerSt.eliminated || ownedRegionIds(game, game.playerId).length === 0) {
      finishGame(game, 'eliminated', null);
      return true;
    }
    var need = Math.ceil(scn.regions.length * 0.7);
    for (var i = 0; i < scn.factions.length; i++) {
      var fid = scn.factions[i].id;
      if (ownedRegionIds(game, fid).length >= need) {
        finishGame(game, 'unified', fid);
        return true;
      }
    }
    return false;
  }

  function finishGame(game, reason, winnerId) {
    if (game.gameOver) return;
    var scn = game._scn;
    var totalVp = scn.regions.reduce(function (sum, r) { return sum + r.vp; }, 0);
    var standings = scn.factions.map(function (f) {
      var st = game.factions[f.id];
      var owned = ownedRegionIds(game, f.id);
      var vp = 0;
      var units = 0;
      owned.forEach(function (rid) {
        vp += regionDef(scn, rid).vp;
        units += totalUnits(game.regions[rid].units);
      });
      return {
        id: f.id,
        name: f.name,
        color: f.color,
        leader: f.leader,
        eliminated: st.eliminated,
        regions: owned.length,
        vp: vp,
        units: units,
        industry: calcIncome(game, f.id).ic,
        score: vp * 100 + units * 8 + Math.round(st.res.ic)
      };
    }).sort(function (a, b) {
      return b.score - a.score || b.vp - a.vp || b.regions - a.regions;
    });

    var me = standings.find(function (s) { return s.id === game.playerId; });
    var share = me.vp / Math.max(1, totalVp);
    var rank;
    if (reason === 'unified' && winnerId === game.playerId) rank = 'S';
    else if (share >= 0.66) rank = 'S';
    else if (share >= 0.42) rank = 'A';
    else if (share >= 0.23) rank = 'B';
    else rank = 'C';

    var leader = standings[0];
    var base = RANKS[rank];
    var subtitle = base.line;
    if (reason === 'unified' && winnerId !== game.playerId) {
      subtitle = factionName(scn, winnerId) + ' 抢先统合天下，你的名字被写进了别人的开国功臣表。' + base.line;
    } else if (reason === 'eliminated') {
      subtitle = '你的势力已全军覆没，只剩江湖上还在传你的名字。' + base.line;
    } else if (reason === 'time') {
      if (leader.id === game.playerId) subtitle = '二十四个月转瞬即逝，终局盘点时你略占上风，但天下仍未定。' + base.line;
      else subtitle = '二十四个月转瞬即逝，' + leader.name + ' 在终局盘点中拔得头筹。' + base.line;
    }

    game.gameOver = {
      reason: reason,
      winnerId: winnerId || null,
      leaderId: leader.id,
      standings: standings,
      me: me,
      totalVp: totalVp,
      share: share,
      rank: rank,
      title: base.title,
      subtitle: subtitle
    };
    log(game, 'event', '战局落幕：' + (reason === 'unified' ? factionName(scn, winnerId) + ' 统合天下。' : reason === 'eliminated' ? '我方势力覆灭。' : '二十四个月期满，终局盘点。'));
  }

  function collectIncome(game) {
    var scn = game._scn;
    var playerIncome = null;
    scn.factions.forEach(function (f) {
      var st = game.factions[f.id];
      if (st.eliminated) return;
      var inc = calcIncome(game, f.id);
      var shortages = [];
      st.res.ic += inc.ic;
      st.res.pp += inc.pp;
      st.res.mp += inc.mp;
      st.res.qi += inc.qi;
      var foodBefore = st.res.food || 0;
      var payBefore = st.res.pay || 0;
      var foodNet = inc.food - inc.upkeepFood;
      var payNet = inc.pay - inc.upkeepPay;
      st.res.food = Math.max(0, foodBefore + foodNet);
      st.res.pay = Math.max(0, payBefore + payNet);
      st.state.corruption = clamp(st.state.corruption + 1, 0, 100);
      var foodShort = foodBefore + inc.food < inc.upkeepFood;
      var payShort = payBefore + inc.pay < inc.upkeepPay;
      if (foodShort) {
        st.state.morale = clamp(st.state.morale - 4, 0, 100);
        shortages.push('粮草不济，民心 -4');
      }
      if (payShort) {
        st.state.morale = clamp(st.state.morale - 3, 0, 100);
        st.state.corruption = clamp(st.state.corruption + 2, 0, 100);
        shortages.push('军饷短缺，民心 -3、腐败 +2');
      }
      if (st.state.corruption >= 55) {
        st.state.legitimacy = clamp(st.state.legitimacy - 1, 0, 100);
      }
      if (st.state.morale <= 30) {
        st.state.legitimacy = clamp(st.state.legitimacy - 1, 0, 100);
      }
      inc.foodNet = foodNet;
      inc.payNet = payNet;
      inc.shortages = shortages;
      if (f.id === game.playerId) playerIncome = inc;
      advanceFocus(game, f.id);
      if (f.id !== game.playerId) autoPickFocus(game, f.id);
    });
    return playerIncome || {
      ic: 0, mp: 0, qi: 0, pp: 0, food: 0, pay: 0,
      upkeepFood: 0, upkeepPay: 0, foodNet: 0, payNet: 0, shortages: []
    };
  }

  function triggerEventIfAny(game) {
    var scn = game._scn;
    var used = game.usedEvents;
    while (game.scheduledEvents.length) {
      var dueIndex = -1;
      for (var s = 0; s < game.scheduledEvents.length; s++) {
        if (game.scheduledEvents[s].turn <= game.turn) {
          dueIndex = s;
          break;
        }
      }
      if (dueIndex === -1) break;
      var scheduled = game.scheduledEvents.splice(dueIndex, 1)[0];
      if (!scheduled || used.indexOf(scheduled.id) !== -1) continue;
      var chainEvent = scn.events.find(function (e) { return e.id === scheduled.id; });
      if (!chainEvent) continue;
      used.push(chainEvent.id);
      game.activeEvent = chainEvent;
      game.pendingAI = true;
      return true;
    }
    var fixed = scn.events.find(function (e) {
      return !e.chain && e.turn === game.turn && used.indexOf(e.id) === -1;
    });
    if (fixed) {
      game.usedEvents.push(fixed.id);
      game.activeEvent = fixed;
      game.pendingAI = true;
      return true;
    }
    if (RANDOM_EVENT_TURNS.indexOf(game.turn) !== -1) {
      var pool = scn.events.filter(function (e) {
        return e.random && !e.chain && used.indexOf(e.id) === -1;
      });
      if (pool.length) {
        var pick = pool[Math.floor(Math.random() * pool.length)];
        game.usedEvents.push(pick.id);
        game.activeEvent = pick;
        game.pendingAI = true;
        return true;
      }
    }
    return false;
  }

  function resolveEvent(optionIndex) {
    if (!G || !G.activeEvent) return;
    var ev = G.activeEvent;
    var opt = ev.options[optionIndex];
    if (!opt) return;
    var parts = applyEffects(G, G.playerId, opt.effects);
    var shift = opt.historyShift || 0;
    if (shift) {
      G.stats.historyShift += shift;
      parts.push('历史改写度 ' + signed(shift));
    }
    if (opt.next && G.usedEvents.indexOf(opt.next) === -1) {
      var alreadyScheduled = G.scheduledEvents.some(function (item) { return item.id === opt.next; });
      if (!alreadyScheduled) {
        G.scheduledEvents.push({ id: opt.next, turn: G.turn + (opt.nextDelay || 1) });
      }
    }
    G.stats.events += 1;
    log(G, 'event', '【' + ev.title + '】' + opt.result + (parts.length ? '（' + parts.join('，') + '）' : ''));
    G.activeEvent = null;
    if (G.pendingAI) {
      G.pendingAI = false;
      runAIPhase(G);
      afterAIPhase(G);
    }
    render();
  }

  function advanceTurn() {
    if (!G || G.gameOver || G.activeEvent || ui.battle || ui.move) return;
    if (G.turn >= G.maxTurns) {
      finishGame(G, 'time', null);
      render();
      return;
    }
    G.turn += 1;
    var inc = collectIncome(G);
    log(G, 'sys', dateLabel(G) + '月入：工业 +' + inc.ic + '、人力 +' + inc.mp + '、灵气 +' + inc.qi + '、政治点 +' + inc.pp +
      '、粮草 ' + signed(inc.foodNet) + '（维护 ' + inc.upkeepFood + '）、军饷 ' + signed(inc.payNet) + '（维护 ' + inc.upkeepPay + '）。');
    if (inc.shortages && inc.shortages.length) log(G, 'loss', '月度结算：' + inc.shortages.join('；') + '。');
    if (!triggerEventIfAny(G)) {
      runAIPhase(G);
      afterAIPhase(G);
    }
    render();
  }

  function afterAIPhase(game) {
    if (game.gameOver) return;
    Object.keys(game.heroes).forEach(function (hid) {
      var h = game.heroes[hid];
      if (!h) return;
      if (h.cooldown > 0) h.cooldown -= 1;
      if (h.wounded > 0) h.wounded -= 1;
    });
    Object.keys(game.regions).forEach(function (rid) {
      var reg = game.regions[rid];
      if (!reg) return;
      if (reg.railDisabled > 0) reg.railDisabled -= 1;
      if (reg.guardTurns > 0) {
        reg.guardTurns -= 1;
        if (reg.guardTurns <= 0) {
          reg.guardTurns = 0;
          reg.guardBonus = 0;
        }
      }
    });
    Object.keys(game.factions).forEach(function (fid) {
      var st = game.factions[fid];
      if (!st || !st.diplomacy) return;
      Object.keys(st.diplomacy).forEach(function (otherId) {
        var rel = st.diplomacy[otherId];
        if (rel && rel.truce > 0) rel.truce -= 1;
      });
    });
    if (ui.selectedRegion && game.regions[ui.selectedRegion] && game.regions[ui.selectedRegion].owner !== game.playerId) {
      var pref = preferredOwnedRegion(game, game.playerId);
      if (pref) ui.selectedRegion = pref;
    }
    checkImmediateEnd(game);
  }

  function runAIPhase(game) {
    var scn = game._scn;
    var ais = scn.factions.filter(function (f) { return f.id !== game.playerId; });
    for (var i = 0; i < ais.length; i++) {
      if (game.gameOver) break;
      var fid = ais[i].id;
      if (game.factions[fid].eliminated) continue;
      autoPickFocus(game, fid);
      aiAssignHeroes(game, fid);
      aiRecruit(game, fid);
      aiUseHeroSkills(game, fid);
      aiAttack(game, fid);
    }
  }

  function aiAssignHeroes(game, fid) {
    var scn = game._scn;
    var fdef = factionById(scn, fid);
    if (!fdef) return;
    var owned = ownedRegionIds(game, fid);
    owned.sort(function (a, b) {
      var fa = neighbors(scn, a).filter(function (n) { return game.regions[n].owner !== fid; }).length ? 100 : 0;
      var fb = neighbors(scn, b).filter(function (n) { return game.regions[n].owner !== fid; }).length ? 100 : 0;
      return (fb + totalUnits(game.regions[b].units)) - (fa + totalUnits(game.regions[a].units));
    });
    (fdef.heroes || []).forEach(function (hdef, index) {
      var h = game.heroes[hdef.id];
      if (!h || !h.alive) return;
      h.assigned = owned[index] || null;
    });
  }

  function aiChooseUnit(game, fid) {
    var st = game.factions[fid];
    var res = st.res;
    if (res.qi >= 2 && res.ic >= UNITS.mystic.cost.ic && res.mp >= UNITS.mystic.cost.mp && Math.random() < 0.55) {
      return 'mystic';
    }
    if (res.ic >= UNITS.elite.cost.ic && res.mp >= UNITS.elite.cost.mp && Math.random() < 0.7) {
      return 'elite';
    }
    if (canAfford(res, UNITS.main.cost)) return 'main';
    if (canAfford(res, UNITS.mystic.cost)) return 'mystic';
    if (canAfford(res, UNITS.elite.cost)) return 'elite';
    return null;
  }

  function totalFactionUnits(game, fid) {
    var total = 0;
    ownedRegionIds(game, fid).forEach(function (rid) {
      total += totalUnits(game.regions[rid].units);
    });
    return total;
  }

  function aiRecruit(game, fid) {
    var scn = game._scn;
    var st = game.factions[fid];
    if (totalFactionUnits(game, fid) >= 34) return;
    var owned = ownedRegionIds(game, fid);
    var frontier = owned.filter(function (rid) {
      return neighbors(scn, rid).some(function (nid) { return game.regions[nid].owner !== fid; });
    });
    if (!frontier.length) frontier = owned;
    if (!frontier.length) return;
    frontier.sort(function (a, b) {
      return totalUnits(game.regions[b].units) - totalUnits(game.regions[a].units);
    });
    for (var n = 0; n < 2; n++) {
      var pick = aiChooseUnit(game, fid);
      if (!pick) break;
      payCost(st.res, UNITS[pick].cost);
      game.regions[frontier[0]].units[pick] += 1;
    }
  }

  function aiAttack(game, fid) {
    var scn = game._scn;
    for (var round = 0; round < 3; round++) {
      if (game.gameOver) break;
      var sources = ownedRegionIds(game, fid).filter(function (rid) {
        return totalUnits(game.regions[rid].units) > 0;
      });
      var best = null;
      sources.forEach(function (srcId) {
        neighbors(scn, srcId).forEach(function (targetId) {
          if (game.regions[targetId].owner === fid) return;
          if (isDiplomacySafe(game, fid, game.regions[targetId].owner)) return;
          var odds = battleOdds(game, fid, srcId, targetId);
          var threshold = game.regions[targetId].owner === 'neutral' ? 0.56 : 0.61;
          if (odds.p < threshold) return;
          if (!best || odds.p > best.odds.p) {
            best = { sourceId: srcId, targetId: targetId, odds: odds };
          }
        });
      });
      if (!best) break;
      resolveBattle(game, fid, best.sourceId, best.targetId);
      if (checkImmediateEnd(game)) break;
    }
  }

  function recruitUnit(typeId) {
    if (!G || G.gameOver || G.activeEvent) return;
    var scn = G._scn;
    var st = G.factions[G.playerId];
    var cost = UNITS[typeId].cost;
    var destId = playerDeployRegion();
    if (!destId) {
      showToast('已无可部署的地块。');
      return;
    }
    if (!canAfford(st.res, cost)) {
      showToast('资源不足，无法征召' + scn.units[typeId].name + '。');
      return;
    }
    payCost(st.res, cost);
    G.regions[destId].units[typeId] += 1;
    var costParts = [];
    Object.keys(cost).forEach(function (key) {
      if (!cost[key]) return;
      costParts.push((RES_META[key] ? RES_META[key].label : key) + ' -' + cost[key]);
    });
    log(G, 'sys', '在 ' + regionName(scn, destId) + ' 征召 ' + scn.units[typeId].name + ' ×1（' + costParts.join('，') + '）。');
    showToast(scn.units[typeId].name + ' 已部署至 ' + regionName(scn, destId));
    render();
  }

  function buildFort(regionId) {
    if (!G || G.gameOver || G.activeEvent || ui.battle || ui.move) return;
    var scn = G._scn;
    var reg = G.regions[regionId];
    if (!reg || reg.owner !== G.playerId) {
      showToast('只能在本方地块修筑工事。');
      return;
    }
    if ((reg.fort || 0) >= 3) {
      showToast('该地块工事已达最高等级。');
      return;
    }
    var cost = fortCost(G, regionId);
    if (!canAfford(G.factions[G.playerId].res, cost)) {
      showToast('修筑工事需要工业 ' + cost.ic + '、人力 ' + cost.mp + '。');
      return;
    }
    payCost(G.factions[G.playerId].res, cost);
    reg.fort = (reg.fort || 0) + 1;
    log(G, 'sys', regionName(scn, regionId) + ' 修筑工事至 Lv.' + reg.fort + '（工业 -' + cost.ic + '，人力 -' + cost.mp + '），本地防御 +' + (reg.fort * 12) + '%。');
    showToast(regionName(scn, regionId) + ' 工事升至 Lv.' + reg.fort);
    render();
  }

  function castHeroSkill(heroId) {
    if (!G || G.gameOver || G.activeEvent || ui.battle || ui.move) return;
    var info = heroSkillInspect(G, G.playerId, heroId);
    if (!info.ok) {
      showToast(info.reason || '绝学暂不可用。');
      return;
    }
    if (executeHeroSkill(G, G.playerId, heroId, false)) render();
  }

  function playerDeployRegion() {
    if (!G) return null;
    if (ui.selectedRegion && G.regions[ui.selectedRegion] && G.regions[ui.selectedRegion].owner === G.playerId) {
      return ui.selectedRegion;
    }
    return preferredOwnedRegion(G, G.playerId);
  }

  /* ============================================================
     Setup screen rendering
     ============================================================ */

  function hexPoints(cx, cy, r) {
    var pts = [];
    for (var i = 0; i < 6; i++) {
      var ang = Math.PI / 180 * (-90 + 60 * i);
      pts.push((cx + r * Math.cos(ang)).toFixed(1) + ',' + (cy + r * Math.sin(ang)).toFixed(1));
    }
    return pts.join(' ');
  }

  function heroAtVisual(game, scn, regionId, owner) {
    if (!game || owner === 'neutral') return null;
    var ids = Object.keys(game.heroes);
    for (var i = 0; i < ids.length; i++) {
      var h = game.heroes[ids[i]];
      if (h.alive && h.factionId === owner && h.assigned === regionId) {
        return heroDef(scn, ids[i]);
      }
    }
    return null;
  }

  function buildMapSvg(scn, state, opts) {
    opts = opts || {};
    var interactive = !!opts.interactive;
    var hl = opts.highlights || { attackable: [], moveable: [], heroTargets: [] };
    var selected = opts.selected || null;
    var parts = [];
    var fmap = {};
    scn.factions.forEach(function (f) { fmap[f.id] = f; });
    var rmap = {};
    scn.regions.forEach(function (r) { rmap[r.id] = r; });

    parts.push('<svg class="war-map ' + (interactive ? 'interactive' : '') + '" viewBox="0 0 600 492" ' + (interactive ? 'role="group" aria-label="战局地图"' : 'role="img" aria-label="' + scn.name + '形势图"') + '>');
    scn.edges.forEach(function (e) {
      var a = rmap[e[0]];
      var b = rmap[e[1]];
      parts.push('<line class="edge" x1="' + a.x + '" y1="' + a.y + '" x2="' + b.x + '" y2="' + b.y + '"></line>');
    });

    scn.regions.forEach(function (r) {
      var owner = interactive ? state.regions[r.id].owner : r.owner;
      var units = interactive ? state.regions[r.id].units : r.units;
      var color = owner === 'neutral' ? '#7b8794' : fmap[owner].color;
      var cls = ['node'];
      if (interactive) {
        cls.push('interactive');
        if (owner === opts.playerId) cls.push('own');
        if (selected === r.id) cls.push('selected');
        if (hl.attackable.indexOf(r.id) !== -1) cls.push('attackable');
        if (hl.moveable.indexOf(r.id) !== -1) cls.push('moveable');
        if (hl.heroTargets.indexOf(r.id) !== -1) cls.push('hero-target');
      } else if (opts.previewFaction && owner === opts.previewFaction) {
        cls.push('preview-own');
      }
      var label = r.name + '，' + (owner === 'neutral' ? '中立守军' : fmap[owner].name) + '，驻军 ' + totalUnits(units) + ' 个编制';
      parts.push('<g class="' + cls.join(' ') + '" data-region="' + r.id + '"' + (interactive ? ' tabindex="0" role="button"' : '') + ' aria-label="' + label + '">');
      parts.push('<polygon class="node-bg" points="' + hexPoints(r.x, r.y, 31) + '" fill="' + color + '" fill-opacity="' + (owner === 'neutral' ? '0.08' : '0.16') + '" stroke="' + color + '"></polygon>');
      parts.push('<text class="node-name" x="' + r.x + '" y="' + (r.y + 1) + '">' + r.name + '</text>');
      parts.push('<text class="node-yield" x="' + r.x + '" y="' + (r.y + 15) + '">工' + r.yield.ic + ' 人' + r.yield.mp + ' 灵' + r.yield.qi + '</text>');

      if (interactive) {
        var hero = heroAtVisual(state, scn, r.id, owner);
        if (hero) {
          var hx = r.x + 23;
          var hy = r.y - 24;
          parts.push('<g class="hero-mark"><rect class="hero-mark-bg" x="' + (hx - 7) + '" y="' + (hy - 7) + '" width="14" height="14" rx="2" transform="rotate(45 ' + hx + ' ' + hy + ')"></rect><text class="hero-mark-text" x="' + hx + '" y="' + (hy + 3.3) + '">武</text></g>');
        }
      }

      var chipTypes = TYPES.filter(function (t) { return units && units[t] > 0; });
      if (chipTypes.length) {
        var chipW = 25;
        var gap = 2;
        var totalW = chipTypes.length * chipW + (chipTypes.length - 1) * gap;
        var startX = r.x - totalW / 2;
        var chipY = r.y + 35;
        chipTypes.forEach(function (t, index) {
          var x = startX + index * (chipW + gap);
          parts.push('<g class="unit-chip"><rect class="chip-bg" x="' + x.toFixed(1) + '" y="' + chipY + '" width="' + chipW + '" height="14" rx="3"></rect><text class="chip-text" x="' + (x + chipW / 2).toFixed(1) + '" y="' + (chipY + 10.3) + '" fill="' + UNIT_COLORS[t] + '">' + scn.units[t].short + (units[t] || 0) + '</text></g>');
        });
      } else {
        parts.push('<text class="node-yield" x="' + r.x + '" y="' + (r.y + 45) + '" style="font-size:9px">无驻军</text>');
      }
      parts.push('</g>');
    });
    parts.push('</svg>');
    return parts.join('');
  }

  function renderSetup() {
    var scn = getScenario(ui.setupScenarioId);
    if (!factionById(scn, ui.setupFactionId)) ui.setupFactionId = scn.factions[0].id;
    var faction = factionById(scn, ui.setupFactionId);
    var eraTabs = DATA.scenarios.map(function (s) {
      return '<button type="button" class="era-tab ' + (s.id === scn.id ? 'active' : '') + '" data-era="' + s.id + '" role="tab" aria-selected="' + (s.id === scn.id) + '">' + s.name + '</button>';
    }).join('');

    var factionCards = scn.factions.map(function (f) {
      var heroText = (f.heroes || []).map(function (h) { return h.name + '（' + h.realm + '）'; }).join(' · ');
      var selected = f.id === faction.id;
      return '<button type="button" class="faction-card ' + (selected ? 'selected' : '') + '" data-faction="' + f.id + '" style="--fc:' + f.color + '" aria-pressed="' + selected + '">' +
        '<div class="fc-top"><span class="fc-name">' + f.name + '</span><span class="fc-check">✓</span></div>' +
        '<div class="fc-leader">领袖：' + f.leader + '</div>' +
        '<span class="fc-bonus">' + f.bonus + '</span>' +
        '<p class="fc-blurb">' + f.blurb + '</p>' +
        '<p class="fc-heroes">坐镇高手：' + heroText + '</p>' +
        '</button>';
    }).join('');

    var highlights = scn.highlights.map(function (h) {
      return '<li class="highlight-item">' + h + '</li>';
    }).join('');

    var legend = scn.factions.map(function (f) {
      return '<span class="legend-item"><span class="legend-dot" style="--c:' + f.color + '"></span>' + f.name + '</span>';
    }).join('') + '<span class="legend-item"><span class="legend-dot" style="--c:#7b8794"></span>中立守军</span>';

    var previewSvg = buildMapSvg(scn, null, { previewFaction: faction.id });
    var screen = $('screen-setup');
    screen.innerHTML =
      '<div class="setup-wrap">' +
        '<header class="setup-header">' +
          '<div class="brand">' +
            '<div class="seal">史</div>' +
            '<div>' +
              '<p class="brand-kicker">真实历史 × 武道宗师 × 玄幻插入</p>' +
              '<h1 class="brand-title">史册之外 · 高武大战略</h1>' +
              '<p class="brand-sub">选一个时代，执掌一方势力，在二十四个月里改写史书。</p>' +
            '</div>' +
          '</div>' +
          '<p class="setup-header-note">枪炮与剑光同席，国策与龙脉并行。每一个选择，都会写进另一本史书。</p>' +
        '</header>' +
        '<div class="setup-grid">' +
          '<div class="setup-left">' +
            '<div class="section-label">选择剧本</div>' +
            '<div class="era-tabs" role="tablist">' + eraTabs + '</div>' +
            '<div class="era-brief">' +
              '<div class="era-title-row"><h2 class="era-name">' + scn.name + '</h2><span class="era-subtitle">' + scn.subtitle + '</span></div>' +
              '<p class="era-intro">' + scn.intro + '</p>' +
              '<ul class="highlights">' + highlights + '</ul>' +
            '</div>' +
            '<div class="section-label">选择势力</div>' +
            '<div class="faction-grid">' + factionCards + '</div>' +
            '<div class="setup-footer">' +
              '<button type="button" class="btn btn-primary btn-lg" id="btn-start">' + icon('swords', 'icon-lg') + '以 ' + faction.name + ' 开局</button>' +
              (deferredInstallPrompt ? '<button type="button" class="btn" id="btn-install-app">' + icon('download', 'icon-sm') + '安装此应用</button>' : '') +
              '<span class="setup-meta">共 <strong>24 回合</strong> · 一局约 <strong>10 分钟</strong> · 可随时重开</span>' +
            '</div>' +
          '</div>' +
          '<aside class="setup-right">' +
            '<div class="map-frame">' +
              '<div class="map-frame-head"><h2 class="map-frame-title">' + icon('map') + scn.name + ' · 势力态势图</h2><span class="map-frame-note">' + faction.name + ' 已高亮</span></div>' +
              previewSvg +
              '<div class="map-legend">' + legend + '</div>' +
            '</div>' +
          '</aside>' +
        '</div>' +
      '</div>';

    qsa('.era-tab', screen).forEach(function (btn) {
      btn.onclick = function () {
        ui.setupScenarioId = btn.getAttribute('data-era');
        var nextScn = getScenario(ui.setupScenarioId);
        ui.setupFactionId = nextScn.factions[0].id;
        render();
      };
    });
    qsa('.faction-card', screen).forEach(function (btn) {
      btn.onclick = function () {
        ui.setupFactionId = btn.getAttribute('data-faction');
        render();
      };
    });
    var startBtn = $('btn-start');
    if (startBtn) {
      startBtn.onclick = function () {
        G = initGame(ui.setupScenarioId, ui.setupFactionId);
        ui.screen = 'game';
        ui.tab = 'focus';
        ui.selectedRegion = preferredOwnedRegion(G, G.playerId);
        ui.targetHeroId = null;
        ui.battle = null;
        ui.move = null;
        ui.modal = null;
        render();
      };
    }
    var installBtn = $('btn-install-app');
    if (installBtn) {
      installBtn.onclick = function () {
        if (!deferredInstallPrompt) return;
        var promptEvent = deferredInstallPrompt;
        deferredInstallPrompt = null;
        promptEvent.prompt();
        promptEvent.userChoice.then(function () {
          if (ui.screen === 'setup') renderSetup();
        });
      };
    }
  }

  /* ============================================================
     Game screen rendering
     ============================================================ */

  function computeHighlights(game) {
    var scn = game._scn;
    var out = { attackable: [], moveable: [], heroTargets: [] };
    if (!game || game.gameOver) return out;
    if (ui.targetHeroId) {
      out.heroTargets = ownedRegionIds(game, game.playerId);
      return out;
    }
    var selectedId = ui.selectedRegion;
    if (!selectedId || !game.regions[selectedId]) return out;
    var selected = game.regions[selectedId];
    if (selected.owner !== game.playerId || totalUnits(selected.units) === 0) return out;
    neighbors(scn, selectedId).forEach(function (nid) {
      var target = game.regions[nid];
      if (target.owner === game.playerId) out.moveable.push(nid);
      else if (!isDiplomacySafe(game, game.playerId, target.owner)) out.attackable.push(nid);
    });
    return out;
  }

  function resourceChipHtml(key, value, income) {
    var meta = RES_META[key];
    return '<div class="resource-chip" title="' + meta.label + '：每月收入 +' + income + '">' +
      '<span class="rc-icon" style="--rc:' + meta.color + '">' + icon(meta.icon) + '</span>' +
      '<span class="rc-text"><span class="rc-label">' + meta.label + '</span><span class="rc-value">' + value + '<span class="rc-income">+' + income + '</span></span></span>' +
      '</div>';
  }

  function unitBadgeHtml(scn, type, count) {
    return '<span class="unit-badge"><span class="ub-dot" style="--uc:' + UNIT_COLORS[type] + '"></span><span class="ub-text">' + scn.units[type].name + ' <strong>×' + count + '</strong></span></span>';
  }

  function renderGame() {
    var scn = G._scn;
    var st = G.factions[G.playerId];
    var playerFaction = factionById(scn, G.playerId);
    var income = calcIncome(G, G.playerId);
    var hl = computeHighlights(G);
    var selectedId = ui.selectedRegion;
    var selectedRegion = selectedId && G.regions[selectedId] ? G.regions[selectedId] : null;
    var selectedDef = selectedId ? regionDef(scn, selectedId) : null;
    var pct = Math.round((G.turn / G.maxTurns) * 100);

    var topbar =
      '<div class="topbar"><div class="topbar-inner">' +
        '<div class="brand-small">' +
          '<div class="seal-small">' + scn.seal.charAt(0) + '</div>' +
          '<div class="run-info">' +
            '<span class="run-title">' + scn.name + ' · ' + playerFaction.name + '</span>' +
            '<span class="run-date">' + dateLabel(G) + '</span>' +
            '<div class="turn-meter"><div class="turn-meter-fill" style="width:' + pct + '%"></div></div>' +
            '<span class="turn-label">第 ' + G.turn + ' / ' + G.maxTurns + ' 回合</span>' +
          '</div>' +
        '</div>' +
        '<div class="resource-bar">' +
          resourceChipHtml('ic', st.res.ic, income.ic) +
          resourceChipHtml('pp', st.res.pp, income.pp) +
          resourceChipHtml('mp', st.res.mp, income.mp) +
          resourceChipHtml('qi', st.res.qi, income.qi) +
        '</div>' +
        '<div class="top-actions">' +
          '<button type="button" class="btn btn-primary" id="btn-endturn">' + icon('play') + (G.turn >= G.maxTurns ? '结束战局' : '推进一月') + '</button>' +
          '<button type="button" class="btn btn-icon btn-ghost" id="btn-help" title="军令须知" aria-label="军令须知">' + icon('help') + '</button>' +
          '<button type="button" class="btn btn-icon btn-ghost" id="btn-menu" title="战局菜单" aria-label="战局菜单">' + icon('refresh') + '</button>' +
        '</div>' +
      '</div></div>';

    var mapBanner = '';
    if (ui.targetHeroId) {
      var hdef = heroDef(scn, ui.targetHeroId);
      mapBanner = '<span class="mode-banner">' + icon('target', 'icon-sm') + (hdef ? hdef.name : '武将') + ' 换防中：点击己方地块<button type="button" class="btn btn-sm btn-ghost" id="btn-cancel-target">取消</button></span>';
    } else if (selectedRegion && selectedRegion.owner === G.playerId) {
      mapBanner = '<span class="map-pill">已选 <strong>' + (selectedDef ? selectedDef.name : '') + '</strong></span>';
    } else if (selectedRegion) {
      mapBanner = '<span class="map-pill">查看 <strong>' + (selectedDef ? selectedDef.name : '') + '</strong></span>';
    }

    var mapSvg = buildMapSvg(scn, G, {
      interactive: true,
      playerId: G.playerId,
      selected: selectedId,
      highlights: hl
    });

    var legendInline =
      '<div class="map-legend-inline">' +
        '<span class="legend-item"><span class="legend-dot" style="--c:' + playerFaction.color + '"></span>己方</span>' +
        '<span class="legend-item"><span class="legend-dot" style="--c:#7b8794"></span>中立</span>' +
        '<span class="legend-item"><span class="legend-dot" style="--c:#e05a50"></span>可进攻</span>' +
        '<span class="legend-item"><span class="legend-dot" style="--c:#55a884"></span>可调动</span>' +
        '<span class="legend-item"><span class="legend-dot" style="--c:#d4a84b"></span>武将在驻</span>' +
      '</div>';

    var regionStrip = renderRegionStrip(scn, selectedRegion, selectedDef, hl);

    var logItems = G.log.slice(-60).reverse().map(function (item) {
      return '<div class="log-item"><span class="log-date">' + item.date + '</span><span class="log-' + item.type + '">' + item.text + '</span></div>';
    }).join('');

    var sideTabs = [
      { id: 'focus', label: '国策', icon: 'scroll' },
      { id: 'military', label: '军务', icon: 'swords' },
      { id: 'heroes', label: '武将', icon: 'sparkles' },
      { id: 'state', label: '内政', icon: 'crown' },
      { id: 'world', label: '天下', icon: 'landmark' }
    ].map(function (t) {
      var badge = '';
      if (t.id === 'heroes' && ui.targetHeroId) badge = '<span class="tab-count">!</span>';
      return '<button type="button" class="side-tab ' + (ui.tab === t.id ? 'active' : '') + '" data-tab="' + t.id + '">' + icon(t.icon, 'icon-sm') + t.label + badge + '</button>';
    }).join('');

    var sideBody = '';
    if (ui.tab === 'focus') sideBody = renderFocusTab(scn);
    else if (ui.tab === 'military') sideBody = renderMilitaryTab(scn);
    else if (ui.tab === 'heroes') sideBody = renderHeroesTab(scn);
    else if (ui.tab === 'state') sideBody = renderStateTab(scn);
    else sideBody = renderWorldTab(scn);

    var sideFoot = '<div class="side-foot"><span>' + (G.turn >= G.maxTurns ? '最后一回合，点击「结束战局」结算。' : '推进一月后，各势力将行动并结算收入。') + '</span></div>';

    var gameEl = $('screen-game');
    gameEl.innerHTML =
      topbar +
      '<div class="game-wrap">' +
        '<div class="main-col">' +
          '<section class="panel">' +
            '<div class="map-head">' +
              '<div class="panel-title">' + icon('map') + '天下舆图</div>' +
              '<div class="map-tools">' + mapBanner + '</div>' +
            '</div>' +
            '<div class="map-wrap">' + mapSvg + '</div>' +
            legendInline +
            regionStrip +
          '</section>' +
          '<section class="panel">' +
            '<div class="panel-head"><h2 class="panel-title">' + icon('scroll') + '战报</h2><span class="panel-sub">最新消息置顶</span></div>' +
            '<div class="log-list">' + (logItems || '<div class="log-item"><span class="log-date">—</span><span class="log-sys">暂无战报</span></div>') + '</div>' +
          '</section>' +
        '</div>' +
        '<aside class="side-col">' +
          '<div class="side-tabs">' + sideTabs + '</div>' +
          '<section class="panel">' +
            '<div class="side-body">' + sideBody + '</div>' +
            sideFoot +
          '</section>' +
        '</aside>' +
      '</div>';

    bindGameEvents(scn);
  }

  function renderRegionStrip(scn, reg, rdef, hl) {
    if (!reg || !rdef) {
      return '<div class="region-strip"><div class="rs-head"><span class="rs-name">未选择地块</span></div><p class="rs-hint">点击地图上的地块查看驻军、产出与相邻路线。</p></div>';
    }
    var owner = reg.owner;
    var ownerName = factionName(scn, owner);
    var ownerColor = factionColor(scn, owner);
    var heroModel = owner === 'neutral' ? null : heroModelAt(G, owner, reg.id, true);
    var hero = heroModel ? heroModel.def : null;
    var heroState = heroModel ? heroModel.state : null;
    var unitsHtml = TYPES.filter(function (t) { return reg.units[t] > 0; }).map(function (t) {
      return unitBadgeHtml(scn, t, reg.units[t]);
    }).join('');
    if (!unitsHtml) unitsHtml = '<span class="pill pill-muted">无驻军</span>';
    var supplied = owner === 'neutral' ? true : isRegionSupplied(G, owner, reg.id);
    var fortLevel = reg.fort || 0;
    var guardTurns = reg.guardTurns || 0;
    var guardBonus = guardTurns > 0 ? (reg.guardBonus || 0) : 0;
    var traitsHtml = (rdef.traits || []).map(function (traitId) {
      var meta = TRAIT_META[traitId];
      if (!meta) return '';
      return '<span class="trait-chip" title="' + meta.desc + '">' + meta.label + '</span>';
    }).join('');
    var statusBits = [];
    if (!supplied) {
      statusBits.push('<span class="supply-warning">' + (owner === G.playerId ? '补给中断' : '敌军补给中断') + ' · 攻守 -18%</span>');
    }
    statusBits.push('<span class="trait-chip fort-chip">工事 Lv.' + fortLevel + '/3 · 防御 +' + (fortLevel * 12) + '%</span>');
    if (reg.railDisabled > 0) {
      statusBits.push('<span class="trait-chip status-wound">铁路瘫痪 ' + reg.railDisabled + ' 月</span>');
    }
    if (guardBonus > 0) {
      statusBits.push('<span class="trait-chip guard-chip">临时守备 +' + Math.round(guardBonus * 100) + '%</span>');
    }
    if (heroState && heroState.wounded > 0) {
      statusBits.push('<span class="trait-chip status-wound">' + hero.name + ' 养伤 ' + heroState.wounded + ' 月</span>');
    } else if (heroState && heroState.cooldown > 0) {
      statusBits.push('<span class="trait-chip status-cooldown">' + hero.name + ' 绝学冷却 ' + heroState.cooldown + ' 月</span>');
    }
    var fortActionHtml = '';
    if (owner === G.playerId) {
      if (fortLevel < 3) {
        var fortPrice = fortCost(G, reg.id);
        var fortAffordable = canAfford(G.factions[G.playerId].res, fortPrice);
        fortActionHtml = '<button type="button" class="btn btn-sm btn-build-fort' + (fortAffordable ? '' : ' is-lack') + '" data-build-fort="' + reg.id + '">' +
          icon('shield', 'icon-sm') + '修筑工事 · 工' + fortPrice.ic + ' 人' + fortPrice.mp +
        '</button>';
      } else {
        fortActionHtml = '<span class="trait-chip fort-max">工事已满</span>';
      }
    }

    var hint = '';
    if (owner === G.playerId) {
      if (totalUnits(reg.units) === 0) {
        hint = '此地暂无驻军。可在「军务」页征召部队，部署到当前选中的地块。';
      } else {
        var names = hl.attackable.map(function (id) { return regionName(scn, id); });
        var moveNames = hl.moveable.map(function (id) { return regionName(scn, id); });
        if (names.length && moveNames.length) {
          hint = '可向 ' + names.join('、') + ' 发起进攻；点击相邻己方地块（' + moveNames.join('、') + '）可调动驻军。';
        } else if (names.length) {
          hint = '可向 ' + names.join('、') + ' 发起进攻。点击目标查看战况并确认出征。';
        } else if (moveNames.length) {
          hint = '周边暂无接壤敌情，可点击相邻己方地块（' + moveNames.join('、') + '）调动驻军。';
        } else {
          hint = '该地块目前没有接壤路线。';
        }
      }
    } else {
      var enemyRel = owner === 'neutral' ? null : diploState(G, G.playerId, owner);
      hint = enemyRel && (enemyRel.alliance || enemyRel.truce > 0)
        ? '这是' + ownerName + '的地块，当前受' + (enemyRel.alliance ? '同盟' : '互不侵犯条约') + '保护，不能进攻。'
        : '这是' + ownerName + '的地块。先选择相邻的己方地块，再点击此处发起进攻。';
    }

    return '<div class="region-strip">' +
      '<div class="rs-head">' +
        '<span class="rs-name">' + rdef.name + '</span>' +
        '<span class="pill" style="color:' + ownerColor + ';border-color:' + ownerColor + '66;background:' + ownerColor + '1a">' + ownerName + '</span>' +
        (hero ? '<span class="pill pill-gold">' + icon('sparkles', 'icon-sm') + hero.name + ' 驻防</span>' : '') +
      '</div>' +
      (traitsHtml ? '<div class="rs-traits">' + traitsHtml + '</div>' : '') +
      '<div class="rs-meta">' +
        '<span>地形 <strong>' + rdef.terrain + '</strong></span>' +
        '<span>防御 <strong>×' + rdef.def + '</strong></span>' +
        '<span>产出 <strong>工' + rdef.yield.ic + ' 人' + rdef.yield.mp + ' 灵' + rdef.yield.qi + '</strong></span>' +
        '<span>战略价值 <strong>' + rdef.vp + '</strong></span>' +
      '</div>' +
      '<div class="rs-status-row">' + statusBits.join('') + fortActionHtml + '</div>' +
      '<div class="rs-units">' + unitsHtml + '</div>' +
      '<p class="rs-hint">' + hint + '</p>' +
    '</div>';
  }

  function renderFocusTab(scn) {
    var st = G.factions[G.playerId];
    var active = st.focus.active;
    var activeDef = active ? focusDef(scn, active.id) : null;
    var activeHtml = '';
    if (active && activeDef) {
      var pct = Math.round((active.progress / active.turns) * 100);
      activeHtml =
        '<div class="focus-active">' +
          '<div class="fa-head"><span class="fa-name">' + activeDef.name + '</span><span class="fa-meta">' + active.progress + ' / ' + active.turns + ' 回合</span></div>' +
          '<div class="progress"><div class="progress-fill" style="width:' + pct + '%"></div></div>' +
          '<p class="focus-empty" style="margin-top:7px">' + activeDef.desc + '</p>' +
        '</div>';
    } else {
      activeHtml = '<div class="focus-active"><p class="focus-empty">尚未选定国策。点击下方可推进的国策开始积累，每次只能推进一项。</p></div>';
    }

    var branchHtml = ['industry', 'military', 'mystic'].map(function (branch) {
      var meta = BRANCH_META[branch];
      var items = scn.focuses.filter(function (f) { return f.branch === branch; }).map(function (f) {
        var routeLock = focusRouteLock(G, G.playerId, f);
        var stateClass;
        if (st.focus.completed.indexOf(f.id) !== -1) stateClass = 'completed';
        else if (active && active.id === f.id) stateClass = 'active';
        else if (canStartFocus(G, G.playerId, f)) stateClass = 'available';
        else stateClass = 'locked';
        var effects = describeEffects(scn, f.effects).map(function (e) {
          return '<span class="effect-chip">' + e + '</span>';
        }).join('');
        var stateText = routeLock ? '锁' : (stateClass === 'completed' ? '✓' : (stateClass === 'active' ? icon('play', 'icon-sm') : ''));
        var turnsText = routeLock ? '路线已定' : (stateClass === 'active' ? (active.progress + ' / ' + f.turns + ' 回合') : (f.turns + ' 回合'));
        var lockNote = routeLock ? '<div class="fi-lock-note">路线已定：已选「' + routeLock.name + '」，此分支后续锁定。</div>' : '';
        return '<button type="button" class="focus-item ' + stateClass + '" data-focus="' + f.id + '"' + (stateClass === 'available' ? '' : ' disabled') + '>' +
          '<div class="fi-head"><span class="fi-state">' + stateText + '</span><span class="fi-name">' + f.name + '</span><span class="fi-turns">' + turnsText + '</span></div>' +
          '<div class="fi-desc">' + f.desc + '</div>' +
          lockNote +
          '<div class="fi-effects">' + effects + '</div>' +
        '</button>';
      }).join('');
      return '<div class="focus-branch branch-' + branch + '">' +
        '<div class="branch-head"><span class="branch-tag">' + meta.tag + '</span><h3 class="branch-title">' + meta.title + '</h3></div>' +
        '<div class="focus-list">' + items + '</div>' +
      '</div>';
    }).join('');

    return activeHtml +
      '<p class="focus-rule">三条国策路线的三级战略互斥：选定任一路线的二级国策后，其余两条路线随即锁定。</p>' +
      branchHtml;
  }

  function renderMilitaryTab(scn) {
    var st = G.factions[G.playerId];
    var destId = playerDeployRegion();
    var destName = destId ? regionName(scn, destId) : '无可用地块';
    var cards = TYPES.map(function (type) {
      var base = UNITS[type];
      var meta = scn.units[type];
      var cost = base.cost;
      var affordable = canAfford(st.res, cost) && !!destId;
      var costChips = '';
      Object.keys(cost).forEach(function (key) {
        var amount = cost[key] || 0;
        if (!amount || !RES_META[key]) return;
        costChips += '<span class="cost-chip ' + ((st.res[key] || 0) < amount ? 'lack' : '') + '">' + icon(RES_META[key].icon, 'icon-sm') + amount + '</span>';
      });
      return '<div class="unit-card">' +
        '<div class="uc-icon" style="color:' + UNIT_COLORS[type] + '">' + icon(base.icon, 'icon-lg') + '</div>' +
        '<div class="uc-main">' +
          '<div class="uc-name-row"><span class="uc-name">' + meta.name + '</span><span class="uc-role">' + base.role + '</span></div>' +
          '<p class="uc-desc">' + meta.desc + '</p>' +
          '<div class="uc-stats"><span class="uc-stat">攻击 <strong>' + base.atk + '</strong></span><span class="uc-stat">防御 <strong>' + base.def + '</strong></span></div>' +
          '<div class="uc-bottom"><div class="uc-cost">' + costChips + '</div><button type="button" class="btn btn-gold btn-sm" data-recruit="' + type + '"' + (affordable ? '' : ' disabled') + '>' + icon('swords', 'icon-sm') + '征召</button></div>' +
        '</div>' +
      '</div>';
    }).join('');

    return '<div class="deploy-target"><span>征召部署至：<strong>' + destName + '</strong></span><span class="pill pill-muted">点击地图己方地块切换</span></div>' +
      cards +
      '<p class="focus-empty" style="margin-top:4px">全军共 ' + totalFactionUnits(G, G.playerId) + ' 个编制。进攻时，该地块的全部驻军都会出战。</p>';
  }

  function renderHeroesTab(scn) {
    var fdef = factionById(scn, G.playerId);
    var owned = preferredOwnedRegion(G, G.playerId);
    var cards = (fdef.heroes || []).map(function (hdef) {
      var h = G.heroes[hdef.id];
      if (!h || !h.alive) return '';
      var assignedName = h.assigned ? regionName(scn, h.assigned) : null;
      var targeting = ui.targetHeroId === hdef.id;
      var info = heroSkillInspect(G, G.playerId, hdef.id);
      var skill = hdef.skill;
      var skillType = skill ? (SKILL_TYPE_META[skill.type] || { label: skill.type || '绝学', color: '#d4a84b' }) : null;
      var skillCost = skill ? (skill.cost || {}) : {};
      var skillCostText = skillCost.qi ? '灵气 -' + skillCost.qi : '无消耗';
      var xpNeed = heroXpNeed(h.level);
      var xpPct = h.level >= 5 ? 100 : Math.min(100, Math.round((h.xp / xpNeed) * 100));
      var statusPills = '';
      if (h.wounded > 0) statusPills += '<span class="pill pill-red">养伤 ' + h.wounded + ' 月</span>';
      if (h.cooldown > 0) statusPills += '<span class="pill pill-muted">绝学冷却 ' + h.cooldown + ' 月</span>';
      var skillHtml = skill ? (
        '<div class="hero-skill">' +
          '<div class="hero-skill-head">' +
            '<span class="hero-skill-name">' + icon('sparkles', 'icon-sm') + skill.name + '</span>' +
            '<span class="skill-type" style="color:' + skillType.color + ';border-color:' + skillType.color + '66;background:' + skillType.color + '1a">' + skillType.label + '</span>' +
          '</div>' +
          '<p class="hero-skill-desc">' + skill.desc + '</p>' +
          '<div class="hero-skill-foot">' +
            '<span class="cost-chip">' + icon('sparkles', 'icon-sm') + skillCostText + '</span>' +
            '<button type="button" class="btn btn-sm btn-skill ' + (info.ok ? 'btn-gold' : '') + '" data-hero-skill="' + hdef.id + '"' + (info.ok ? '' : ' disabled') + '>' +
              (info.ok ? '施放绝学' : (info.reason || '暂不可用')) +
            '</button>' +
          '</div>' +
        '</div>'
      ) : '';
      return '<div class="hero-card" style="--fc:' + fdef.color + '">' +
        '<div class="hero-top">' +
          '<div class="hero-medallion">' + hdef.name.charAt(0) + '</div>' +
          '<div class="hero-id">' +
            '<div class="hero-name-line"><span class="hero-name">' + hdef.name + '</span><span class="hero-realm">' + hdef.realm + '</span><span class="hero-level">Lv.' + h.level + '</span></div>' +
            '<div class="hero-title">' + hdef.title + '</div>' +
          '</div>' +
        '</div>' +
        '<p class="hero-desc">' + hdef.desc + '</p>' +
        '<div class="hero-bonus-row"><span class="pill pill-red">攻 ' + signedPct(hdef.atk) + '</span><span class="pill pill-blue">守 ' + signedPct(hdef.def) + '</span>' + statusPills + '</div>' +
        '<div class="hero-xp">' +
          '<div class="hero-xp-head"><span>境界历练</span><span>' + (h.level >= 5 ? '已达最高境界' : h.xp + ' / ' + xpNeed + ' XP') + '</span></div>' +
          '<div class="progress hero-xp-bar"><div class="progress-fill" style="width:' + xpPct + '%"></div></div>' +
        '</div>' +
        skillHtml +
        '<div class="hero-assign-row">' +
          '<span class="hero-assigned">驻防：<strong>' + (assignedName || '未驻防') + '</strong></span>' +
          '<div class="hero-actions">' +
            '<button type="button" class="btn btn-sm ' + (targeting ? 'btn-gold' : '') + '" data-hero-assign="' + hdef.id + '">' + (targeting ? '取消换防' : (assignedName ? '换防' : '派往地块')) + '</button>' +
            (assignedName ? '<button type="button" class="btn btn-sm btn-ghost" data-hero-recall="' + hdef.id + '">召回</button>' : '') +
          '</div>' +
        '</div>' +
      '</div>';
    }).join('');
    return '<p class="focus-empty" style="margin-bottom:10px">宗师随驻防地块参战并积累历练，每提升一重境界，攻守加成再增 3%。绝学需消耗灵气，施放或战败负伤后会进入冷却与养伤；每位宗师同一时间只能驻防一处。</p>' + cards;
  }

  function relationLabel(relation) {
    if (relation.alliance) return '同盟';
    if (relation.truce > 0) return '互不侵犯 ' + relation.truce + ' 月';
    if (relation.relation >= 65) return '友好';
    if (relation.relation >= 45) return '可缔约';
    if (relation.relation >= 25) return '中立';
    return '敌视';
  }

  function renderDiploTargetBar(scn, targets, selectedId) {
    return '<div class="state-target-bar">' + targets.map(function (f) {
      return '<button type="button" class="state-target ' + (f.id === selectedId ? 'active' : '') + '" data-diplo-target="' + f.id + '">' +
        '<span class="standing-dot" style="--fc:' + f.color + '"></span>' + f.name +
      '</button>';
    }).join('') + '</div>';
  }

  function renderStateTab(scn) {
    var st = G.factions[G.playerId];
    var fdef = factionById(scn, G.playerId);
    var income = calcIncome(G, G.playerId);
    var view = ui.stateView || 'internal';
    var viewTabs = [
      { id: 'internal', label: '内政' },
      { id: 'diplomacy', label: '外交' },
      { id: 'spy', label: '密探' }
    ].map(function (item) {
      return '<button type="button" class="state-subtab ' + (view === item.id ? 'active' : '') + '" data-state-view="' + item.id + '">' + item.label + '</button>';
    }).join('');

    var statusCards =
      '<div class="state-grid">' +
        '<div class="state-metric"><span class="sm-label">民心</span><strong style="color:#79c9a7">' + st.state.morale + '</strong><div class="state-bar"><span style="width:' + st.state.morale + '%;background:#6fbf9c"></span></div><small>影响人力、工业与粮草</small></div>' +
        '<div class="state-metric"><span class="sm-label">腐败</span><strong style="color:#ea9188">' + st.state.corruption + '</strong><div class="state-bar"><span style="width:' + st.state.corruption + '%;background:#d9685d"></span></div><small>每月 +1，侵蚀收入</small></div>' +
        '<div class="state-metric"><span class="sm-label">正统性</span><strong style="color:#e1bd6c">' + st.state.legitimacy + '</strong><div class="state-bar"><span style="width:' + st.state.legitimacy + '%;background:#d4a84b"></span></div><small>影响政治点、灵气与外交</small></div>' +
        '<div class="state-metric"><span class="sm-label">粮草</span><strong>' + st.res.food + '</strong><small>月入 +' + income.food + ' / 维护 ' + income.upkeepFood + '</small></div>' +
        '<div class="state-metric"><span class="sm-label">军饷</span><strong>' + st.res.pay + '</strong><small>月入 +' + income.pay + ' / 维护 ' + income.upkeepPay + '</small></div>' +
        '<div class="state-metric"><span class="sm-label">月度净额</span><strong style="font-size:15px">粮 ' + signed(income.food - income.upkeepFood) + ' · 饷 ' + signed(income.pay - income.upkeepPay) + '</strong><small>短缺会损伤民心与政权</small></div>' +
      '</div>';

    var body = '';
    if (view === 'internal') {
      body = '<div class="state-section-head"><strong>施政</strong><span>每次施政立即结算</span></div>' +
        '<div class="state-action-list">' + Object.keys(INTERNAL_ACTIONS).map(function (id) {
          var action = INTERNAL_ACTIONS[id];
          var affordable = canAfford(st.res, action.cost || {});
          var effectText = describeEffects(scn, action.gain || {}).join(' · ');
          return '<div class="state-action-card">' +
            '<div class="sac-main"><div class="sac-title">' + action.name + '</div><p>' + action.desc + '</p><span class="sac-gain">' + effectText + '</span></div>' +
            '<div class="sac-side"><span class="sac-cost">' + costText(action.cost) + '</span>' +
              '<button type="button" class="btn btn-sm ' + (affordable ? 'btn-gold' : '') + '" data-internal-action="' + id + '"' + (affordable ? '' : ' disabled') + '>' +
                (affordable ? '执行' : '不足') +
              '</button></div>' +
          '</div>';
        }).join('') + '</div>' +
        '<p class="state-note">粮草与军饷每月扣除部队维护；不足时民心下降，军饷短缺还会滋生腐败。</p>';
    } else if (view === 'diplomacy') {
      var targets = validDiploTargets(scn);
      var target = ensureDiploTarget(scn);
      if (!target) {
        body = '<p class="focus-empty">当前已无其他可交涉势力。</p>';
      } else {
        var rel = diploState(G, G.playerId, target.id);
        var selectedDef = ui.selectedRegion ? regionDef(scn, ui.selectedRegion) : null;
        var selectedReg = ui.selectedRegion ? G.regions[ui.selectedRegion] : null;
        var cedeReady = selectedDef && selectedReg && selectedReg.owner === G.playerId &&
          selectedDef.id !== fdef.capital && ownedRegionIds(G, G.playerId).length > 1;
        var actions = [
          { id: 'gift', name: '赠礼', note: '关系 +18，每目标每月一次', cost: { ic: 12 } },
          { id: 'truce', name: '互不侵犯', note: '需关系 45，持续 5 个月', cost: { pp: 2 } },
          { id: 'alliance', name: '缔结同盟', note: '需关系 65，双方不得互攻', cost: { pp: 4, ic: 6 } },
          { id: 'aid', name: '请求援助', note: '仅盟友，每 4 个月一次', cost: {} },
          { id: 'cede', name: '割地求盟', note: cedeReady ? '割让已选地块 ' + selectedDef.name : '先选中非首都己方地块', cost: {} }
        ];
        body =
          '<div class="state-section-head"><strong>外交对象</strong><span>选择目标后执行交涉</span></div>' +
          renderDiploTargetBar(scn, targets, target.id) +
          '<div class="diplo-card">' +
            '<div class="diplo-head"><div><strong>' + target.name + '</strong><span>' + target.leader + ' · ' + target.bonus + '</span></div>' +
              '<span class="diplo-status ' + (rel.alliance ? 'is-alliance' : (rel.truce ? 'is-truce' : '')) + '">' + relationLabel(rel) + '</span></div>' +
            '<div class="diplo-rel-row"><span>关系</span><strong>' + rel.relation + ' / 100</strong></div>' +
            '<div class="state-bar diplo-bar"><span style="width:' + rel.relation + '%;background:#7fb1df"></span></div>' +
          '</div>' +
          '<div class="diplo-action-list">' + actions.map(function (action) {
            var affordable = canAfford(st.res, action.cost || {});
            var preBlocked = !affordable ||
              (action.id === 'truce' && (rel.alliance || rel.relation < 45)) ||
              (action.id === 'alliance' && rel.alliance) ||
              (action.id === 'aid' && (!rel.alliance || (rel.aidTurn && G.turn - rel.aidTurn < 4))) ||
              (action.id === 'cede' && !cedeReady);
            return '<button type="button" class="diplo-action ' + (preBlocked ? 'is-lack' : '') + '" data-diplo-action="' + action.id + '">' +
              '<span class="da-main"><strong>' + action.name + '</strong><small>' + action.note + '</small></span>' +
              '<span class="da-cost">' + costText(action.cost) + '</span>' +
            '</button>';
          }).join('') + '</div>' +
          '<p class="state-note">同盟与互不侵犯生效期间，双方均不能在舆图上互相进攻。割地会降低 5 点正统性。</p>';
      }
    } else {
      var spyTargets = validDiploTargets(scn);
      var spyTarget = ensureDiploTarget(scn);
      if (!spyTarget) {
        body = '<p class="focus-empty">当前已无可派遣密探的目标。</p>';
      } else {
        var heroes = (fdef.heroes || []).map(function (hdef) { return { def: hdef, state: G.heroes[hdef.id] }; })
          .filter(function (item) { return item.state && item.state.alive; });
        body =
          '<div class="state-section-head"><strong>密探目标</strong><span>任务会降低双方关系</span></div>' +
          renderDiploTargetBar(scn, spyTargets, spyTarget.id) +
          '<div class="spy-list">' + Object.keys(SPY_MISSIONS).map(function (missionId) {
            var mission = SPY_MISSIONS[missionId];
            var enabled = null;
            var options = heroes.map(function (item) {
              var info = spyMissionInspect(G, item.def.id, missionId, spyTarget.id);
              var firstOk = info.ok && !enabled;
              if (firstOk) enabled = item.def.id;
              var stateText = item.state.wounded > 0 ? '养伤 ' + item.state.wounded + ' 月' :
                (item.state.cooldown > 0 ? '休整 ' + item.state.cooldown + ' 月' : (info.ok ? '可执行' : info.reason));
              return '<option value="' + item.def.id + '"' + (info.ok ? '' : ' disabled') + (firstOk ? ' selected' : '') + '>' + item.def.name + ' · ' + stateText + '</option>';
            }).join('');
            var targetRegionId = spyTargetRegion(G, missionId, spyTarget.id);
            var targetLine = targetRegionId ? '目标地块：' + regionName(scn, targetRegionId) : '';
            return '<div class="spy-card">' +
              '<div class="spy-head"><div><strong>' + mission.name + '</strong><span>' + mission.desc + '</span></div><span class="spy-cd">冷却 ' + mission.cooldown + ' 月</span></div>' +
              (targetLine ? '<div class="spy-target-line">' + targetLine + '</div>' : '') +
              '<div class="spy-foot">' +
                '<select class="state-select" data-spy-hero="' + missionId + '" aria-label="选择执行宗师"' + (heroes.length ? '' : ' disabled') + '>' +
                  (options || '<option>暂无可用宗师</option>') +
                '</select>' +
                '<button type="button" class="btn btn-sm ' + (enabled ? 'btn-gold' : '') + '" data-spy-go="' + missionId + '"' + (enabled ? '' : ' disabled') + '>执行</button>' +
              '</div>' +
              '<div class="spy-cost">' + costText(mission.cost) + '</div>' +
            '</div>';
          }).join('') + '</div>' +
          '<p class="state-note">密探行动与宗师绝学共用休整冷却。偷取秘籍首次得手会永久增加灵气收入。</p>';
      }
    }

    return '<div class="state-subtabs">' + viewTabs + '</div>' + statusCards + body;
  }

  function renderWorldTab(scn) {
    var totalVp = scn.regions.reduce(function (sum, r) { return sum + r.vp; }, 0);
    var rows = scn.factions.map(function (f) {
      var owned = ownedRegionIds(G, f.id);
      var vp = 0;
      var units = 0;
      owned.forEach(function (rid) {
        vp += regionDef(scn, rid).vp;
        units += totalUnits(G.regions[rid].units);
      });
      return {
        f: f,
        st: G.factions[f.id],
        vp: vp,
        units: units,
        regions: owned.length,
        income: owned.length ? calcIncome(G, f.id) : { ic: 0 }
      };
    }).sort(function (a, b) {
      return b.vp - a.vp || b.units - a.units || b.regions - a.regions;
    });

    return rows.map(function (row, index) {
      var pct = Math.round((row.vp / totalVp) * 100);
      return '<div class="standing-row ' + (row.st.eliminated ? 'standing-eliminated' : '') + '">' +
        '<div class="standing-head">' +
          '<span class="standing-rank">' + (index + 1) + '</span>' +
          '<span class="standing-dot" style="--fc:' + row.f.color + '"></span>' +
          '<span class="standing-name">' + row.f.name + '</span>' +
          (row.f.id === G.playerId ? '<span class="standing-me">我方</span>' : '') +
        '</div>' +
        '<div class="standing-stats">' +
          '<span>地块 <strong>' + row.regions + '</strong></span>' +
          '<span>编制 <strong>' + row.units + '</strong></span>' +
          '<span>战略价值 <strong>' + row.vp + '</strong></span>' +
          '<span>工业 <strong>+' + row.income.ic + '/月</strong></span>' +
        '</div>' +
        '<div class="bar-track"><div class="bar-fill" style="width:' + pct + '%;--fc:' + row.f.color + '"></div></div>' +
      '</div>';
    }).join('') +
    '<p class="focus-empty" style="margin-top:10px">占领至少 ' + Math.ceil(scn.regions.length * 0.7) + ' 块地即可提前统合天下；第 ' + G.maxTurns + ' 回合结束后按战略价值结算。</p>';
  }

  function bindGameEvents(scn) {
    var endBtn = $('btn-endturn');
    if (endBtn) endBtn.onclick = advanceTurn;
    var helpBtn = $('btn-help');
    if (helpBtn) helpBtn.onclick = function () { ui.modal = 'help'; render(); };
    var menuBtn = $('btn-menu');
    if (menuBtn) menuBtn.onclick = function () { ui.modal = 'menu'; render(); };

    var svg = qsa('.war-map.interactive').length ? document.querySelector('.war-map.interactive') : null;
    if (svg) {
      svg.addEventListener('click', function (ev) {
        var node = ev.target.closest ? ev.target.closest('.node') : null;
        if (node) handleRegionClick(node.getAttribute('data-region'));
      });
      svg.addEventListener('keydown', function (ev) {
        if (ev.key !== 'Enter' && ev.key !== ' ') return;
        var node = ev.target.closest ? ev.target.closest('.node') : null;
        if (node) {
          ev.preventDefault();
          handleRegionClick(node.getAttribute('data-region'));
        }
      });
    }

    qsa('.side-tab').forEach(function (btn) {
      btn.onclick = function () {
        ui.tab = btn.getAttribute('data-tab');
        ui.targetHeroId = null;
        render();
      };
    });

    qsa('[data-state-view]').forEach(function (btn) {
      btn.onclick = function () {
        ui.stateView = btn.getAttribute('data-state-view');
        render();
      };
    });

    qsa('[data-internal-action]').forEach(function (btn) {
      btn.onclick = function () {
        internalAction(btn.getAttribute('data-internal-action'));
      };
    });

    qsa('[data-diplo-target]').forEach(function (btn) {
      btn.onclick = function () {
        ui.diploTarget = btn.getAttribute('data-diplo-target');
        render();
      };
    });

    qsa('[data-diplo-action]').forEach(function (btn) {
      btn.onclick = function () {
        diplomacyAction(btn.getAttribute('data-diplo-action'), ui.diploTarget);
      };
    });

    qsa('[data-spy-go]').forEach(function (btn) {
      btn.onclick = function () {
        var select = btn.parentNode.querySelector('[data-spy-hero]');
        if (!select) return;
        dispatchSpy(select.value, btn.getAttribute('data-spy-go'), ui.diploTarget);
      };
    });

    qsa('.focus-item.available').forEach(function (btn) {
      btn.onclick = function () {
        startFocus(G.playerId, btn.getAttribute('data-focus'));
      };
    });

    qsa('[data-recruit]').forEach(function (btn) {
      btn.onclick = function () {
        recruitUnit(btn.getAttribute('data-recruit'));
      };
    });

    qsa('[data-build-fort]').forEach(function (btn) {
      btn.onclick = function () {
        buildFort(btn.getAttribute('data-build-fort'));
      };
    });

    qsa('[data-hero-skill]').forEach(function (btn) {
      btn.onclick = function () {
        castHeroSkill(btn.getAttribute('data-hero-skill'));
      };
    });

    qsa('[data-hero-assign]').forEach(function (btn) {
      btn.onclick = function () {
        var hid = btn.getAttribute('data-hero-assign');
        ui.targetHeroId = ui.targetHeroId === hid ? null : hid;
        render();
      };
    });
    qsa('[data-hero-recall]').forEach(function (btn) {
      btn.onclick = function () {
        var hid = btn.getAttribute('data-hero-recall');
        var h = G.heroes[hid];
        if (!h) return;
        var prev = h.assigned;
        h.assigned = null;
        var hdef = heroDef(scn, hid);
        if (prev && hdef) log(G, 'sys', hdef.name + ' 离开 ' + regionName(scn, prev) + '，暂未驻防。');
        render();
      };
    });
    var cancelTarget = $('btn-cancel-target');
    if (cancelTarget) {
      cancelTarget.onclick = function (ev) {
        ev.stopPropagation();
        ui.targetHeroId = null;
        render();
      };
    }
  }

  function handleRegionClick(regionId) {
    if (!G || G.gameOver || G.activeEvent || ui.battle || ui.move) return;
    var scn = G._scn;
    var reg = G.regions[regionId];
    if (!reg) return;

    if (ui.targetHeroId) {
      if (reg.owner === G.playerId) {
        assignHeroToRegion(ui.targetHeroId, regionId);
      } else {
        showToast('请选择己方地块驻防。');
      }
      return;
    }

    var selectedId = ui.selectedRegion;
    if (selectedId && selectedId !== regionId && G.regions[selectedId] && G.regions[selectedId].owner === G.playerId) {
      var selected = G.regions[selectedId];
      if (isAdjacent(scn, selectedId, regionId) && totalUnits(selected.units) > 0) {
        if (reg.owner === G.playerId) {
          ui.move = { from: selectedId, to: regionId, qty: emptyUnits() };
          render();
          return;
        }
        if (isDiplomacySafe(G, G.playerId, reg.owner)) {
          var rel = diploState(G, G.playerId, reg.owner);
          showToast('与 ' + factionName(scn, reg.owner) + (rel && rel.alliance ? ' 处于同盟，不能进攻。' : ' 的互不侵犯条约尚未到期。'));
          return;
        }
        ui.battle = { sourceId: selectedId, targetId: regionId, tactic: 'assault' };
        render();
        return;
      }
    }
    ui.selectedRegion = regionId;
    render();
  }

  function assignHeroToRegion(heroId, regionId) {
    var h = G.heroes[heroId];
    if (!h || !h.alive || h.factionId !== G.playerId) return;
    var old = h.assigned;
    var otherId = null;
    Object.keys(G.heroes).forEach(function (hid) {
      var o = G.heroes[hid];
      if (hid !== heroId && o.alive && o.factionId === G.playerId && o.assigned === regionId) otherId = hid;
    });
    h.assigned = regionId;
    if (otherId) {
      var other = G.heroes[otherId];
      other.assigned = (old && old !== regionId) ? old : null;
    }
    ui.targetHeroId = null;
    var hdef = heroDef(G._scn, heroId);
    log(G, 'sys', hdef.name + ' 移驻 ' + regionName(G._scn, regionId) + '，随时准备迎敌。');
    showToast(hdef.name + ' 已驻防 ' + regionName(G._scn, regionId));
    render();
  }

  /* ============================================================
     Modals
     ============================================================ */

  function renderModals() {
    var root = $('modal-root');
    var html = '';
    if (ui.battle && G) html = battleModalHtml();
    else if (ui.move && G) html = moveModalHtml();
    else if (G && G.activeEvent) html = eventModalHtml();
    else if (ui.modal === 'help') html = helpModalHtml();
    else if (ui.modal === 'menu') html = menuModalHtml();
    else if (G && G.gameOver) html = resultModalHtml();
    root.innerHTML = html;
    if (!html) return;
    bindModalEvents();
    if (G && G.gameOver && $('share-canvas')) drawShareCard($('share-canvas'));
  }

  function eventModalHtml() {
    var ev = G.activeEvent;
    var options = ev.options.map(function (opt, index) {
      var meta = [];
      if (opt.hint) meta.push(opt.hint);
      if (opt.historyShift) meta.push('历史改写 +' + opt.historyShift);
      if (opt.next) {
        var nextEvent = G._scn.events.find(function (e) { return e.id === opt.next; });
        meta.push('埋下后续：' + (nextEvent ? nextEvent.title : '新的历史岔路'));
      }
      return '<button type="button" class="choice-btn" data-choice="' + index + '">' +
        '<span class="choice-copy"><span class="choice-label">' + opt.label + '</span>' +
          (meta.length ? '<span class="choice-sub">' + meta.join(' · ') + '</span>' : '') +
        '</span>' +
        (opt.next ? '<span class="choice-chain-tag">历史连锁</span>' : '') +
        icon('chevron', 'icon-sm') +
      '</button>';
    }).join('');
    var totalShift = G.stats.historyShift || 0;
    return '<div class="modal-backdrop"><div class="modal" role="dialog" aria-modal="true" aria-label="' + ev.title + '">' +
      '<div class="modal-pad">' +
        '<div class="modal-head">' +
          '<div><p class="modal-kicker">' + dateLabel(G) + ' · ' + (ev.chain ? '历史连锁 · 历史后续' : '历史事件') + '</p><h2 class="modal-title">' + ev.title + '</h2></div>' +
          '<span class="event-shift">历史改写度 <strong>' + (totalShift > 0 ? '+' + totalShift : '0') + '</strong></span>' +
        '</div>' +
        '<p class="modal-text">' + ev.text + '</p>' +
        '<div class="event-options">' + options + '</div>' +
      '</div>' +
    '</div></div>';
  }

  function battleModalHtml() {
    var scn = G._scn;
    var b = ui.battle;
    var src = G.regions[b.sourceId];
    var tgt = G.regions[b.targetId];
    var srcDef = regionDef(scn, b.sourceId);
    var tgtDef = regionDef(scn, b.targetId);
    var wantedTactic = b.tactic || 'assault';
    var odds = battleOdds(G, G.playerId, b.sourceId, b.targetId, wantedTactic);
    var currentTactic = odds.tactic;
    var p = Math.round(odds.p * 100);
    var atkUnits = TYPES.filter(function (t) { return src.units[t] > 0; }).map(function (t) {
      return unitBadgeHtml(scn, t, src.units[t]);
    }).join('');
    var defUnits = TYPES.filter(function (t) { return tgt.units[t] > 0; }).map(function (t) {
      return unitBadgeHtml(scn, t, tgt.units[t]);
    }).join('');
    if (!defUnits) defUnits = '<span class="pill pill-muted">无驻军</span>';
    var atkMods = [];
    if (!odds.attack.supplied) atkMods.push('补给中断：攻击 -18%');
    if (odds.attack.assaultBonus > 0) atkMods.push('绝学攻势待发：+' + Math.round(odds.attack.assaultBonus * 100) + '%');
    var defMods = [];
    if (odds.defense.fort > 0) defMods.push('工事 Lv.' + odds.defense.fort + '：+' + Math.round(odds.defense.fortBonus * 100) + '%');
    if (odds.defense.guardBonus > 0) defMods.push('临时守备：+' + Math.round(odds.defense.guardBonus * 100) + '%');
    if (odds.defense.passBonus > 0) defMods.push('关隘地形：+' + Math.round(odds.defense.passBonus * 100) + '%');
    if (!odds.defense.supplied) defMods.push('敌军补给中断：防御 -18%');
    var atkHero = odds.attack.hero ? '<p class="battle-hero">宗师助阵：' + odds.attack.hero.name + ' Lv.' + odds.attack.heroLevel + '（攻 ' + signedPct(odds.attack.hero.atk) + '）</p>' : '';
    var defHero = odds.defense.hero ? '<p class="battle-hero">宗师助阵：' + odds.defense.hero.name + ' Lv.' + odds.defense.heroLevel + '（守 ' + signedPct(odds.defense.hero.def) + '）</p>' : '';
    var tacticIds = ['assault', 'flank', 'night', 'duel', 'steady'];
    var tacticsHtml = tacticIds.map(function (id) {
      var t = BATTLE_TACTICS[id];
      var avail = tacticAvailability(G, G.playerId, b.sourceId, id);
      var active = currentTactic.id === id;
      var stateText = avail.ok ? (active ? '当前战法' : t.short) : avail.reason;
      return '<button type="button" class="tactic-btn' + (active ? ' active' : '') + '" data-tactic="' + id + '" title="' + t.desc + '"' + (avail.ok ? '' : ' disabled') + '>' +
        '<span class="tactic-name">' + t.name + '</span>' +
        '<span class="tactic-state">' + stateText + '</span>' +
      '</button>';
    }).join('');
    var tacticEffectText = currentTactic.id === 'assault'
      ? '标准攻击与损失，无额外消耗。'
      : '攻击 ' + signedPct(currentTactic.atkMult - 1) + ' · 胜损 ' + signedPct(currentTactic.winLossMult - 1) + ' · 败损 ' + signedPct(currentTactic.loseLossMult - 1);
    var defenderName = factionName(scn, tgt.owner);
    return '<div class="modal-backdrop" data-modal-close="battle"><div class="modal wide" role="dialog" aria-modal="true" aria-label="战况预览">' +
      '<div class="modal-pad">' +
        '<div class="modal-head">' +
          '<div><p class="modal-kicker">兵锋将起 · 战况预览</p><h2 class="modal-title">' + srcDef.name + ' → ' + tgtDef.name + '</h2></div>' +
          '<button type="button" class="btn btn-icon btn-ghost" id="modal-x" aria-label="取消">' + icon('x') + '</button>' +
        '</div>' +
        '<p class="modal-text">我军将从 <strong>' + srcDef.name + '</strong> 全军出击，目标为 <strong>' + defenderName + '</strong> 据守的 <strong>' + tgtDef.name + '</strong>。进攻方投入该地块全部驻军，胜则占领并推进，败则残部退回。</p>' +
        '<div class="battle-grid">' +
          '<div class="battle-side attacker">' +
            '<div class="battle-role">进攻方</div>' +
            '<div class="battle-faction">' + factionName(scn, G.playerId) + '</div>' +
            '<div class="battle-region">' + srcDef.name + ' · 驻军 ' + totalUnits(src.units) + ' 个编制</div>' +
            '<div class="battle-power-label">预计攻击力（含加成）</div>' +
            '<div class="battle-power">' + Math.round(odds.attack.power) + '</div>' +
            '<div class="battle-units">' + atkUnits + '</div>' +
            atkHero +
            atkMods.map(function (m) { return '<p class="battle-mod">' + m + '</p>'; }).join('') +
          '</div>' +
          '<div class="battle-vs">VS</div>' +
          '<div class="battle-side defender">' +
            '<div class="battle-role">防守方</div>' +
            '<div class="battle-faction">' + defenderName + '</div>' +
            '<div class="battle-region">' + tgtDef.name + ' · 地形 ' + tgtDef.terrain + ' ×' + tgtDef.def + '</div>' +
            '<div class="battle-power-label">预计防御力（含地形与加成）</div>' +
            '<div class="battle-power">' + Math.round(odds.defense.power) + '</div>' +
            '<div class="battle-units">' + defUnits + '</div>' +
            defHero +
            defMods.map(function (m) { return '<p class="battle-mod">' + m + '</p>'; }).join('') +
          '</div>' +
        '</div>' +
        '<div class="tactic-panel">' +
          '<div class="tactic-panel-head"><span>选择战法</span><small>点击切换，胜算与预计损失会实时重算</small></div>' +
          '<div class="tactic-grid">' + tacticsHtml + '</div>' +
          '<div class="tactic-current">' +
            '<div class="tactic-current-head"><span>当前战法</span><strong>' + currentTactic.name + '</strong></div>' +
            '<p>' + currentTactic.desc + '</p>' +
            '<span class="tactic-effect">' + tacticEffectText + '</span>' +
          '</div>' +
        '</div>' +
        '<div class="odds-box">' +
          '<div class="odds-row"><span class="odds-label">我军预计胜算</span><span class="odds-num">' + p + '%</span></div>' +
          '<div class="odds-bar"><div class="odds-fill" style="width:' + p + '%"></div></div>' +
          '<p class="odds-note">胜则预计折损约 ' + Math.round(odds.winLoss * 100) + '%；败则预计折损约 ' + Math.round(odds.loseLoss * 100) + '%，残部退回原地。战斗存在随机波动，胜算并非定数。</p>' +
        '</div>' +
        '<div class="modal-actions">' +
          '<button type="button" class="btn" id="btn-battle-cancel">按兵不动</button>' +
          '<button type="button" class="btn btn-primary" id="btn-battle-go">' + icon('swords') + '发起总攻</button>' +
        '</div>' +
      '</div>' +
    '</div></div>';
  }

  function moveModalHtml() {
    var scn = G._scn;
    var mv = ui.move;
    var src = G.regions[mv.from];
    var rows = TYPES.filter(function (t) { return src.units[t] > 0; }).map(function (t) {
      var avail = src.units[t];
      var qty = mv.qty[t];
      return '<div class="move-row">' +
        '<div class="move-name"><span class="ub-dot" style="--uc:' + UNIT_COLORS[t] + '"></span>' + scn.units[t].name + '</div>' +
        '<div class="stepper">' +
          '<button type="button" data-move-delta="-1" data-unit="' + t + '"' + (qty <= 0 ? ' disabled' : '') + ' aria-label="减少">−</button>' +
          '<strong>' + qty + '</strong>' +
          '<button type="button" data-move-delta="1" data-unit="' + t + '"' + (qty >= avail ? ' disabled' : '') + ' aria-label="增加">+</button>' +
        '</div>' +
        '<span class="move-avail">可调 ' + avail + '</span>' +
      '</div>';
    }).join('');
    var totalQty = totalUnits(mv.qty);
    return '<div class="modal-backdrop" data-modal-close="move"><div class="modal" role="dialog" aria-modal="true" aria-label="调动驻军">' +
      '<div class="modal-pad">' +
        '<div class="modal-head">' +
          '<div><p class="modal-kicker">驻军调动</p><h2 class="modal-title modal-title-sm">' + regionName(scn, mv.from) + ' → ' + regionName(scn, mv.to) + '</h2></div>' +
          '<button type="button" class="btn btn-icon btn-ghost" id="modal-x" aria-label="取消">' + icon('x') + '</button>' +
        '</div>' +
        '<p class="modal-text">选择要调往 <strong>' + regionName(scn, mv.to) + '</strong> 的编制。调动不消耗回合，但被调走的地块将失去相应守军。</p>' +
        '<div class="move-list">' + rows + '</div>' +
        '<div class="modal-actions">' +
          '<button type="button" class="btn btn-ghost" id="btn-move-all">全部调动</button>' +
          '<button type="button" class="btn btn-primary" id="btn-move-go"' + (totalQty <= 0 ? ' disabled' : '') + '>' + icon('move') + '确认调动' + (totalQty > 0 ? '（' + totalQty + '）' : '') + '</button>' +
        '</div>' +
      '</div>' +
    '</div></div>';
  }

  function resultModalHtml() {
    var go = G.gameOver;
    var scn = G._scn;
    var me = go.me;
    var stats = G.stats;
    var standingsRows = go.standings.map(function (s, index) {
      return '<div class="standings-mini-row"><span>' + (index + 1) + '.</span><span class="standing-dot" style="--fc:' + s.color + '"></span><span class="sm-name">' + s.name + (s.id === G.playerId ? '（我方）' : '') + '</span><span>地块 <strong>' + s.regions + '</strong> · 价值 <strong>' + s.vp + '</strong></span></div>';
    }).join('');
    var kicker = dateLabel(G) + ' · ' + (go.reason === 'unified' ? (go.winnerId === G.playerId ? '一统天下' : '天下易主') : go.reason === 'eliminated' ? '势力覆灭' : '战局结算');
    return '<div class="modal-backdrop"><div class="modal wide" role="dialog" aria-modal="true" aria-label="战局结算">' +
      '<div class="modal-pad">' +
        '<div class="result-top">' +
          '<div class="result-rank rank-' + go.rank + '">' + go.rank + '</div>' +
          '<div><p class="modal-kicker">' + kicker + '</p><h2 class="result-title">' + go.title + '</h2><p class="result-sub">' + go.subtitle + '</p></div>' +
        '</div>' +
        '<div class="result-grid">' +
          '<div class="result-stat"><span class="result-stat-value">' + me.regions + '/' + scn.regions.length + '</span><span class="result-stat-label">控制地块</span></div>' +
          '<div class="result-stat"><span class="result-stat-value">' + me.vp + '/' + go.totalVp + '</span><span class="result-stat-label">战略价值</span></div>' +
          '<div class="result-stat"><span class="result-stat-value">' + stats.battlesWon + '</span><span class="result-stat-label">胜仗</span></div>' +
          '<div class="result-stat"><span class="result-stat-value">' + stats.unitsKilled + '</span><span class="result-stat-label">击溃编制</span></div>' +
        '</div>' +
        '<div class="share-box">' +
          '<div class="share-canvas-wrap"><canvas id="share-canvas" class="share-canvas" width="750" height="1000"></canvas></div>' +
          '<div class="share-side">' +
            '<h3>把战报带回步行街</h3>' +
            '<p>下载战报图，或复制一段现成文案。二十四个月的恩怨，一句话就能开喷。</p>' +
            '<div class="share-actions">' +
              '<button type="button" class="btn btn-gold" id="btn-download-share">' + icon('download') + '下载战报图</button>' +
              '<button type="button" class="btn" id="btn-copy-report">' + icon('copy') + '复制战报文案</button>' +
            '</div>' +
            '<div class="standings-mini">' + standingsRows + '</div>' +
          '</div>' +
        '</div>' +
        '<div class="modal-actions">' +
          '<button type="button" class="btn btn-ghost" id="btn-change-scenario">更换剧本</button>' +
          '<button type="button" class="btn" id="btn-result-help">' + icon('help', 'icon-sm') + '军令须知</button>' +
          '<button type="button" class="btn btn-primary" id="btn-retry">' + icon('refresh') + '再战一局</button>' +
        '</div>' +
      '</div>' +
    '</div></div>';
  }

  function helpModalHtml() {
    var items = [
      { icon: 'swords', title: '选择与进攻', text: '点击己方地块选中，再点击相邻的非己方地块查看战况并发起进攻。进攻会投入该地块全部驻军，胜则占领，败则残部退回。' },
      { icon: 'move', title: '调动与换防', text: '选中己方地块后，点击相邻己方地块可调动驻军。在「武将」页选择换防，再点击己方地块，即可让宗师移驻并提供攻守加成。' },
      { icon: 'scroll', title: '国策与资源', text: '每月获得一次收入，选定的国策每次推进一格。工业、人力与灵气用于征召部队和宗师绝学；粮草与军饷每月扣除部队维护，政治点用于内政、外交与密探。' },
      { icon: 'sparkles', title: '宗师绝学与成长', text: '宗师随驻防地块参加攻防并积累历练，升级后攻守再加成。绝学消耗灵气，施放后进入冷却；战败时宗师可能负伤，负伤期间不能助阵或施放绝学。' },
      { icon: 'shield', title: '工事、补给与战法', text: '地块须有道路连回本方控制的首都，否则补给中断、攻守 -18%。工业与人力可把地块工事修至三级；出征前可选包抄、夜袭、宗师斩将或稳扎稳打。国策选定二级路线后，其余两条三级路线会锁定。' },
      { icon: 'scroll', title: '历史事件与连锁', text: '推进月份时会触发历史事件。不同选择会改变资源、军队与加成，并累积历史改写度；部分选择会在数月后开启新的历史连锁。' },
      { icon: 'crown', title: '内政、外交与密探', text: '在「内政」页可用粮草、军饷与政治点安抚民心、整顿吏治；也可向其他势力赠礼、缔约、结盟或请求援助。同盟与互不侵犯期间双方不得互相进攻。宗师还能执行密探任务，但会降低关系并进入休整。' },
      { icon: 'crown', title: '胜负条件', text: '在限定回合内占领至少七成地块，或让其他势力全部出局即可提前统合天下。终局按战略价值结算 S、A、B、C 评级。' }
    ];
    return '<div class="modal-backdrop" data-modal-close="help"><div class="modal wide" role="dialog" aria-modal="true" aria-label="军令须知">' +
      '<div class="modal-pad">' +
        '<div class="modal-head"><div><p class="modal-kicker">军令须知</p><h2 class="modal-title">怎么打赢这一局</h2></div><button type="button" class="btn btn-icon btn-ghost" id="modal-x" aria-label="关闭">' + icon('x') + '</button></div>' +
        '<ul class="help-list">' + items.map(function (it) {
          return '<li class="help-item"><span class="help-icon">' + icon(it.icon) + '</span><div><strong>' + it.title + '</strong><span>' + it.text + '</span></div></li>';
        }).join('') + '</ul>' +
        '<div class="modal-actions"><button type="button" class="btn btn-primary" id="btn-help-close">知道了</button></div>' +
      '</div>' +
    '</div></div>';
  }

  function menuModalHtml() {
    return '<div class="modal-backdrop" data-modal-close="menu"><div class="modal" role="dialog" aria-modal="true" aria-label="战局菜单">' +
      '<div class="modal-pad">' +
        '<div class="modal-head"><div><p class="modal-kicker">' + G._scn.name + '</p><h2 class="modal-title modal-title-sm">战局菜单</h2></div><button type="button" class="btn btn-icon btn-ghost" id="modal-x" aria-label="关闭">' + icon('x') + '</button></div>' +
        '<p class="modal-text">当前进度：' + dateLabel(G) + '，第 ' + G.turn + ' / ' + G.maxTurns + ' 回合。重开本局会清空当前所有进度。</p>' +
        '<div class="modal-actions">' +
          '<button type="button" class="btn btn-ghost" id="btn-menu-setup">更换剧本</button>' +
          '<button type="button" class="btn" id="btn-menu-restart">' + icon('refresh', 'icon-sm') + '重开本局</button>' +
          '<button type="button" class="btn btn-primary" id="btn-menu-close">继续战局</button>' +
        '</div>' +
      '</div>' +
    '</div></div>';
  }

  function closeModalIfAllowed(kind) {
    if (kind === 'battle') ui.battle = null;
    else if (kind === 'move') ui.move = null;
    else if (kind === 'help' || kind === 'menu') ui.modal = null;
    render();
  }

  function bindModalEvents() {
    var root = $('modal-root');
    var backdrop = root.querySelector('.modal-backdrop');
    if (backdrop && backdrop.getAttribute('data-modal-close')) {
      backdrop.addEventListener('click', function (ev) {
        if (ev.target === backdrop) closeModalIfAllowed(backdrop.getAttribute('data-modal-close'));
      });
    }
    var xBtn = $('modal-x');
    if (xBtn) {
      xBtn.onclick = function () {
        if (backdrop && backdrop.getAttribute('data-modal-close')) closeModalIfAllowed(backdrop.getAttribute('data-modal-close'));
        else if (G && G.gameOver && ui.modal === 'help') { ui.modal = null; render(); }
        else if (G && G.gameOver) { /* result modal has no close */ }
        else { ui.modal = null; render(); }
      };
    }

    qsa('[data-choice]', root).forEach(function (btn) {
      btn.onclick = function () {
        resolveEvent(parseInt(btn.getAttribute('data-choice'), 10));
      };
    });

    qsa('[data-tactic]', root).forEach(function (btn) {
      btn.onclick = function () {
        if (!ui.battle) return;
        ui.battle.tactic = btn.getAttribute('data-tactic');
        render();
      };
    });

    var goBtn = $('btn-battle-go');
    if (goBtn) {
      goBtn.onclick = function () {
        if (!ui.battle) return;
        var b = ui.battle;
        var res = resolveBattle(G, G.playerId, b.sourceId, b.targetId, b.tactic || 'assault');
        ui.battle = null;
        if (res) {
          if (res.captured) ui.selectedRegion = b.targetId;
          if (!res.win) ui.selectedRegion = b.sourceId;
          checkImmediateEnd(G);
        }
        render();
      };
    }
    var battleCancel = $('btn-battle-cancel');
    if (battleCancel) {
      battleCancel.onclick = function () {
        ui.battle = null;
        render();
      };
    }

    qsa('[data-move-delta]', root).forEach(function (btn) {
      btn.onclick = function () {
        if (!ui.move) return;
        var unit = btn.getAttribute('data-unit');
        var delta = parseInt(btn.getAttribute('data-move-delta'), 10);
        var avail = G.regions[ui.move.from].units[unit];
        ui.move.qty[unit] = clamp(ui.move.qty[unit] + delta, 0, avail);
        render();
      };
    });
    var moveAll = $('btn-move-all');
    if (moveAll) {
      moveAll.onclick = function () {
        if (!ui.move) return;
        var src = G.regions[ui.move.from];
        TYPES.forEach(function (t) { ui.move.qty[t] = src.units[t]; });
        render();
      };
    }
    var moveGo = $('btn-move-go');
    if (moveGo) {
      moveGo.onclick = function () {
        if (!ui.move) return;
        var mv = ui.move;
        var src = G.regions[mv.from];
        var dst = G.regions[mv.to];
        var moved = false;
        var parts = [];
        TYPES.forEach(function (t) {
          var n = Math.min(src.units[t], mv.qty[t] || 0);
          if (n > 0) {
            src.units[t] -= n;
            dst.units[t] += n;
            parts.push(G._scn.units[t].name + ' ×' + n);
            moved = true;
          }
        });
        if (!moved) {
          showToast('请先选择要调动的编制。');
          return;
        }
        log(G, 'sys', '从 ' + regionName(G._scn, mv.from) + ' 向 ' + regionName(G._scn, mv.to) + ' 调动：' + parts.join('，') + '。');
        ui.selectedRegion = mv.to;
        ui.move = null;
        showToast('驻军已调动至 ' + regionName(G._scn, mv.to));
        render();
      };
    }

    var helpClose = $('btn-help-close');
    if (helpClose) {
      helpClose.onclick = function () {
        if (G && G.gameOver) {
          ui.modal = null;
          renderModals();
        } else {
          ui.modal = null;
          render();
        }
      };
    }
    var menuClose = $('btn-menu-close');
    if (menuClose) {
      menuClose.onclick = function () {
        ui.modal = null;
        render();
      };
    }
    var menuRestart = $('btn-menu-restart');
    if (menuRestart) {
      menuRestart.onclick = function () {
        restartSame();
      };
    }
    var menuSetup = $('btn-menu-setup');
    if (menuSetup) {
      menuSetup.onclick = function () {
        backToSetup();
      };
    }

    if (G && G.gameOver) {
      var retry = $('btn-retry');
      if (retry) {
        retry.onclick = function () {
          G = initGame(G.scenarioId, G.playerId);
          ui.tab = 'focus';
          ui.selectedRegion = preferredOwnedRegion(G, G.playerId);
          ui.targetHeroId = null;
          ui.modal = null;
          render();
        };
      }
      var change = $('btn-change-scenario');
      if (change) {
        change.onclick = function () {
          backToSetup();
        };
      }
      var resultHelp = $('btn-result-help');
      if (resultHelp) {
        resultHelp.onclick = function () {
          ui.modal = 'help';
          renderModals();
        };
      }
      var download = $('btn-download-share');
      if (download) {
        download.onclick = function () {
          var canvas = $('share-canvas');
          if (!canvas) return;
          try {
            var url = canvas.toDataURL('image/png');
            var a = document.createElement('a');
            a.href = url;
            a.download = '史册之外-' + G._scn.name + '-' + (G.factions[G.playerId] ? G.factions[G.playerId].id : '战报') + '.png';
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            showToast('战报图已开始下载。');
          } catch (err) {
            showToast('当前环境无法直接下载，请长按或右键保存战报图。');
          }
        };
      }
      var copyBtn = $('btn-copy-report');
      if (copyBtn) {
        copyBtn.onclick = function () {
          copyText(buildReportText(), function () {
            showToast('战报文案已复制，去步行街开帖吧。');
          });
        };
      }
    }
  }

  function restartSame() {
    var sid = G.scenarioId;
    var fid = G.playerId;
    G = initGame(sid, fid);
    ui.tab = 'focus';
    ui.selectedRegion = preferredOwnedRegion(G, G.playerId);
    ui.targetHeroId = null;
    ui.battle = null;
    ui.move = null;
    ui.modal = null;
    render();
  }

  function backToSetup() {
    if (G) {
      ui.setupScenarioId = G.scenarioId;
      ui.setupFactionId = G.playerId;
    }
    G = null;
    ui.screen = 'setup';
    ui.modal = null;
    ui.battle = null;
    ui.move = null;
    ui.targetHeroId = null;
    render();
  }

  function buildReportText() {
    var go = G.gameOver;
    var scn = G._scn;
    var me = go.me;
    var stats = G.stats;
    return '我在《史册之外·高武大战略》的【' + scn.name + '】剧本里执掌【' + me.name + '】，' + dateLabel(G) + '战局落幕，拿到 ' + go.rank + ' 级评价：' + go.title + '。控制地块 ' + me.regions + '/' + scn.regions.length + '，战略价值 ' + me.vp + '/' + go.totalVp + '，胜仗 ' + stats.battlesWon + ' 场，击溃敌军 ' + stats.unitsKilled + ' 个编制。什么水平？';
  }

  function copyText(text, onDone) {
    function fallback() {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.left = '-9999px';
      ta.style.top = '0';
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      try { document.execCommand('copy'); } catch (e) { /* ignore */ }
      document.body.removeChild(ta);
      onDone();
    }
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(onDone).catch(fallback);
    } else {
      fallback();
    }
  }

  /* ============================================================
     Share card (canvas)
     ============================================================ */

  function wrapCanvasText(ctx, text, x, y, maxWidth, lineHeight, maxLines) {
    var line = '';
    var lines = [];
    for (var i = 0; i < text.length; i++) {
      var test = line + text.charAt(i);
      if (ctx.measureText(test).width > maxWidth && line) {
        lines.push(line);
        line = text.charAt(i);
        if (maxLines && lines.length >= maxLines - 1) break;
      } else {
        line = test;
      }
    }
    if (line) lines.push(line);
    lines.forEach(function (ln, index) {
      ctx.fillText(ln, x, y + index * lineHeight);
    });
    return lines.length;
  }

  function drawShareCard(canvas) {
    if (!canvas || !G || !G.gameOver) return;
    var go = G.gameOver;
    var scn = G._scn;
    var me = go.me;
    var ctx = canvas.getContext('2d');
    var W = canvas.width;
    var H = canvas.height;
    var serif = '"Source Han Serif SC", "Noto Serif SC", "Songti SC", "SimSun", serif';
    var sans = '"Microsoft YaHei", "PingFang SC", "Noto Sans SC", sans-serif';

    ctx.fillStyle = '#0f1216';
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = 'rgba(255,255,255,0.035)';
    ctx.lineWidth = 1;
    for (var gx = 0; gx < W; gx += 50) {
      ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, H); ctx.stroke();
    }
    for (var gy = 0; gy < H; gy += 50) {
      ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(W, gy); ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(212,168,75,0.35)';
    ctx.lineWidth = 2;
    ctx.strokeRect(28, 28, W - 56, H - 56);

    // header
    ctx.fillStyle = '#b3262f';
    ctx.fillRect(56, 54, 66, 66);
    ctx.strokeStyle = 'rgba(255,240,220,0.35)';
    ctx.lineWidth = 2;
    ctx.strokeRect(61, 59, 56, 56);
    ctx.fillStyle = '#fbf3e4';
    ctx.font = '700 40px ' + serif;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('史', 89, 89);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#d4a84b';
    ctx.font = '700 20px ' + sans;
    ctx.fillText('史册之外 · 高武大战略', 140, 78);
    ctx.fillStyle = '#f4edde';
    ctx.font = '700 40px ' + serif;
    ctx.fillText(scn.name, 140, 124);
    ctx.fillStyle = '#9ba4af';
    ctx.font = '400 18px ' + sans;
    ctx.fillText(scn.subtitle + '  ·  ' + dateLabel(G), 140, 150);

    // faction
    ctx.fillStyle = me.color;
    ctx.fillRect(56, 196, 8, 74);
    ctx.fillStyle = '#f4edde';
    ctx.font = '700 34px ' + serif;
    ctx.fillText(me.name, 82, 228);
    ctx.fillStyle = '#9ba4af';
    ctx.font = '400 19px ' + sans;
    var fdef = factionById(scn, me.id);
    ctx.fillText('领袖 ' + fdef.leader + '  ·  ' + fdef.bonus, 82, 258);

    // rank badge
    var cx = 122;
    var cy = 362;
    var rankColor = go.rank === 'S' ? '#f4d27e' : go.rank === 'A' ? '#e2c37d' : go.rank === 'B' ? '#b9c2ce' : '#a0a7b0';
    ctx.beginPath();
    ctx.arc(cx, cy, 58, 0, Math.PI * 2);
    ctx.fillStyle = go.rank === 'S' ? '#2a2315' : '#171b21';
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = rankColor;
    ctx.stroke();
    ctx.fillStyle = rankColor;
    ctx.font = '700 74px ' + serif;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(go.rank, cx, cy + 1);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#d4a84b';
    ctx.font = '700 16px ' + sans;
    ctx.fillText('终局评价', 204, 306);
    ctx.fillStyle = '#f4edde';
    ctx.font = '700 34px ' + serif;
    ctx.fillText(go.title, 204, 350);
    ctx.fillStyle = '#b6b0a5';
    ctx.font = '400 19px ' + sans;
    wrapCanvasText(ctx, go.subtitle, 204, 386, 486, 28, 4);

    // mini map
    var box = { x: 52, y: 500, w: 646, h: 300 };
    ctx.fillStyle = '#10141a';
    ctx.fillRect(box.x, box.y, box.w, box.h);
    ctx.strokeStyle = '#2b323c';
    ctx.lineWidth = 1;
    ctx.strokeRect(box.x, box.y, box.w, box.h);
    ctx.fillStyle = '#6f7884';
    ctx.font = '700 14px ' + sans;
    ctx.fillText('势力终局态势', box.x + 14, box.y + 24);

    var mapScale = Math.min((box.w - 40) / 600, (box.h - 44) / 492);
    var mapW = 600 * mapScale;
    var mapH = 492 * mapScale;
    var ox = box.x + (box.w - mapW) / 2;
    var oy = box.y + 32 + (box.h - 40 - mapH) / 2;
    var rmap = {};
    scn.regions.forEach(function (r) { rmap[r.id] = r; });
    ctx.strokeStyle = '#34404c';
    ctx.lineWidth = 2;
    scn.edges.forEach(function (e) {
      var a = rmap[e[0]];
      var b = rmap[e[1]];
      ctx.beginPath();
      ctx.moveTo(ox + a.x * mapScale, oy + a.y * mapScale);
      ctx.lineTo(ox + b.x * mapScale, oy + b.y * mapScale);
      ctx.stroke();
    });
    scn.regions.forEach(function (r) {
      var owner = G.regions[r.id].owner;
      var color = owner === 'neutral' ? '#7b8794' : factionById(scn, owner).color;
      var px = ox + r.x * mapScale;
      var py = oy + r.y * mapScale;
      var rr = 22 * mapScale;
      ctx.beginPath();
      for (var k = 0; k < 6; k++) {
        var ang = Math.PI / 180 * (-90 + 60 * k);
        var qx = px + rr * Math.cos(ang);
        var qy = py + rr * Math.sin(ang);
        if (k === 0) ctx.moveTo(qx, qy);
        else ctx.lineTo(qx, qy);
      }
      ctx.closePath();
      ctx.fillStyle = color + '33';
      ctx.fill();
      ctx.strokeStyle = color;
      ctx.lineWidth = owner === G.playerId ? 3 : 2;
      ctx.stroke();
      ctx.fillStyle = '#f2ecdf';
      ctx.font = '700 15px ' + serif;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(r.name, px, py + 1);
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
    });

    // stats
    var statsItems = [
      { value: me.regions + '/' + scn.regions.length, label: '控制地块' },
      { value: me.vp + '/' + go.totalVp, label: '战略价值' },
      { value: G.stats.battlesWon + '', label: '胜仗' },
      { value: me.units + '', label: '现存编制' }
    ];
    var statX = 52;
    var statW = 158;
    statsItems.forEach(function (item, index) {
      var x = statX + index * (statW + 5);
      ctx.fillStyle = '#12161c';
      ctx.fillRect(x, 822, statW, 76);
      ctx.strokeStyle = '#2b323c';
      ctx.lineWidth = 1;
      ctx.strokeRect(x, 822, statW, 76);
      ctx.fillStyle = '#f2ecdf';
      ctx.font = '700 30px ' + serif;
      ctx.textAlign = 'center';
      ctx.fillText(item.value, x + statW / 2, 860);
      ctx.fillStyle = '#6f7884';
      ctx.font = '700 13px ' + sans;
      ctx.fillText(item.label, x + statW / 2, 882);
      ctx.textAlign = 'left';
    });

    // footer
    ctx.fillStyle = '#9ba4af';
    ctx.font = '400 17px ' + sans;
    ctx.fillText('我在《史册之外》执掌 ' + me.name + '，打出 ' + go.rank + ' 级评价。', 56, 940);
    ctx.fillStyle = '#d4a84b';
    ctx.font = '700 18px ' + sans;
    ctx.fillText('什么水平？', 56, 966);
    ctx.fillStyle = '#b3262f';
    ctx.fillRect(604, 928, 90, 40);
    ctx.fillStyle = '#fbf3e4';
    ctx.font = '700 20px ' + serif;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('求锐评', 649, 949);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
  }

  /* ============================================================
     Root render + keyboard
     ============================================================ */

  function render() {
    var setupEl = $('screen-setup');
    var gameEl = $('screen-game');
    if (!setupEl || !gameEl) return;
    if (ui.screen === 'setup') {
      setupEl.classList.remove('hidden');
      gameEl.classList.add('hidden');
      renderSetup();
    } else {
      setupEl.classList.add('hidden');
      gameEl.classList.remove('hidden');
      renderGame();
    }
    renderModals();
  }

  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Escape') {
      if (ui.battle) {
        ui.battle = null;
        render();
      } else if (ui.move) {
        ui.move = null;
        render();
      } else if (ui.targetHeroId) {
        ui.targetHeroId = null;
        render();
      } else if (ui.modal === 'help' || ui.modal === 'menu') {
        ui.modal = null;
        render();
      }
    }
  });

  window.addEventListener('beforeinstallprompt', function (ev) {
    ev.preventDefault();
    deferredInstallPrompt = ev;
    if (ui.screen === 'setup') renderSetup();
  });

  window.addEventListener('appinstalled', function () {
    deferredInstallPrompt = null;
    if (ui.screen === 'setup') renderSetup();
    showToast('已安装到桌面。');
  });

  if ('serviceWorker' in navigator && window.isSecureContext) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('./sw.js').catch(function () {});
    });
  }

  render();
})();
