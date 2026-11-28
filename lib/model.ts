// The token radar's model and the dashboard's single source of truth.
//
// radar-2 implied value, derived only from the sealed snapshot's own fields:
//
//   age_days      = as_of - listed_at  (unknown listed_at -> 365 days)
//   growth_pct    = clamp(change_7d ?? 0, -60, 120)
//   growth_mult   = 1 + (growth_pct / 100) * 0.5
//   maturity_mult = 0.6 + (min(age_days, 1095) / 1095) * 0.4
//   breadth_mult  = 1 + 0.02 * min(max(chains.length - 1, 0), 4)   (max 1.08)
//   implied_value_usd = max(1, round(tvl_usd * 0.25 * growth_mult * maturity_mult * breadth_mult))
//
// No protocol name is special-cased and no row is hand-picked: the same function scores all 200 rows.
// The board is the watchlist's 40 slugs (the floor) plus the 160 highest-TVL pre-token protocols below
// it. Protocols whose token already trades are set aside for the Live view, at the market's own value.
// This file is erasable TypeScript; the exact same source is loaded by the browser from
// dashboard/model.js, with two CommonJS lines that Node uses and the browser ignores.

const API = (function () {
  'use strict';

  // The browser loads this exact file as dashboard/model.js so the page and the program share one
  // model. JSDoc types keep editors quiet without changing a byte of runtime behaviour.
  var MODEL = {
    base_multiple: 0.25,
    growth_weight: 0.5,
    growth_floor: -60,
    growth_cap: 120,
    maturity_floor: 0.6,
    maturity_range: 0.4,
    maturity_days: 1095,
    unknown_age_days: 365,
    breadth_step: 0.02,
    breadth_cap: 4
  };
  var VERSION = 'radar-2';
  var DAY_MS = 86400000;

  function ageDays(asOf, listedAt) {
    if (!listedAt) return null;
    var a = Date.parse(asOf + 'T00:00:00Z');
    var b = Date.parse(listedAt + 'T00:00:00Z');
    if (!isFinite(a) || !isFinite(b)) return null;
    return Math.max(0, Math.floor((a - b) / DAY_MS));
  }

  function finite(value, fallback) {
    return typeof value === 'number' && isFinite(value) ? value : fallback;
  }

  function round4(n) { return Math.round(n * 10000) / 10000; }

  /** Every multiplier, the priced steps and the final implied value for one snapshot record. */
  function valuation(p, asOf, model) {
    var m = model || MODEL;
    var age = ageDays(asOf, p.listed_at);
    var growthPct = Math.min(m.growth_cap, Math.max(m.growth_floor, finite(p.change_7d, 0)));
    var growthMult = 1 + (growthPct / 100) * m.growth_weight;
    var ageForModel = age === null ? m.unknown_age_days : age;
    var maturityMult = m.maturity_floor + (Math.min(Math.max(ageForModel, 0), m.maturity_days) / m.maturity_days) * m.maturity_range;
    var extraChains = Math.min(Math.max((p.chains ? p.chains.length : 0) - 1, 0), m.breadth_cap);
    var breadthMult = 1 + m.breadth_step * extraChains;
    var base = p.tvl_usd * m.base_multiple;
    var afterGrowth = base * growthMult;
    var afterMaturity = afterGrowth * maturityMult;
    var implied = Math.max(1, Math.round(base * growthMult * maturityMult * breadthMult));
    return {
      age_days: age,
      growth_pct: round4(growthPct),
      growth_multiplier: round4(growthMult),
      maturity_multiplier: round4(maturityMult),
      breadth_multiplier: round4(breadthMult),
      extra_chains: extraChains,
      base_usd: Math.round(base),
      after_growth_usd: Math.round(afterGrowth),
      after_maturity_usd: Math.round(afterMaturity),
      implied_value_usd: implied
    };
  }

  /** One farm position's capital, sized from the protocol's own TVL. */
  function capitalFor(p) {
    if (p.tvl_usd >= 5000000000) return 250;
    if (p.tvl_usd >= 1000000000) return 150;
    if (p.tvl_usd >= 100000000) return 100;
    return 50;
  }

  /** Younger protocols get a longer qualifying window; unknown age gets 30 days. */
  function holdDaysFor(age) {
    if (age === null || age === undefined) return 30;
    if (age < 180) return 60;
    if (age < 365) return 45;
    return 30;
  }

  function firstChain(p) {
    return p.chains && p.chains.length > 0 ? p.chains[0] : 'its main chain';
  }

  /** The second step's action: category keywords pick the qualifying position, never the protocol name. */
  function actionFor(p, capital, chain) {
    var c = (p.category || '').toLowerCase();
    var name = p.name;
    if (c.indexOf('lend') >= 0 || c.indexOf('cdp') >= 0 || c.indexOf('collateral') >= 0 || c.indexOf('basis trading') >= 0) {
      return 'Supply $' + capital + ' of USDC to ' + name + ' on ' + chain + ' and borrow a small amount against it.';
    }
    if (c.indexOf('dex') >= 0 || c.indexOf('yield') >= 0 || c.indexOf('farm') >= 0 || c.indexOf('liquidity manager') >= 0) {
      return 'Provide $' + capital + ' of two-sided liquidity to the deepest ' + name + ' pool on ' + chain + '.';
    }
    if (c.indexOf('bridge') >= 0 || c.indexOf('cross chain') >= 0) {
      return 'Bridge $' + capital + ' of USDC to ' + chain + ' through ' + name + ' and leave it in the destination app.';
    }
    if (c.indexOf('restak') >= 0 || c.indexOf('staking') >= 0 || c.indexOf('stake') >= 0) {
      return 'Stake $' + capital + ' of the native asset through ' + name + ' on ' + chain + ' and keep the receipt token.';
    }
    if (c.indexOf('perpetual') >= 0 || c.indexOf('derivative') >= 0 || c.indexOf('synthetic') >= 0) {
      return 'Deposit $' + capital + ' of USDC as margin on ' + name + ' and hold one small hedged position.';
    }
    if (c.indexOf('prediction') >= 0) {
      return 'Fund the ' + name + ' wallet with $' + capital + ' and take one position on a market that closes in seven days.';
    }
    if (c.indexOf('curator') >= 0 || c.indexOf('allocator') >= 0 || c.indexOf('vault') >= 0) {
      return 'Deposit $' + capital + ' of USDC into a curated ' + name + ' vault on ' + chain + ' and keep the share tokens.';
    }
    if (c.indexOf('stable') >= 0) {
      return 'Mint $' + capital + ' of the ' + name + ' stable asset on ' + chain + ' from USDC collateral, then hold the mint.';
    }
    if (c.indexOf('rwa') >= 0 || c.indexOf('treasur') >= 0) {
      return 'Mint $' + capital + ' of the ' + name + ' onchain yield asset on ' + chain + ' and hold it through one distribution.';
    }
    if (c.indexOf('insurance') >= 0 || c.indexOf('cover') >= 0) {
      return 'Buy $' + capital + ' of cover from ' + name + ' on ' + chain + ' and keep the policy active.';
    }
    return 'Deposit $' + capital + ' of USDC into ' + name + ' on ' + chain + ' and keep the position open.';
  }

  function stepText(action, cost, time) {
    var s = action + ' Cost: ' + cost + '. Time: ' + time + '.';
    if (s.length > 600) s = s.slice(0, 596) + '...';
    if (s.length < 20) s += ' Keep the position open and check the protocol page.';
    return s;
  }

  /** Six concrete steps, each with its own cost and time, derived from one snapshot record. */
  function farmSteps(p) {
    var chain = firstChain(p);
    var capital = capitalFor(p);
    var hold = holdDaysFor(ageDays((p.as_of || '2026-11-14'), p.listed_at));
    var gas = capital >= 150 ? 8 : 4;
    return [
      stepText('Open one fresh wallet holding only the funds for this farm, store its seed offline, and fund it with a small amount of the native gas token on ' + chain + '.', 'under $3 of gas and $' + capital + ' of transferable capital', '5 minutes'),
      stepText(actionFor(p, capital, chain), '$' + capital + ' of capital and about $' + gas + ' of gas', '15 minutes to set up'),
      stepText('Repeat one qualifying action every week on ' + chain + ': add to the position, take a small borrow, swap, or vote in one governance poll.', 'about $2 of gas a week', '10 minutes a week'),
      stepText('Leave the position open for at least ' + hold + ' consecutive days so the activity appears in more than one weekly snapshot.', '$' + capital + ' of capital stays in the position', hold + ' days'),
      stepText("Open " + p.name + "'s own published points or rewards page from its app and claim only there; never sign a claim transaction from an unsolicited message.", 'no fee for the check; claim gas under $5', '10 minutes'),
      stepText('Write the wallet address, both dates, every transaction hash and the claimed amount in a farm log so the position can be repeated or unwound.', 'no cash cost, one page of notes', '5 minutes')
    ];
  }

  /** A protocol is pre-token only when the snapshot records no market cap, CoinGecko id or symbol. */
  function isPreToken(p) {
    return p.mcap_usd === null && p.gecko_id === null && p.symbol === null;
  }

  var VERSIONED = /\s(V\d+(\.\d+)?|v\d+(\.\d+)?|\d+\.\d+)$/;

  /** The board may rank a pre-token protocol: no token on record, not a CEX and not a versioned release. */
  function isRankable(p) {
    return isPreToken(p) && p.category !== 'CEX' && !VERSIONED.test(p.name);
  }

  function bySlug(a, b) { return a < b ? -1 : a > b ? 1 : 0; }

  /** 200 rows: the watchlist floor plus the top early protocols below it, ranked by implied value. */
  function buildBoard(snapshot, earlyRows) {
    var asOf = snapshot.as_of;
    var index = {};
    snapshot.protocols.forEach(function (p) { index[p.slug] = p; });
    var chosen = {};
    var missing = [];
    snapshot.watchlist.forEach(function (slug) {
      if (index[slug] !== undefined) chosen[slug] = index[slug];
      else missing.push(slug);
    });
    if (missing.length > 0) throw new Error('snapshot watchlist has no protocol record for: ' + missing.join(', '));

    var early = snapshot.protocols.filter(function (p) {
      return chosen[p.slug] === undefined && isRankable(p) && p.tvl_usd < snapshot.floor_usd;
    }).sort(function (a, b) { return b.tvl_usd - a.tvl_usd || bySlug(a.slug, b.slug); }).slice(0, earlyRows === undefined ? 160 : earlyRows);
    early.forEach(function (p) { chosen[p.slug] = p; });

    var scored = Object.keys(chosen).map(function (slug) {
      var p = chosen[slug];
      var v = valuation(p, asOf, MODEL);
      var p2 = {};
      Object.keys(p).forEach(function (k) { p2[k] = p[k]; });
      p2.as_of = asOf;
      return { p: p, v: v, steps: farmSteps(p2) };
    });
    scored.sort(function (a, b) { return b.v.implied_value_usd - a.v.implied_value_usd || bySlug(a.p.slug, b.p.slug); });
    return scored.map(function (s, i) {
      return {
        rank: i + 1,
        slug: s.p.slug,
        name: s.p.name,
        category: s.p.category,
        chains: s.p.chains,
        tvl_usd: s.p.tvl_usd,
        change_7d: s.p.change_7d,
        mcap_usd: null,
        gecko_id: null,
        symbol: null,
        token_status: 'pre-token',
        listed_at: s.p.listed_at,
        age_days: s.v.age_days,
        implied_value_usd: s.v.implied_value_usd,
        model: s.v,
        farm_steps: s.steps
      };
    });
  }

  /** The live-token set: the market's own market cap, never a model output and never in the board. */
  function buildLive(snapshot, limit) {
    return snapshot.protocols.filter(function (p) { return !isPreToken(p) && p.category !== 'CEX' && p.mcap_usd !== null; })
      .sort(function (a, b) { return b.mcap_usd - a.mcap_usd || b.tvl_usd - a.tvl_usd || bySlug(a.slug, b.slug); })
      .slice(0, limit === undefined ? 24 : limit)
      .map(function (p) {
        return { slug: p.slug, name: p.name, category: p.category, chains: p.chains, tvl_usd: p.tvl_usd, mcap_usd: p.mcap_usd, change_7d: p.change_7d };
      });
  }

  return {
    MODEL: MODEL, VERSION: VERSION, valuation: valuation, ageDays: ageDays,
    capitalFor: capitalFor, holdDaysFor: holdDaysFor, actionFor: actionFor,
    farmSteps: farmSteps, isPreToken: isPreToken, isRankable: isRankable,
    buildBoard: buildBoard, buildLive: buildLive, round4: round4
  };
})();

if (typeof module !== 'undefined' && module.exports) module.exports = API;
if (typeof window !== 'undefined') window.MODEL_API = API;
