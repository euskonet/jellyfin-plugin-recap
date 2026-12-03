/* 2023 — Brutalismo digital y nostalgia de internet temprano.
 * «Sin retícula, sin reglas»: composición libre y asimétrica, píxeles visibles, garabatos,
 * formas irregulares, colores saturados planos, ventanas, marquesinas y contadores de visitas. */
(function () {
  var C = ['#00ff3c', '#ff00e6', '#0019ff', '#fff200', '#ff2a00', '#00f0ff', '#ff8a00', '#ffffff'];
  var TILES = [
    'repeating-conic-gradient(#0019ff 0 25%, #00f0ff 0 50%) 0 0/28px 28px',
    'repeating-linear-gradient(45deg,#fff200 0 14px,#111 14px 28px)',
    'radial-gradient(#ff00e6 22%, transparent 24%) 0 0/22px 22px, #fff200',
    'repeating-conic-gradient(#00ff3c 0 25%, #111 0 50%) 0 0/36px 36px',
    'linear-gradient(90deg,#ff2a00 50%,#ff8a00 50%) 0 0/24px 24px',
    'radial-gradient(circle at 30% 30%,#fff 2px,transparent 3px) 0 0/16px 16px, #0019ff',
    'repeating-linear-gradient(0deg,#ff00e6 0 6px,#00f0ff 6px 12px)',
    'repeating-conic-gradient(#fff 0 25%, #ff00e6 0 50%) 0 0/20px 20px'
  ];

  var css = `
  .theme-y2023{--stage-bg:#0019ff;--page-bg:#008080;--fg:#000;--chrome-fg:#fff;--bar-bg:rgba(0,0,0,.35);--bar-fg:#fff200;--ic-bg:#c0c0c0;--accent:#fff200;--accent-fg:#000;font-family:'VT323',monospace}
  .theme-y2023 .ic{border-radius:0;color:#000;box-shadow:inset -2px -2px #404040,inset 2px 2px #fff;backdrop-filter:none}
  .theme-y2023 .brand{font-family:'Press Start 2P',monospace;font-size:8px;text-shadow:2px 2px #000}
  .theme-y2023 .bar{border-radius:0;height:5px;border:1px solid #000}
  .theme-y2023 .bars{height:7px}
  .theme-y2023 .layer-bg{image-rendering:pixelated}
  .y23-tile{position:absolute;inset:0}
  .theme-y2023 .slide{display:block}
  .y23-abs{position:absolute}
  .y23-win{position:absolute;background:#c0c0c0;color:#000;box-shadow:inset -2px -2px #000,inset 2px 2px #fff,inset -4px -4px #808080,inset 4px 4px #dfdfdf,6px 6px 0 #000;padding:4px}
  .y23-tb{display:flex;align-items:center;gap:4px;background:linear-gradient(90deg,#000080,#1084d0);color:#fff;font-family:'Press Start 2P',monospace;font-size:2.2cqw;padding:1.1cqw 1.4cqw;white-space:nowrap;overflow:hidden}
  .y23-tb span{flex:1;overflow:hidden;text-overflow:ellipsis}
  .y23-tb i{font-style:normal;width:3cqw;height:2.6cqw;background:#c0c0c0;color:#000;display:grid;place-items:center;font-size:1.8cqw;box-shadow:inset -1px -1px #000,inset 1px 1px #fff}
  .y23-body{padding:2cqw;font-size:5.4cqw;line-height:1}
  .y23-px{font-family:'Press Start 2P',monospace;line-height:1.25;text-transform:uppercase}
  .y23-huge{font-family:'Press Start 2P',monospace;font-size:13cqw;line-height:1;color:var(--hc,#fff200);text-shadow:.8cqw .8cqw 0 #000,1.6cqw 1.6cqw 0 var(--hs,#ff00e6);word-break:normal;overflow-wrap:normal}
  .y23-serif{font-family:'Times New Roman',Times,serif}
  .y23-blink{animation:y23blink 1s steps(1) infinite}
  @keyframes y23blink{50%{opacity:0}}
  .y23-marq{position:absolute;left:0;right:0;overflow:hidden;white-space:nowrap;background:#000;color:#00ff3c;font-family:'Press Start 2P',monospace;font-size:3cqw;padding:1.2cqw 0;border-top:3px solid #fff200;border-bottom:3px solid #fff200}
  .y23-marq>div{display:inline-block;animation:y23marq 9s linear infinite;padding-left:100%}
  @keyframes y23marq{to{transform:translateX(-100%)}}
  .y23-pix{image-rendering:pixelated;--cover-bg:#ff00e6}
  .y23-pix img{image-rendering:pixelated}
  .y23-pix .ph{font-family:'Press Start 2P';color:#fff200;text-shadow:3px 3px #000}
  .y23-blob{position:absolute;pointer-events:none}
  .y23-scrib{position:absolute;pointer-events:none;overflow:visible}
  .y23-scrib path{fill:none;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:var(--len);stroke-dashoffset:var(--len)}
  .is-active .y23-scrib path{animation:y23draw 1s steps(12) forwards;animation-delay:calc(var(--d,0)*1s + .3s)}
  @keyframes y23draw{to{stroke-dashoffset:0}}
  .is-active .y23-pop{animation:y23pop .5s steps(4) both;animation-delay:calc(var(--d,0)*1s)}
  @keyframes y23pop{0%{transform:var(--t) scale(.2);opacity:0}25%{opacity:1}50%{transform:var(--t) scale(1.15) translate(-6px,4px)}75%{transform:var(--t) scale(.95) translate(4px,-3px)}100%{transform:var(--t);opacity:1}}
  .is-active{animation:y23glitch .32s steps(2) 1}
  @keyframes y23glitch{0%{transform:translate(-10px,4px);filter:hue-rotate(90deg) saturate(3)}50%{transform:translate(8px,-6px);filter:invert(1)}100%{transform:none;filter:none}}
  .y23-counter{display:inline-flex;gap:3px;background:#000;padding:4px;border:3px ridge #c0c0c0}
  .y23-counter b{font-family:'VT323';font-size:11cqw;line-height:.9;color:#00ff3c;background:#002200;padding:0 .8cqw;text-shadow:0 0 6px #00ff3c}
  .y23-li{display:flex;align-items:center;gap:2.4cqw;padding:1cqw 0;border-bottom:2px dashed #808080}
  .y23-li:last-child{border:0}
  .y23-li .n{font-family:'Press Start 2P';font-size:4cqw;width:7cqw;color:#ff00e6;text-shadow:2px 2px #000}
  .y23-li .t{min-width:0;flex:1}
  .y23-li .t b{display:block;font-size:6.2cqw;font-weight:400;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;line-height:.9}
  .y23-li .t small{font-size:4.2cqw;color:#000080}
  .y23-li .cover{width:11cqw;height:11cqw;flex:none;border:2px solid #000}
  .y23-new{position:absolute;font-family:'Press Start 2P';font-size:2.8cqw;background:#ff2a00;color:#fff200;padding:1cqw 1.6cqw;transform:rotate(-12deg);box-shadow:3px 3px #000}
  .y23-ascii{font-family:'VT323';font-size:4.3cqw;line-height:.95;white-space:pre;color:#00ff3c;background:#000;padding:2cqw}
  .y23-cursor{position:absolute;width:6cqw;pointer-events:none;animation:y23cur 3s steps(6) infinite alternate;z-index:4}
  @keyframes y23cur{from{transform:translate(0,0)}to{transform:translate(-14cqw,9cqh)}}
  .y23-tape{position:absolute;left:-10%;right:-10%;height:6cqh;background:repeating-linear-gradient(-45deg,#fff200 0 18px,#000 18px 36px);display:grid;place-items:center;border-top:3px solid #000;border-bottom:3px solid #000}
  .y23-tape span{background:#fff200;font-family:'Press Start 2P';font-size:2.8cqw;padding:.8cqw 2cqw;border:3px solid #000}
  .y23-page{background:#fff;color:#000;font-family:'Times New Roman',serif;font-size:4.2cqw}
  .y23-page h1{font-size:8cqw;margin:0 0 1cqh;color:#ff00e6;text-align:center;font-style:italic;text-shadow:2px 2px #00f0ff}
  .y23-page table{width:100%;border-collapse:collapse;border:3px outset #c0c0c0}
  .y23-page td{border:2px inset #c0c0c0;padding:.6cqh 1.6cqw;vertical-align:middle;max-width:40cqw;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .y23-page td:first-child{background:#ffff99;font-weight:bold;width:32%}
  .y23-page a{color:#0000ee;text-decoration:underline;cursor:pointer}
  .y23-btn95{font-family:'Press Start 2P';font-size:2.6cqw;background:#c0c0c0;color:#000;border:0;padding:2cqw 3cqw;box-shadow:inset -2px -2px #000,inset 2px 2px #fff,inset -4px -4px #808080;cursor:pointer;text-decoration:none;display:inline-block}
  .y23-btn95:active{box-shadow:inset 2px 2px #000,inset -2px -2px #fff}
  /* captura para compartir */
  .recap-capture .y23-scrib path{stroke-dashoffset:0}
  .recap-capture .y23-marq>div{padding-left:2cqw}
  `;

  var CURSOR = '<svg class="y23-cursor" viewBox="0 0 12 19" shape-rendering="crispEdges"><path d="M0 0h1v1h1v1h1v1h1v1h1v1h1v1h1v1h1v1h1v1h1v1h1v1H7v1h1v1h1v2H8v1H6v-1H5v-2H4v-1H3v1H2v1H1v1H0z" fill="#000"/><path d="M1 2h1v1h1v1h1v1h1v1h1v1h1v1h1v1h1v1h1v1H6v1h1v2h1v1H7v-2H6v-1H5v-1H4v-1H3v1H2v1H1z" fill="#fff"/></svg>';

  function scribble(r, kind, color, w) {
    var pts = [];
    if (kind === 'circle') {
      for (var i = 0; i <= 40; i++) { var a = i / 34 * Math.PI * 2; pts.push([50 + Math.cos(a) * (44 + r() * 6), 50 + Math.sin(a) * (40 + r() * 6)]); }
    } else if (kind === 'zig') {
      for (var j = 0; j <= 12; j++) pts.push([j * 8 + r() * 3, j % 2 ? 20 + r() * 10 : 70 + r() * 10]);
    } else if (kind === 'star') {
      for (var k = 0; k <= 10; k++) { var b = k / 10 * Math.PI * 2 - Math.PI / 2, rr = k % 2 ? 20 : 48; pts.push([50 + Math.cos(b) * rr + r() * 4, 50 + Math.sin(b) * rr + r() * 4]); }
    } else if (kind === 'arrow') {
      pts = [[5, 80], [30, 60 + r() * 8], [55, 45], [85, 20], [70, 22], [85, 20], [82, 36]];
    } else { // loop
      for (var m = 0; m <= 50; m++) { var c = m / 50; pts.push([c * 100, 50 + Math.sin(c * 20) * 25 + r() * 6]); }
    }
    var d = 'M' + pts.map(function (p) { return p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join(' L');
    return '<svg class="y23-scrib" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="' + d + '" stroke="' + color + '" stroke-width="' + (w || 4) + '" style="--len:900" vector-effect="non-scaling-stroke"/></svg>';
  }
  function blob(r, color) {
    var pts = [], n = 5 + Math.floor(r() * 5);
    for (var i = 0; i < n; i++) { var a = i / n * Math.PI * 2; var rr = 25 + r() * 25; pts.push((50 + Math.cos(a) * rr).toFixed(0) + ',' + (50 + Math.sin(a) * rr).toFixed(0)); }
    return '<svg class="y23-blob" viewBox="0 0 100 100" preserveAspectRatio="none"><polygon points="' + pts.join(' ') + '" fill="' + color + '" stroke="#000" stroke-width="2"/></svg>';
  }

  Recap.registerTheme(2023, {
    fonts: 'family=Press+Start+2P&family=VT323',
    css: css,
    leaveMs: 10,
    startLabel: '▶ ENTRAR',
    setup: function (ctx) {
      this.tile = ctx.h('div', { class: 'y23-tile' });
      ctx.bg.append(this.tile);
      var sb = document.querySelector('.start-btn');
    },
    onSlide: function (s, i) { this.tile.style.background = TILES[i % TILES.length]; },
    render: function (s, ctx, el) {
      var h = ctx.h, d = ctx.data, r = ctx.rand(ctx.hash(s.type + (s.cat || '')) + d.year);
      var col = function () { return C[Math.floor(r() * C.length)]; };
      // pone un elemento en coordenadas libres (porcentaje del slide) con rotación aleatoria
      var at = function (node, x, y, w, rot, dl) {
        node.classList.add('y23-pop');
        ctx.css(node, { left: x + '%', top: y + '%', width: w ? w + '%' : null, '--t': 'rotate(' + (rot == null ? (r() * 10 - 5).toFixed(1) : rot) + 'deg)', transform: 'var(--t)' });
        node.style.setProperty('--d', dl || 0);
        el.append(node);
        return node;
      };
      var win = function (title, body, x, y, w, rot, dl) {
        var n = h('div', { class: 'y23-win' }, h('div', { class: 'y23-tb' }, h('span', { text: title }), h('i', { text: '_' }), h('i', { text: '□' }), h('i', { text: '✕' })), h('div', { class: 'y23-body' }, body));
        return at(n, x, y, w, rot, dl);
      };
      var deco = function (n) {
        for (var i = 0; i < n; i++) {
          var b = h('div', { html: blob(r, col()) });
          var sz = 18 + r() * 30;
          at(b, r() * 90 - 10, r() * 90, null, r() * 40 - 20, 0.05 * i);
          b.firstChild.style.cssText = 'position:static;width:' + sz + 'cqw;height:' + sz + 'cqw';
          b.style.position = 'absolute'; b.style.zIndex = 0;
        }
      };
      var scr = function (kind, x, y, w, hgt, color, dl, sw) {
        var n = h('div', { class: 'y23-abs', html: scribble(r, kind, color, sw) });
        Object.assign(n.style, { left: x + '%', top: y + '%', width: w + '%', height: hgt + '%', zIndex: 3 });
        n.firstChild.style.cssText = 'width:100%;height:100%;--d:' + (dl || 0);
        n.firstChild.firstChild.parentNode.style.setProperty('--d', dl || 0);
        el.append(n);
      };
      var marq = function (text, y) { el.append(h('div', { class: 'y23-marq', style: { top: y + '%' } }, h('div', { text: (text + '   ★   ').repeat(3) }))); };
      var huge = function (text, x, y, w, rot, dl, cA, cB) {
        var longest = Math.max.apply(null, String(text).split(/\s+/).map(function (x) { return x.length; }));
        var n = h('div', { class: 'y23-abs y23-huge', text: text, style: { '--hc': cA || '#fff200', '--hs': cB || '#ff00e6' } });
        at(n, x, y, w, rot, dl);
        n.fit = function (max) { n.style.fontSize = Math.min(max, (w || 90) * 0.92 / Math.max(1, longest)) + 'cqw'; return n; };
        return n.fit(13);
      };

      switch (s.type) {
        case 'intro':
          deco(4);
          marq('BIENVENID@ A TU ' + d.year + ' EN ' + (d.serverName || 'JELLYFIN').toUpperCase(), 13);
          huge('TU', 8, 22, 40, -8, 0.1, '#00ff3c', '#0019ff');
          huge(String(d.year), 12, 31, 80, 4, 0.25);
          win('hola.exe', h('div', {}, h('div', { class: 'y23-px', style: { fontSize: '3cqw', marginBottom: '1.4cqw' }, text: s.sub || 'Hola' }), h('div', { text: '¿Listo para revivir tu año? Este sitio se ve mejor con Netscape Navigator a 800×600.' })), 22, 52, 70, 3, 0.45);
          el.append(h('div', { class: 'y23-new y23-blink', style: { left: '70%', top: '24%' }, text: '¡NUEVO!' }));
          scr('star', 4, 62, 22, 14, '#fff200', 0.5, 5);
          el.insertAdjacentHTML('beforeend', CURSOR.replace('class="y23-cursor"', 'class="y23-cursor" style="left:62%;top:70%"'));
          break;
        case 'empty':
          deco(3);
          el.append(h('div', { class: 'y23-tape', style: { top: '30%', transform: 'rotate(-6deg)' } }, h('span', { text: 'EN CONSTRUCCIÓN' })));
          win('Error 404', h('div', {}, h('div', { class: 'y23-px', style: { fontSize: '3.2cqw', marginBottom: '2cqw' }, text: s.title }), s.sub), 10, 46, 80, -2, 0.2);
          break;
        case 'total':
          deco(3);
          win('contador.cgi', h('div', {},
            h('div', { class: 'y23-px', style: { fontSize: '2.6cqw', marginBottom: '2cqw' }, text: 'Minutos vistos/escuchados:' }),
            h('div', { class: 'y23-counter' }, String(Math.round(s.value)).padStart(6, '0').split('').map(function (c) { return h('b', { text: c }); }))), 6, 18, 86, -3, 0.1);
          huge('MINUTOS', 4, 42, 96, 6, 0.4, '#fff', '#ff2a00');
          win('info.txt', h('div', {}, s.sub), 34, 56, 60, 4, 0.6);
          var tot = (s.split.video + s.split.music) || 1, vp = Math.round(s.split.video / tot * 100);
          win('progreso', h('div', { style: { fontFamily: 'VT323' } }, h('div', { text: '▶ VÍDEO ' + vp + '%' }), h('div', { style: { background: '#fff', border: '2px inset #808080', height: '4cqw', margin: '1cqw 0' } }, h('div', { style: { width: vp + '%', height: '100%', background: 'repeating-linear-gradient(90deg,#000080 0 3cqw,#fff 3cqw 3.5cqw)' } })), h('div', { text: '♪ MÚSICA ' + (100 - vp) + '%' })), 4, 74, 56, -5, 0.8);
          scr('arrow', 60, 70, 30, 14, '#ff00e6', 0.9, 6);
          break;
        case 'genres':
          deco(2);
          marq('TUS GÉNEROS FAVORITOS · ' + s.items.map(function (x) { return x.name.toUpperCase(); }).join(' · '), 10);
          huge(s.title.toUpperCase(), 6, 20, 90, -4, 0.1);
          scr('circle', 0, 16, 100, 18, '#00ff3c', 0.3, 6);
          s.items.slice(1, 5).forEach(function (g, i) {
            var shapes = ['50%', '0', '30% 70% 40% 60%', '0 50% 0 50%'];
            var n = h('div', { class: 'y23-abs y23-px', style: { background: C[(i * 3 + 1) % C.length], color: '#000', padding: '3cqw', border: '3px solid #000', borderRadius: shapes[i], fontSize: (4.4 - i * 0.4) + 'cqw', boxShadow: '5px 5px 0 #000', textAlign: 'center' }, text: g.name });
            at(n, [8, 52, 14, 50][i], [44, 48, 64, 70][i], null, null, 0.4 + i * 0.12);
          });
          break;
        case 'hero':
          deco(2);
          el.append(h('div', { class: 'y23-new y23-blink', style: { left: '58%', top: '14%', zIndex: 5 }, text: '#1 ' + (s.cat === 'movie' ? 'PELI' : s.cat === 'series' ? 'SERIE' : 'ARTISTA') }));
          var w = win(s.kicker + '.jpg', ctx.cover(s.item, 'y23-pix', 56), 8, 16, 76, -4, 0.1);
          w.querySelector('.cover').style.cssText += ';width:100%;aspect-ratio:1';
          huge(s.title.toUpperCase(), 4, 62, 92, 3, 0.4, '#fff200', '#0019ff').fit(9);
          win('stats', h('div', { text: s.sub }), 30, 82, 64, -2, 0.6);
          scr('zig', 70, 56, 26, 8, '#ff2a00', 0.7, 5);
          break;
        case 'list': {
          deco(3);
          var titles = { movies: 'MIS_PELIS.HTM', series: 'SERIES.TXT', songs: 'MIXTAPE.M3U', albums: 'DISCOS.DOC' };
          var list = h('div', {});
          s.items.forEach(function (it, i) {
            list.append(h('div', { class: 'y23-li' },
              h('span', { class: 'n', text: i + 1 }),
              ctx.cover(it, 'y23-pix', 24),
              h('div', { class: 't' }, h('b', { text: it.name }), h('small', { text: [it.subtitle, ctx.metric(it, s.metric)].filter(Boolean).join(' · ') }))));
          });
          win(titles[s.cat] || s.kicker, list, 5, 15, 88, -2, 0.1);
          huge(s.kicker.toUpperCase(), 6, 78, 90, 4, 0.5, '#00f0ff', '#000').fit(8);
          scr('circle', 2, 18, 40, 13, '#ff00e6', 0.6, 5);
          break;
        }
        case 'clock': {
          deco(2);
          huge(s.title, 6, 14, 90, -5, 0.1, '#fff200', '#ff2a00');
          var mx = Math.max.apply(null, s.hours) || 1, lines = '';
          for (var hr = 0; hr < 24; hr += 2) {
            var v = (s.hours[hr] + s.hours[hr + 1]) / 2;
            lines += String(hr).padStart(2, '0') + 'h ' + '█'.repeat(Math.max(1, Math.round(16 * v / mx))) + (hr === s.peak || hr + 1 === s.peak ? ' ◄' : '') + '\n';
          }
          win('C:\\RELOJ.EXE', h('div', { class: 'y23-ascii', text: lines.trimEnd() }), 8, 28, 84, 2, 0.3);
          win('nota', h('div', { text: s.sub }), 30, 80, 64, -4, 0.6);
          break;
        }
        case 'months': {
          deco(2);
          huge(s.title.toUpperCase(), 5, 14, 90, 4, 0.1, '#00ff3c', '#ff00e6');
          var mm = Math.max.apply(null, s.months) || 1, bars = h('div', { style: { display: 'flex', alignItems: 'flex-end', gap: '1cqw', height: '28cqh', background: '#fff', border: '2px inset #808080', padding: '1cqw' } });
          s.months.forEach(function (v, i) {
            bars.append(h('div', { style: { flex: 1, height: Math.max(4, v / mm * 100) + '%', background: i === s.peak ? 'repeating-linear-gradient(0deg,#ff00e6 0 4px,#fff200 4px 8px)' : C[i % 6], border: '2px solid #000', position: 'relative' } }, h('span', { style: { position: 'absolute', bottom: '-5cqw', left: 0, right: 0, textAlign: 'center', fontSize: '3.6cqw' }, text: ctx.MONTHS[i].charAt(0).toUpperCase() })));
          });
          win('grafico_visitas.gif', h('div', { style: { paddingBottom: '5cqw' } }, bars), 6, 30, 88, -2, 0.3);
          win('récord', h('div', { text: s.sub }), 14, 72, 74, 3, 0.6);
          break;
        }
        case 'personality':
          deco(5);
          el.append(h('div', { class: 'y23-tape', style: { top: '14%', transform: 'rotate(4deg)' } }, h('span', { text: 'TU PERFIL ' + d.year })));
          huge(s.title.toUpperCase(), 6, 28, 88, -3, 0.2, '#fff', '#0019ff').fit(10);
          win('resultado_test.exe', h('div', { text: s.sub }), 12, 62, 78, 2, 0.5);
          scr('star', 64, 78, 30, 16, '#fff200', 0.7, 6);
          break;
        case 'summary': {
          var page = h('div', { class: 'y23-page' });
          var row = function (k, v) { return v ? h('tr', {}, h('td', { text: k }), h('td', { text: v })) : null; };
          page.append(h('h1', { text: '~ Mi ' + d.year + ' ~' }));
          page.append(h('table', {},
            row('Minutos', ctx.fmt(d.totals.minutes)),
            row('Artista', d.topArtists[0] && d.topArtists[0].name),
            row('Canción', d.topSongs[0] && d.topSongs[0].name),
            row('Película', d.topMovies[0] && d.topMovies[0].name),
            row('Serie', d.topSeries[0] && d.topSeries[0].name),
            row('Género', d.topGenres[0] && d.topGenres[0].name),
            row('Racha', d.longestStreak ? d.longestStreak + ' días' : null)));
          page.append(h('p', { style: { textAlign: 'center', margin: '1.4cqh 0 0' } }, 'Eres el visitante nº ', h('span', { class: 'y23-counter', style: { verticalAlign: 'middle' } }, String(d.totals.plays).padStart(5, '0').split('').map(function (c) { return h('b', { text: c, style: { fontSize: '6cqw' } }); }))));
          win('Netscape - [mi_' + d.year + '.html]', page, 4, 13, 92, 0, 0.1);
          var acts = h('div', { class: 'y23-abs', 'data-interactive': '', style: { display: 'flex', gap: '3cqw' } },
            h('button', { class: 'y23-btn95', text: '↺ Repetir', onclick: function () { ctx.restart(); } }),
            h('a', { class: 'y23-btn95', href: '../web/', text: 'Salir →' }));
          at(acts, 10, 84, 80, 0, 0.6);
          el.append(h('div', { class: 'y23-new y23-blink', style: { left: '66%', top: '10%' }, text: 'HOT!' }));
          break;
        }
      }
    }
  });
})();
