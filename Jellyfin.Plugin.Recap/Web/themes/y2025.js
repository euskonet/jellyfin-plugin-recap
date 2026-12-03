/* 2025 — Cultura analógica, collage y estética DIY.
 * Homenaje a casetes, CD grabados y fanzines: blanco y negro con acentos puntuales,
 * ruido, papel rasgado, cinta adhesiva, letras recortadas, rotulador y transiciones
 * de montaje / stop-motion. */
(function () {
  var ACC = '#ff3d14', HL = '#f2ff3a';

  var css = `
  .theme-y2025{--stage-bg:#ecebe6;--page-bg:#151515;--fg:#111;--chrome-fg:#111;--bar-bg:rgba(0,0,0,.2);--bar-fg:#111;--ic-bg:rgba(255,255,255,.7);--accent:#111;--accent-fg:#fff;--acc:${ACC};--hl:${HL};font-family:'Special Elite',monospace}
  .theme-y2025.dark{--stage-bg:#111;--fg:#ecebe6;--chrome-fg:#ecebe6;--bar-bg:rgba(255,255,255,.25);--bar-fg:#ecebe6;--ic-bg:rgba(0,0,0,.5)}
  .theme-y2025 .layer-bg{background:var(--stage-bg)}
  .y25-noise{position:absolute;inset:-50%;opacity:.22;mix-blend-mode:multiply;animation:y25grain .5s steps(3) infinite;
    background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1.4 -.2'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url%28%23n%29'/%3E%3C/svg%3E")}
  .theme-y2025.dark .y25-noise{mix-blend-mode:screen;opacity:.16;filter:invert(1)}
  @keyframes y25grain{0%{transform:translate(0,0)}33%{transform:translate(-4%,3%)}66%{transform:translate(3%,-5%)}}
  .y25-fold{position:absolute;inset:0;background:linear-gradient(90deg,transparent 49.6%,rgba(0,0,0,.08) 50%,transparent 50.4%),radial-gradient(120% 80% at 50% 50%,transparent 60%,rgba(0,0,0,.25))}
  .theme-y2025 .slide{display:block;color:var(--fg)}
  .y25-a{position:absolute}
  .y25-paper{background:#f7f6f1;color:#111;box-shadow:0 .6cqw 1.6cqw rgba(0,0,0,.25)}
  .y25-paper.blk{background:#111;color:#f7f6f1}
  .y25-paper.acc{background:var(--acc);color:#111}
  .y25-paper.lined{background:#f7f6f1 repeating-linear-gradient(0deg,transparent 0 calc(5.4cqw - 1px),#9bb8d6 calc(5.4cqw - 1px) 5.4cqw);background-position:0 1.6cqw}
  .y25-paper.grid{background:#f7f6f1;background-image:linear-gradient(#cfd8de 1px,transparent 1px),linear-gradient(90deg,#cfd8de 1px,transparent 1px);background-size:4cqw 4cqw}
  .y25-tape{position:absolute;width:20cqw;height:5cqw;background:rgba(240,232,200,.78);box-shadow:0 1px 2px rgba(0,0,0,.2);clip-path:polygon(2% 0,98% 6%,100% 30%,97% 60%,100% 100%,0 96%,3% 60%,0 25%)}
  .y25-ransom{display:flex;flex-wrap:wrap;gap:.8cqw;align-items:center}
  .y25-ransom span{display:inline-block;padding:.4cqw 1cqw;line-height:1;box-shadow:.3cqw .4cqw 0 rgba(0,0,0,.25)}
  .y25-cond{font-family:'Anton',Impact,sans-serif;text-transform:uppercase;line-height:.86;letter-spacing:.005em}
  .y25-hand{font-family:'Permanent Marker',cursive}
  .y25-type{font-family:'Special Elite',monospace}
  .y25-photo{filter:grayscale(1) contrast(1.5) brightness(1.05);--cover-bg:#222}
  .y25-photo::after{content:'';position:absolute;inset:0;background:radial-gradient(circle,rgba(0,0,0,.35) 30%,transparent 32%) 0 0/1.1cqw 1.1cqw;mix-blend-mode:multiply;pointer-events:none}
  .y25-photo .ph{font-family:'Anton';font-size:34cqw;color:#ecebe6;opacity:1}
  .y25-stroke{position:absolute;overflow:visible;pointer-events:none}
  .y25-stroke path{fill:none;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:1000;stroke-dashoffset:1000}
  .is-active .y25-stroke path{animation:y25draw .9s ease-out forwards;animation-delay:calc(var(--d,0)*1s + .4s)}
  @keyframes y25draw{to{stroke-dashoffset:0}}
  /* stop-motion: los elementos entran en 3 saltos */
  .is-active .y25-sm{animation:y25stop .5s steps(3,jump-end) both;animation-delay:calc(var(--d,0)*1s)}
  @keyframes y25stop{0%{opacity:0;transform:var(--t) translate(var(--sx,-6cqw),var(--sy,4cqw)) rotate(-8deg)}34%{opacity:1}100%{opacity:1;transform:var(--t)}}
  .y25-jit{animation:y25jit .6s steps(1) infinite}
  @keyframes y25jit{0%{transform:var(--t) translate(0,0)}33%{transform:var(--t) translate(.3cqw,-.2cqw) rotate(.4deg)}66%{transform:var(--t) translate(-.2cqw,.3cqw) rotate(-.3deg)}}
  /* corte de montaje: parpadeo de proyector */
  .is-active{animation:y25cut .28s steps(1) 1}
  @keyframes y25cut{0%{filter:invert(1) contrast(2)}35%{filter:brightness(2.2)}70%{filter:none;transform:translateY(-1.5%)}100%{transform:none}}
  .y25-reel{transform-box:fill-box;transform-origin:center;animation:y25spin 2.4s steps(8) infinite}
  @keyframes y25spin{to{transform:rotate(360deg)}}
  .y25-track{display:flex;gap:2cqw;align-items:baseline;font-size:4.6cqw;line-height:5.4cqw}
  .y25-track .n{font-family:'Permanent Marker';color:var(--acc);width:5cqw}
  .y25-track .tt{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-family:'Permanent Marker'}
  .y25-track .m{font-size:3cqw;opacity:.7}
  .y25-film{background:#111;padding:0 5.6cqw;position:relative}
  .y25-film::before,.y25-film::after{content:'';position:absolute;top:0;bottom:0;width:3cqw;background:repeating-linear-gradient(180deg,transparent 0 1.4cqw,#ecebe6 1.4cqw 3.4cqw,transparent 3.4cqw 4.6cqw);}
  .y25-film::before{left:1.3cqw}.y25-film::after{right:1.3cqw}
  .y25-frame{display:flex;gap:3cqw;align-items:center;padding:1.6cqw 0;border-bottom:.6cqw solid #000;color:#ecebe6}
  .y25-frame .cover{width:22cqw;height:13cqw;flex:none}
  .y25-frame .cover .ph{font-size:9cqw}
  .y25-frame b{display:block;font-family:'Anton';font-weight:400;font-size:5.6cqw;text-transform:uppercase;line-height:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .y25-frame small{font-size:3cqw;opacity:.75}
  .y25-frame .n{font-family:'Anton';font-size:8cqw;color:var(--acc);width:6cqw}
  .y25-hl{background:linear-gradient(transparent 45%,var(--hl) 45%,var(--hl) 88%,transparent 88%);padding:0 .6cqw}
  .y25-btn{font-family:'Anton';text-transform:uppercase;font-size:4.4cqw;padding:2cqw 4cqw;background:#111;color:#ecebe6;border:0;cursor:pointer;text-decoration:none;display:inline-block;clip-path:polygon(0 4%,100% 0,98% 100%,2% 94%)}
  .recap-capture .y25-stroke path{stroke-dashoffset:0}
  `;

  var FONTS = ["'Anton'", "'Special Elite'", "'Permanent Marker'", "'Bebas Neue'", "Georgia,serif", "'Anton'"];

  function torn(r, edges) {
    // polígono con bordes rasgados (arriba/abajo o los cuatro lados)
    var pts = [], n = 18, j = function (a) { return (r() * a).toFixed(1); };
    for (var i = 0; i <= n; i++) pts.push((i / n * 100).toFixed(1) + '% ' + j(4) + '%');
    if (edges === 4) for (i = 1; i < n; i++) pts.push((100 - r() * 3).toFixed(1) + '% ' + (i / n * 100).toFixed(1) + '%');
    for (i = n; i >= 0; i--) pts.push((i / n * 100).toFixed(1) + '% ' + (100 - r() * 4).toFixed(1) + '%');
    if (edges === 4) for (i = n - 1; i > 0; i--) pts.push((r() * 3).toFixed(1) + '% ' + (i / n * 100).toFixed(1) + '%');
    return 'polygon(' + pts.join(',') + ')';
  }
  function stroke(kind, color, w) {
    var d = {
      circle: 'M12 52 C10 20 80 8 92 40 C102 72 40 96 14 70 C4 58 20 36 40 30',
      under: 'M2 60 C30 50 60 70 98 52',
      arrow: 'M6 90 C30 70 50 40 88 14 M70 12 L88 14 L84 32',
      star: 'M50 6 L60 40 L96 40 L66 60 L78 94 L50 72 L22 94 L34 60 L4 40 L40 40 Z',
      scratch: 'M4 20 L96 30 M6 50 L94 44 M8 76 L92 70'
    }[kind];
    return '<svg class="y25-stroke" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="' + d + '" stroke="' + color + '" stroke-width="' + (w || 3) + '" vector-effect="non-scaling-stroke"/></svg>';
  }
  function cassetteSVG(label, year) {
    return '<svg viewBox="0 0 300 190" style="width:100%;display:block;filter:drop-shadow(0 1cqw 1.2cqw rgba(0,0,0,.35))">' +
      '<rect x="4" y="4" width="292" height="182" rx="12" fill="#1a1a1a"/>' +
      '<rect x="22" y="18" width="256" height="104" rx="4" fill="#f4f1e8"/>' +
      '<rect x="22" y="18" width="256" height="22" fill="' + ACC + '"/>' +
      '<text x="34" y="35" font-family="Anton" font-size="16" fill="#111">C-90 · LADO A</text>' +
      '<text x="150" y="70" text-anchor="middle" font-family="Permanent Marker" font-size="24" fill="#111">' + label + '</text>' +
      '<line x1="34" y1="80" x2="266" y2="80" stroke="#9bb8d6"/><line x1="34" y1="96" x2="266" y2="96" stroke="#9bb8d6"/>' +
      '<rect x="80" y="86" width="140" height="44" rx="22" fill="#333"/>' +
      '<g class="y25-reel"><circle cx="104" cy="108" r="17" fill="#eee"/><path d="M104 93v30M89 108h30M93 97l22 22M115 97l-22 22" stroke="#333" stroke-width="3"/></g>' +
      '<g class="y25-reel"><circle cx="196" cy="108" r="17" fill="#eee"/><path d="M196 93v30M181 108h30M185 97l22 22M207 97l-22 22" stroke="#333" stroke-width="3"/></g>' +
      '<rect x="128" y="100" width="44" height="16" fill="#4a3a2a"/>' +
      '<path d="M60 186 L80 150 H220 L240 186" fill="#2a2a2a"/>' +
      '<circle cx="110" cy="168" r="5" fill="#111"/><circle cx="190" cy="168" r="5" fill="#111"/>' +
      '<text x="270" y="35" text-anchor="end" font-family="Anton" font-size="16" fill="#111">' + year + '</text></svg>';
  }
  function cdSVG(label) {
    return '<svg viewBox="0 0 200 200" style="width:100%;display:block;filter:drop-shadow(0 1cqw 1.4cqw rgba(0,0,0,.35))">' +
      '<defs><radialGradient id="y25cd" cx="40%" cy="35%"><stop offset="0" stop-color="#fafafa"/><stop offset=".6" stop-color="#cfcfcf"/><stop offset="1" stop-color="#9a9a9a"/></radialGradient>' +
      '<linearGradient id="y25sh" x1="0" y1="0" x2="1" y2="1"><stop offset=".3" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".8"/><stop offset=".7" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>' +
      '<circle cx="100" cy="100" r="96" fill="url(#y25cd)"/><circle cx="100" cy="100" r="96" fill="url(#y25sh)"/>' +
      '<circle cx="100" cy="100" r="30" fill="#e8e8e8" stroke="#aaa"/><circle cx="100" cy="100" r="11" fill="var(--stage-bg)" stroke="#999"/>' +
      '<text x="100" y="52" text-anchor="middle" font-family="Permanent Marker" font-size="18" fill="#111" transform="rotate(-8 100 52)">' + label + '</text>' +
      '<text x="100" y="160" text-anchor="middle" font-family="Permanent Marker" font-size="14" fill="' + ACC + '" transform="rotate(4 100 160)">¡no borrar!</text></svg>';
  }

  Recap.registerTheme(2025, {
    fonts: 'family=Anton&family=Special+Elite&family=Permanent+Marker&family=Bebas+Neue',
    css: css,
    leaveMs: 1,
    startLabel: '▶ PLAY',
    setup: function (ctx) {
      ctx.bg.append(ctx.h('div', { class: 'y25-fold' }), ctx.h('div', { class: 'y25-noise' }));
    },
    onSlide: function (s, i, ctx) {
      var dark = ['total', 'list', 'personality'].indexOf(s.type) >= 0 && s.cat !== 'songs';
      ctx.stage.classList.toggle('dark', dark);
    },
    duration: function (s) { return s.type === 'list' && s.cat === 'songs' ? 9000 : 0; },
    render: function (s, ctx, el) {
      var h = ctx.h, d = ctx.data, r = ctx.rand(ctx.hash(s.type + (s.cat || '') + d.year));
      var put = function (node, x, y, w, rot, dl, cls) {
        node.classList.add('y25-a', 'y25-sm');
        if (cls) node.classList.add(cls);
        ctx.css(node, { left: x + '%', top: y + '%', width: w != null ? w + '%' : null, '--t': 'rotate(' + (rot || 0) + 'deg)', transform: 'var(--t)', '--d': dl || 0, '--sx': ((r() - .5) * 16).toFixed(1) + 'cqw', '--sy': ((r() - .5) * 10).toFixed(1) + 'cqw' });
        el.append(node);
        return node;
      };
      var tape = function (x, y, rot) { var t = h('div', { class: 'y25-tape' }); ctx.css(t, { left: x + '%', top: y + '%', transform: 'rotate(' + rot + 'deg)', zIndex: 4 }); el.append(t); };
      var paper = function (cls, child, pad) { var p = h('div', { class: 'y25-paper ' + (cls || '') }, child); p.style.padding = pad || '3cqw 4cqw'; p.style.clipPath = torn(r, 2); return p; };
      var ransom = function (text, size) {
        var box = h('div', { class: 'y25-ransom' });
        var words = String(text).split(/\s+/);
        var longest = Math.max.apply(null, words.map(function (w) { return w.length; }));
        size = Math.min(size, 80 / Math.max(1, longest * 0.8));
        words.forEach(function (word) {
          var wEl = h('span', { style: { display: 'inline-flex', gap: '.5cqw', boxShadow: 'none', padding: 0, whiteSpace: 'nowrap', marginRight: '1.4cqw' } });
          Array.from(word).forEach(function (ch) {
            var v = r(), bg = v < .45 ? '#f7f6f1' : v < .8 ? '#111' : ACC, fg = bg === '#111' ? '#f7f6f1' : '#111';
            wEl.append(h('span', { text: ch, style: { fontFamily: FONTS[Math.floor(r() * FONTS.length)], background: bg, color: fg, fontSize: (size * (0.8 + r() * 0.4)).toFixed(1) + 'cqw', transform: 'rotate(' + ((r() - .5) * 14).toFixed(1) + 'deg)', textTransform: r() < .6 ? 'uppercase' : 'none' } }));
          });
          box.append(wEl);
        });
        return box;
      };
      var drawn = function (kind, x, y, w, hh, color, dl, sw) {
        var n = h('div', { html: stroke(kind, color, sw) });
        ctx.css(n, { position: 'absolute', left: x + '%', top: y + '%', width: w + '%', height: hh + '%', zIndex: 5, '--d': dl || 0 });
        n.firstChild.style.cssText = 'width:100%;height:100%';
        el.append(n);
      };
      var cond = function (text, size, color) { return h('div', { class: 'y25-cond', text: text, style: { fontSize: size + 'cqw', color: color || 'inherit' } }); };

      switch (s.type) {
        case 'intro':
          put(h('div', { class: 'y25-type', style: { fontSize: '3.4cqw' }, text: 'FANZINE · Nº ' + d.year + ' · GRATIS' }), 7, 13, 86, -1, 0);
          put(ransom('TU ' + d.year, 13), 6, 19, 90, -3, 0.15);
          put(paper('blk', cond('Recap', 26), '1cqw 4cqw 2cqw'), 10, 37, null, 4, 0.35);
          tape(8, 37, -30); tape(62, 52, 25);
          put(paper('', h('div', { style: { fontSize: '4.4cqw', lineHeight: 1.4 }, html: '<span class="y25-hand" style="font-size:6cqw">' + ctx.esc(s.sub || 'Hola') + '</span><br>' + ctx.esc(s.title) + '. Recortado, pegado y fotocopiado a mano.' })), 14, 60, 74, -2, 0.55);
          drawn('star', 74, 16, 18, 10, ACC, 0.6, 3);
          break;
        case 'empty':
          put(ransom('NADA AÚN', 12), 8, 22, 84, -3, 0.1);
          put(paper('', h('div', { style: { fontSize: '4.6cqw' }, text: s.sub })), 10, 50, 80, 2, 0.3);
          break;
        case 'total':
          put(h('div', { class: 'y25-hand', style: { fontSize: '6cqw', color: HL }, text: s.kicker + '…' }), 8, 14, 80, -4, 0);
          put(cond(ctx.fmt(s.value), 30, '#ecebe6'), 5, 21, 96, -2, 0.15, 'y25-jit');
          drawn('under', 6, 37, 88, 6, ACC, 0.4, 5);
          put(paper('acc', cond(s.unit, 14), '1cqw 4cqw'), 30, 44, null, 5, 0.35);
          put(paper('', h('div', { style: { fontSize: '4.6cqw', lineHeight: 1.35 }, text: s.sub })), 8, 60, 82, -2, 0.55);
          var tot = (s.split.video + s.split.music) || 1;
          put(h('div', { class: 'y25-hand', style: { fontSize: '5cqw', color: '#ecebe6' }, html: '▶ ' + Math.round(s.split.video / tot * 100) + '% pantalla<br>♪ ' + Math.round(s.split.music / tot * 100) + '% cintas' }), 50, 78, 46, 6, 0.8);
          drawn('arrow', 14, 76, 30, 12, HL, 0.9, 3);
          break;
        case 'genres':
          put(h('div', { class: 'y25-type', style: { fontSize: '3.4cqw' }, text: '— ' + s.kicker.toUpperCase() + ' —' }), 8, 13, 80, 0, 0);
          put(ransom(s.title.toUpperCase(), 11), 6, 18, 90, -2, 0.1);
          s.items.slice(1, 5).forEach(function (g, i) {
            var cls = ['blk', '', 'acc', ''][i];
            put(paper(cls, cond(g.name, 9 - i)), [8, 44, 12, 40][i], [42, 52, 64, 76][i], null, [-6, 4, 3, -5][i], 0.35 + i * 0.12);
          });
          tape(30, 41, 12); tape(52, 63, -18);
          drawn('circle', 2, 15, 70, 18, ACC, 0.3, 4);
          break;
        case 'hero': {
          var lab = { movie: 'PELI DEL AÑO', series: 'SERIE DEL AÑO', artist: 'ARTISTA DEL AÑO' }[s.cat];
          var ph = paper('', ctx.cover(s.item, 'y25-photo', 600), '2.5cqw 2.5cqw 9cqw');
          ph.style.clipPath = torn(r, 4);
          ph.querySelector('.cover').style.aspectRatio = s.cat === 'movie' ? '2/3' : '1';
          put(ph, s.cat === 'movie' ? 16 : 10, 12, s.cat === 'movie' ? 62 : 78, -4, 0.1);
          tape(36, 11, -6);
          put(paper('blk', cond(lab, 7), '1cqw 3cqw'), 6, s.cat === 'movie' ? 58 : 55, null, -6, 0.35);
          put(ransom(s.title.toUpperCase(), s.title.length > 14 ? 6.5 : 9), 6, s.cat === 'movie' ? 66 : 63, 90, 2, 0.5);
          put(h('div', { class: 'y25-hand', style: { fontSize: '5.4cqw' }, html: '<span class="y25-hl">' + ctx.esc(s.sub) + '</span>' }), 8, 84, 86, -2, 0.7);
          drawn('star', 76, 50, 18, 10, ACC, 0.8, 3);
          break;
        }
        case 'list':
          if (s.cat === 'songs') {
            put(h('div', { html: cassetteSVG('Mixtape ' + d.year, d.year) }), 8, 11, 84, -3, 0.05);
            var lines = h('div', {});
            s.items.forEach(function (it, i) {
              lines.append(h('div', { class: 'y25-track' }, h('span', { class: 'n', text: (i + 1) + '.' }), h('span', { class: 'tt', text: it.name }), h('span', { class: 'm', text: ctx.metric(it, 'plays') })));
            });
            put(paper('lined', h('div', {}, h('div', { class: 'y25-cond', style: { fontSize: '5cqw', marginBottom: '1cqw', color: ACC }, text: 'Lado A — tus canciones' }), lines), '3cqw 5cqw 4cqw'), 6, 49, 88, 2, 0.35);
            tape(4, 47, -35); tape(78, 47, 30);
          } else if (s.cat === 'albums') {
            put(h('div', { html: cdSVG('TOP ÁLBUMES ' + d.year) }), 18, 10, 64, 6, 0.05, 'y25-jit');
            var al = h('div', {});
            s.items.forEach(function (it, i) {
              al.append(h('div', { class: 'y25-track' }, h('span', { class: 'n', text: (i + 1) }), h('span', { class: 'tt', text: it.name + (it.subtitle ? ' — ' + it.subtitle : '') })));
            });
            put(paper('', al, '3cqw 5cqw'), 6, 56, 88, -2, 0.35);
            tape(40, 54, 4);
          } else {
            put(paper('acc', cond(s.kicker, 8), '1cqw 3cqw'), 6, 11, null, -3, 0);
            var film = h('div', { class: 'y25-film' });
            s.items.forEach(function (it, i) {
              film.append(h('div', { class: 'y25-frame' }, h('span', { class: 'n', text: i + 1 }), ctx.cover(it, 'y25-photo', 300), h('div', { style: { minWidth: 0 } }, h('b', { text: it.name }), h('small', { text: [it.subtitle, ctx.metric(it, s.metric)].filter(Boolean).join(' · ') }))));
            });
            put(film, 6, 20, 88, 2, 0.15);
            drawn('circle', 2, 18, 60, 16, HL, 0.5, 3);
          }
          break;
        case 'clock':
        case 'months': {
          var vals = s.type === 'clock' ? s.hours : s.months, mx = Math.max.apply(null, vals) || 1;
          put(h('div', { class: 'y25-type', style: { fontSize: '3.4cqw' }, text: '— ' + s.kicker.toUpperCase() + ' —' }), 8, 13, 80, 0, 0);
          put(ransom(s.title.toUpperCase(), 10), 6, 18, 90, -2, 0.1);
          var W = 300, H = 160, n = vals.length, bw = W / n, svg = '<svg viewBox="0 0 ' + W + ' ' + (H + 20) + '" style="width:100%;display:block"><defs><pattern id="y25h" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="5" stroke="#111" stroke-width="2"/></pattern></defs>';
          vals.forEach(function (v, i) {
            var bh = Math.max(3, v / mx * (H - 10)), x = i * bw + bw * 0.15, y = H - bh;
            var wob = function () { return (r() - .5) * 2; };
            svg += '<path d="M' + (x + wob()) + ' ' + H + ' L' + (x + wob()) + ' ' + (y + wob()) + ' L' + (x + bw * .7 + wob()) + ' ' + (y + wob()) + ' L' + (x + bw * .7 + wob()) + ' ' + H + '" fill="' + (i === s.peak ? ACC : 'url(#y25h)') + '" stroke="#111" stroke-width="1.6"/>';
            if (s.type === 'months' || i % 6 === 0) svg += '<text x="' + (x + bw * .35) + '" y="' + (H + 16) + '" text-anchor="middle" font-family="Permanent Marker" font-size="11">' + (s.type === 'months' ? ctx.MONTHS[i].charAt(0).toUpperCase() : i + 'h') + '</text>';
          });
          svg += '<path d="M0 ' + H + ' L' + W + ' ' + H + '" stroke="#111" stroke-width="2"/></svg>';
          put(paper('grid', h('div', { html: svg }), '4cqw'), 6, 36, 88, 1.5, 0.3);
          tape(10, 35, -20); tape(72, 35, 15);
          put(h('div', { class: 'y25-hand', style: { fontSize: '5cqw', lineHeight: 1.3 }, html: '<span class="y25-hl">' + ctx.esc(s.sub) + '</span>' }), 8, 74, 84, -1.5, 0.6);
          break;
        }
        case 'personality':
          put(h('div', { class: 'y25-hand', style: { fontSize: '6cqw', color: HL }, text: 'Tu perfil ' + d.year + ':' }), 8, 16, 80, -4, 0);
          put(ransom(s.title.toUpperCase(), 11), 6, 24, 88, -2, 0.2);
          put(paper('', h('div', { style: { fontSize: '4.8cqw', lineHeight: 1.4 }, text: s.sub })), 10, 56, 80, 3, 0.5);
          tape(40, 54, -5);
          drawn('scratch', 60, 78, 30, 8, ACC, 0.7, 4);
          break;
        case 'summary': {
          put(h('div', { class: 'y25-type', style: { fontSize: '3.2cqw' }, text: 'RECAP ZINE · EDICIÓN ' + d.year + ' · 1 COPIA' }), 6, 11, 88, 0, 0);
          put(ransom('MI ' + d.year, 11), 6, 15, 70, -3, 0.1);
          var lines2 = [['MINUTOS', ctx.fmt(d.totals.minutes)], ['ARTISTA', d.topArtists[0] && d.topArtists[0].name], ['CANCIÓN', d.topSongs[0] && d.topSongs[0].name], ['PELÍCULA', d.topMovies[0] && d.topMovies[0].name], ['SERIE', d.topSeries[0] && d.topSeries[0].name], ['GÉNERO', d.topGenres[0] && d.topGenres[0].name]].filter(function (x) { return x[1]; });
          var box = h('div', {});
          lines2.forEach(function (x, i) {
            box.append(h('div', { style: { display: 'flex', gap: '2cqw', alignItems: 'baseline', borderBottom: '1px dashed #888', padding: '1.2cqw 0' } },
              h('span', { class: 'y25-cond', style: { fontSize: '4cqw', width: '22cqw', color: i === 0 ? ACC : '#111' }, text: x[0] }),
              h('span', { class: i === 0 ? 'y25-cond' : 'y25-hand', style: { fontSize: i === 0 ? '9cqw' : '4.8cqw', flex: 1, minWidth: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }, text: x[1] })));
          });
          put(paper('', box, '3cqw 5cqw 4cqw'), 6, 31, 88, 1.5, 0.3);
          tape(4, 30, -25); tape(76, 30, 28);
          var acts = h('div', { 'data-interactive': '', style: { display: 'flex', gap: '3cqw' } },
            h('button', { class: 'y25-btn', text: '⏮ Rebobinar', onclick: function () { ctx.restart(); } }),
            h('a', { class: 'y25-btn', href: '../web/', style: { background: ACC, color: '#111' }, text: 'Expulsar ⏏' }));
          put(acts, 8, 85, 84, -1, 0.7);
          drawn('star', 76, 13, 18, 10, ACC, 0.5, 3);
          break;
        }
      }
    }
  });
})();
