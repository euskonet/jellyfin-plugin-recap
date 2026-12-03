/* 2022 — Modularidad pop y monogramas geométricos.
 * Todo vive en una retícula estricta de 16 columnas. Cada elemento se representa con un
 * «monograma»: 4 formas exteriores × 4 interiores × 3 combinaciones de color = 48 insignias,
 * también dibujadas sobre una retícula de 16×16. Movimiento mecánico, de encaje. */
(function () {
  var P = { red: '#ff3d2e', blue: '#2d4bff', yellow: '#ffd12e', green: '#18c27a', pink: '#ff8fd0', violet: '#8a4dff', orange: '#ff8a1f', ink: '#111111', cream: '#f2ede4' };
  var COLORWAYS = [
    [P.blue, P.yellow, P.ink],
    [P.red, P.pink, P.ink],
    [P.green, P.violet, P.cream]
  ];
  var SLIDE_BG = [P.cream, P.yellow, P.cream, P.pink, P.cream, P.green, P.cream, P.blue, P.cream, P.orange, P.cream, P.violet, P.cream, P.red];

  var css = `
  .theme-y2022{--stage-bg:#f2ede4;--page-bg:#e3dccf;--fg:#111;--chrome-fg:#111;--bar-bg:rgba(0,0,0,.18);--bar-fg:#111;--ic-bg:rgba(255,255,255,.6);--accent:#111;--accent-fg:#f2ede4;--u:6.25cqw;font-family:'Unbounded',system-ui,sans-serif}
  .theme-y2022 .layer-bg{background:var(--stage-bg);transition:background-color .5s steps(3)}
  .y22-grid{position:absolute;inset:0;background-image:linear-gradient(to right,rgba(0,0,0,.09) 1px,transparent 1px),linear-gradient(to bottom,rgba(0,0,0,.09) 1px,transparent 1px);background-size:var(--u) var(--u)}
  .theme-y2022 .slide{display:block}
  .y22-g{position:absolute;left:0;top:calc(var(--u)*2);display:grid;grid-template-columns:repeat(16,var(--u));grid-template-rows:repeat(26,var(--u))}
  .y22-g>*{min-width:0;min-height:0}
  .y22-txt{display:flex;flex-direction:column;justify-content:center;padding:0 calc(var(--u)*.15);line-height:1}
  .y22-k{font-size:3cqw;font-weight:700;text-transform:uppercase;letter-spacing:.12em;display:flex;align-items:center}
  .y22-t{font-weight:900;font-size:10cqw;letter-spacing:-.04em;line-height:.92;text-transform:uppercase;overflow:hidden}
  .y22-t.s{font-size:7.4cqw}
  .y22-p{font-size:3.6cqw;font-weight:500;line-height:1.35}
  .y22-box{background:var(--ink,#111);color:#f2ede4}
  .y22-mono{width:100%;height:100%;display:block;overflow:visible}
  .is-active .y22-in{animation:y22in .62s cubic-bezier(.7,-0.5,.3,1.5) both;animation-delay:calc(var(--d,0)*1s)}
  @keyframes y22in{0%{transform:translate(var(--fx,0),var(--fy,-120%)) rotate(var(--fr,-90deg));opacity:0}20%{opacity:1}100%{transform:none;opacity:1}}
  .y22-spin{animation:y22tick 3.2s cubic-bezier(.8,-0.5,.2,1.5) infinite;transform-origin:50% 50%}
  @keyframes y22tick{0%,30%{transform:rotate(0)}45%,75%{transform:rotate(90deg)}90%,100%{transform:rotate(180deg)}}
  .y22-slide-x{animation:y22slidex 4s steps(4,jump-none) infinite alternate}
  @keyframes y22slidex{from{transform:translateX(0)}to{transform:translateX(calc(var(--u)*1))}}
  .is-leaving{animation:y22out .45s cubic-bezier(.6,-0.4,.7,0) both}
  @keyframes y22out{to{transform:translateX(-100%);}}
  .slide[data-dir=prev].is-leaving{animation-name:y22outR}
  @keyframes y22outR{to{transform:translateX(100%)}}
  .y22-cover{width:100%;height:100%;border:calc(var(--u)*.18) solid #111;--cover-bg:#111}
  .y22-cover .ph{color:#f2ede4;font-size:30cqw}
  .y22-row{display:contents}
  .y22-name{font-weight:800;font-size:4.6cqw;text-transform:uppercase;letter-spacing:-.02em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .y22-meta{font-size:2.9cqw;font-weight:500;opacity:.7;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:.6cqw}
  .y22-rank{font-weight:900;font-size:9cqw;display:grid;place-items:center;letter-spacing:-.05em}
  .y22-cell{display:grid;place-items:center;font-size:2.6cqw;font-weight:700}
  .y22-cell svg{width:86%;height:86%}
  .y22-stack{display:flex;flex-direction:column-reverse;align-items:stretch;justify-content:flex-start}
  .y22-stack i{display:block;height:var(--u);border:1px solid #111;margin-top:-1px}
  .is-active .y22-stack i{animation:y22drop .4s cubic-bezier(.7,-0.5,.3,1.6) both;animation-delay:calc(var(--d)*1s)}
  @keyframes y22drop{from{transform:translateY(-300%);opacity:0}to{transform:none;opacity:1}}
  .y22-btn{font:inherit;font-weight:800;font-size:3.2cqw;border:calc(var(--u)*.14) solid #111;background:#ffd12e;color:#111;cursor:pointer;text-transform:uppercase;text-decoration:none;display:grid;place-items:center}
  .y22-btn:active{transform:translate(2px,2px)}
  `;

  /* ---------------- monogramas ---------------- */
  function polar(n, rFn, rot) {
    var pts = [];
    for (var i = 0; i < n; i++) {
      var a = (i / n) * Math.PI * 2 + (rot || 0);
      var r = rFn(i, a);
      pts.push((8 + Math.cos(a) * r).toFixed(2) + ',' + (8 + Math.sin(a) * r).toFixed(2));
    }
    return pts;
  }
  var SHAPES = {
    square: function (s, c) { var o = 8 - s; return '<rect x="' + o + '" y="' + o + '" width="' + 2 * s + '" height="' + 2 * s + '" fill="' + c + '"/>'; },
    spiky: function (s, c) { return '<polygon points="' + polar(24, function (i) { return i % 2 ? s * 0.68 : s; }).join(' ') + '" fill="' + c + '"/>'; },
    round: function (s, c) { return '<circle cx="8" cy="8" r="' + s + '" fill="' + c + '"/>'; },
    organic: function (s, c) {
      var pts = polar(64, function (i, a) { return s * (0.82 + 0.18 * Math.cos(a * 4)); });
      return '<polygon points="' + pts.join(' ') + '" fill="' + c + '" stroke="' + c + '" stroke-linejoin="round" stroke-width=".6"/>';
    }
  };
  var KINDS = ['square', 'spiky', 'round', 'organic'];
  /** id 0..47 → insignia. */
  function monogram(id, letter, opts) {
    opts = opts || {};
    id = ((id % 48) + 48) % 48;
    var outer = KINDS[id % 4], inner = KINDS[Math.floor(id / 4) % 4], cw = COLORWAYS[Math.floor(id / 16) % 3];
    var rot = (id % 3) * 45;
    var svg = '<svg class="y22-mono" viewBox="0 0 16 16">' +
      '<g>' + SHAPES[outer](8, cw[0]) + '</g>' +
      '<g class="' + (opts.spin ? 'y22-spin' : '') + '" style="transform-origin:8px 8px;transform-box:view-box"><g transform="rotate(' + rot + ' 8 8)">' + SHAPES[inner](inner === 'square' ? 4.4 : 5.4, cw[1]) + '</g></g>' +
      (letter ? '<text x="8" y="8" dy=".36em" text-anchor="middle" font-family="Unbounded" font-weight="900" font-size="' + (letter.length > 2 ? 3.4 : letter.length > 1 ? 4.4 : 6) + '" fill="' + cw[2] + '">' + letter + '</text>' : '') +
      '</svg>';
    return svg;
  }
  function initials(name) {
    var w = String(name || '?').replace(/[^\p{L}\p{N} ]/gu, '').trim().split(/\s+/).filter(function (x) { return !/^(el|la|los|las|the|de|del|y|a)$/i.test(x); });
    if (!w.length) return String(name || '?').charAt(0).toUpperCase();
    return (w[0].charAt(0) + (w[1] ? w[1].charAt(0) : '')).toUpperCase();
  }

  /* ---------------- colocación en retícula ---------------- */
  // place(el, fila, col, alto, ancho) — coordenadas 1-based de la retícula 16×26
  function place(el, r, c, hgt, w, d, from) {
    el.style.gridArea = r + ' / ' + c + ' / span ' + hgt + ' / span ' + w;
    el.classList.add('y22-in');
    el.style.setProperty('--d', d || 0);
    var dirs = { t: ['0', '-140%', '0deg'], l: ['-140%', '0', '0deg'], r: ['140%', '0', '0deg'], b: ['0', '140%', '0deg'], s: ['0', '0', '-90deg'] };
    var f = dirs[from || 't'];
    el.style.setProperty('--fx', f[0]); el.style.setProperty('--fy', f[1]); el.style.setProperty('--fr', f[2]);
    return el;
  }

  Recap.registerTheme(2022, {
    fonts: 'family=Unbounded:wght@400;500;700;800;900',
    css: css,
    leaveMs: 450,
    startLabel: 'Encajar piezas',
    setup: function (ctx) { ctx.bg.append(ctx.h('div', { class: 'y22-grid' })); },
    onSlide: function (s, i, ctx) {
      var c = SLIDE_BG[i % SLIDE_BG.length];
      ctx.stage.style.setProperty('--stage-bg', c);
      var dark = c === P.blue || c === P.violet;
      ctx.stage.style.setProperty('--fg', dark ? '#f2ede4' : '#111');
      ctx.stage.style.setProperty('--chrome-fg', dark ? '#f2ede4' : '#111');
      ctx.stage.style.setProperty('--bar-fg', dark ? '#f2ede4' : '#111');
    },
    render: function (s, ctx, el) {
      var h = ctx.h, d = ctx.data, g = h('div', { class: 'y22-g' });
      el.append(g);
      var mono = function (id, letter, spin) { return h('div', { html: monogram(id, letter, { spin: spin }) }); };
      var txt = function (cls, text, html) { return h('div', { class: 'y22-txt ' + cls, html: html || ctx.esc(text) }); };
      var seed = function (name) { return ctx.hash(String(name)) % 48; };

      switch (s.type) {
        case 'intro': {
          var digits = String(d.year).split('');
          digits.forEach(function (ch, i) {
            g.append(place(mono(seed(ch + i + d.year) , ch, i % 2 === 1), 2 + Math.floor(i / 2) * 7, 2 + (i % 2) * 7, 7, 7, 0.1 + i * 0.12, ['l', 't', 'b', 'r'][i]));
          });
          g.append(place(txt('y22-k', s.kicker), 17, 2, 1, 14, 0.7));
          g.append(place(txt('y22-t s', s.title), 18, 2, 4, 14, 0.8, 'l'));
          g.append(place(txt('y22-p', s.sub), 22, 2, 1, 14, 0.9, 'l'));
          break;
        }
        case 'empty':
          g.append(place(mono(7, '?', true), 3, 4, 9, 9, 0.1, 's'));
          g.append(place(txt('y22-t s', s.title), 14, 2, 4, 14, 0.3));
          g.append(place(txt('y22-p', s.sub), 18, 2, 3, 14, 0.4));
          break;
        case 'total': {
          g.append(place(txt('y22-k', s.kicker), 2, 2, 1, 14, 0));
          var num = ctx.fmt(s.value).split('');
          var cw = Math.min(3, Math.floor(14 / num.length));
          num.forEach(function (ch, i) {
            var box = h('div', { class: 'y22-cell', style: { background: i % 2 ? '#111' : 'transparent', color: i % 2 ? '#f2ede4' : 'inherit', border: '2px solid currentColor', fontSize: (cw * 4.4) + 'cqw', fontWeight: 900 }, text: ch });
            g.append(place(box, 4, 2 + i * cw, cw + 1, cw, 0.1 + i * 0.07, i % 2 ? 'b' : 't'));
          });
          g.append(place(txt('y22-t', s.unit), 9, 2, 2, 14, 0.6, 'l'));
          g.append(place(txt('y22-p', s.sub), 12, 2, 3, 14, 0.7, 'l'));
          // barra de 16 celdas
          var tot = (s.split.video + s.split.music) || 1, vCells = Math.round(14 * s.split.video / tot);
          for (var i = 0; i < 14; i++) {
            var isV = i < vCells;
            g.append(place(h('div', { class: 'y22-cell', html: monogram(isV ? 0 : 18, '') }), 17, 2 + i, 1, 1, 0.9 + i * 0.04, 'b'));
          }
          g.append(place(txt('y22-k', '▶ Vídeo ' + Math.round(s.split.video / tot * 100) + '%'), 19, 2, 1, 7, 1.4));
          g.append(place(txt('y22-k', '♪ Música ' + Math.round(s.split.music / tot * 100) + '%'), 19, 9, 1, 7, 1.5));
          break;
        }
        case 'genres':
          g.append(place(txt('y22-k', s.kicker), 2, 2, 1, 14, 0));
          g.append(place(txt('y22-t', s.title), 3, 2, 3, 14, 0.1, 'l'));
          s.items.slice(0, 5).forEach(function (it, i) {
            var big = i === 0;
            var r = big ? 7 : 7 + Math.floor((i + 1) / 2) * 0 + (i <= 2 ? 0 : 5);
            var pos = [[7, 2, 7], [7, 10, 5], [12, 10, 5], [17, 2, 4], [17, 7, 4]][i];
            g.append(place(mono(seed(it.name), initials(it.name), big), pos[0], pos[1], pos[2], pos[2], 0.2 + i * 0.12, ['s', 'r', 'r', 'b', 'b'][i]));
          });
          var legend = s.items.slice(0, 5).map(function (it, i) { return '<div class="y22-name" style="font-size:3.4cqw">' + (i + 1) + '. ' + ctx.esc(it.name) + '</div>'; }).join('');
          g.append(place(txt('', '', legend), 22, 2, 4, 14, 0.9, 'l'));
          break;
        case 'hero':
          g.append(place(txt('y22-k', s.kicker), 2, 2, 1, 14, 0));
          g.append(place(ctx.cover(s.item, 'y22-cover', 600), 4, 2, 12, 12, 0.1, 'l'));
          g.append(place(mono(seed(s.item.name), initials(s.item.name), true), 13, 10, 6, 6, 0.45, 's'));
          g.append(place(txt('y22-t s', s.title), 19, 2, 3, 14, 0.6, 'l'));
          g.append(place(txt('y22-p', s.sub), 22, 2, 2, 14, 0.7, 'l'));
          break;
        case 'list':
          g.append(place(txt('y22-k', s.kicker), 2, 2, 1, 14, 0));
          s.items.forEach(function (it, i) {
            var r = 4 + i * 4;
            g.append(place(h('div', { class: 'y22-rank', text: i + 1 }), r, 1, 3, 2, 0.1 + i * 0.1, 'l'));
            g.append(place(mono(seed(it.name), initials(it.name), i === 0), r, 3, 3, 3, 0.15 + i * 0.1, 's'));
            g.append(place(txt('', '', '<div class="y22-name">' + ctx.esc(it.name) + '</div><div class="y22-meta">' + ctx.esc([it.subtitle, ctx.metric(it, s.metric)].filter(Boolean).join(' · ')) + '</div>'), r, 7, 3, 9, 0.2 + i * 0.1, 'r'));
          });
          break;
        case 'clock': {
          g.append(place(txt('y22-k', s.kicker), 2, 2, 1, 14, 0));
          g.append(place(txt('y22-t', s.title), 3, 2, 3, 14, 0.1, 'l'));
          g.append(place(txt('y22-p', s.sub), 6, 2, 2, 14, 0.2, 'l'));
          var mx = Math.max.apply(null, s.hours) || 1;
          s.hours.forEach(function (v, hr) {
            var lvl = v / mx, id = lvl > 0.75 ? 1 : lvl > 0.45 ? 22 : lvl > 0.2 ? 39 : 8;
            var cell = h('div', { class: 'y22-cell', style: { flexDirection: 'column', opacity: 0.35 + lvl * 0.65 }, html: monogram(id, hr === s.peak ? '★' : '') + '<span style="position:absolute;transform:translateY(calc(var(--u)*1.2));font-size:2.4cqw">' + hr + 'h</span>' });
            cell.style.position = 'relative';
            g.append(place(cell, 10 + Math.floor(hr / 6) * 3 + 0, 2 + (hr % 6) * 2 + Math.floor((hr % 6) / 3) * 2, 2, 2, 0.3 + hr * 0.03, 's'));
          });
          break;
        }
        case 'months': {
          g.append(place(txt('y22-k', s.kicker), 2, 2, 1, 14, 0));
          g.append(place(txt('y22-t', s.title), 3, 2, 3, 14, 0.1, 'l'));
          g.append(place(txt('y22-p', s.sub), 6, 2, 3, 14, 0.2, 'l'));
          var mm = Math.max.apply(null, s.months) || 1;
          s.months.forEach(function (v, m) {
            var n = Math.max(1, Math.round(10 * v / mm));
            var col = h('div', { class: 'y22-stack' });
            for (var k = 0; k < n; k++) {
              var cwm = COLORWAYS[(m + k) % 3];
              col.append(h('i', { style: { background: m === s.peak ? P.red : cwm[k % 2], '--d': 0.3 + m * 0.05 + k * 0.04 } }));
            }
            col.style.gridArea = '11 / ' + (2 + m) + ' / span 10 / span 1';
            g.append(col);
            g.append(place(txt('y22-cell', ctx.MONTHS[m].charAt(0).toUpperCase()), 21, 2 + m, 1, 1, 0.2));
          });
          break;
        }
        case 'personality':
          g.append(place(txt('y22-k', s.kicker), 2, 2, 1, 14, 0));
          g.append(place(mono(seed(s.key), initials(s.title), true), 4, 3, 11, 11, 0.1, 's'));
          [[4, 1], [4, 15], [14, 1], [14, 15]].forEach(function (p, i) { g.append(place(mono(seed(s.key + i), ''), p[0], p[1], 2, 2, 0.4 + i * 0.08, 's')); });
          g.append(place(txt('y22-t s', s.title), 16, 2, 3, 14, 0.5, 'l'));
          g.append(place(txt('y22-p', s.sub), 19, 2, 4, 14, 0.6, 'l'));
          break;
        case 'summary': {
          g.append(place(txt('y22-t', 'Tu ' + d.year), 1, 2, 3, 10, 0, 'l'));
          g.append(place(mono(seed('y' + d.year), String(d.year).slice(2), true), 1, 12, 4, 4, 0.1, 's'));
          var rows = [['Minutos', ctx.fmt(d.totals.minutes), 'Min'], ['Artista', d.topArtists[0] && d.topArtists[0].name], ['Canción', d.topSongs[0] && d.topSongs[0].name], ['Película', d.topMovies[0] && d.topMovies[0].name], ['Serie', d.topSeries[0] && d.topSeries[0].name], ['Género', d.topGenres[0] && d.topGenres[0].name]]
            .filter(function (x) { return x[1]; });
          rows.forEach(function (x, i) {
            var r = 5 + i * 3;
            g.append(place(mono(seed(x[1]), x[2] ? '#' : initials(x[1])), r, 2, 3, 3, 0.15 + i * 0.08, 's'));
            g.append(place(txt('', '', '<div class="y22-meta" style="text-transform:uppercase;letter-spacing:.1em">' + x[0] + '</div><div class="y22-name">' + ctx.esc(x[1]) + '</div>'), r, 6, 3, 10, 0.2 + i * 0.08, 'r'));
          });
          var actions = h('div', { 'data-interactive': '', style: { display: 'contents' } });
          var b1 = place(h('button', { class: 'y22-btn', text: '↺ Repetir', onclick: function () { ctx.restart(); } }), 24, 2, 2, 7, 0.9, 'b');
          var b2 = place(h('a', { class: 'y22-btn', href: '../web/', style: { background: '#f2ede4' }, text: 'Jellyfin →' }), 24, 9, 2, 7, 1, 'b');
          b1.setAttribute('data-interactive', ''); b2.setAttribute('data-interactive', '');
          g.append(b1, b2);
          break;
        }
      }
    }
  });
})();
