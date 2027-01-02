/*
 * Dylan's Island · project demos.
 * One small toy per project. Each demo runs in its own shadow root, so its
 * styles never clash with the island or the quick view. The quick view drawer
 * and the island project sheet both mount demos through DI.demos.mount().
 *
 *   var stop = DI.demos.mount(hostElement, 'orderbook', { dark: false });
 *   stop();   // clears timers when the sheet closes
 *
 * Every demo says it is a toy. None of them show real results.
 */
(function (g) {
  'use strict';

  var doc = g.document;
  var motionQ = g.matchMedia('(prefers-reduced-motion: reduce)');
  var calm = function () { return motionQ.matches; };
  var esc = function (v) { return String(v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var IC = { play: 'M7 4v16l13-8Z' };
  var svg = function (n, st) { return '<svg class="ico" aria-hidden="true" viewBox="0 0 24 24"' + (st ? ' style="' + st + '"' : '') + '><path d="' + IC[n] + '"/></svg>'; };

  var CSS = [
    ':host{display:block;color-scheme:light;--card:#fff;--inset:#F3F1EC;--ink:#15171C;--sub:#474C57;--mute:#5A606C;--line:rgba(21,23,28,.09);--line2:rgba(21,23,28,.16);--track:#ECE9E2;--chip:#F3F1EC;--ribbon:#15171C;--coral:#FF6B57;--mint:#3DD6A3;--cob:#2F5BFF;--on:#fff;--ok:#0E9F6E;--ok-t:#D5F6E9;--ok-i:#067A55;--warn-t:#FFF0C7;--warn-i:#8A5A00;--bad:#FF6B57;--bad-t:#FFE6E0;--bad-i:#B5341F;--info-t:#E3E9FF;--info-i:#2648E6;--fd:"Bricolage Grotesque","Segoe UI",Arial,sans-serif;--fb:"Geist","Segoe UI",Arial,sans-serif;--fm:"JetBrains Mono",ui-monospace,monospace;--spring:cubic-bezier(.34,1.56,.64,1);font:15px/1.5 var(--fb);color:var(--ink)}',
    ':host([data-mode="dark"]){color-scheme:dark;--card:#161A21;--inset:#1D222B;--ink:#F2F1EC;--sub:#BCC2CC;--mute:#9BA2AE;--line:rgba(242,241,236,.09);--line2:rgba(242,241,236,.17);--track:#262C36;--chip:#1F252E;--ribbon:#0B0D10;--coral:#FF7A66;--mint:#4BE0AE;--cob:#8FA6FF;--on:#0E1014;--ok:#4BE0AE;--ok-t:rgba(75,224,174,.14);--ok-i:#4BE0AE;--warn-t:rgba(255,201,77,.14);--warn-i:#FFC94D;--bad:#FF7A66;--bad-t:rgba(255,122,102,.14);--bad-i:#FF8F7D;--info-t:rgba(143,166,255,.16);--info-i:#A3B6FF}',
    '*{box-sizing:border-box;min-width:0}[hidden]{display:none!important}button,input{font:inherit;color:inherit}button{cursor:pointer}button:disabled{cursor:not-allowed;opacity:.5}:focus-visible{outline:2px solid var(--cob);outline-offset:2px}p{margin:0}',
    '.num{font-variant-numeric:tabular-nums}.ico{width:16px;height:16px;flex:none;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}',
    '.demo{border-radius:22px;background:var(--inset);border:1px solid var(--line);padding:18px;display:grid;gap:14px}.dh{display:flex;align-items:baseline;justify-content:space-between;gap:10px;flex-wrap:wrap}.dh b{font:700 16px/1.2 var(--fd)}.dh span{font:500 12px/1.3 var(--fm);color:var(--mute)}',
    '.db{min-height:44px;padding:0 14px;display:inline-flex;align-items:center;gap:8px;border-radius:12px;border:1px solid var(--line2);background:var(--card);font:600 13px/1.2 var(--fb);text-align:left;transition:transform .45s var(--spring),background-color .15s}.db:hover{transform:translateY(-2px)}.db:active{transform:scale(.95)}.db[aria-pressed=true]{background:var(--cob);color:var(--on);border-color:transparent}.dbs{display:flex;flex-wrap:wrap;gap:8px}',
    '.pill{height:28px;padding:0 10px;display:inline-flex;align-items:center;gap:7px;border-radius:999px;font:600 12px/1 var(--fb);white-space:nowrap}.lab{font:600 12px/1 var(--fm);letter-spacing:.08em;text-transform:uppercase;color:var(--mute)}.tags{display:flex;flex-wrap:wrap;gap:6px}.tg{padding:4px 9px;border-radius:999px;background:var(--card);font:500 12px/1.3 var(--fm);color:var(--sub)}',
    '.dlog{max-height:150px;overflow-y:auto;padding:10px 12px;border-radius:14px;background:var(--card);border:1px solid var(--line);font:500 12.5px/1.6 var(--fm);color:var(--sub)}.g{color:var(--ok-i)}.r{color:var(--bad-i)}',
    '.stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(110px,1fr));gap:8px}.stat{padding:10px 12px;border-radius:14px;background:var(--card);border:1px solid var(--line)}.stat small{display:block;font:500 11px/1.2 var(--fm);color:var(--mute)}.stat b{display:block;margin-top:6px;font:800 20px/1 var(--fd)}.up{color:var(--ok-i)}.dn{color:var(--bad-i)}',
    '.book{display:grid;gap:3px;font:500 13px/1 var(--fm)}.lvl{position:relative;display:flex;justify-content:space-between;padding:8px 10px;border-radius:8px;overflow:hidden;background:var(--card)}.lvl i{position:absolute;top:0;bottom:0;right:0;opacity:.22}.lvl span{position:relative}.lvl.a i{background:var(--coral)}.lvl.b i{background:var(--mint)}.lvl.m{background:none;color:var(--mute);justify-content:center}',
    '.ob{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.2fr);gap:14px}.halt{padding:10px 12px;border-radius:12px;background:var(--bad-t);color:var(--bad-i);font:700 13px/1.3 var(--fm)}',
    '.flow{display:flex;align-items:center;gap:8px;flex-wrap:wrap}.node{padding:10px 12px;border-radius:12px;background:var(--card);border:1px solid var(--line2);font:700 12px/1 var(--fm);transition:background-color .2s,color .2s,transform .4s var(--spring)}.node.hot{background:var(--cob);color:var(--on);transform:translateY(-3px)}.farrow{color:var(--mute)}.stack{display:grid;gap:6px}',
    '.ans{padding:12px 14px;border-radius:14px;background:var(--card);border:1px solid var(--line);font-size:15px;line-height:1.5}',
    '.twin{display:grid;grid-template-columns:1fr 1fr;gap:12px}.mini{width:100%;border-collapse:separate;border-spacing:0;background:var(--card);border:1px solid var(--line);border-radius:14px;overflow:hidden;font:500 12.5px/1.2 var(--fm)}.mini caption{padding:0 0 6px;text-align:left;font:600 11px/1 var(--fm);letter-spacing:.06em;text-transform:uppercase;color:var(--mute)}.mini th,.mini td{padding:7px 9px;text-align:left;border-bottom:1px solid var(--line)}.mini tr:last-child td{border-bottom:0}.mini th{color:var(--mute);font-weight:600}.mini tr.bad td{background:var(--bad-t);color:var(--bad-i)}.mini tr.new td{background:var(--ok-t)}',
    '.steps{display:grid;gap:8px}.stp{display:flex;gap:12px;align-items:center;padding:10px 12px;border-radius:14px;background:var(--card);border:1px solid var(--line);transition:border-color .2s,transform .4s var(--spring)}.stp>b{width:30px;height:30px;flex:none;border-radius:10px;display:grid;place-items:center;background:var(--chip);font:700 12px/1 var(--fm)}.stp.hot{border-color:var(--cob);transform:translateX(4px)}.stp.hot>b{background:var(--cob);color:var(--on)}.stp.okk>b{background:var(--ok-t);color:var(--ok-i)}.stp div{flex:1}.stp p{font-size:13px;color:var(--sub)}.stp strong{font:600 14px/1.3 var(--fb)}',
    '.gauge{height:10px;border-radius:99px;background:var(--track);overflow:hidden}.gauge i{display:block;height:100%;border-radius:99px;background:var(--ok);transition:width .5s var(--spring)}.cyc{display:flex;gap:6px;align-items:flex-end;height:64px;padding:8px 10px;border-radius:14px;background:var(--card);border:1px solid var(--line)}.cyc i{flex:1;border-radius:4px 4px 2px 2px;background:var(--cob);transition:height .3s}.cyc i.x{background:var(--coral)}',
    '.fmap{display:grid;gap:2px;width:168px;aspect-ratio:1;padding:6px;border-radius:14px;background:var(--card);border:1px solid var(--line)}.fmap i{border-radius:2px;transition:background-color .35s}.cnn{display:flex;gap:16px;align-items:center;flex-wrap:wrap}.outs{display:flex;gap:2px;align-items:flex-end;height:60px;flex:1;min-width:180px}.outs i{flex:1;border-radius:2px;background:var(--track)}.outs i.top{background:var(--ok)}',
    '.sl{display:grid;gap:10px}.sl label{display:grid;grid-template-columns:170px minmax(0,1fr) 56px;align-items:center;gap:10px;font-size:13px}.sl input{accent-color:var(--cob);width:100%;height:28px}.sl output{font:600 13px/1 var(--fm);text-align:right}.payload{margin:0;padding:10px 12px;border-radius:12px;background:var(--ribbon);color:#E6E9EE;font:500 12.5px/1.5 var(--fm);overflow-x:auto}',
    '.bsk{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:6px}.bsk div{padding:8px 10px;border-radius:12px;background:var(--card);border:1px solid var(--line);font:500 12px/1.5 var(--fm);color:var(--mute);transition:border-color .2s}.bsk div.hit{border-color:var(--cob);color:var(--ink)}.rules{display:grid;gap:6px}.rules div{display:grid;grid-template-columns:minmax(0,1fr) 80px 48px;gap:8px;align-items:center;padding:8px 12px;border-radius:12px;background:var(--card);border:1px solid var(--line);font:500 13px/1.2 var(--fb)}.rules small{font:500 12px/1 var(--fm);color:var(--mute);text-align:right}',
    '@media (max-width:640px){.ob,.twin{grid-template-columns:1fr}.sl label{grid-template-columns:1fr 56px}.sl label span{grid-column:1/-1}}',
    '@media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}'
  ].join('\n');

  var sheet = null;
  function styleRoot(root) {
    try {
      if (!sheet && g.CSSStyleSheet && 'adoptedStyleSheets' in doc) { sheet = new g.CSSStyleSheet(); sheet.replaceSync(CSS); }
      if (sheet) { root.adoptedStyleSheets = [sheet]; return; }
    } catch (e) { sheet = null; }
    var st = doc.createElement('style');
    st.textContent = CSS;
    root.appendChild(st);
  }

  var head = function (t, note) { return '<div class="dh"><b>' + t + '</b><span>' + note + '</span></div>'; };
  var rng = function (seed) { return function () { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; };
  var D = {};

  D.orderbook = function (el) {
    var LIMIT = 15, mid = 10050, asks = [], bids = [], lots = [], realized = 0, log = [], halted = false, msg = '';
    var rnd = rng(3);
    var $ = function (s) { return el.querySelector(s); };
    var build = function () { asks = []; bids = []; for (var i = 1; i <= 5; i++) { asks.push({ p: mid + i, q: 1 + Math.floor(rnd() * 5) }); bids.push({ p: mid - i, q: 1 + Math.floor(rnd() * 5) }); } };
    var apply = function (o, side, p) { var s = side === 'B' ? 1 : -1; if (o.lots.length && o.lots[0].s === -s) { var lot = o.lots.shift(); o.realized += s === 1 ? lot.p - p : p - lot.p; } else o.lots.push({ s: s, p: p }); };
    var pos = function () { return lots.reduce(function (a, l) { return a + l.s; }, 0); };
    var unreal = function () { return lots.reduce(function (a, l) { return a + l.s * (mid - l.p); }, 0); };
    var sg = function (v) { return (v > 0 ? '+' : '') + v; };
    var cl = function (v) { return v > 0 ? 'up' : v < 0 ? 'dn' : ''; };
    var check = function () { if (!halted && realized + unreal() <= -LIMIT) { halted = true; log.push({ k: 'HALT' }); } };
    var draw = function () {
      var mq = Math.max.apply(null, asks.concat(bids).map(function (l) { return l.q; }));
      $('.book').innerHTML = asks.slice().reverse().map(function (l) { return '<div class="lvl a"><i style="width:' + (l.q / mq) * 100 + '%"></i><span>ASK ' + l.p + '</span><span>' + l.q + '</span></div>'; }).join('') + '<div class="lvl m"><span>MID ' + mid + '</span></div>' + bids.map(function (l) { return '<div class="lvl b"><i style="width:' + (l.q / mq) * 100 + '%"></i><span>BID ' + l.p + '</span><span>' + l.q + '</span></div>'; }).join('');
      var u = unreal(), tot = realized + u;
      $('[data-s]').innerHTML = '<div class="stat"><small>Position</small><b class="num ' + cl(pos()) + '">' + sg(pos()) + '</b></div><div class="stat"><small>Realized PnL (FIFO)</small><b class="num ' + cl(realized) + '">' + sg(realized) + '</b></div><div class="stat"><small>Unrealized PnL</small><b class="num ' + cl(u) + '">' + sg(u) + '</b></div><div class="stat"><small>Loss limit</small><b class="num ' + (tot <= -LIMIT * 0.6 ? 'dn' : '') + '">' + sg(tot) + ' / -' + LIMIT + '</b></div>';
      $('[data-l]').innerHTML = (log.length ? log.slice().reverse().map(function (e, i) { return e.k === 'HALT' ? '<div class="r">#' + (log.length - i) + ' KILL SWITCH: trading halted</div>' : '<div>#' + (log.length - i) + ' TRADE ' + (e.side === 'B' ? 'BUY' : 'SELL') + ' 1 @ ' + e.p + '</div>'; }).join('') : '<div>The event log is empty. Place an order.</div>') + (msg ? '<div class="g">' + esc(msg) + '</div>' : '');
      $('.halt').hidden = !halted;
      [].forEach.call(el.querySelectorAll('[data-t]'), function (b) { b.disabled = halted; });
    };
    var trade = function (side) {
      if (halted) return;
      if (Math.abs(pos() + (side === 'B' ? 1 : -1)) > 8) { msg = 'Position limit is 8 lots in this demo.'; draw(); return; }
      var book = side === 'B' ? asks : bids, lvl = book[0], o = { lots: lots, realized: realized };
      apply(o, side, lvl.p); lots = o.lots; realized = o.realized; lvl.q--;
      if (lvl.q <= 0) { book.shift(); book.push({ p: side === 'B' ? book[book.length - 1].p + 1 : book[book.length - 1].p - 1, q: 3 }); }
      log.push({ k: 'TRADE', side: side, p: lvl.p }); msg = ''; check(); draw();
    };
    var replay = function () {
      var o = { lots: [], realized: 0 }, n = 0;
      log.forEach(function (e) { if (e.k === 'TRADE') { apply(o, e.side, e.p); n++; } });
      var ok = o.realized === realized && JSON.stringify(o.lots) === JSON.stringify(lots);
      msg = (ok ? 'Replayed ' + n + ' trade records. Rebuilt state matches: ' : 'Mismatch after replay: ') + 'position ' + o.lots.reduce(function (a, l) { return a + l.s; }, 0) + ', realized ' + o.realized + ' ticks.';
      draw();
    };
    el.innerHTML = head('Try it: send orders to the matching engine', 'Toy version in your browser. Prices are integer ticks.') + '<div class="halt" hidden>Kill switch tripped. Loss limit hit, trading is halted.</div><div class="ob"><div class="book" aria-label="Order book"></div><div style="display:grid;gap:10px;align-content:start"><div class="dbs"><button class="db" type="button" data-t="B">Buy 1 at market</button><button class="db" type="button" data-t="S">Sell 1 at market</button></div><div class="stats" data-s></div><div class="dbs"><button class="db" type="button" data-r>Replay event log</button><button class="db" type="button" data-x>Reset</button></div></div></div><div class="dlog" aria-live="polite" data-l></div>';
    [].forEach.call(el.querySelectorAll('[data-t]'), function (b) { b.addEventListener('click', function () { trade(b.dataset.t); }); });
    $('[data-r]').addEventListener('click', replay);
    $('[data-x]').addEventListener('click', function () { lots = []; realized = 0; log = []; halted = false; msg = 'Session reset.'; build(); draw(); });
    build(); draw();
    var id = calm() ? 0 : setInterval(function () { if (halted) return; mid += Math.round((rnd() - 0.5) * 6); build(); check(); draw(); }, 1100);
    return function () { clearInterval(id); };
  };

  D.agents = function (el) {
    var Q = [
      { q: 'When is the next bus to South Campus?', a: 'bus', ans: 'The planner sent this to the bus agent. In the real bot it fetched bus times through an MCP tool, then the final router wrote the answer.' },
      { q: 'When does spring break start?', a: 'cal', ans: 'The planner sent this to the calendar agent, which read the academic calendar. The final router turned it into one reply.' },
      { q: 'How do I get a parking permit?', a: 'wiki', ans: 'The planner sent this to the wiki agent, which searched the university wiki with RAG. The final router answered from that page.' }
    ];
    var ts = [];
    el.innerHTML = head('Try it: route a question', 'Demo of the routing path only. No live data.') + '<div class="dbs">' + Q.map(function (x, i) { return '<button class="db" type="button" aria-pressed="false" data-q="' + i + '">' + esc(x.q) + '</button>'; }).join('') + '</div><div class="flow"><span class="node" data-n="p">PLANNER</span><span class="farrow">→</span><span class="stack"><span class="node" data-n="wiki">WIKI</span><span class="node" data-n="bus">BUS</span><span class="node" data-n="cal">CALENDAR</span><span class="node">+2 MORE</span></span><span class="farrow">→</span><span class="node" data-n="r">FINAL ROUTER</span></div><p class="ans" aria-live="polite">Pick a question to watch it move through the agents.</p>';
    var clear = function () { ts.forEach(clearTimeout); ts.length = 0; [].forEach.call(el.querySelectorAll('.node'), function (n) { n.classList.remove('hot'); }); };
    var n = function (k) { return el.querySelector('[data-n="' + k + '"]'); };
    [].forEach.call(el.querySelectorAll('[data-q]'), function (b) {
      b.addEventListener('click', function () {
        clear();
        [].forEach.call(el.querySelectorAll('[data-q]'), function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        var x = Q[+b.dataset.q], ans = el.querySelector('.ans'), d = calm() ? 0 : 480;
        ans.textContent = 'Thinking…';
        n('p').classList.add('hot');
        ts.push(setTimeout(function () { n('p').classList.remove('hot'); n(x.a).classList.add('hot'); }, d));
        ts.push(setTimeout(function () { n(x.a).classList.remove('hot'); n('r').classList.add('hot'); }, d * 2));
        ts.push(setTimeout(function () { ans.textContent = x.ans; }, d * 3));
      });
    });
    return clear;
  };

  D.methods = function (el) {
    var M = [['SFT', 'Supervised fine-tuning. Train the model on example answers written for the task, so it learns the format and style first.'], ['PPO', 'A reward model scores each answer, and reinforcement learning pushes the model toward higher scores while keeping it close to where it started.'], ['DPO', 'Learn straight from pairs of a preferred and a rejected answer. No separate reward model is needed.'], ['GRPO', 'Sample a group of answers for each prompt and score each one against the group average. No value model is needed.']];
    el.innerHTML = head('Try it: pick a method', 'All four ran on SmolLM2-135M.') + '<div class="dbs" role="group" aria-label="Alignment methods">' + M.map(function (m, i) { return '<button class="db" type="button" aria-pressed="false" data-m="' + i + '">' + m[0] + '</button>'; }).join('') + '</div><p class="ans" aria-live="polite"></p>';
    var pick = function (i) { [].forEach.call(el.querySelectorAll('[data-m]'), function (b) { b.setAttribute('aria-pressed', String(+b.dataset.m === i)); }); el.querySelector('.ans').textContent = M[i][1]; };
    [].forEach.call(el.querySelectorAll('[data-m]'), function (b) { b.addEventListener('click', function () { pick(+b.dataset.m); }); });
    pick(0);
    return null;
  };

  D.sync = function (el) {
    var SRC = [{ id: 101, name: 'Northwind', amt: 1200 }, { id: 102, name: 'Contoso', amt: 860 }, { id: 103, name: 'Fabrikam', amt: 430 }, { id: 104, name: 'Tailspin', amt: 990 }, { id: 105, name: 'Litware', amt: 310 }];
    var target = [], bad = [], fresh = [], n = 0;
    var EMPTY = '<div>Target is empty. Run the load.</div>';
    el.innerHTML = head('Try it: load twice, then run the compare job', 'Sample records in your browser.') + '<div class="dbs"><button class="db" type="button" data-a="load">Run load (upsert)</button><button class="db" type="button" data-a="drift">Change a target record</button><button class="db" type="button" data-a="cmp">Run compare job</button><button class="db" type="button" data-a="reset">Reset</button></div><div class="twin"><table class="mini" data-src></table><table class="mini" data-dst></table></div><div class="dlog" aria-live="polite" data-l>' + EMPTY + '</div>';
    var row = function (r, cls) { return '<tr class="' + (cls || '') + '"><td class="num">' + r.id + '</td><td>' + esc(r.name) + '</td><td class="num">' + r.amt + '</td></tr>'; };
    var find = function (id) { return target.filter(function (x) { return x.id === id; })[0]; };
    var draw = function () {
      el.querySelector('[data-src]').innerHTML = '<caption>Source system</caption><tr><th>id</th><th>name</th><th>amount</th></tr>' + SRC.map(function (r) { return row(r); }).join('');
      el.querySelector('[data-dst]').innerHTML = '<caption>PostgreSQL target</caption><tr><th>id</th><th>name</th><th>amount</th></tr>' + (target.length ? target.map(function (r) { return row(r, bad.indexOf(r.id) >= 0 ? 'bad' : fresh.indexOf(r.id) >= 0 ? 'new' : ''); }).join('') : '<tr><td colspan="3">No rows yet</td></tr>');
    };
    var say = function (h) { el.querySelector('[data-l]').insertAdjacentHTML('afterbegin', '<div>' + h + '</div>'); };
    var act = {
      load: function () {
        var ins = 0, up = 0, same = 0; fresh = []; bad = [];
        SRC.forEach(function (s) { var t = find(s.id); if (!t) { target.push({ id: s.id, name: s.name, amt: s.amt }); ins++; fresh.push(s.id); } else if (t.amt !== s.amt || t.name !== s.name) { t.amt = s.amt; t.name = s.name; up++; } else same++; });
        target.sort(function (a, b) { return a.id - b.id; });
        say('<span class="g">Load done: ' + ins + ' inserted, ' + up + ' updated, ' + same + ' unchanged.</span>' + (ins === 0 && up === 0 ? ' Safe to re-run, no duplicates.' : ''));
      },
      drift: function () {
        if (!target.length) { say('Run the load first.'); return; }
        var t = target[n++ % target.length]; t.amt += 50; fresh = []; bad = [];
        say('Record ' + t.id + ' changed in the target only (amount is now ' + t.amt + ').');
      },
      cmp: function () {
        bad = []; fresh = [];
        var miss = SRC.filter(function (s) { return !find(s.id); }).map(function (s) { return s.id; });
        SRC.forEach(function (s) { var t = find(s.id); if (t && (t.amt !== s.amt || t.name !== s.name)) bad.push(s.id); });
        if (!miss.length && !bad.length) say('<span class="g">Compare job: both systems match.</span>');
        else say('<span class="r">Compare job: ' + bad.length + ' ' + (bad.length === 1 ? 'record does' : 'records do') + ' not match' + (bad.length ? ' (' + bad.join(', ') + ')' : '') + ', ' + miss.length + ' missing in the target.</span>');
      },
      reset: function () { target = []; bad = []; fresh = []; n = 0; el.querySelector('[data-l]').innerHTML = EMPTY; }
    };
    [].forEach.call(el.querySelectorAll('[data-a]'), function (b) { b.addEventListener('click', function () { act[b.dataset.a](); draw(); }); });
    draw();
    return null;
  };

  D.pipeline = function (el) {
    var ST = [['Ingest USCIS and DOL H-1B data', 'One store shows which companies actually sponsor.', 'Works today'], ['Scrape company career pages', 'A background job collects open roles.', 'Works today'], ['Link roles to sponsoring companies', 'Each open role is tied to a company that sponsors.', 'Works today'], ['Tailor the resume with LangChain', 'Match the resume to each job description.', 'Still being built']];
    var ts = [];
    el.innerHTML = head('Try it: run the flow', 'A walkthrough of the pipeline. No live data.') + '<div class="dbs"><button class="db" type="button" data-go>' + svg('play', 'width:14px;height:14px') + 'Run the flow</button></div><div class="steps">' + ST.map(function (s, i) { var wip = i === 3; return '<div class="stp"><b class="num">0' + (i + 1) + '</b><div><strong>' + esc(s[0]) + '</strong><p>' + esc(s[1]) + '</p></div><span class="pill" style="background:var(' + (wip ? '--warn-t' : '--ok-t') + ');color:var(' + (wip ? '--warn-i' : '--ok-i') + ')">' + s[2] + '</span></div>'; }).join('') + '</div><p class="ans" aria-live="polite">Press run to walk through each step.</p>';
    var steps = function () { return [].slice.call(el.querySelectorAll('.stp')); };
    var clear = function () { ts.forEach(clearTimeout); ts.length = 0; steps().forEach(function (x) { x.classList.remove('hot', 'okk'); }); };
    el.querySelector('[data-go]').addEventListener('click', function () {
      clear();
      var d = calm() ? 0 : 650, ans = el.querySelector('.ans');
      ST.forEach(function (s, i) {
        ts.push(setTimeout(function () {
          steps().forEach(function (x, j) { x.classList.toggle('hot', j === i); if (j < i) x.classList.add('okk'); });
          ans.textContent = i === 3 ? 'Resume tailoring is the part that is still being built.' : 'Step ' + (i + 1) + ': ' + s[0] + '.';
        }, d * i));
      });
    });
    return clear;
  };

  D.fab = function (el) {
    var TOOLS = ['Etcher', 'CVD', 'CMP', 'Litho'], ORDER = ['idle', 'setup', 'processing'];
    var tool = 0, state = 'idle', up = 0, down = 0, wafers = 0, good = 0, cycles = [], log = [];
    var rnd = rng(9);
    el.innerHTML = head('Try it: run a simulated tool', 'Toy numbers in your browser, not real fab data.') + '<div class="dbs" role="group" aria-label="Tool">' + TOOLS.map(function (t, i) { return '<button class="db" type="button" aria-pressed="' + (i === 0) + '" data-tool="' + i + '">' + t + '</button>'; }).join('') + '</div><div class="stats" data-s></div><div><p class="lab" style="margin-bottom:6px">OEE = availability × performance × quality</p><div class="gauge"><i data-g style="width:0"></i></div></div><div><p class="lab" style="margin-bottom:6px">Last cycle times (red = anomaly, z-score over 2)</p><div class="cyc" data-c></div></div><div class="dbs"><button class="db" type="button" data-cmd="s1f1">Send S1F1 (are you there?)</button><button class="db" type="button" data-cmd="start">Send START</button><button class="db" type="button" data-cmd="alarm">Raise alarm</button><button class="db" type="button" data-cmd="clear">Clear alarm</button></div><div class="dlog" aria-live="polite" data-l></div>';
    var say = function (t, c) { log.unshift('<div class="' + (c || '') + '">' + esc(TOOLS[tool]) + ': ' + esc(t) + '</div>'); log = log.slice(0, 30); };
    var sum = function (a) { return a.reduce(function (x, y) { return x + y; }, 0); };
    var oee = function () {
      var avail = up + down ? up / (up + down) : 1;
      var perf = cycles.length ? Math.min(1, (10 * cycles.length) / sum(cycles)) : 1;
      var qual = wafers ? good / wafers : 1;
      return { avail: avail, perf: perf, qual: qual, all: avail * perf * qual };
    };
    var zflag = function (c) { if (cycles.length < 4) return false; var m = sum(cycles) / cycles.length; var sd = Math.sqrt(cycles.reduce(function (a, b) { return a + Math.pow(b - m, 2); }, 0) / cycles.length) || 1; return (c - m) / sd > 2; };
    var pct = function (v) { return Math.round(v * 100) + '%'; };
    var draw = function () {
      var o = oee(), col = state === 'down' ? 'dn' : state === 'processing' ? 'up' : '';
      el.querySelector('[data-s]').innerHTML = '<div class="stat"><small>State</small><b class="' + col + '">' + state + '</b></div><div class="stat"><small>OEE</small><b class="num">' + pct(o.all) + '</b></div><div class="stat"><small>Availability</small><b class="num">' + pct(o.avail) + '</b></div><div class="stat"><small>Performance</small><b class="num">' + pct(o.perf) + '</b></div><div class="stat"><small>Quality</small><b class="num">' + pct(o.qual) + '</b></div><div class="stat"><small>Wafers</small><b class="num">' + wafers + '</b></div>';
      el.querySelector('[data-g]').style.width = pct(o.all);
      var last = cycles.slice(-14), mx = Math.max.apply(null, [20].concat(last));
      el.querySelector('[data-c]').innerHTML = last.map(function (c) { return '<i class="' + (c > 15 ? 'x' : '') + '" style="height:' + (c / mx) * 100 + '%" title="' + c + 's"></i>'; }).join('') || '<span style="font:500 12px var(--fm);color:var(--mute)">No cycles yet</span>';
      el.querySelector('[data-l]').innerHTML = log.join('') || '<div>Waiting for the tool to start.</div>';
    };
    var step = function () {
      if (state === 'down') { down++; draw(); return; }
      up++;
      state = ORDER[(ORDER.indexOf(state) + 1) % ORDER.length];
      if (state === 'idle') {
        var c = rnd() < 0.15 ? 18 + Math.round(rnd() * 4) : 9 + Math.round(rnd() * 3);
        var flag = zflag(c);
        cycles.push(c); wafers++; if (rnd() > 0.06) good++;
        say('wafer done in ' + c + 's' + (flag ? ' (anomaly flagged)' : ''), flag ? 'r' : 'g');
      }
      draw();
    };
    var cmd = {
      s1f1: function () { say('host sent S1F1 are you there'); say('replied S1F2 online, state ' + state, 'g'); },
      start: function () { if (state === 'down') say('START rejected: tool is down, clear the alarm first', 'r'); else if (state === 'processing') say('START rejected: already processing', 'r'); else { state = 'processing'; say('START accepted, processing'); } },
      alarm: function () { if (state !== 'down') { state = 'down'; say('ALARM raised, tool is down', 'r'); } },
      clear: function () { if (state === 'down') { state = 'idle'; say('alarm cleared, tool is idle', 'g'); } else say('no alarm to clear'); }
    };
    [].forEach.call(el.querySelectorAll('[data-cmd]'), function (b) { b.addEventListener('click', function () { cmd[b.dataset.cmd](); draw(); }); });
    [].forEach.call(el.querySelectorAll('[data-tool]'), function (b) {
      b.addEventListener('click', function () {
        tool = +b.dataset.tool;
        [].forEach.call(el.querySelectorAll('[data-tool]'), function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        state = 'idle'; up = down = wafers = good = 0; cycles = []; log = [];
        say('connected to a new session'); draw();
      });
    });
    say('connected');
    draw();
    var id = calm() ? 0 : setInterval(step, 1200);
    if (calm()) { for (var i = 0; i < 24; i++) step(); }
    return function () { clearInterval(id); };
  };

  D.cnn = function (el) {
    var ST = [['Input', 'A leaf photo is resized and normalized by the OpenCV pipeline. Augmentation adds flips and crops for classes with fewer samples.'], ['Conv + ReLU', 'Filters slide over the image and light up on edges, veins and spots. ReLU keeps only the strong signals.'], ['Pooling', 'Each small block keeps its strongest value, so the maps get smaller and the model focuses on what matters.'], ['Dense layers', 'All the found features are combined to decide what the leaf shows.'], ['Softmax', 'The model gives one score for each of the 38 classes and picks the highest one.']];
    var k = 0;
    el.innerHTML = head('Try it: step through the CNN', 'An explainer of the model, not a live prediction.') + '<div class="dbs" role="group" aria-label="Model stages">' + ST.map(function (s, j) { return '<button class="db" type="button" aria-pressed="false" data-k="' + j + '">' + (j + 1) + '. ' + s[0] + '</button>'; }).join('') + '</div><div class="cnn"><div class="fmap" data-m></div><div class="outs" data-o aria-hidden="true"></div></div><p class="ans" aria-live="polite"></p><div class="tags"><span class="tg">~54K images</span><span class="tg">38 classes</span><span class="tg">96.5% test accuracy</span></div>';
    var inLeaf = function (x, y) { return Math.pow(x - 3.5, 2) / 12 + Math.pow(y - 3.5, 2) / 7; };
    var cell = function (x, y, s) {
      var d = inLeaf(x, y), leaf = d < 1.4, spot = (x === 2 && y === 3) || (x === 5 && y === 4) || (x === 4 && y === 2);
      if (s === 0) return leaf ? (spot ? '#A86B3C' : '#3FAE6A') : 'var(--chip)';
      return leaf && (d > 0.8 || spot) ? 'var(--cob)' : 'var(--chip)';
    };
    var draw = function () {
      var m = el.querySelector('[data-m]'), cells = [];
      m.style.gridTemplateColumns = 'repeat(' + (k === 2 ? 4 : k >= 3 ? 1 : 8) + ',1fr)';
      if (k <= 1) { for (var j = 0; j < 64; j++) cells.push('<i style="background:' + cell(j % 8, Math.floor(j / 8), k) + '"></i>'); }
      else if (k === 2) { for (var q = 0; q < 16; q++) { var x = q % 4, y = Math.floor(q / 4), hot = (x === 1 && y === 1) || (x === 2 && y === 2) || (x === 2 && y === 1), corner = (x === 0 || x === 3) && (y === 0 || y === 3); cells.push('<i style="background:' + (hot ? 'var(--cob)' : corner ? 'var(--chip)' : 'var(--info-t)') + '"></i>'); } }
      else cells.push('<i style="background:' + (k === 3 ? 'var(--cob)' : 'var(--ok)') + ';display:grid;place-items:center;color:var(--on);font:700 12px var(--fm)">' + (k === 3 ? 'features' : 'top class') + '</i>');
      m.innerHTML = cells.join('');
      var outs = [];
      if (k === 4) { for (var o = 0; o < 38; o++) outs.push('<i class="' + (o === 23 ? 'top' : '') + '" style="height:' + (o === 23 ? 100 : 6 + ((o * 37) % 28)) + '%"></i>'); }
      el.querySelector('[data-o]').innerHTML = outs.join('');
      [].forEach.call(el.querySelectorAll('[data-k]'), function (b) { b.setAttribute('aria-pressed', String(+b.dataset.k === k)); });
      el.querySelector('.ans').textContent = ST[k][1];
    };
    [].forEach.call(el.querySelectorAll('[data-k]'), function (b) { b.addEventListener('click', function () { k = +b.dataset.k; draw(); }); });
    draw();
    return null;
  };

  D.iot = function (el) {
    var ts = [];
    el.innerHTML = head('Try it: publish a sensor reading', 'Toy values and a toy rule, not the trained model.') + '<div class="sl"><label><span>MQ-135 gas reading</span><input type="range" min="0" max="1023" value="412" data-v="gas"><output class="num" data-o="gas">412</output></label><label><span>DHT11 temperature (°C)</span><input type="range" min="10" max="45" value="27" data-v="temp"><output class="num" data-o="temp">27</output></label><label><span>DHT11 humidity (%)</span><input type="range" min="10" max="95" value="55" data-v="hum"><output class="num" data-o="hum">55</output></label></div><div class="dbs"><button class="db" type="button" data-pub>' + svg('play', 'width:14px;height:14px') + 'Publish over MQTT</button></div><div class="flow"><span class="node">NodeMCU</span><span class="farrow">→</span><span class="node">MQTT</span><span class="farrow">→</span><span class="node">Python subscriber</span><span class="farrow">→</span><span class="node">Random Forest</span></div><pre class="payload" data-p></pre><p class="ans" aria-live="polite">Move the sliders, then publish a reading.</p>';
    var val = function (k) { var v = +el.querySelector('[data-v="' + k + '"]').value; return isFinite(v) ? v : 0; };
    var show = function () { ['gas', 'temp', 'hum'].forEach(function (k) { el.querySelector('[data-o="' + k + '"]').textContent = val(k); }); el.querySelector('[data-p]').textContent = JSON.stringify({ topic: 'aerosense/readings', gas: val('gas'), temp_c: val('temp'), humidity: val('hum') }); };
    [].forEach.call(el.querySelectorAll('[data-v]'), function (r) { r.addEventListener('input', show); });
    el.querySelector('[data-pub]').addEventListener('click', function () {
      ts.forEach(clearTimeout); ts.length = 0;
      var d = calm() ? 0 : 420, nodes = [].slice.call(el.querySelectorAll('.node')), ans = el.querySelector('.ans');
      nodes.forEach(function (n, i) { ts.push(setTimeout(function () { nodes.forEach(function (x) { x.classList.toggle('hot', x === n); }); }, d * i)); });
      ts.push(setTimeout(function () { var lvl = Math.min(6, 1 + Math.floor(val('gas') / 171)); ans.textContent = 'Toy rule says level ' + lvl + ' of 6. The real project classified six levels with a Random Forest at 94% accuracy.'; }, d * 4));
    });
    show();
    return function () { ts.forEach(clearTimeout); };
  };

  D.basket = function (el) {
    var B = [['bread', 'milk', 'eggs'], ['bread', 'butter'], ['milk', 'cereal'], ['bread', 'milk', 'butter'], ['coffee', 'milk'], ['cereal', 'milk', 'bananas'], ['bread', 'eggs', 'butter'], ['coffee', 'bread'], ['bananas', 'cereal'], ['eggs', 'bread', 'milk']];
    var items = [];
    B.forEach(function (b) { b.forEach(function (x) { if (items.indexOf(x) < 0) items.push(x); }); });
    items.sort();
    var pick = 'bread';
    el.innerHTML = head('Try it: what is bought together?', 'Ten sample baskets, computed live in your browser.') + '<div class="dbs" role="group" aria-label="Pick an item">' + items.map(function (x) { return '<button class="db" type="button" aria-pressed="false" data-it="' + x + '">' + x + '</button>'; }).join('') + '</div><div class="bsk" data-b></div><div><p class="lab" style="margin-bottom:6px">Suggestions, ranked by lift (seen in at least 2 baskets)</p><div class="rules" data-r></div></div>';
    var has = function (b, x) { return b.indexOf(x) >= 0; };
    var draw = function () {
      [].forEach.call(el.querySelectorAll('[data-it]'), function (b) { b.setAttribute('aria-pressed', String(b.dataset.it === pick)); });
      el.querySelector('[data-b]').innerHTML = B.map(function (b, i) { return '<div class="' + (has(b, pick) ? 'hit' : '') + '">#' + (i + 1) + ' ' + b.join(', ') + '</div>'; }).join('');
      var n = B.length, withA = B.filter(function (b) { return has(b, pick); });
      var sup = function (x) { return B.filter(function (b) { return has(b, x); }).length / n; };
      var rows = items.filter(function (x) { return x !== pick; }).map(function (x) {
        var both = withA.filter(function (b) { return has(b, x); }).length, conf = withA.length ? both / withA.length : 0;
        return { x: x, both: both, conf: conf, lift: sup(x) ? conf / sup(x) : 0 };
      }).filter(function (r) { return r.both >= 2; }).sort(function (a, b) { return b.lift - a.lift; }).slice(0, 3);
      el.querySelector('[data-r]').innerHTML = rows.length ? rows.map(function (r) { return '<div><span>' + pick + ' → <b>' + r.x + '</b></span><small class="num">lift ' + r.lift.toFixed(2) + '</small><small class="num">' + Math.round(r.conf * 100) + '%</small></div>'; }).join('') : '<div><span>Not enough baskets yet for this item.</span><small></small><small></small></div>';
    };
    [].forEach.call(el.querySelectorAll('[data-it]'), function (b) { b.addEventListener('click', function () { pick = b.dataset.it; draw(); }); });
    draw();
    return null;
  };

  // Mount a demo into `host`. Returns a stop function (always safe to call).
  function mount(host, key, opts) {
    var noop = function () {};
    if (!host || !D[key]) return noop;
    opts = opts || {};
    var root = host.shadowRoot || host.attachShadow({ mode: 'open' });
    root.innerHTML = '';
    styleRoot(root);
    if (opts.dark) host.setAttribute('data-mode', 'dark'); else host.removeAttribute('data-mode');
    var box = doc.createElement('div');
    box.className = 'demo';
    root.appendChild(box);
    try {
      var stop = D[key](box);
      return typeof stop === 'function' ? stop : noop;
    } catch (err) {
      box.innerHTML = '<p class="ans">This demo could not start. The rest of the page still works.</p>';
      if (g.IslandMonitor && g.IslandMonitor.error) g.IslandMonitor.error(err, 'demo:' + key);
      return noop;
    }
  }

  g.DI = g.DI || {};
  g.DI.demos = { keys: Object.keys(D), mount: mount };
})(window);
