// Token Radar's page. It reads window.RADAR (written beside it by main.ts) and window.MODEL_API, which
// is lib/model.ts itself: the same file the program runs, so the implied value and the farm plan the
// page shows are the model's own output, recomputed in front of the reader.
// No network, no framework, no fetch: every byte displayed is in data.js or in this file.
(function () {
  'use strict';

  var DATA = window.RADAR;
  var API = window.MODEL_API;
  if (!DATA || !API) return;

  var WATCH = {};
  (DATA.watchlist_slugs || []).forEach(function (s) { WATCH[s] = true; });

  var state = { q: '', category: 'all', chain: 'all', watch: false, view: 'board', sort: 'rank', dir: 1, protocol: null };

  var fmt = {
    usd: function (n) {
      if (n === null || n === undefined || !isFinite(n)) return 'n/a';
      var a = Math.abs(n);
      if (a >= 1e9) return '$' + (n / 1e9).toFixed(2) + 'B';
      if (a >= 1e6) return '$' + (n / 1e6).toFixed(1) + 'M';
      if (a >= 1e4) return '$' + Math.round(n / 1e3) + 'K';
      return '$' + Math.round(n).toLocaleString('en-US');
    },
    pct: function (n) {
      if (n === null || n === undefined || !isFinite(n)) return 'n/a';
      return (n > 0 ? '+' : '') + n.toFixed(2) + '%';
    },
    age: function (d) {
      if (d === null || d === undefined) return 'unknown';
      if (d >= 365) return (d / 365).toFixed(1) + 'y';
      return Math.round(d) + 'd';
    },
    num: function (n, p) { return Number(n).toFixed(p === undefined ? 2 : p); }
  };

  function node(tag, cls, text) {
    var el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text !== undefined && text !== null) el.textContent = String(text);
    return el;
  }
  function append(parent, kids) {
    kids.forEach(function (k) { if (k) parent.appendChild(k); });
    return parent;
  }

  // ---------------------------------------------------------------- model calls

  // The row as the model wants it; data.js carries the snapshot fields, so nothing is invented here.
  function record(r) {
    return { slug: r.slug, name: r.name, category: r.category, chains: r.chains, tvl_usd: r.tvl_usd, change_7d: r.change_7d, listed_at: r.listed_at, as_of: DATA.as_of };
  }
  function valuation(r) { return API.valuation(record(r), DATA.as_of, DATA.model); }
  function stepsOf(r) { return API.farmSteps(record(r)); }

  // ---------------------------------------------------------------- filtering and sorting

  function filtered() {
    var q = state.q.trim().toLowerCase();
    return DATA.rows.filter(function (r) {
      if (state.watch && !WATCH[r.slug]) return false;
      if (state.category !== 'all' && (r.category || 'Other') !== state.category) return false;
      if (state.chain !== 'all' && (r.chains || []).indexOf(state.chain) < 0) return false;
      if (!q) return true;
      var hay = (r.name + ' ' + r.slug + ' ' + (r.category || '') + ' ' + (r.chains || []).join(' ')).toLowerCase();
      return hay.indexOf(q) >= 0;
    });
  }

  var SORT_KEY = {
    rank: function (r) { return r.rank; },
    implied: function (r) { return r.implied_value_usd; },
    tvl: function (r) { return r.tvl_usd; },
    growth: function (r) { return r.change_7d === null ? -1e9 : r.change_7d; },
    age: function (r) { return r.age_days === null ? -1 : r.age_days; },
    name: function (r) { return r.name.toLowerCase(); }
  };

  function sorted(list) {
    var read = SORT_KEY[state.sort] || SORT_KEY.rank;
    return list.slice().sort(function (a, b) {
      var av = read(a), bv = read(b);
      if (av < bv) return -state.dir;
      if (av > bv) return state.dir;
      return a.rank - b.rank;
    });
  }

  // ---------------------------------------------------------------- hash state

  // A hash is the whole state, not a patch on the last one: a deep link must reproduce exactly the
  // view it names when it is opened in a fresh tab, so every read starts from the defaults.
  function resetState() {
    state.q = '';
    state.category = 'all';
    state.chain = 'all';
    state.watch = false;
    state.view = 'board';
    state.sort = 'rank';
    state.dir = 1;
    state.protocol = null;
  }

  function readHash() {
    resetState();
    var raw = window.location.hash.replace(/^#/, '');
    if (!raw) return;
    var p = new URLSearchParams(raw);
    if (p.get('q')) state.q = p.get('q');
    if (p.get('category')) state.category = p.get('category');
    if (p.get('chain')) state.chain = p.get('chain');
    if (p.get('sort') && SORT_KEY[p.get('sort')]) state.sort = p.get('sort');
    if (p.get('dir')) state.dir = Number(p.get('dir')) < 0 ? -1 : 1;
    if (p.get('watchlist') === '1') state.watch = true;
    if (p.get('view') === 'live') state.view = 'live';
    if (p.get('protocol')) state.protocol = p.get('protocol');
  }

  function writeHash() {
    var p = new URLSearchParams();
    if (state.protocol) p.set('protocol', state.protocol);
    if (state.q) p.set('q', state.q);
    if (state.category !== 'all') p.set('category', state.category);
    if (state.chain !== 'all') p.set('chain', state.chain);
    if (state.sort !== 'rank') p.set('sort', state.sort);
    if (state.dir !== 1) p.set('dir', String(state.dir));
    if (state.watch) p.set('watchlist', '1');
    if (state.view === 'live') p.set('view', 'live');
    var next = p.toString();
    var url = window.location.pathname + window.location.search + (next ? '#' + next : '');
    window.history.replaceState(null, '', url);
  }

  // ---------------------------------------------------------------- header and lede

  function paintHeader() {
    document.getElementById('meta-date').textContent = DATA.as_of;
    document.getElementById('meta-scanned').textContent = DATA.scanned;
    document.getElementById('meta-watch').textContent = DATA.watchlist;
    document.getElementById('meta-ranked').textContent = DATA.board_size;
    document.getElementById('meta-live').textContent = DATA.live_size;
    document.getElementById('meta-model').textContent = DATA.model_version;
    // The snapshot's source names an API endpoint; the page shows the index and the fetch time and drops
    // any address token, so no visible text on this page reads as a link and no source line names one.
    var src = String(DATA.source || '')
      .split(/\s+/)
      .filter(function (word) { return word.indexOf('//') < 0; })
      .join(' ')
      .replace(/\s+,/g, ',')
      .trim();
    document.getElementById('foot-source').textContent = 'Source: ' + src + ' — the sealed snapshot, read once and never fetched by this page.';
    document.getElementById('headline').textContent = DATA.board_size + ' protocols with no token, ranked by what one would be worth.';
    document.getElementById('eyebrow').textContent = 'implied = round( TVL × ' + DATA.model.base_multiple + ' × growth × maturity × breadth )';
    document.getElementById('scope').textContent = DATA.model_version + ' · floor $' + Math.round(DATA.floor_usd / 1e6) + 'M · ' + DATA.watchlist + ' watchlist · ' + DATA.live_size + ' live held apart';
    var m = DATA.model;
    document.getElementById('formula').textContent =
      'implied = round( tvl × ' + m.base_multiple + ' × growth × maturity × breadth )\n' +
      'growth   = 1 + clamp(change_7d, ' + m.growth_floor + '%, +' + m.growth_cap + '%) / 100 × ' + m.growth_weight + '\n' +
      'maturity = ' + m.maturity_floor + ' + min(age_days, ' + m.maturity_days + ') / ' + m.maturity_days + ' × ' + m.maturity_range + '\n' +
      'breadth  = 1 + ' + m.breadth_step + ' × min(chains − 1, ' + m.breadth_cap + ')';
    var facts = document.getElementById('facts');
    facts.textContent = '';
    [
      { b: DATA.scanned, s: 'protocols scanned', c: '' },
      { b: DATA.watchlist + ' / ' + DATA.watchlist, s: 'watchlist covered', c: 'amber' },
      { b: DATA.board_size, s: 'rows ranked', c: 'teal' },
      { b: DATA.live_size, s: 'live tokens, apart', c: '' }
    ].forEach(function (f) {
      append(facts, [append(node('div', 'fact ' + f.c), [node('b', null, f.b), node('span', null, f.s)])]);
    });
  }

  // ---------------------------------------------------------------- controls

  function options(select, values, current, allLabel) {
    select.textContent = '';
    var all = node('option', null, allLabel);
    all.value = 'all';
    select.appendChild(all);
    values.forEach(function (v) {
      var o = node('option', null, v);
      o.value = v;
      if (v === current) o.selected = true;
      select.appendChild(o);
    });
    select.value = current;
  }

  function paintControls() {
    var cats = {}, chains = {};
    DATA.rows.forEach(function (r) {
      cats[r.category || 'Other'] = true;
      (r.chains || []).forEach(function (c) { chains[c] = true; });
    });
    options(document.getElementById('category'), Object.keys(cats).sort(), state.category, 'All categories');
    var chainList = Object.keys(chains).sort(function (a, b) { return a.toLowerCase() < b.toLowerCase() ? -1 : 1; });
    options(document.getElementById('chain'), chainList, state.chain, 'All chains');
    document.getElementById('sort').value = state.sort;
    document.getElementById('q').value = state.q;
    document.getElementById('watch').checked = state.watch;
    document.getElementById('tab-board').setAttribute('aria-pressed', state.view === 'board' ? 'true' : 'false');
    document.getElementById('tab-live').setAttribute('aria-pressed', state.view === 'live' ? 'true' : 'false');
  }

  function wireControls() {
    document.getElementById('q').addEventListener('input', function (e) {
      state.q = e.target.value;
      writeHash();
      paintBoard();
    });
    document.getElementById('category').addEventListener('change', function (e) {
      state.category = e.target.value;
      writeHash();
      paintBoard();
    });
    document.getElementById('chain').addEventListener('change', function (e) {
      state.chain = e.target.value;
      writeHash();
      paintBoard();
    });
    document.getElementById('sort').addEventListener('change', function (e) {
      state.sort = e.target.value;
      state.dir = e.target.value === 'name' || e.target.value === 'rank' ? 1 : -1;
      writeHash();
      paintBoard();
    });
    document.getElementById('watch').addEventListener('change', function (e) {
      state.watch = e.target.checked;
      writeHash();
      paintBoard();
    });
    document.getElementById('tab-board').addEventListener('click', function () { state.view = 'board'; writeHash(); paintControls(); paintBoard(); });
    document.getElementById('tab-live').addEventListener('click', function () { state.view = 'live'; writeHash(); paintControls(); paintBoard(); });
    document.getElementById('reset').addEventListener('click', function () {
      state.q = ''; state.category = 'all'; state.chain = 'all'; state.watch = false; state.sort = 'rank'; state.dir = 1; state.view = 'board';
      writeHash(); paintControls(); paintBoard();
    });
  }

  // ---------------------------------------------------------------- the board table

  var COLUMNS = [
    { key: 'rank', label: '#', cls: 'num' },
    { key: 'name', label: 'Protocol', cls: '' },
    { key: 'tvl', label: 'TVL', cls: 'num' },
    { key: 'growth', label: '7d', cls: 'num' },
    { key: 'age', label: 'Age', cls: 'num' },
    { key: 'implied', label: 'Implied value', cls: 'num' }
  ];

  function headRow() {
    var tr = node('tr');
    COLUMNS.forEach(function (c) {
      var th = node('th', c.cls);
      var b = node('button', null, c.label);
      b.type = 'button';
      b.addEventListener('click', function () {
        if (state.sort === c.key) state.dir = -state.dir;
        else { state.sort = c.key; state.dir = c.key === 'rank' || c.key === 'name' ? 1 : -1; }
        document.getElementById('sort').value = c.key;
        writeHash();
        paintBoard();
      });
      th.appendChild(b);
      if (state.sort === c.key) {
        th.setAttribute('aria-sort', state.dir === 1 ? 'ascending' : 'descending');
        th.appendChild(node('span', 'num', state.dir === 1 ? '↑' : '↓'));
      }
      tr.appendChild(th);
    });
    tr.appendChild(node('th', null, ''));
    return tr;
  }

  function growthCell(v) {
    var cls = v === null || v === undefined ? 'flat' : v > 0 ? 'pos' : v < 0 ? 'neg' : 'flat';
    return node('td', 'num ' + cls, fmt.pct(v));
  }

  function rowNode(r, max) {
    var tr = node('tr');
    tr.dataset.slug = r.slug;
    if (r.rank <= 3 && state.sort === 'rank') tr.className = 'top';
    if (state.protocol === r.slug) tr.dataset.selected = 'true';
    tr.tabIndex = 0;
    tr.setAttribute('role', 'link');
    tr.setAttribute('aria-label', 'Rank ' + r.rank + ', ' + r.name + ', implied ' + fmt.usd(r.implied_value_usd) + '. Open its detail view.');
    append(tr, [
      node('td', 'num rank', r.rank),
      (function () {
        var td = node('td');
        var wrap = node('div', 'proto');
        var title = node('b', null, r.name);
        if (WATCH[r.slug]) title.appendChild(node('span', 'badge', 'watchlist'));
        if (r.rank <= 3) title.appendChild(node('span', 'badge', 'top ' + r.rank));
        append(wrap, [title, node('span', 'slug', r.slug + ' · ' + (r.category || 'Other'))]);
        td.appendChild(wrap);
        return td;
      })(),
      node('td', 'num', fmt.usd(r.tvl_usd)),
      growthCell(r.change_7d),
      node('td', 'num', fmt.age(r.age_days)),
      (function () {
        var td = node('td', 'num');
        var cell = node('div', 'implied-cell');
        var share = node('div', 'share');
        var fill = node('i');
        fill.style.width = Math.max(4, Math.round((r.implied_value_usd / max) * 100)) + '%';
        share.appendChild(fill);
        append(cell, [share, node('b', null, fmt.usd(r.implied_value_usd))]);
        td.appendChild(cell);
        return td;
      })(),
      (function () {
        var td = node('td');
        var b = node('button', 'detail-btn', 'Detail');
        b.type = 'button';
        b.addEventListener('click', function (e) { e.stopPropagation(); openProtocol(r.slug); });
        td.appendChild(b);
        return td;
      })()
    ]);
    tr.addEventListener('click', function () { openProtocol(r.slug); });
    tr.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openProtocol(r.slug); }
    });
    return tr;
  }

  function emptyRow(message) {
    var tr = node('tr');
    var td = node('td');
    td.colSpan = 7;
    var box = node('div', 'empty');
    append(box, [node('p', null, message), (function () {
      var b = node('button', 'ghost', 'Clear filters');
      b.type = 'button';
      b.addEventListener('click', function () { document.getElementById('reset').click(); });
      return b;
    })()]);
    td.appendChild(box);
    tr.appendChild(td);
    return tr;
  }

  function paintBoard() {
    var thead = document.getElementById('thead');
    var tbody = document.getElementById('tbody');
    var title = document.getElementById('board-title');
    var note = document.getElementById('board-note');
    var foot = document.getElementById('table-foot');
    thead.textContent = '';
    tbody.textContent = '';

    if (state.view === 'live') return paintLive(thead, tbody, title, note, foot);

    var list = sorted(filtered());
    thead.appendChild(headRow());
    var max = 1;
    DATA.rows.forEach(function (r) { if (r.implied_value_usd > max) max = r.implied_value_usd; });
    if (list.length === 0) tbody.appendChild(emptyRow('No protocol matches that search and those filters.'));
    list.forEach(function (r) { tbody.appendChild(rowNode(r, max)); });

    title.textContent = 'Ranked board — ' + DATA.model_version;
    var watchShown = list.filter(function (r) { return WATCH[r.slug]; }).length;
    note.textContent = (list.length === 0 ? 'no rows match' : list.length + ' of ' + DATA.board_size + ' rows shown') + (state.watch ? ' · watchlist only' : '') + ' · ' + watchShown + ' watchlist';
    paintChips(list.length);
    foot.textContent = 'Rank 1 to ' + DATA.board_size + ' by implied value, ties broken by slug. Every row is pre-token: no market cap, no CoinGecko id, no ticker on record. Select a row for its arithmetic and its six-step farm plan.';
  }

  // The active filters, written out as chips so a screenshot of a filtered board says what it is.
  function paintChips(shown) {
    var box = document.getElementById('chips');
    if (!box) return;
    box.textContent = '';
    var chips = [];
    if (state.q) chips.push(['search: ' + state.q, 'q']);
    if (state.category !== 'all') chips.push(['category: ' + state.category, 'category']);
    if (state.chain !== 'all') chips.push(['chain: ' + state.chain, 'chain']);
    if (state.watch) chips.push(['watchlist only', 'watch']);
    chips.forEach(function (pair) {
      var chip = node('button', 'fchip');
      chip.type = 'button';
      chip.title = 'Remove this filter';
      append(chip, [node('span', null, pair[0]), node('i', null, '×')]);
      chip.addEventListener('click', function () {
        if (pair[1] === 'q') state.q = '';
        if (pair[1] === 'category') state.category = 'all';
        if (pair[1] === 'chain') state.chain = 'all';
        if (pair[1] === 'watch') state.watch = false;
        writeHash();
        paintControls();
        paintBoard();
      });
      box.appendChild(chip);
    });
    box.hidden = chips.length === 0;
    if (chips.length > 0) box.appendChild(node('span', 'fcount', shown + ' rows'));
  }

  function paintLive(thead, tbody, title, note, foot) {
    var tr = node('tr');
    var chipBox = document.getElementById('chips');
    if (chipBox) { chipBox.textContent = ''; chipBox.hidden = true; }
    ['#', 'Protocol', 'TVL', '7d', 'Market cap', 'Status'].forEach(function (label, i) {
      tr.appendChild(node('th', i === 2 || i === 3 || i === 4 ? 'num' : '', label));
    });
    thead.appendChild(tr);
    DATA.live.forEach(function (r, i) {
      var row = node('tr');
      row.tabIndex = 0;
      append(row, [
        node('td', 'num rank', i + 1),
        (function () {
          var td = node('td');
          var wrap = node('div', 'proto');
          append(wrap, [node('b', null, r.name), node('span', 'slug', r.slug + ' · ' + (r.category || 'Other'))]);
          td.appendChild(wrap);
          return td;
        })(),
        node('td', 'num', fmt.usd(r.tvl_usd)),
        growthCell(r.change_7d),
        node('td', 'num', fmt.usd(r.mcap_usd)),
        (function () { var td = node('td'); td.appendChild(node('span', 'badge', 'trades')); return td; })()
      ]);
      tbody.appendChild(row);
    });
    title.textContent = 'Live tokens — market value, not ranked';
    note.textContent = DATA.live_size + ' protocols already trading, by market cap';
    foot.textContent = 'These protocols have a token that trades, so their value is the market\'s own market cap from the snapshot, not a model output. They are held out of the ranked board so a real valuation is never mixed with an implied one.';
  }

  // ---------------------------------------------------------------- detail view

  function openProtocol(slug) {
    if (!DATA.rows.some(function (r) { return r.slug === slug; })) return;
    state.protocol = slug;
    writeHash();
    paintDetail();
  }

  function closeProtocol() {
    state.protocol = null;
    writeHash();
    document.getElementById('detail').hidden = true;
    document.body.style.overflow = '';
  }

  function wf(label, sub, value, cls) {
    var row = node('div', 'wf ' + (cls || ''));
    var l = node('div', 'wf-label', label);
    if (sub) l.appendChild(node('small', null, sub));
    append(row, [l, node('div', 'wf-val', value)]);
    return row;
  }

  function paintDetail() {
    var r = DATA.rows.filter(function (x) { return x.slug === state.protocol; })[0];
    var panel = document.getElementById('detail');
    var body = document.getElementById('detail-body');
    if (!r) { panel.hidden = true; return; }
    body.textContent = '';

    var v = valuation(r);
    var steps = stepsOf(r);
    var capital = API.capitalFor(r);
    var hold = API.holdDaysFor(r.age_days);
    var agree = v.implied_value_usd === r.implied_value_usd;

    var head = node('div', 'd-head');
    var left = node('div');
    var crumb = node('div', 'd-crumb');
    crumb.appendChild(node('span', 'd-brand', 'Token Radar'));
    crumb.appendChild(node('span', 'scope-sep', '/'));
    crumb.appendChild(node('span', null, 'rank ' + r.rank + ' of ' + DATA.board_size));
    if (WATCH[r.slug]) crumb.appendChild(node('span', 'badge', 'watchlist'));
    var h1 = node('h1', null, r.name);
    h1.id = 'detail-title';
    var tags = node('div', 'd-tags');
    [r.category || 'Other', (r.chains || []).length + ' chain' + ((r.chains || []).length === 1 ? '' : 's'), 'no token on record', 'slug ' + r.slug].forEach(function (t) {
      tags.appendChild(node('span', 'chip', t));
    });
    append(left, [crumb, h1, tags]);
    var close = node('button', 'close', 'Back to the board');
    close.type = 'button';
    close.addEventListener('click', closeProtocol);
    append(head, [left, close]);
    body.appendChild(head);

    var grid = node('div', 'd-grid');
    var colA = node('div');
    var colB = node('div');

    // left: the record's own figures
    var statsCard = node('div', 'card');
    statsCard.appendChild(node('h2', null, 'The record'));
    var stats = node('div', 'stats');
    [
      ['TVL', fmt.usd(r.tvl_usd)],
      ['7-day TVL change', fmt.pct(r.change_7d)],
      ['Tracked for', fmt.age(r.age_days) + (r.age_days === null ? '' : ' · ' + r.age_days + 'd')],
      ['Chains', String((r.chains || []).length)],
      ['Token', 'none on record'],
      ['First listed', r.listed_at || 'unknown']
    ].forEach(function (pair) {
      var s = node('div', 'stat');
      append(s, [node('span', null, pair[0]), node('b', null, pair[1])]);
      stats.appendChild(s);
    });
    statsCard.appendChild(stats);
    var chainLine = node('p', 'dek', 'Counted on: ' + ((r.chains || []).slice(0, 8).join(', ') || 'an unnamed chain') + ((r.chains || []).length > 8 ? ' and ' + ((r.chains || []).length - 8) + ' more' : '') + '.');
    chainLine.style.marginTop = '12px';
    statsCard.appendChild(chainLine);
    statsCard.appendChild(node('p', 'claim', 'A record with no market cap, CoinGecko id or ticker. That is DefiLlama\'s record, not proof a token does not exist — the protocol may have announced one, run points, or never intend one.'));
    colA.appendChild(statsCard);

    // left: the priced model
    var mathCard = node('div', 'card');
    mathCard.appendChild(node('h2', null, 'The arithmetic, in dollars'));
    var wfc = node('div', 'waterfall');
    wfc.appendChild(wf('TVL × ' + DATA.model.base_multiple, 'tv from the snapshot × the base multiple', fmt.usd(v.base_usd)));
    wfc.appendChild(wf('After seven-day growth', 'clamp(change_7d) = ' + fmt.pct(v.growth_pct) + ' → × ' + fmt.num(v.growth_multiplier), fmt.usd(v.after_growth_usd), v.growth_multiplier >= 1 ? 'mult' : 'mult neg'));
    wfc.appendChild(wf('After maturity', 'age ' + (v.age_days === null ? 'unknown → 365d' : v.age_days + 'd') + ' → × ' + fmt.num(v.maturity_multiplier), fmt.usd(v.after_maturity_usd), 'mult'));
    wfc.appendChild(wf('After breadth', v.extra_chains + ' extra chain' + (v.extra_chains === 1 ? '' : 's') + ' → × ' + fmt.num(v.breadth_multiplier), fmt.usd(Math.round(v.after_maturity_usd * v.breadth_multiplier)), 'mult'));
    wfc.appendChild(wf('Implied value', 'rounded to the dollar', fmt.usd(v.implied_value_usd), 'total'));
    mathCard.appendChild(wfc);
    var check = node('p', 'claim', agree
      ? 'This page recomputed the row with the model\'s own function and got ' + fmt.usd(v.implied_value_usd) + ', the number board.json carries. The model is ' + DATA.model_version + '.'
      : 'Recomputed ' + fmt.usd(v.implied_value_usd) + ', which differs from the board\'s ' + fmt.usd(r.implied_value_usd) + ': the data would be stale.');
    mathCard.appendChild(check);
    colA.appendChild(mathCard);

    // right: the farm plan
    var planCard = node('div', 'card');
    planCard.appendChild(node('h2', null, 'Farm plan — six steps, each with its cost and its time'));
    var plans = node('div', 'plans');
    steps.forEach(function (text, i) {
      var at = text.indexOf(' Cost: ');
      var action = at >= 0 ? text.slice(0, at) : text;
      var tail = at >= 0 ? text.slice(at + 6) : '';
      var timeAt = tail.indexOf('. Time: ');
      var cost = timeAt >= 0 ? tail.slice(0, timeAt) : tail.replace(/\.$/, '');
      var time = timeAt >= 0 ? tail.slice(timeAt + 8).replace(/\.$/, '') : '';
      var row = node('div', 'step');
      var bodyWrap = node('div', 'step-body');
      var meta = node('div', 'step-meta');
      meta.appendChild(node('span', 'pill cost', 'cost ' + cost));
      meta.appendChild(node('span', 'pill time', time));
      append(bodyWrap, [node('p', 'step-text', action), meta]);
      append(row, [node('div', 'step-no', i + 1), bodyWrap]);
      plans.appendChild(row);
    });
    planCard.appendChild(plans);
    var total = node('div', 'plan-total');
    total.innerHTML = '';
    append(total, [
      node('span', null, 'This plan asks for '),
      node('b', null, '$' + capital),
      node('span', null, ' of capital, about '),
      node('b', null, '$' + (capital >= 150 ? 8 : 4) + ' of setup gas plus $2 a week'),
      node('span', null, ', and a hold of '),
      node('b', null, hold + ' days'),
      node('span', null, '. Six steps, all scored from this protocol\'s own category, chains, TVL and age — nothing here is written per name.')
    ]);
    planCard.appendChild(total);
    planCard.appendChild(node('p', 'claim', 'No token is promised by this page. A record with no token is DefiLlama\'s record, not proof a launch is coming: check the protocol\'s own channels before you commit capital, and never sign a claim from a link you did not open yourself.'));
    colB.appendChild(planCard);

    // right: the neighbours, a full-width strip under the two columns so the plan fits one screen
    var nearCard = node('div', 'card near');
    nearCard.appendChild(node('h2', null, 'Near it on the board'));
    var near = DATA.rows.filter(function (x) { return x.rank >= r.rank - 2 && x.rank <= r.rank + 2 && x.slug !== r.slug; });
    var nearRow = node('div', 'near-row');
    near.forEach(function (x) {
      var btn = node('button', 'near-btn');
      btn.type = 'button';
      append(btn, [node('span', 'near-rank', '#' + x.rank), node('span', 'near-name', x.name), node('span', 'near-val', fmt.usd(x.implied_value_usd))]);
      btn.addEventListener('click', function () { openProtocol(x.slug); });
      nearRow.appendChild(btn);
    });
    nearCard.appendChild(nearRow);

    append(grid, [colA, colB]);
    body.appendChild(grid);
    body.appendChild(nearCard);

    panel.hidden = false;
    panel.scrollTop = 0;
    document.body.style.overflow = 'hidden';
    document.title = r.name + ' — Token Radar';
  }

  // ---------------------------------------------------------------- boot

  readHash();
  paintHeader();
  paintControls();
  wireControls();
  paintBoard();
  if (state.protocol) paintDetail();

  window.addEventListener('hashchange', function () {
    var before = state.protocol;
    readHash();
    paintControls();
    paintBoard();
    if (state.protocol !== before) {
      if (state.protocol) paintDetail();
      else closeProtocol();
    }
  });
  window.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && state.protocol) closeProtocol();
  });
})();
