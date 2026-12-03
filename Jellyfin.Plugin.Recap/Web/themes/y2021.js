/* 2021 — Fluidez algorítmica y «anti-diseño» cinético.
 * Cinta ondulante continua (hilo conductor entre slides), tipografía estirada tipo Word Art,
 * degradados vibrantes y manchas difusas («audio aura»). */
(function () {
  var PALETTES = [
    ['#ff3fd1', '#ffe53d', '#3d5bff'],
    ['#c6ff3d', '#ff4f8b', '#7a3dff'],
    ['#3dffd0', '#ff7a1a', '#ff3fd1'],
    ['#ffe53d', '#3d5bff', '#ff4f4f'],
    ['#ff7a1a', '#8b3dff', '#3dffd0'],
    ['#ff4f8b', '#3dd6ff', '#c6ff3d']
  ];
  var BGS = ['#1a0b3d', '#06231f', '#2a0820', '#071436', '#2b1300', '#0f0f2e'];

  var css = `
  .theme-y2021{--stage-bg:#1a0b3d;--page-bg:#050010;--fg:#fff;--accent:#ffe53d;--accent-fg:#1a0b3d;--bar-fg:#fff;font-family:'Archivo',system-ui,sans-serif;transition:background-color 1.2s ease}
  .theme-y2021 .layer-bg{background:var(--stage-bg);transition:background-color 1.2s}
  .y21-aura{position:absolute;width:90cqw;height:90cqw;border-radius:50%;filter:blur(14cqw);opacity:.75;mix-blend-mode:screen;transition:background 1.4s, transform 3s cubic-bezier(.45,0,.2,1)}
  .y21-ribbon{position:absolute;inset:0;width:100%;height:100%}
  .y21-grain{position:absolute;inset:0;opacity:.18;mix-blend-mode:overlay;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence baseFrequency='.9' numOctaves='2'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url%28%23n%29'/%3E%3C/svg%3E")}
  .theme-y2021 .slide{padding:16cqh 7cqw 9cqh;justify-content:center}
  .y21-kicker{font-weight:800;font-stretch:125%;text-transform:uppercase;letter-spacing:.3em;font-size:3.2cqw;opacity:.9;margin-bottom:3cqh}
  .y21-wa{font-family:'Archivo',sans-serif;font-weight:900;font-stretch:62%;line-height:.82;text-transform:uppercase;display:block;
    color:transparent;-webkit-text-stroke:.35cqw rgba(255,255,255,.85);filter:drop-shadow(1.2cqw 1.4cqw 0 rgba(0,0,0,.45))}
  .y21-wa .w{display:inline-block;transform-origin:50% 100%}
  .y21-wa .l{display:inline-block;background:linear-gradient(175deg,var(--c2) 10%,var(--c1) 50%,var(--c3) 95%);-webkit-background-clip:text;background-clip:text;color:transparent;padding:0 .02em;animation:y21wave 2.6s ease-in-out infinite;animation-delay:calc(var(--i)*-.12s)}
  @keyframes y21wave{0%,100%{transform:translateY(0) scaleY(1)}50%{transform:translateY(-1.2cqh) scaleY(1.12)}}
  .y21-sub{font-size:4.6cqw;font-weight:500;line-height:1.3;margin-top:3cqh;max-width:80cqw}
  .y21-sub b{font-weight:900}
  .is-active .y21-in{animation:y21in 1s cubic-bezier(.2,1.4,.3,1) both;animation-delay:calc(var(--d,0)*1s)}
  @keyframes y21in{from{opacity:0;transform:translateY(8cqh) skewY(12deg) scaleY(2.4)}to{opacity:1;transform:none}}
  .is-active .y21-stretch{animation:y21stretch 1.4s cubic-bezier(.2,1.2,.3,1) both}
  @keyframes y21stretch{0%{transform:scale(.2,3) skewX(-30deg);opacity:0}60%{transform:scale(1.15,.8) skewX(8deg);opacity:1}100%{transform:none}}
  .is-leaving{animation:y21out .7s ease-in both}
  @keyframes y21out{to{opacity:0;transform:scale(1.4,.3) skewX(20deg);filter:blur(6px)}}
  .s-intro .y21-wa{font-size:32cqw;margin-top:4cqh}
  .s-intro .y21-wa .w{display:block;width:max-content}
  .s-intro .y21-wa .w:nth-child(1){transform:scaleX(1.6) scaleY(.85);transform-origin:0 100%;font-size:.42em;margin-bottom:1cqh}
  .s-intro .y21-wa .w:nth-child(2){transform:scaleY(1.6) skewX(-8deg)}
  .y21-big{font-size:30cqw;margin-top:10cqh}
  .y21-big .w{transform:scaleY(1.9)}
  .y21-unit{font-weight:900;font-stretch:125%;font-size:9cqw;text-transform:uppercase;letter-spacing:-.02em;transform:scaleX(1.25) skewX(-12deg);transform-origin:left;margin-top:5cqh;color:var(--c2)}
  .y21-split{display:flex;height:3.4cqh;border-radius:99px;overflow:hidden;margin-top:4cqh;border:.5cqw solid #fff}
  .y21-split i{display:flex;align-items:center;padding:0 3cqw;font-style:normal;font-size:3cqw;font-weight:800;color:#000;white-space:nowrap}
  .y21-bubbles{position:relative;height:56cqh;margin-top:2cqh}
  .y21-bub{position:absolute;border-radius:50%;display:grid;place-items:center;text-align:center;animation:y21float 6s ease-in-out infinite;animation-delay:calc(var(--i)*-1.3s)}
  .y21-bub::before{content:'';position:absolute;inset:-12%;border-radius:50%;background:radial-gradient(circle,var(--bc) 0%,transparent 70%);filter:blur(3cqw)}
  .y21-bub span{position:relative;font-weight:900;font-stretch:62%;text-transform:uppercase;font-size:var(--fs);line-height:.85;transform:scaleY(1.5);mix-blend-mode:normal;text-shadow:0 0 2cqw rgba(0,0,0,.3)}
  @keyframes y21float{0%,100%{transform:translate(0,0) scale(1)}33%{transform:translate(2cqw,-2cqh) scale(1.06)}66%{transform:translate(-2cqw,1cqh) scale(.96)}}
  .y21-blob{width:70cqw;height:70cqw;margin:0 auto 4cqh;border-radius:42% 58% 63% 37%/45% 38% 62% 55%;animation:y21morph 7s ease-in-out infinite;box-shadow:0 0 0 1.4cqw var(--c1),0 0 0 3cqw var(--c2),0 0 14cqw 4cqw var(--c3);--cover-bg:linear-gradient(135deg,var(--c1),var(--c3))}
  .y21-blob .ph{font-size:30cqw;font-weight:900;color:#fff}
  @keyframes y21morph{0%,100%{border-radius:42% 58% 63% 37%/45% 38% 62% 55%;transform:rotate(-4deg)}50%{border-radius:61% 39% 35% 65%/58% 61% 39% 42%;transform:rotate(5deg)}}
  .y21-hero-title{font-size:13cqw;margin-top:3cqh}
  .y21-hero-title .w{transform:scaleY(1.45)}
  .y21-list{display:flex;flex-direction:column;gap:2.2cqh;margin-top:3cqh}
  .y21-row{display:flex;align-items:center;gap:3cqw}
  .y21-row:nth-child(even){transform:skewX(-10deg) translateX(5cqw)}
  .y21-row:nth-child(odd){transform:skewX(8deg)}
  .y21-num{font-weight:900;font-stretch:62%;font-size:15cqw;line-height:.8;width:10cqw;transform:scaleY(1.5);color:var(--c2);-webkit-text-stroke:.3cqw #fff}
  .y21-thumb{width:13cqw;height:13cqw;border-radius:50%;flex:none;box-shadow:0 0 0 .7cqw var(--c1)}
  .y21-rt{min-width:0;flex:1}
  .y21-rt strong{display:block;font-weight:900;font-stretch:75%;font-size:6.2cqw;line-height:1;text-transform:uppercase;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .y21-rt span{font-size:3.4cqw;opacity:.8}
  .y21-list .y21-row:first-child strong{font-size:8cqw;background:linear-gradient(90deg,var(--c2),var(--c1));-webkit-background-clip:text;background-clip:text;color:transparent}
  .y21-chart{width:100%;height:36cqh;margin-top:3cqh;overflow:visible}
  .y21-title{font-size:20cqw;margin-top:6cqh}
  .s-personality .y21-title{font-size:15cqw;margin-top:8cqh}
  .s-summary .y21-title{margin-top:2cqh}
  .y21-title .w{transform:scaleY(1.7)}
  .y21-sum{display:grid;grid-template-columns:1fr 1fr;gap:2.4cqw;margin-top:3cqh}
  .y21-card{padding:3cqw;border-radius:5cqw;background:rgba(255,255,255,.1);backdrop-filter:blur(8px);border:.4cqw solid rgba(255,255,255,.35);min-width:0}
  .y21-card small{display:block;font-size:2.8cqw;text-transform:uppercase;letter-spacing:.15em;opacity:.75;margin-bottom:1cqh}
  .y21-card b{display:block;font-weight:900;font-stretch:70%;text-transform:uppercase;font-size:5.4cqw;line-height:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .y21-card.wide{grid-column:span 2;background:linear-gradient(110deg,var(--c1),var(--c3));border:0}
  .y21-card.wide b{font-size:13cqw;transform:scaleY(1.3);transform-origin:left}
  .y21-actions{display:flex;gap:3cqw;margin-top:3cqh;justify-content:center}
  .y21-actions .btn{font-size:3.6cqw}
  `;

  function wordArt(ctx, text, cls) {
    var el = ctx.h('div', { class: 'y21-wa ' + (cls || '') });
    var i = 0;
    String(text).split(' ').forEach(function (word, wi) {
      var w = ctx.h('span', { class: 'w' });
      Array.from(word).forEach(function (ch) {
        w.append(ctx.h('span', { class: 'l', style: { '--i': i++ }, text: ch }));
      });
      el.append(w);
      if (wi < text.split(' ').length - 1) el.append(' ');
    });
    return el;
  }
  function D(el, d) { el.style.setProperty('--d', d); el.classList.add('y21-in'); return el; }

  // --- cinta: parámetros que interpolan suavemente entre slides
  var R = { cy: 1150, amp: 160, freq: 1.3, w: 120, twist: 2.2, tilt: -12 };
  var T = Object.assign({}, R);
  var path1, path2, auras = [], svg;

  function ribbonPath(t, off) {
    var top = [], bot = [], N = 70;
    for (var i = 0; i <= N; i++) {
      var u = i / N;
      var x = -200 + 1300 * u;
      var y = R.cy + R.amp * Math.sin(2 * Math.PI * (R.freq * u) + t / 1700 + off) + 60 * Math.sin(5 * u + t / 900);
      var tw = Math.cos(Math.PI * R.twist * u + t / 1300 + off);
      var w = R.w * (0.12 + 0.88 * Math.abs(tw));
      top.push(x.toFixed(1) + ' ' + (y - w / 2).toFixed(1));
      bot.unshift(x.toFixed(1) + ' ' + (y + w / 2).toFixed(1));
    }
    return 'M' + top.join(' L') + ' L' + bot.join(' L') + 'Z';
  }

  Recap.registerTheme(2021, {
    fonts: 'family=Archivo:wdth,wght@62..125,400..900',
    css: css,
    startLabel: 'Dale al play',
    setup: function (ctx) {
      var h = ctx.h;
      for (var i = 0; i < 3; i++) {
        var a = h('div', { class: 'y21-aura' });
        auras.push(a); ctx.bg.append(a);
      }
      ctx.bg.insertAdjacentHTML('beforeend',
        '<svg class="y21-ribbon" viewBox="0 0 900 1600" preserveAspectRatio="xMidYMid slice"><defs>' +
        '<linearGradient id="y21g1" x1="0" x2="1"><stop offset="0" stop-color="var(--c1)"/><stop offset=".5" stop-color="var(--c2)"/><stop offset="1" stop-color="var(--c3)"/></linearGradient>' +
        '<linearGradient id="y21g2" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".0"/><stop offset=".5" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>' +
        '</defs><g id="y21rg"><path id="y21p1" fill="url(#y21g1)"/><path id="y21p2" fill="url(#y21g2)" style="mix-blend-mode:overlay"/></g></svg>');
      ctx.bg.append(h('div', { class: 'y21-grain' }));
      svg = ctx.bg.querySelector('#y21rg');
      path1 = ctx.bg.querySelector('#y21p1');
      path2 = ctx.bg.querySelector('#y21p2');
      this.onSlide({ type: 'intro' }, 0, ctx);
    },
    onSlide: function (slide, i, ctx) {
      var p = PALETTES[i % PALETTES.length];
      var st = ctx.stage.style;
      st.setProperty('--c1', p[0]); st.setProperty('--c2', p[1]); st.setProperty('--c3', p[2]);
      st.setProperty('--stage-bg', BGS[i % BGS.length]);
      var r = ctx.rand(i * 97 + 3);
      // la cinta cambia de recorrido en cada slide, como un hilo que atraviesa los planos
      var layouts = { intro: 1200, total: 1250, genres: 360, hero: 1380, list: 260, clock: 1350, months: 380, personality: 1150, summary: 220 };
      T.cy = layouts[slide.type] || 300 + r() * 1000;
      T.amp = 90 + r() * 200; T.freq = 0.7 + r() * 1.6; T.w = 90 + r() * 110; T.twist = 1 + r() * 3; T.tilt = (r() - .5) * 50;
      auras.forEach(function (a, k) {
        a.style.background = 'radial-gradient(circle, ' + p[k] + ' 0%, transparent 65%)';
        a.style.transform = 'translate(' + (r() * 60 - 30) + 'cqw,' + (r() * 140 - 20) + 'cqw) scale(' + (0.8 + r() * 0.8) + ')';
      });
    },
    frame: function (t, audio) {
      if (!path1) return;
      for (var k in T) R[k] += (T[k] - R[k]) * 0.035;
      var wBoost = R.w;
      R.w = wBoost * (1 + audio.bass * 0.35);
      path1.setAttribute('d', ribbonPath(t, 0));
      R.w = wBoost * 0.45;
      path2.setAttribute('d', ribbonPath(t, 0.15));
      R.w = wBoost;
      svg.setAttribute('transform', 'rotate(' + R.tilt.toFixed(2) + ' 450 800)');
      for (var i = 0; i < auras.length; i++) auras[i].style.opacity = (0.55 + audio.level * 0.8).toFixed(2);
    },
    render: function (s, ctx, el) {
      var h = ctx.h, d = ctx.data;
      switch (s.type) {
        case 'intro':
          el.append(D(h('div', { class: 'y21-kicker', text: s.kicker }), 0.1));
          el.append(D(wordArt(ctx, 'Tu ' + d.year, 'y21-stretch'), 0.2));
          el.append(D(h('div', { class: 'y21-sub', html: '<b>' + ctx.esc(s.sub || '') + '</b><br>' + ctx.esc(s.title) }), 0.6));
          break;
        case 'empty':
          el.append(D(wordArt(ctx, s.title, 'y21-title'), 0.1));
          el.append(D(h('div', { class: 'y21-sub', text: s.sub }), 0.4));
          break;
        case 'total':
          el.append(D(h('div', { class: 'y21-kicker', text: s.kicker }), 0));
          el.append(D(wordArt(ctx, ctx.fmt(s.value), 'y21-big y21-stretch'), 0.15));
          el.append(D(h('div', { class: 'y21-unit', text: s.unit }), 0.5));
          el.append(D(h('div', { class: 'y21-sub', text: s.sub }), 0.8));
          var tot = (s.split.video + s.split.music) || 1;
          var sp = h('div', { class: 'y21-split' },
            h('i', { style: { flex: s.split.video / tot, background: 'var(--c2)' }, text: '▶ ' + Math.round(s.split.video / tot * 100) + '%' }),
            h('i', { style: { flex: s.split.music / tot, background: 'var(--c1)' }, text: '♪ ' + Math.round(s.split.music / tot * 100) + '%' }));
          el.append(D(sp, 1.1));
          break;
        case 'genres':
          el.append(D(h('div', { class: 'y21-kicker', text: s.kicker + ' · audio aura' }), 0));
          el.append(D(wordArt(ctx, s.title, 'y21-title'), 0.1));
          var box = h('div', { class: 'y21-bubbles' });
          var max = s.items[0].minutes;
          var spots = [[30, 20], [72, 52], [24, 72], [72, 14], [50, 92]];
          var cols = ['var(--c1)', 'var(--c2)', 'var(--c3)', 'var(--c2)', 'var(--c1)'];
          s.items.slice(0, 5).forEach(function (g, i) {
            var size = 26 + 30 * Math.sqrt(g.minutes / max);
            var b = h('div', { class: 'y21-bub', style: { width: size + 'cqw', height: size + 'cqw', left: 'calc(' + spots[i][0] + '% - ' + size / 2 + 'cqw)', top: 'calc(' + spots[i][1] * 0.8 + '% - ' + size / 2 + 'cqw)', '--bc': cols[i], '--i': i, '--fs': (size / 5.5) + 'cqw' } }, h('span', { text: g.name }));
            box.append(D(b, 0.3 + i * 0.12));
          });
          el.append(box);
          break;
        case 'hero':
          el.append(D(h('div', { class: 'y21-kicker', text: s.kicker }), 0));
          el.append(D(ctx.cover(s.item, 'y21-blob', 700), 0.15));
          el.append(D(wordArt(ctx, s.title, 'y21-hero-title'), 0.4));
          el.append(D(h('div', { class: 'y21-sub', text: s.sub }), 0.7));
          break;
        case 'list':
          el.append(D(h('div', { class: 'y21-kicker', text: s.kicker }), 0));
          var list = h('div', { class: 'y21-list' });
          s.items.forEach(function (it, i) {
            var row = h('div', { class: 'y21-row' },
              h('div', { class: 'y21-num', text: i + 1 }),
              ctx.cover(it, 'y21-thumb', 200),
              h('div', { class: 'y21-rt' }, h('strong', { text: it.name }), h('span', { text: [it.subtitle, ctx.metric(it, s.metric)].filter(Boolean).join(' · ') })));
            var wrap = h('div', {}, row);
            list.append(D(wrap, 0.15 + i * 0.14));
          });
          el.append(list);
          break;
        case 'clock':
          el.append(D(h('div', { class: 'y21-kicker', text: s.kicker }), 0));
          el.append(D(wordArt(ctx, s.title, 'y21-title'), 0.1));
          el.append(D(h('div', { class: 'y21-sub', text: s.sub }), 0.4));
          var mx = Math.max.apply(null, s.hours) || 1, petals = '';
          s.hours.forEach(function (v, i) {
            var a = (i / 24) * Math.PI * 2 - Math.PI / 2, len = 30 + 120 * (v / mx);
            var x = 200 + Math.cos(a) * (40 + len), y = 200 + Math.sin(a) * (40 + len);
            petals += '<line x1="' + (200 + Math.cos(a) * 40) + '" y1="' + (200 + Math.sin(a) * 40) + '" x2="' + x + '" y2="' + y + '" stroke="' + (i === s.peak ? 'var(--c2)' : 'var(--c1)') + '" stroke-width="' + (i === s.peak ? 16 : 10) + '" stroke-linecap="round"/>';
          });
          el.append(D(h('div', { html: '<svg class="y21-chart" viewBox="0 0 400 400"><circle cx="200" cy="200" r="36" fill="var(--c3)"/>' + petals + '<text x="200" y="207" text-anchor="middle" font-weight="900" font-size="22" fill="#fff">' + s.peak + 'h</text></svg>' }), 0.6));
          break;
        case 'months':
          el.append(D(h('div', { class: 'y21-kicker', text: s.kicker }), 0));
          el.append(D(wordArt(ctx, s.title, 'y21-title'), 0.1));
          el.append(D(h('div', { class: 'y21-sub', text: s.sub }), 0.4));
          var mm = Math.max.apply(null, s.months) || 1, pts = s.months.map(function (v, i) { return [20 + i * 32.7, 230 - 190 * v / mm]; });
          var dd = 'M' + pts[0].join(' ');
          for (var k = 1; k < pts.length; k++) { var p0 = pts[k - 1], p1 = pts[k], cx = (p0[0] + p1[0]) / 2; dd += ' C' + cx + ' ' + p0[1] + ' ' + cx + ' ' + p1[1] + ' ' + p1[0] + ' ' + p1[1]; }
          var labels = ctx.MONTHS.map(function (m, i) { return '<text x="' + pts[i][0] + '" y="262" text-anchor="middle" font-size="11" font-weight="800" fill="#fff" opacity="' + (i === s.peak ? 1 : .6) + '">' + m.slice(0, 1).toUpperCase() + '</text>'; }).join('');
          el.append(D(h('div', { html: '<svg class="y21-chart" viewBox="0 0 400 270"><path d="' + dd + ' L380 240 L20 240Z" fill="var(--c1)" opacity=".35"/><path d="' + dd + '" fill="none" stroke="var(--c2)" stroke-width="9" stroke-linecap="round"/><circle cx="' + pts[s.peak][0] + '" cy="' + pts[s.peak][1] + '" r="13" fill="var(--c3)" stroke="#fff" stroke-width="4"/>' + labels + '</svg>' }), 0.6));
          break;
        case 'personality':
          el.append(D(h('div', { class: 'y21-kicker', text: s.kicker }), 0));
          el.append(D(wordArt(ctx, s.title, 'y21-title y21-stretch'), 0.2));
          el.append(D(h('div', { class: 'y21-sub', text: s.sub }), 0.7));
          break;
        case 'summary':
          el.append(D(wordArt(ctx, 'Tu ' + d.year, 'y21-title'), 0));
          var g = h('div', { class: 'y21-sum' });
          var card = function (label, value, wide) { return h('div', { class: 'y21-card' + (wide ? ' wide' : '') }, h('small', { text: label }), h('b', { text: value || '—' })); };
          g.append(D(card('Minutos', ctx.fmt(d.totals.minutes), true), 0.1));
          var first = function (a) { return a && a[0] ? a[0].name : null; };
          [['Artista', first(d.topArtists)], ['Canción', first(d.topSongs)], ['Película', first(d.topMovies)], ['Serie', first(d.topSeries)], ['Género', first(d.topGenres)], ['Racha', d.longestStreak ? d.longestStreak + ' días' : null]]
            .filter(function (x) { return x[1]; }).forEach(function (x, i) { g.append(D(card(x[0], x[1]), 0.2 + i * 0.08)); });
          el.append(g);
          el.append(D(h('div', { class: 'y21-actions', 'data-interactive': '' },
            h('button', { class: 'btn', text: '↺ Repetir', onclick: function () { ctx.restart(); } }),
            h('a', { class: 'btn', href: '../web/', style: { background: 'transparent', color: '#fff', boxShadow: 'inset 0 0 0 2px #fff' }, text: 'Ir a Jellyfin' })), 0.8));
          break;
      }
    }
  });
})();
