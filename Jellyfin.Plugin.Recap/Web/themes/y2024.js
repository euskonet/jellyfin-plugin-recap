/* 2024 — Tipografía como patrón y brillo futurista.
 * Los dígitos del año, a escala monumental, se clonan y repiten en bucle hasta volverse textura.
 * Degradados de altísimo contraste + bloques de color plano para leer la tipografía limpia. */
(function () {
  var GRADS = [
    ['#00ff87', '#60efff', '#0061ff'],
    ['#ff0f7b', '#f89b29', '#ffe600'],
    ['#4f00ff', '#c400ff', '#00e1ff'],
    ['#c6ff00', '#00ffa3', '#00b3ff'],
    ['#ff3cac', '#784ba0', '#2b86c5'],
    ['#ff5f00', '#ff0080', '#7000ff'],
    ['#00f5d4', '#9b5de5', '#f15bb5']
  ];

  var css = `
  .theme-y2024{--stage-bg:#000;--page-bg:#050505;--fg:#fff;--accent:#fff;--accent-fg:#000;--bar-bg:rgba(255,255,255,.25);font-family:'Inter Tight',system-ui,sans-serif}
  .theme-y2024 .layer-bg{background:#000}
  .y24-grad{position:absolute;inset:-20%;background:linear-gradient(var(--ga,160deg),var(--g1),var(--g2) 50%,var(--g3));transition:opacity 1.2s;filter:saturate(1.2)}
  .y24-grad.b{opacity:0}
  .y24-gloss{position:absolute;inset:0;background:radial-gradient(120% 60% at 20% 0%,rgba(255,255,255,.55),transparent 55%),radial-gradient(90% 50% at 100% 100%,rgba(0,0,0,.45),transparent 60%);mix-blend-mode:soft-light}
  .y24-pat{position:absolute;left:50%;top:50%;width:260cqh;height:260cqh;margin:-130cqh 0 0 -130cqh;display:flex;flex-direction:column;justify-content:center;transition:transform 1.6s cubic-bezier(.65,0,.2,1),opacity .8s}
  .y24-pat.out{opacity:0}
  .y24-row{white-space:nowrap;font-weight:900;letter-spacing:-.06em;line-height:.8;font-size:var(--ps,36cqw);will-change:transform}
  .y24-row>span{display:inline-block;animation:y24scroll var(--sp,26s) linear infinite}
  .y24-row:nth-child(even)>span{animation-direction:reverse}
  .y24-row:nth-child(3n+1){color:rgba(255,255,255,.9);mix-blend-mode:overlay}
  .y24-row:nth-child(3n+2){color:transparent;-webkit-text-stroke:2px rgba(255,255,255,.75)}
  .y24-row:nth-child(3n){color:rgba(0,0,0,.18)}
  @keyframes y24scroll{from{transform:translateX(0)}to{transform:translateX(-50%)}}
  .theme-y2024 .slide{padding:15cqh 6cqw 9cqh;justify-content:flex-end;gap:2cqw}
  .y24-blk{background:#fff;color:#000;padding:2.4cqw 3.4cqw;align-self:flex-start;max-width:100%}
  .y24-blk.k{background:#000;color:#fff}
  .y24-blk.c{background:var(--g1);color:#000}
  .y24-kick{font-size:3.4cqw;font-weight:700;text-transform:uppercase;letter-spacing:.14em}
  .y24-h{font-size:12cqw;font-weight:900;letter-spacing:-.055em;line-height:.88;overflow-wrap:anywhere}
  .y24-h.m{font-size:9cqw}
  .y24-p{font-size:4.4cqw;font-weight:500;line-height:1.3}
  .y24-num{font-size:24cqw;font-weight:900;letter-spacing:-.07em;line-height:.85;background:linear-gradient(100deg,var(--g3),var(--g1) 60%,var(--g2));-webkit-background-clip:text;background-clip:text;color:transparent}
  .is-active .y24-r{animation:y24reveal .9s cubic-bezier(.7,0,.2,1) both;animation-delay:calc(var(--d,0)*1s)}
  @keyframes y24reveal{from{clip-path:inset(0 100% 0 0);transform:translateX(-4cqw)}to{clip-path:inset(0 0 0 0);transform:none}}
  .is-active .y24-z{animation:y24zoom 1.1s cubic-bezier(.2,.9,.2,1) both;animation-delay:calc(var(--d,0)*1s)}
  @keyframes y24zoom{from{opacity:0;transform:scale(1.25);filter:blur(12px)}to{opacity:1;transform:none;filter:none}}
  .is-leaving{animation:y24leave .7s cubic-bezier(.7,0,.3,1) both}
  @keyframes y24leave{to{opacity:0;transform:translateY(-6cqh) scale(.96);filter:blur(8px)}}
  .y24-cover{width:76cqw;aspect-ratio:1;border-radius:6cqw;align-self:center;margin-bottom:auto;margin-top:4cqh;box-shadow:0 4cqw 10cqw rgba(0,0,0,.45);--cover-bg:linear-gradient(135deg,var(--g1),var(--g3));animation:y24float 6s ease-in-out infinite}
  .y24-cover::after{content:'';position:absolute;inset:0;background:linear-gradient(155deg,rgba(255,255,255,.55) 0%,rgba(255,255,255,0) 38%,rgba(255,255,255,0) 70%,rgba(255,255,255,.18));pointer-events:none}
  .y24-cover .ph{font-size:40cqw;font-weight:900;color:#fff;mix-blend-mode:overlay;opacity:1}
  @keyframes y24float{0%,100%{transform:translateY(0) rotate(-1.5deg)}50%{transform:translateY(-1.5cqh) rotate(1.5deg)}}
  .y24-list{display:flex;flex-direction:column;gap:1.4cqw}
  .y24-li{display:flex;align-items:center;gap:3cqw;background:#000;color:#fff;padding:1.8cqw 3cqw 1.8cqw 1.8cqw}
  .y24-li:nth-child(odd){background:#fff;color:#000}
  .y24-li .r{font-size:11cqw;font-weight:900;letter-spacing:-.06em;width:10cqw;text-align:center;line-height:.8;background:linear-gradient(180deg,var(--g1),var(--g3));-webkit-background-clip:text;background-clip:text;color:transparent}
  .y24-li .cover{width:13cqw;height:13cqw;flex:none;border-radius:2cqw}
  .y24-li .t{min-width:0;flex:1}
  .y24-li b{display:block;font-size:5cqw;font-weight:800;letter-spacing:-.03em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .y24-li small{font-size:3.2cqw;opacity:.65}
  .y24-bars{display:flex;align-items:flex-end;gap:1cqw;height:30cqh;background:#000;padding:3cqw}
  .y24-bars i{flex:1;border-radius:99px;background:linear-gradient(0deg,var(--g3),var(--g1));opacity:.45;transform-origin:bottom}
  .y24-bars i.pk{opacity:1;box-shadow:0 0 4cqw var(--g1)}
  .is-active .y24-bars i{animation:y24grow 1s cubic-bezier(.2,.9,.2,1) both;animation-delay:calc(.3s + var(--i)*.03s)}
  @keyframes y24grow{from{transform:scaleY(0)}}
  .y24-axis{display:flex;justify-content:space-between;font-size:3cqw;font-weight:700;background:#000;color:#fff;padding:0 3cqw 2cqw;margin-top:-2cqw}
  .y24-gen{display:flex;flex-direction:column;gap:1.4cqw}
  .y24-gen div{display:flex;justify-content:space-between;align-items:center;padding:2.4cqw 3.4cqw;font-weight:800;font-size:5cqw;letter-spacing:-.03em;color:#000;background:linear-gradient(90deg,#fff var(--w),rgba(255,255,255,.35) var(--w))}
  .y24-gen div span{font-size:3.4cqw;font-weight:600}
  .y24-sum{background:rgba(0,0,0,.82);backdrop-filter:blur(10px);padding:5cqw;display:grid;grid-template-columns:1fr 1fr;gap:4cqw 3cqw}
  .y24-sum .full{grid-column:span 2}
  .y24-sum small{display:block;font-size:2.8cqw;letter-spacing:.14em;text-transform:uppercase;opacity:.6;margin-bottom:.8cqw}
  .y24-sum b{display:block;font-size:4.8cqw;font-weight:800;letter-spacing:-.03em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .y24-sum .full b{font-size:15cqw;letter-spacing:-.07em;line-height:.9;background:linear-gradient(100deg,var(--g1),var(--g2),var(--g3));-webkit-background-clip:text;background-clip:text;color:transparent}
  .y24-acts{display:flex;gap:2cqw}
  .y24-acts .btn{border-radius:0;font-size:3.8cqw}
  `;

  var pat, gA, gB, flip = false;

  function buildPattern(ctx, text) {
    var h = ctx.h;
    var el = h('div', { class: 'y24-pat' });
    var unit = (String(text) + ' ').repeat(6);
    var size = Math.max(14, Math.min(40, 150 / String(text).length));
    for (var i = 0; i < 12; i++) {
      el.append(h('div', { class: 'y24-row', style: { '--ps': size + 'cqw', '--sp': (18 + (i % 4) * 7) + 's' } }, h('span', { text: unit + unit })));
    }
    return el;
  }

  Recap.registerTheme(2024, {
    fonts: 'family=Inter+Tight:wght@400..900',
    css: css,
    startLabel: 'Empezar',
    setup: function (ctx) {
      gA = ctx.h('div', { class: 'y24-grad' });
      gB = ctx.h('div', { class: 'y24-grad b' });
      ctx.bg.append(gA, gB);
      pat = buildPattern(ctx, ctx.year);
      ctx.bg.append(pat, ctx.h('div', { class: 'y24-gloss' }));
    },
    onSlide: function (s, i, ctx) {
      var g = GRADS[i % GRADS.length];
      var st = ctx.stage.style;
      st.setProperty('--g1', g[0]); st.setProperty('--g2', g[1]); st.setProperty('--g3', g[2]);
      // degradado: crossfade entre dos capas
      var on = flip ? gA : gB, off = flip ? gB : gA; flip = !flip;
      on.style.cssText = '--g1:' + g[0] + ';--g2:' + g[1] + ';--g3:' + g[2] + ';--ga:' + (120 + i * 37) + 'deg';
      on.style.opacity = 1; off.style.opacity = 0;
      // patrón tipográfico: el año, o la cifra/palabra protagonista del slide
      var text = s.type === 'total' ? ctx.fmt(s.value) : s.type === 'clock' ? s.peak + ':00' : String(ctx.year);
      if (pat.dataset.text !== text) {
        var old = pat; old.classList.add('out'); setTimeout(function () { old.remove(); }, 900);
        pat = buildPattern(ctx, text); pat.dataset.text = text;
        ctx.bg.insertBefore(pat, ctx.bg.querySelector('.y24-gloss'));
      }
      var rot = [-18, 0, 90, -32, 12, 0, -90, 24][i % 8], sc = [1, 1.25, .9, 1.1, 1.4, .85][i % 6];
      requestAnimationFrame(function () { pat.style.transform = 'rotate(' + rot + 'deg) scale(' + sc + ')'; });
    },
    render: function (s, ctx, el) {
      var h = ctx.h, d = ctx.data;
      var R = function (node, dl, cls) { node.classList.add(cls || 'y24-r'); node.style.setProperty('--d', dl || 0); el.append(node); return node; };
      var blk = function (cls, inner) { return h('div', { class: 'y24-blk ' + (cls || '') }, inner); };
      var kick = function (text, dl) { return R(blk('k', h('div', { class: 'y24-kick', text: text })), dl || 0); };

      switch (s.type) {
        case 'intro':
          kick(s.kicker, 0.1);
          R(blk('', h('div', { class: 'y24-h', html: 'Tu<br>' + d.year })), 0.25);
          R(blk('c', h('div', { class: 'y24-p', html: '<b>' + ctx.esc(s.sub || '') + '</b> — ' + ctx.esc(s.title) })), 0.45);
          el.append(h('div', { style: { height: '10cqh' } }));
          break;
        case 'empty':
          R(blk('', h('div', { class: 'y24-h m', text: s.title })), 0.1);
          R(blk('k', h('div', { class: 'y24-p', text: s.sub })), 0.3);
          break;
        case 'total':
          kick(s.kicker, 0);
          R(blk('', h('div', { class: 'y24-num', text: ctx.fmt(s.value) })), 0.15);
          R(blk('k', h('div', { class: 'y24-h m', text: s.unit })), 0.35);
          R(blk('', h('div', { class: 'y24-p', text: s.sub })), 0.5);
          var tot = (s.split.video + s.split.music) || 1;
          R(blk('c', h('div', { class: 'y24-kick', text: '▶ ' + Math.round(s.split.video / tot * 100) + '% vídeo   ♪ ' + Math.round(s.split.music / tot * 100) + '% música' })), 0.65);
          break;
        case 'genres': {
          kick(s.kicker, 0);
          R(blk('', h('div', { class: 'y24-h', text: s.title })), 0.1);
          var mx = s.items[0].minutes;
          var gen = h('div', { class: 'y24-gen' });
          s.items.forEach(function (g, i) { gen.append(h('div', { style: { '--w': Math.round(g.minutes / mx * 100) + '%' } }, (i + 1) + '. ' + g.name, h('span', { text: ctx.fmt(g.minutes) + ' min' }))); });
          R(gen, 0.3);
          break;
        }
        case 'hero':
          R(ctx.cover(s.item, 'y24-cover', 700), 0, 'y24-z');
          kick(s.kicker, 0.3);
          R(blk('', h('div', { class: 'y24-h' + (s.title.length > 12 ? ' m' : ''), text: s.title })), 0.4);
          R(blk('c', h('div', { class: 'y24-p', text: s.sub })), 0.55);
          break;
        case 'list': {
          kick(s.kicker, 0);
          var list = h('div', { class: 'y24-list' });
          s.items.forEach(function (it, i) {
            var li = h('div', { class: 'y24-li y24-r', style: { '--d': 0.1 + i * 0.1 } },
              h('span', { class: 'r', text: i + 1 }), ctx.cover(it, '', 200),
              h('div', { class: 't' }, h('b', { text: it.name }), h('small', { text: [it.subtitle, ctx.metric(it, s.metric)].filter(Boolean).join(' · ') })));
            list.append(li);
          });
          el.append(list);
          el.append(h('div', { style: { height: '4cqh' } }));
          break;
        }
        case 'clock':
        case 'months': {
          var vals = s.type === 'clock' ? s.hours : s.months, mxv = Math.max.apply(null, vals) || 1;
          kick(s.kicker, 0);
          R(blk('', h('div', { class: 'y24-h', text: s.title })), 0.1);
          R(blk('c', h('div', { class: 'y24-p', text: s.sub })), 0.2);
          var bars = h('div', { class: 'y24-bars' });
          vals.forEach(function (v, i) { bars.append(h('i', { class: i === s.peak ? 'pk' : '', style: { height: Math.max(3, v / mxv * 100) + '%', '--i': i } })); });
          R(bars, 0.3, 'y24-z');
          var ax = s.type === 'clock' ? ['0h', '6h', '12h', '18h', '23h'] : ctx.MONTHS.map(function (m) { return m.charAt(0).toUpperCase(); });
          R(h('div', { class: 'y24-axis' }, ax.map(function (a) { return h('span', { text: a }); })), 0.35, 'y24-z');
          break;
        }
        case 'personality':
          kick(s.kicker, 0);
          R(blk('', h('div', { class: 'y24-h', text: s.title })), 0.15);
          R(blk('k', h('div', { class: 'y24-p', text: s.sub })), 0.35);
          el.append(h('div', { style: { height: '8cqh' } }));
          break;
        case 'summary': {
          var g2 = h('div', { class: 'y24-sum' });
          var cell = function (k, v, full) { return v ? h('div', { class: full ? 'full' : '' }, h('small', { text: k }), h('b', { text: v })) : null; };
          [cell('Tu ' + d.year + ' en minutos', ctx.fmt(d.totals.minutes), true), cell('Artista', d.topArtists[0] && d.topArtists[0].name), cell('Canción', d.topSongs[0] && d.topSongs[0].name),
            cell('Película', d.topMovies[0] && d.topMovies[0].name), cell('Serie', d.topSeries[0] && d.topSeries[0].name), cell('Género', d.topGenres[0] && d.topGenres[0].name), cell('Racha', d.longestStreak ? d.longestStreak + ' días' : null)]
            .forEach(function (c) { if (c) g2.append(c); });
          R(g2, 0.1, 'y24-z');
          R(h('div', { class: 'y24-acts', 'data-interactive': '' },
            h('button', { class: 'btn', text: '↺ Repetir', onclick: function () { ctx.restart(); } }),
            h('a', { class: 'btn', href: '../web/', style: { background: '#000', color: '#fff' }, text: 'Ir a Jellyfin' })), 0.4);
          break;
        }
      }
    }
  });
})();
