/* 2026 — Cartografía topográfica y objetos interactivos.
 * Fondo de curvas de nivel generado en tiempo real (marching squares) que reacciona a las
 * frecuencias del audio, formas orgánicas vivas y objetos tangibles que se manipulan:
 * caja de vinilos que se hojea, sobre de cromos que se rasga, entradas de cine y un recibo impreso. */
(function () {
  var INK = '#23211c', PAPER = '#ece5d3', TERRA = '#d9532b', MOSS = '#4c6b3c', BLUE = '#2f5d9e', DARK = '#1d2620';
  var SCHEMES = {
    paper: { bg: PAPER, line: 'rgba(35,33,28,.32)', idx: 'rgba(35,33,28,.62)', acc: TERRA, fg: INK },
    moss: { bg: '#dfe3cf', line: 'rgba(40,60,36,.32)', idx: 'rgba(40,60,36,.6)', acc: TERRA, fg: INK },
    dark: { bg: DARK, line: 'rgba(236,229,211,.2)', idx: 'rgba(236,229,211,.45)', acc: '#f0a24a', fg: PAPER },
    terra: { bg: '#e9d2bf', line: 'rgba(120,40,20,.28)', idx: 'rgba(120,40,20,.55)', acc: BLUE, fg: INK }
  };
  var SLIDE_SCHEME = { intro: 'paper', total: 'dark', genres: 'moss', hero: 'paper', list: 'paper', clock: 'dark', months: 'terra', personality: 'moss', summary: 'paper', empty: 'paper' };

  var css = `
  .theme-y2026{--stage-bg:${PAPER};--page-bg:#151a16;--fg:${INK};--chrome-fg:var(--fg);--bar-bg:rgba(128,128,128,.3);--bar-fg:var(--fg);--ic-bg:rgba(128,128,128,.18);--accent:${INK};--accent-fg:${PAPER};--acc:${TERRA};font-family:'Inter',system-ui,sans-serif;transition:color .8s}
  .theme-y2026 .layer-bg{background:var(--stage-bg);transition:background-color 1.2s}
  .y26-canvas{position:absolute;inset:0;width:100%;height:100%}
  .y26-paper{position:absolute;inset:0;opacity:.35;mix-blend-mode:multiply;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='300'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.6' numOctaves='4'/%3E%3CfeColorMatrix values='0 0 0 0 .5 0 0 0 0 .45 0 0 0 0 .35 0 0 0 .5 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url%28%23n%29'/%3E%3C/svg%3E")}
  .theme-y2026 .slide{padding:14cqh 7cqw 8cqh;color:var(--fg)}
  .y26-mono{font-family:'Space Mono',monospace;font-size:2.8cqw;letter-spacing:.06em;text-transform:uppercase}
  .y26-serif{font-family:'Instrument Serif',Georgia,serif;font-weight:400;letter-spacing:-.01em;line-height:.92}
  .y26-h{font-size:15cqw}
  .y26-h.m{font-size:11cqw}
  .y26-h em{font-style:italic;color:var(--acc)}
  .y26-p{font-size:4.2cqw;line-height:1.4;max-width:84cqw}
  .y26-label{display:inline-flex;align-items:center;gap:1.6cqw;border:1px solid currentColor;border-radius:99px;padding:1cqw 2.6cqw;align-self:flex-start}
  .y26-label::before{content:'';width:1.8cqw;height:1.8cqw;border-radius:50%;background:var(--acc)}
  .is-active .y26-in{animation:y26in 1s cubic-bezier(.2,.8,.2,1) both;animation-delay:calc(var(--d,0)*1s)}
  @keyframes y26in{from{opacity:0;transform:translateY(3cqh)}to{opacity:1;transform:none}}
  .is-leaving{animation:y26out .8s ease both}
  @keyframes y26out{to{opacity:0;transform:scale(.97)}}
  .y26-cam{animation:y26cam 7s ease-in-out infinite}
  @keyframes y26cam{0%,100%{transform:translate(0,0) rotate(0)}25%{transform:translate(.4cqw,-.3cqw) rotate(.25deg)}50%{transform:translate(-.3cqw,.2cqw) rotate(-.2deg)}75%{transform:translate(.2cqw,.4cqw) rotate(.15deg)}}
  .y26-spacer{flex:1}
  /* cartela del mapa */
  .y26-cart{border:1.5px solid currentColor;padding:4cqw;position:relative;background:color-mix(in srgb,var(--stage-bg) 82%,transparent);backdrop-filter:blur(2px)}
  .y26-cart::before{content:'';position:absolute;inset:1.2cqw;border:.5px solid currentColor;pointer-events:none}
  .y26-coords{display:flex;justify-content:space-between;margin-top:3cqw}
  /* forma orgánica */
  .y26-org{position:absolute;overflow:visible;pointer-events:none}
  /* fotografía sobre la mesa */
  .y26-print{background:#fbf8f0;padding:2.4cqw 2.4cqw 10cqw;box-shadow:0 2.5cqw 5cqw rgba(0,0,0,.28),0 .4cqw .8cqw rgba(0,0,0,.2);position:relative}
  .y26-print .cover{aspect-ratio:1;--cover-bg:${MOSS}}
  .y26-print .ph{font-family:'Instrument Serif';font-size:40cqw;color:${PAPER};font-weight:400}
  .y26-print figcaption{position:absolute;left:3cqw;right:3cqw;bottom:2.4cqw;font-family:'Space Mono';font-size:2.8cqw;color:${INK};display:flex;justify-content:space-between}
  /* entradas de cine */
  .y26-tickets{display:flex;flex-direction:column;gap:2cqw;margin-top:3cqh}
  .y26-ticket{display:flex;background:#f6efdc;color:${INK};box-shadow:0 1cqw 2.4cqw rgba(0,0,0,.18);position:relative;--notch:radial-gradient(circle at 0 50%,transparent 2.2cqw,#000 2.3cqw)}
  .y26-ticket:nth-child(odd){transform:rotate(-1.2deg)}
  .y26-ticket:nth-child(even){transform:rotate(1deg) translateX(2cqw)}
  .y26-ticket .stub{width:18cqw;border-right:2px dashed rgba(0,0,0,.25);display:flex;flex-direction:column;align-items:center;justify-content:center;padding:2cqw 0;font-family:'Space Mono'}
  .y26-ticket .stub b{font-family:'Instrument Serif';font-size:10cqw;font-weight:400;line-height:.9;color:${TERRA}}
  .y26-ticket .stub small{font-size:2.2cqw}
  .y26-ticket .body{flex:1;min-width:0;padding:2.4cqw 3cqw;display:flex;gap:3cqw;align-items:center}
  .y26-ticket .cover{width:11cqw;height:14cqw;flex:none}
  .y26-ticket .t{min-width:0}
  .y26-ticket .t b{display:block;font-family:'Instrument Serif';font-weight:400;font-size:6.4cqw;line-height:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .y26-ticket .t small{font-family:'Space Mono';font-size:2.5cqw;opacity:.7;text-transform:uppercase}
  /* canciones con ecualizador vivo */
  .y26-songs{display:flex;flex-direction:column;gap:1.8cqw;margin-top:3cqh}
  .y26-song{display:flex;align-items:center;gap:3cqw;padding:2cqw 0;border-bottom:1px solid color-mix(in srgb,var(--fg) 25%,transparent)}
  .y26-song .n{font-family:'Instrument Serif';font-size:9cqw;width:7cqw;line-height:.8;color:var(--acc)}
  .y26-song .cover{width:13cqw;height:13cqw;border-radius:50%;flex:none;--cover-bg:${MOSS}}
  .y26-song .cover .ph{color:${PAPER};font-family:'Instrument Serif';font-weight:400}
  .y26-song .t{flex:1;min-width:0}
  .y26-song .t b{display:block;font-weight:600;font-size:4.6cqw;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .y26-song .t small{font-size:3.2cqw;opacity:.7}
  .y26-eq{display:flex;gap:.6cqw;align-items:flex-end;height:7cqw;width:8cqw}
  .y26-eq i{flex:1;background:var(--acc);border-radius:1cqw;height:20%;transition:height .08s}
  /* caja de vinilos */
  .y26-crate{position:relative;height:56cqh;margin-top:2cqh;perspective:160cqw;perspective-origin:50% -20%;cursor:grab;touch-action:none}
  .y26-crate-box{position:absolute;left:4cqw;right:4cqw;bottom:0;height:22cqh;background:linear-gradient(180deg,#b9875a,#8f6340);border-radius:1cqw;box-shadow:inset 0 1.4cqw 0 rgba(255,255,255,.18),0 3cqw 5cqw rgba(0,0,0,.3);z-index:20;display:flex;align-items:center;justify-content:center}
  .y26-crate-box::before{content:'';position:absolute;inset:3cqw 8cqw auto;height:4cqw;border-radius:99px;background:rgba(0,0,0,.35)}
  .y26-crate-box span{font-family:'Space Mono';font-size:2.8cqw;color:#f3e2c8;margin-top:5cqh;letter-spacing:.2em}
  .y26-sleeve{position:absolute;left:12cqw;right:12cqw;bottom:8cqh;aspect-ratio:1;transform-origin:50% 100%;transition:transform .7s cubic-bezier(.3,1.3,.4,1),filter .7s;box-shadow:0 -1cqw 3cqw rgba(0,0,0,.25);background:#111}
  .y26-sleeve .cover{position:absolute;inset:0;--cover-bg:${BLUE}}
  .y26-sleeve .cover .ph{color:${PAPER};font-family:'Instrument Serif';font-size:30cqw;font-weight:400}
  .y26-sleeve .disc{position:absolute;top:4%;left:8%;width:84%;aspect-ratio:1;border-radius:50%;background:repeating-radial-gradient(circle,#111 0 .5cqw,#1d1d1d .5cqw 1cqw);z-index:-1;transition:transform .8s cubic-bezier(.3,1.2,.4,1) .2s}
  .y26-sleeve .disc::after{content:'';position:absolute;inset:36%;border-radius:50%;background:${TERRA}}
  .y26-sleeve.front .disc{transform:translateY(-42%)}
  .y26-sleeve.gone{transform:rotateX(-82deg) translateY(4cqh)!important;filter:brightness(.6)}
  .y26-crate-info{text-align:center;margin-top:2cqh;min-height:12cqw}
  .y26-crate-info b{display:block;font-family:'Instrument Serif';font-weight:400;font-size:8cqw;line-height:1}
  .y26-hint{font-family:'Space Mono';font-size:2.6cqw;opacity:.6;text-align:center;margin-top:1cqh}
  /* sobre de cromos */
  .y26-pack-wrap{position:relative;height:60cqh;margin-top:2cqh;perspective:120cqw}
  .y26-pack{position:absolute;left:14cqw;right:14cqw;top:2cqh;height:54cqh;cursor:pointer;transition:transform .6s cubic-bezier(.5,0,.5,1),opacity .5s}
  .y26-pack .top,.y26-pack .bot{position:absolute;left:0;right:0;background:linear-gradient(115deg,#c9ccd2,#f6f7f9 30%,#9aa0aa 45%,#eef0f3 60%,#b5bac3 80%);box-shadow:0 2cqw 5cqw rgba(0,0,0,.3)}
  .y26-pack .top{top:0;height:9cqh;clip-path:polygon(0 0,100% 0,100% 80%,95% 100%,90% 80%,85% 100%,80% 80%,75% 100%,70% 80%,65% 100%,60% 80%,55% 100%,50% 80%,45% 100%,40% 80%,35% 100%,30% 80%,25% 100%,20% 80%,15% 100%,10% 80%,5% 100%,0 80%);transition:transform .7s cubic-bezier(.4,0,.2,1),opacity .7s}
  .y26-pack .bot{top:7.6cqh;bottom:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2cqh;color:${INK};clip-path:polygon(0 4%,5% 0,10% 4%,15% 0,20% 4%,25% 0,30% 4%,35% 0,40% 4%,45% 0,50% 4%,55% 0,60% 4%,65% 0,70% 4%,75% 0,80% 4%,85% 0,90% 4%,95% 0,100% 4%,100% 100%,0 100%)}
  .y26-pack .bot .y26-serif{font-size:12cqw;text-align:center}
  .y26-pack .seal{width:22cqw;height:22cqw;border-radius:50%;background:${TERRA};color:${PAPER};display:grid;place-items:center;font-family:'Space Mono';font-size:2.6cqw;text-align:center;line-height:1.2;box-shadow:inset 0 0 0 1cqw rgba(255,255,255,.25)}
  .y26-pack.open .top{transform:translate(30cqw,-30cqh) rotate(40deg);opacity:0}
  .y26-pack.open{transform:translateY(30cqh);opacity:0;pointer-events:none}
  .y26-pack:not(.open){animation:y26wiggle 2.2s ease-in-out infinite}
  @keyframes y26wiggle{0%,80%,100%{transform:rotate(0)}85%{transform:rotate(-2deg)}90%{transform:rotate(2deg)}95%{transform:rotate(-1deg)}}
  .y26-card{position:absolute;left:16cqw;right:16cqw;top:2cqh;height:54cqh;border-radius:3cqw;background:#f8f3e6;color:${INK};padding:3cqw;display:flex;flex-direction:column;box-shadow:0 3cqw 6cqw rgba(0,0,0,.35);transform:translateY(20cqh) scale(.8) rotateY(180deg);opacity:0;transition:transform 1s cubic-bezier(.2,1.2,.3,1) .25s,opacity .3s .25s;transform-style:preserve-3d;overflow:hidden}
  .y26-card.show{transform:none;opacity:1}
  .y26-card .cover{flex:1;border-radius:2cqw;--cover-bg:${MOSS}}
  .y26-card .cover .ph{font-family:'Instrument Serif';font-size:36cqw;color:${PAPER};font-weight:400}
  .y26-card .holo{position:absolute;inset:0;border-radius:3cqw;pointer-events:none;mix-blend-mode:color-dodge;opacity:.55;background:linear-gradient(var(--ha,115deg),transparent 20%,rgba(255,0,150,.5) 35%,rgba(0,255,220,.5) 50%,rgba(255,230,0,.5) 65%,transparent 80%);background-size:250% 250%;background-position:var(--hx,50%) var(--hy,50%)}
  .y26-card .nm{font-family:'Instrument Serif';font-size:8cqw;line-height:1;margin:2cqw 0 1cqw;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .y26-card .st{display:grid;grid-template-columns:repeat(3,1fr);gap:1cqw;font-family:'Space Mono';font-size:2.3cqw;text-transform:uppercase}
  .y26-card .st b{display:block;font-family:'Instrument Serif';font-size:6cqw;font-weight:400;text-transform:none}
  .y26-card .badge{position:absolute;top:4.4cqw;right:4.4cqw;background:${TERRA};color:${PAPER};font-family:'Space Mono';font-size:2.6cqw;padding:1cqw 2cqw;border-radius:99px;z-index:2}
  /* recibo */
  .y26-printer{position:relative;margin:-2cqh -2cqw 0;height:8cqw;background:#2b2a27;border-radius:2cqw 2cqw 1cqw 1cqw;box-shadow:0 1cqw 2cqw rgba(0,0,0,.3);z-index:2}
  .y26-printer::after{content:'';position:absolute;left:8cqw;right:8cqw;bottom:1.6cqw;height:1cqw;background:#000;border-radius:1cqw}
  .y26-receipt-clip{overflow:hidden;margin:-2.4cqw 4cqw 0;position:relative;z-index:1}
  .y26-receipt{background:#fbfaf6;color:#222;font-family:'Space Mono',monospace;font-size:3cqw;line-height:1.5;padding:4cqw 4.4cqw 6cqw;clip-path:inset(0 0 100% 0);
    -webkit-mask:linear-gradient(#000,#000) top/100% calc(100% - 2cqw) no-repeat,radial-gradient(circle at 1.4cqw 0,transparent 1.2cqw,#000 1.3cqw) bottom/2.8cqw 2cqw repeat-x;mask:linear-gradient(#000,#000) top/100% calc(100% - 2cqw) no-repeat,radial-gradient(circle at 1.4cqw 0,transparent 1.2cqw,#000 1.3cqw) bottom/2.8cqw 2cqw repeat-x}
  .is-active .y26-receipt{animation:y26print 3.2s steps(28) .4s forwards}
  @keyframes y26print{to{clip-path:inset(0 0 -2% 0)}}
  .y26-receipt .c{text-align:center}
  .y26-receipt .row{display:flex;gap:1.4cqw}
  .y26-receipt .row span:first-child{flex:none}
  .y26-receipt .row .dots{flex:1;border-bottom:1px dotted #999;transform:translateY(-1.2cqw)}
  .y26-receipt .row span:last-child{max-width:46cqw;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .y26-receipt hr{border:0;border-top:1px dashed #888;margin:2cqw 0}
  .y26-receipt .tot{font-size:4.4cqw;font-weight:700}
  .y26-receipt .bar{height:9cqw;margin-top:2cqw;background:repeating-linear-gradient(90deg,#222 0 2px,transparent 2px 4px,#222 4px 7px,transparent 7px 8px,#222 8px 9px,transparent 9px 12px)}
  .y26-acts{display:flex;gap:2.4cqw;justify-content:center;margin-top:2.4cqh}
  .y26-acts .btn{font-size:3.6cqw;font-weight:600}
  .recap-capture .y26-receipt{clip-path:none}
  .recap-capture .y26-paper,.recap-capture .y26-sleeve.gone{display:none}
  `;

  /* ------------------------------------------------------------ campo topográfico */
  var cvs, g2, W = 0, H = 0, DPR = 1, frameSkip = 0;
  var scheme = SCHEMES.paper;
  var peaks = [], peaksT = [];
  var CASES = [[], [[3, 2]], [[2, 1]], [[3, 1]], [[0, 1]], [[3, 0], [2, 1]], [[0, 2]], [[3, 0]], [[3, 0]], [[0, 2]], [[0, 1], [3, 2]], [[0, 1]], [[3, 1]], [[2, 1]], [[3, 2]], []];

  function resize() {
    if (!cvs) return;
    var r = cvs.getBoundingClientRect();
    DPR = Math.min(window.devicePixelRatio || 1, 1.5);
    W = cvs.width = Math.round(r.width * DPR);
    H = cvs.height = Math.round(r.height * DPR);
  }
  function setPeaks(seed, rand) {
    var r = rand(seed);
    peaksT = [];
    for (var i = 0; i < 4; i++) peaksT.push({ x: 0.1 + r() * 0.8, y: 0.1 + r() * 1.6, a: 0.7 + r() * 1.2, s: 0.12 + r() * 0.18, band: 1 + Math.floor(r() * 12) });
    if (!peaks.length) peaks = peaksT.map(function (p) { return Object.assign({}, p); });
  }
  function drawTopo(t, audio) {
    if (!g2 || !W) return;
    for (var k = 0; k < peaks.length; k++) {
      var p = peaks[k], q = peaksT[k];
      p.x += (q.x - p.x) * 0.02; p.y += (q.y - p.y) * 0.02; p.a += (q.a - p.a) * 0.03; p.s += (q.s - p.s) * 0.03; p.band = q.band;
    }
    var cols = 34, rows = Math.round(cols * H / W), cw = W / cols, ch = H / rows, asp = H / W;
    var f = new Float32Array((cols + 1) * (rows + 1)), tt = t / 1000;
    for (var j = 0; j <= rows; j++) {
      for (var i = 0; i <= cols; i++) {
        var u = i / cols, v = j / rows * asp;
        var val = 0.45 * Math.sin(3.1 * u + 1.7 * v + tt * 0.12) + 0.35 * Math.sin(-2.3 * u + 2.9 * v - tt * 0.09 + 1.3) + 0.2 * Math.sin(5.3 * u - 4.1 * v + tt * 0.2);
        for (k = 0; k < peaks.length; k++) {
          var P = peaks[k], dx = u - P.x, dy = v - P.y;
          var amp = P.a * (0.85 + (audio.bands[P.band] || 0) * 0.9);
          val += amp * Math.exp(-(dx * dx + dy * dy) / (P.s * P.s * (1 + audio.bass * 0.6)));
        }
        f[j * (cols + 1) + i] = val;
      }
    }
    g2.clearRect(0, 0, W, H);
    g2.lineJoin = 'round';
    var step = 0.16, lvl0 = -1.2;
    for (var L = 0; L < 26; L++) {
      var level = lvl0 + L * step, index = L % 5 === 0;
      g2.beginPath();
      for (j = 0; j < rows; j++) {
        for (i = 0; i < cols; i++) {
          var a = f[j * (cols + 1) + i], b = f[j * (cols + 1) + i + 1], c = f[(j + 1) * (cols + 1) + i + 1], d = f[(j + 1) * (cols + 1) + i];
          var idx = (a > level ? 8 : 0) | (b > level ? 4 : 0) | (c > level ? 2 : 0) | (d > level ? 1 : 0);
          if (idx === 0 || idx === 15) continue;
          var x0 = i * cw, y0 = j * ch;
          var segs = CASES[idx];
          for (var sgi = 0; sgi < segs.length; sgi++) {
            var e = segs[sgi], pa = edgePt(e[0], x0, y0, cw, ch, a, b, c, d, level), pb = edgePt(e[1], x0, y0, cw, ch, a, b, c, d, level);
            g2.moveTo(pa[0], pa[1]); g2.lineTo(pb[0], pb[1]);
          }
        }
      }
      g2.strokeStyle = L === 15 ? scheme.acc : index ? scheme.idx : scheme.line;
      g2.lineWidth = (L === 15 ? 2.2 : index ? 1.6 : 0.9) * DPR;
      g2.stroke();
    }
  }
  function edgePt(e, x, y, w, h, a, b, c, d, L) {
    switch (e) {
      case 0: return [x + w * (L - a) / (b - a), y];
      case 1: return [x + w, y + h * (L - b) / (c - b)];
      case 2: return [x + w * (L - d) / (c - d), y + h];
      default: return [x, y + h * (L - a) / (d - a)];
    }
  }

  function orgPath(cx, cy, r, bands, t, k) {
    var pts = [], N = 48;
    for (var i = 0; i < N; i++) {
      var ang = i / N * Math.PI * 2, b = bands[(i % 16) + 1] || 0;
      var rr = r * (1 + 0.06 * Math.sin(ang * 3 + t / 900 + k) + 0.05 * Math.sin(ang * 5 - t / 700) + b * 0.16);
      pts.push([cx + Math.cos(ang) * rr, cy + Math.sin(ang) * rr]);
    }
    var d = 'M' + pts[0][0].toFixed(1) + ' ' + pts[0][1].toFixed(1);
    for (i = 0; i < N; i++) {
      var p0 = pts[i], p1 = pts[(i + 1) % N], mx = (p0[0] + p1[0]) / 2, my = (p0[1] + p1[1]) / 2;
      d += ' Q' + p0[0].toFixed(1) + ' ' + p0[1].toFixed(1) + ' ' + mx.toFixed(1) + ' ' + my.toFixed(1);
    }
    return d + 'Z';
  }

  Recap.registerTheme(2026, {
    fonts: 'family=Instrument+Serif:ital@0;1&family=Inter:wght@400;500;600;700&family=Space+Mono:wght@400;700',
    css: css,
    startLabel: 'Desplegar el mapa',
    duration: function (s) {
      if (s.type === 'list' && s.cat === 'albums') return 15000;
      if (s.type === 'hero' && s.cat === 'artist') return 12000;
      if (s.type === 'summary') return 20000;
      return 0;
    },
    setup: function (ctx) {
      cvs = ctx.h('canvas', { class: 'y26-canvas' });
      ctx.bg.append(cvs, ctx.h('div', { class: 'y26-paper' }));
      g2 = cvs.getContext('2d');
      resize();
      window.addEventListener('resize', resize);
      setPeaks(1, ctx.rand);
    },
    onSlide: function (s, i, ctx) {
      scheme = SCHEMES[SLIDE_SCHEME[s.type] || 'paper'];
      if (s.type === 'hero' && s.cat === 'artist') scheme = SCHEMES.moss;
      if (s.type === 'list' && s.cat === 'albums') scheme = SCHEMES.terra;
      ctx.stage.style.setProperty('--stage-bg', scheme.bg);
      ctx.stage.style.setProperty('--fg', scheme.fg);
      ctx.stage.style.setProperty('--acc', scheme.acc);
      setPeaks(i * 31 + 7, ctx.rand);
      if (!W) resize();
    },
    frame: function (t, audio, ctx) {
      if ((frameSkip = (frameSkip + 1) % 2) === 0) drawTopo(t, audio);
      var act = ctx.stage.querySelector('.slide.is-active');
      if (!act) return;
      var orgs = act.querySelectorAll('.y26-org path');
      for (var k = 0; k < orgs.length; k++) {
        var o = orgs[k];
        o.setAttribute('d', orgPath(100, 100, +o.dataset.r, audio.bands, t, k));
      }
      var eqs = act.querySelectorAll('.y26-eq');
      for (k = 0; k < eqs.length; k++) {
        var bars = eqs[k].children;
        for (var m = 0; m < bars.length; m++) bars[m].style.height = (15 + 85 * (audio.bands[(k * 3 + m * 4) % 30 + 1] || 0)).toFixed(0) + '%';
      }
    },
    render: function (s, ctx, el) {
      var h = ctx.h, d = ctx.data;
      var I = function (node, dl) { node.classList.add('y26-in'); node.style.setProperty('--d', dl || 0); el.append(node); return node; };
      var label = function (text, dl) { return I(h('div', { class: 'y26-label y26-mono', text: text }), dl || 0); };
      var serif = function (html, cls, dl) { return I(h('div', { class: 'y26-serif y26-h ' + (cls || ''), html: html }), dl); };
      var org = function (rings, color, styleObj) {
        var svg = '<svg class="y26-org" viewBox="0 0 200 200">';
        for (var i = 0; i < rings; i++) svg += '<path data-r="' + (88 - i * 13) + '" fill="' + (i === rings - 1 ? color : 'none') + '" fill-opacity="' + (i === rings - 1 ? 0.9 : 0) + '" stroke="' + color + '" stroke-width="' + (i === 0 ? 1.4 : 0.8) + '"/>';
        var n = h('div', { html: svg + '</svg>' });
        n.firstChild.style.cssText = 'width:100%;height:100%';
        ctx.css(n, Object.assign({ position: 'absolute' }, styleObj));
        return n;
      };

      switch (s.type) {
        case 'intro': {
          el.append(h('div', { class: 'y26-spacer' }));
          var cart = h('div', { class: 'y26-cart' },
            h('div', { class: 'y26-mono', text: 'Hoja nº ' + d.year + ' · Escala 1:365' }),
            h('div', { class: 'y26-serif', style: { fontSize: '17cqw', margin: '3cqw 0 2cqw' }, html: 'Tu <em style="font-style:italic;color:var(--acc)">' + d.year + '</em>' }),
            h('div', { class: 'y26-p', text: (s.sub ? s.sub + '. ' : '') + 'Este es el relieve de todo lo que viste y escuchaste en ' + (d.serverName || 'Jellyfin') + '.' }),
            h('div', { class: 'y26-coords y26-mono' }, h('span', { text: '40°25′N' }), h('span', { text: '△ ' + ctx.fmt((d.totals && d.totals.minutes) || 0) + ' m' }), h('span', { text: '3°42′O' })));
          I(cart, 0.2);
          el.append(h('div', { style: { height: '12cqh' } }));
          break;
        }
        case 'empty':
          el.append(h('div', { class: 'y26-spacer' }));
          serif('Territorio <em>sin explorar</em>', 'm', 0.1);
          I(h('div', { class: 'y26-p', text: s.sub }), 0.3);
          el.append(h('div', { class: 'y26-spacer' }));
          break;
        case 'total': {
          label('Altitud acumulada', 0);
          el.append(h('div', { class: 'y26-spacer' }));
          I(h('div', { class: 'y26-mono', style: { fontSize: '3.4cqw' }, text: '▲ cumbre de ' + d.year }), 0.15);
          serif(ctx.fmt(s.value), '', 0.25).style.fontSize = '24cqw';
          serif('<em>minutos</em> de altura', 'm', 0.4);
          I(h('div', { class: 'y26-p', style: { marginTop: '3cqw' }, text: s.sub }), 0.6);
          var tot = (s.split.video + s.split.music) || 1, vp = Math.round(s.split.video / tot * 100);
          I(h('div', { class: 'y26-mono', style: { display: 'flex', gap: '4cqw', marginTop: '4cqw' } }, h('span', { text: '◼ vídeo ' + vp + '%' }), h('span', { text: '◻ música ' + (100 - vp) + '%' })), 0.8);
          el.append(h('div', { class: 'y26-spacer' }));
          break;
        }
        case 'genres': {
          label('Territorios', 0);
          serif('Tus tierras: <em>' + ctx.esc(s.title) + '</em>', 'm', 0.1).style.marginTop = '3cqh';
          var map = h('div', { style: { position: 'relative', flex: 1, marginTop: '2cqh' } });
          var spots = [[50, 30, 40], [22, 62, 28], [74, 66, 26], [30, 90, 22], [72, 98, 20]];
          var cols = [TERRA, MOSS, BLUE, '#b08a2e', '#7a4d8c'];
          s.items.slice(0, 5).forEach(function (g, i) {
            var sp = spots[i], size = sp[2];
            var o = org(4, cols[i], { left: (sp[0] - size / 2) + '%', top: 'calc(' + sp[1] * 0.75 + '% - ' + size / 2 + 'cqw)', width: size + 'cqw', height: size + 'cqw' });
            o.classList.add('y26-in'); o.style.setProperty('--d', 0.2 + i * 0.12);
            map.append(o);
            map.append(h('div', { class: 'y26-in y26-mono', style: { position: 'absolute', left: sp[0] + '%', top: 'calc(' + sp[1] * 0.75 + '% + ' + size / 2 + 'cqw)', transform: 'translateX(-50%)', whiteSpace: 'nowrap', textAlign: 'center', '--d': 0.35 + i * 0.12 }, html: '<b style="font-family:Instrument Serif;font-size:' + (6.6 - i * 0.6) + 'cqw;text-transform:none;letter-spacing:0;font-weight:400">' + ctx.esc(g.name) + '</b><br>' + ctx.fmt(g.minutes) + ' min' }));
          });
          el.append(map);
          break;
        }
        case 'hero': {
          label(s.kicker, 0);
          if (s.cat === 'artist') {
            var wrap = h('div', { class: 'y26-pack-wrap', 'data-interactive': '' });
            var pack = h('div', { class: 'y26-pack' }, h('div', { class: 'top' }), h('div', { class: 'bot' }, h('div', { class: 'y26-mono', text: 'Colección ' + d.year }), h('div', { class: 'y26-serif', html: 'Sobre<br><em style="color:' + TERRA + '">sorpresa</em>' }), h('div', { class: 'seal', html: 'TOCA<br>PARA<br>ABRIR' })));
            var a = s.item;
            var card = h('div', { class: 'y26-card' },
              h('span', { class: 'badge', text: '#1 · ' + d.year }),
              ctx.cover(a, '', 600),
              h('div', { class: 'nm', text: a.name }),
              h('div', { class: 'st' }, h('div', {}, h('b', { text: ctx.fmt(a.minutes) }), 'minutos'), h('div', {}, h('b', { text: ctx.fmt(a.plays) }), 'escuchas'), h('div', {}, h('b', { text: (a.subtitle || '').split(' ')[0] || '—' }), 'canciones')),
              h('div', { class: 'holo' }));
            var open = function () {
              if (pack.classList.contains('open')) return;
              pack.classList.add('open'); card.classList.add('show'); ctx.extend(2500);
            };
            pack.addEventListener('click', open);
            wrap.addEventListener('pointermove', function (e) {
              var rc = card.getBoundingClientRect(), x = (e.clientX - rc.left) / rc.width, y = (e.clientY - rc.top) / rc.height;
              if (!card.classList.contains('show')) return;
              card.style.transform = 'rotateY(' + ((x - .5) * 22).toFixed(1) + 'deg) rotateX(' + ((.5 - y) * 18).toFixed(1) + 'deg)';
              card.style.setProperty('--hx', (x * 100).toFixed(0) + '%'); card.style.setProperty('--hy', (y * 100).toFixed(0) + '%');
            });
            wrap.addEventListener('pointerleave', function () { if (card.classList.contains('show')) card.style.transform = ''; });
            wrap.append(card, pack);
            I(wrap, 0.15);
            el._autoOpen = open;
            I(h('div', { class: 'y26-hint', 'data-noshare': '', text: 'toca el sobre · mueve el cromo para ver el holograma' }), 0.4);
            var others = (s.items || []).slice(1, 4).map(function (x) { return x.name; }).join(' · ');
            if (others) I(h('div', { class: 'y26-mono', style: { textAlign: 'center', marginTop: '1.4cqh', opacity: .8 }, text: 'También en tu álbum: ' + others }), 0.6);
          } else {
            var stage = h('div', { class: 'y26-cam', style: { position: 'relative', margin: '4cqh auto 0', width: '70cqw' } });
            stage.append(org(5, s.cat === 'movie' ? TERRA : BLUE, { left: '-22%', top: '-16%', width: '144%', height: '120%', opacity: .9 }));
            var pr = h('figure', { class: 'y26-print', style: { margin: 0, transform: 'rotate(' + (s.cat === 'movie' ? -3 : 2.5) + 'deg)' } }, ctx.cover(s.item, '', 700), h('figcaption', {}, h('span', { text: s.cat === 'movie' ? 'FOTOGRAMA 01' : 'TEMPORADA ' + d.year }), h('span', { text: '★ ' + d.year })));
            stage.append(pr);
            I(stage, 0.1);
            el.append(h('div', { class: 'y26-spacer' }));
            serif(ctx.esc(s.title), s.title.length > 14 ? 'm' : '', 0.35);
            I(h('div', { class: 'y26-p', style: { marginTop: '2cqw' }, text: s.sub }), 0.5);
          }
          break;
        }
        case 'list': {
          label(s.kicker, 0);
          if (s.cat === 'albums') {
            var crate = h('div', { class: 'y26-crate', 'data-interactive': '' });
            var info = h('div', { class: 'y26-crate-info' });
            var items = s.items.slice(0, 5), cur = 0, sleeves = [];
            items.forEach(function (it, i) {
              var sl = h('div', { class: 'y26-sleeve' }, h('div', { class: 'disc' }), ctx.cover(it, '', 600));
              sl.style.zIndex = 10 - i;
              sleeves.push(sl); crate.append(sl);
            });
            crate.append(h('div', { class: 'y26-crate-box' }, h('span', { text: 'DISCOS · ' + d.year })));
            var layout = function () {
              sleeves.forEach(function (sl, i) {
                var rel = i - cur;
                sl.classList.toggle('gone', rel < 0);
                sl.classList.toggle('front', rel === 0);
                if (rel >= 0) sl.style.transform = 'translateY(' + (-rel * 3.2) + 'cqh) translateZ(' + (-rel * 6) + 'cqw) rotateX(' + (rel ? 8 : 0) + 'deg)';
              });
              var it = items[cur];
              info.innerHTML = '<span class="y26-mono">nº ' + (cur + 1) + ' de ' + items.length + ' · ' + ctx.fmt(it.minutes) + ' min</span><b>' + ctx.esc(it.name) + '</b><span class="y26-mono" style="opacity:.75">' + ctx.esc(it.subtitle || '') + '</span>';
            };
            var flip = function (dir) { cur = Math.max(0, Math.min(items.length - 1, cur + dir)); layout(); };
            var y0 = null, auto = null;
            var startAuto = function () { clearInterval(auto); auto = setInterval(function () { if (!el.classList.contains('is-active')) return; if (cur < items.length - 1) flip(1); else clearInterval(auto); }, 2600); };
            crate.addEventListener('pointerdown', function (e) { y0 = e.clientY; clearInterval(auto); ctx.extend(3000); });
            crate.addEventListener('pointerup', function (e) {
              if (y0 == null) return;
              var dy = e.clientY - y0; y0 = null;
              if (Math.abs(dy) > 25) flip(dy > 0 ? 1 : -1); else flip(cur === items.length - 1 ? -(items.length - 1) : 1);
            });
            el._resetCrate = function () { cur = 0; layout(); startAuto(); };
            layout();
            I(crate, 0.1); I(info, 0.3);
            I(h('div', { class: 'y26-hint', 'data-noshare': '', text: 'arrastra hacia abajo o toca para hojear la caja' }), 0.5);
          } else if (s.cat === 'songs') {
            serif('Lo que <em>sonaba</em>', 'm', 0.1).style.marginTop = '3cqh';
            var list = h('div', { class: 'y26-songs' });
            s.items.forEach(function (it, i) {
              list.append(h('div', { class: 'y26-song y26-in', style: { '--d': 0.2 + i * 0.1 } }, h('span', { class: 'n', text: i + 1 }), ctx.cover(it, '', 200),
                h('div', { class: 't' }, h('b', { text: it.name }), h('small', { text: (it.subtitle || '') + ' · ' + ctx.metric(it, 'plays') })),
                h('div', { class: 'y26-eq' }, h('i'), h('i'), h('i'), h('i'))));
            });
            el.append(list);
          } else {
            serif(s.cat === 'movies' ? 'Tu <em>taquilla</em>' : 'Tus <em>temporadas</em>', 'm', 0.1).style.marginTop = '3cqh';
            var tk = h('div', { class: 'y26-tickets' });
            s.items.forEach(function (it, i) {
              tk.append(h('div', { class: 'y26-ticket y26-in', style: { '--d': 0.2 + i * 0.12 } },
                h('div', { class: 'stub' }, h('small', { text: s.cat === 'movies' ? 'FILA' : 'RANGO' }), h('b', { text: i + 1 }), h('small', { text: s.cat === 'movies' ? 'BUTACA ' + it.plays : ctx.fmt(it.minutes) + ' MIN' })),
                h('div', { class: 'body' }, ctx.cover(it, '', 200), h('div', { class: 't' }, h('b', { text: it.name }), h('small', { text: s.cat === 'movies' ? 'Admite ' + ctx.metric(it, 'plays') + (it.year ? ' · ' + it.year : '') : (it.subtitle || '') })))));
            });
            el.append(tk);
          }
          break;
        }
        case 'clock': {
          label(s.kicker, 0);
          serif(ctx.esc(s.title), '', 0.1).style.marginTop = '3cqh';
          I(h('div', { class: 'y26-p', text: s.sub }), 0.2);
          var mx = Math.max.apply(null, s.hours) || 1, rings = '';
          for (var k = 5; k >= 1; k--) {
            var pts = s.hours.map(function (v, i) { var ang = i / 24 * Math.PI * 2 - Math.PI / 2, rr = (34 + 54 * v / mx) * (0.35 + 0.65 * k / 5); return [100 + Math.cos(ang) * rr, 100 + Math.sin(ang) * rr]; });
            var dd = 'M' + pts[0].join(' ');
            for (var q = 0; q < 24; q++) { var p0 = pts[q], p1 = pts[(q + 1) % 24]; dd += ' Q' + p0.join(' ') + ' ' + ((p0[0] + p1[0]) / 2) + ' ' + ((p0[1] + p1[1]) / 2); }
            rings += '<path d="' + dd + 'Z" fill="' + (k === 1 ? 'var(--acc)' : 'none') + '" stroke="var(--fg)" stroke-opacity="' + (0.25 + k * 0.12) + '" stroke-width="' + (k === 5 ? 1.4 : .8) + '"/>';
          }
          var ticks = '';
          [0, 6, 12, 18].forEach(function (hh) { var ang = hh / 24 * Math.PI * 2 - Math.PI / 2; ticks += '<text x="' + (100 + Math.cos(ang) * 96) + '" y="' + (100 + Math.sin(ang) * 96 + 3) + '" text-anchor="middle" font-family="Space Mono" font-size="8" fill="var(--fg)">' + hh + 'h</text>'; });
          var pa = s.peak / 24 * Math.PI * 2 - Math.PI / 2;
          ticks += '<line x1="100" y1="100" x2="' + (100 + Math.cos(pa) * 86) + '" y2="' + (100 + Math.sin(pa) * 86) + '" stroke="var(--acc)" stroke-width="1.5" stroke-dasharray="3 2"/>';
          I(h('div', { html: '<svg viewBox="-4 -4 208 208" style="width:100%;margin-top:3cqh;overflow:visible">' + rings + ticks + '</svg>' }), 0.35);
          break;
        }
        case 'months': {
          label('Perfil de ruta', 0);
          serif('Cumbre: <em>' + s.title + '</em>', 'm', 0.1).style.marginTop = '3cqh';
          I(h('div', { class: 'y26-p', text: s.sub }), 0.2);
          var mm = Math.max.apply(null, s.months) || 1;
          var P = s.months.map(function (v, i) { return [10 + i * 380 / 11, 210 - 170 * v / mm]; });
          var path = 'M' + P[0].join(' ');
          for (var z = 1; z < 12; z++) { var a0 = P[z - 1], a1 = P[z], cx = (a0[0] + a1[0]) / 2; path += ' C' + cx + ' ' + a0[1] + ' ' + cx + ' ' + a1[1] + ' ' + a1[0] + ' ' + a1[1]; }
          var layers = '';
          for (var lv = 3; lv >= 0; lv--) layers += '<path d="' + path + ' L390 230 L10 230Z" transform="translate(0 ' + (lv * 7) + ')" fill="' + [TERRA, '#c66a3f', '#b58157', '#a2946e'][lv] + '" fill-opacity="' + (0.9 - lv * 0.2) + '"/>';
          var pk = P[s.peak];
          var lab = ctx.MONTHS.map(function (m, i) { return '<text x="' + P[i][0] + '" y="252" text-anchor="middle" font-family="Space Mono" font-size="10" fill="var(--fg)">' + m.slice(0, 3) + '</text>'; }).join('');
          I(h('div', { html: '<svg viewBox="0 0 400 260" style="width:100%;margin-top:4cqh;overflow:visible">' + layers + '<path d="' + path + '" fill="none" stroke="var(--fg)" stroke-width="1.6"/><line x1="' + pk[0] + '" y1="' + pk[1] + '" x2="' + pk[0] + '" y2="' + (pk[1] - 38) + '" stroke="var(--fg)" stroke-width="1.5"/><path d="M' + pk[0] + ' ' + (pk[1] - 38) + ' l22 7 l-22 7z" fill="' + BLUE + '"/>' + lab + '</svg>' }), 0.35);
          break;
        }
        case 'personality': {
          label(s.kicker, 0);
          var st = h('div', { style: { position: 'relative', width: '70cqw', height: '70cqw', margin: '4cqh auto 2cqh' } });
          st.append(org(3, MOSS, { inset: 0 }));
          st.append(h('div', { class: 'y26-serif', style: { position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', textAlign: 'center', fontSize: '8.4cqw', color: PAPER, padding: '0 17cqw' }, html: ctx.esc(s.title) }));
          I(st, 0.1);
          I(h('div', { class: 'y26-p', style: { textAlign: 'center', margin: '0 auto' }, text: s.sub }), 0.4);
          break;
        }
        case 'summary': {
          var rc = h('div', { class: 'y26-receipt' });
          var row = function (k, v) { return v ? '<div class="row"><span>' + k + '</span><span class="dots"></span><span>' + ctx.esc(v) + '</span></div>' : ''; };
          var now = new Date();
          rc.innerHTML = '<div class="c"><b>' + ctx.esc((d.serverName || 'JELLYFIN').toUpperCase()) + '</b><br>RECAP ANUAL · ' + d.year + '<br>' + ctx.esc(d.userName || '') + '</div><hr>' +
            row('ARTISTA', d.topArtists[0] && d.topArtists[0].name) + row('CANCIÓN', d.topSongs[0] && d.topSongs[0].name) + row('ÁLBUM', d.topAlbums[0] && d.topAlbums[0].name) +
            row('PELÍCULA', d.topMovies[0] && d.topMovies[0].name) + row('SERIE', d.topSeries[0] && d.topSeries[0].name) + row('GÉNERO', d.topGenres[0] && d.topGenres[0].name) + '<hr>' +
            row('REPRODUCCIONES', ctx.fmt(d.totals.plays)) + row('DÍAS ACTIVOS', ctx.fmt(d.totals.activeDays)) + row('RACHA', d.longestStreak ? d.longestStreak + ' días' : null) +
            '<hr><div class="row tot"><span>TOTAL</span><span class="dots"></span><span>' + ctx.fmt(d.totals.minutes) + ' MIN</span></div><hr>' +
            '<div class="c">¡GRACIAS POR DARLE AL PLAY!<br>' + now.toLocaleDateString('es-ES') + ' · Nº ' + String(ctx.hash(d.userName + d.year) % 100000).padStart(5, '0') + '</div><div class="bar"></div>';
          I(h('div', { class: 'y26-printer' }), 0);
          I(h('div', { class: 'y26-receipt-clip' }, rc), 0);
          I(h('div', { class: 'y26-acts', 'data-interactive': '' },
            h('button', { class: 'btn', text: '↺ Volver a imprimir', onclick: function () { ctx.restart(); } }),
            h('a', { class: 'btn', href: '../web/', style: { background: 'transparent', color: 'var(--fg)', boxShadow: 'inset 0 0 0 1.5px currentColor' }, text: 'Jellyfin' })), 3.4);
          break;
        }
      }
    },
  });

  // Al entrar en un slide: el sobre se abre solo si nadie lo toca y la caja vuelve al principio.
  var obs = new MutationObserver(function (muts) {
    muts.forEach(function (m) {
      var el = m.target;
      if (!(el.classList && el.classList.contains('slide') && el.classList.contains('is-active'))) return;
      if (el._autoOpen) { clearTimeout(el._t); el._t = setTimeout(function () { if (el.classList.contains('is-active')) el._autoOpen(); }, 3500); }
      if (el._resetCrate) el._resetCrate();
    });
  });
  var slidesEl = document.getElementById('slides');
  if (slidesEl) obs.observe(slidesEl, { subtree: true, attributes: true, attributeFilter: ['class'] });
})();
