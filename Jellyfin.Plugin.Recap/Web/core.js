/* Jellyfin Recap — motor de stories.
 * Carga datos, construye la lista de "slides" y delega el aspecto a un tema por año
 * (assets/themes/yAAAA.js), que se registra con Recap.registerTheme().
 */
(function () {
  'use strict';

  var BOOT = window.RECAP_BOOT || { year: new Date().getFullYear(), demoAllowed: true };
  var THEMES = [2021, 2022, 2023, 2024, 2025, 2026];
  var params = new URLSearchParams(location.search);
  var BASE = location.pathname.split('/recap/')[0]; // soporta "base URL" de Jellyfin
  var YEAR = BOOT.year;
  var DEVICE_ID = (function () {
    try {
      var k = 'recap-device-id', v = localStorage.getItem(k);
      if (!v) { v = 'recap-' + Math.random().toString(36).slice(2); localStorage.setItem(k, v); }
      return v;
    } catch (e) { return 'recap-web'; }
  })();

  var $ = function (id) { return document.getElementById(id); };
  var stage = $('stage'), bg = $('bg'), slidesEl = $('slides'), barsEl = $('bars'), overlay = $('overlay');

  /* ------------------------------------------------------------ utilidades */
  var nf = new Intl.NumberFormat('es-ES');
  var MONTHS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  var WEEKDAYS = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'];

  function h(tag, attrs) {
    var el = document.createElement(tag);
    if (attrs) {
      for (var k in attrs) {
        if (k === 'class') el.className = attrs[k];
        else if (k === 'html') el.innerHTML = attrs[k];
        else if (k === 'text') el.textContent = attrs[k];
        else if (k === 'style' && typeof attrs[k] === 'object') setStyle(el, attrs[k]);
        else if (k.slice(0, 2) === 'on') el.addEventListener(k.slice(2), attrs[k]);
        else if (attrs[k] != null && attrs[k] !== false) el.setAttribute(k, attrs[k]);
      }
    }
    for (var i = 2; i < arguments.length; i++) {
      var c = arguments[i];
      if (c == null || c === false) continue;
      if (Array.isArray(c)) c.forEach(function (x) { if (x != null) el.append(x); });
      else el.append(c);
    }
    return el;
  }
  function setStyle(el, obj) {
    for (var p in obj) {
      if (obj[p] == null) continue;
      if (p.slice(0, 2) === '--') el.style.setProperty(p, obj[p]);
      else el.style[p] = obj[p];
    }
    return el;
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function fmt(n) { return nf.format(Math.round(n || 0)); }
  function hoursOf(min) { return Math.round((min || 0) / 60); }
  function rand(seed) { // PRNG determinista (mulberry32)
    var a = seed >>> 0;
    return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  }
  function hash(str) { var x = 2166136261; for (var i = 0; i < str.length; i++) { x ^= str.charCodeAt(i); x = Math.imul(x, 16777619); } return x >>> 0; }

  function imgUrl(id, w) {
    if (!id) return null;
    return BASE + '/Items/' + id + '/Images/Primary?fillWidth=' + (w || 500) + '&quality=90';
  }
  /** Portada con imagen y, si falla, inicial como marcador. */
  function cover(item, cls, w) {
    var el = h('div', { class: 'cover ' + (cls || '') });
    var initial = h('span', { class: 'ph', text: ((item && item.name) || '?').trim().charAt(0).toUpperCase() });
    el.append(initial);
    var url = item && imgUrl(item.imageId, w);
    if (url && !STATE.demo) {
      var img = h('img', { src: url, alt: '', loading: 'eager', decoding: 'async', draggable: 'false' });
      img.onerror = function () { img.remove(); };
      img.onload = function () { initial.style.display = 'none'; };
      el.append(img);
    }
    return el;
  }

  /* ------------------------------------------------------------ estado */
  var STATE = {
    data: null, token: null, userId: null, demo: false,
    slides: [], index: -1, started: false, paused: false,
    elapsed: 0, last: 0, theme: null, ctx: null, audio: null, analyser: null, muted: false
  };

  /* ------------------------------------------------------------ autenticación */
  function authHeader(token) {
    var v = 'MediaBrowser Client="Jellyfin Recap", Device="' + (navigator.platform || 'Web') + '", DeviceId="' + DEVICE_ID + '", Version="' + (BOOT.version || '1.0') + '"';
    if (token) v += ', Token="' + token + '"';
    return v;
  }
  function storedCredentials() {
    var found = [];
    try {
      var own = JSON.parse(sessionStorage.getItem('recap-credentials') || 'null');
      if (own && own.token) found.push(own);
    } catch (e) { }
    try {
      var c = JSON.parse(localStorage.getItem('jellyfin_credentials') || 'null');
      var servers = (c && c.Servers) || [];
      servers.filter(function (s) { return s.AccessToken; })
        .sort(function (a, b) {
          var score = function (s) { return [s.ManualAddress, s.LocalAddress, s.RemoteAddress].some(function (u) { return u && u.indexOf(location.host) >= 0; }) ? 1 : 0; };
          return score(b) - score(a) || (b.DateLastAccessed || 0) - (a.DateLastAccessed || 0);
        })
        .forEach(function (s) { found.push({ token: s.AccessToken, userId: s.UserId }); });
    } catch (e) { }
    return found;
  }
  /** Jellyfin serializa en PascalCase: normalizamos a camelCase. */
  function camel(o) {
    if (Array.isArray(o)) return o.map(camel);
    if (o && typeof o === 'object') {
      var r = {};
      for (var k in o) r[k.charAt(0).toLowerCase() + k.slice(1)] = camel(o[k]);
      return r;
    }
    return o;
  }
  function fetchStats(token) {
    var q = params.get('user') ? '?user=' + encodeURIComponent(params.get('user')) : '';
    return fetch(BASE + '/recap/api/' + YEAR + q, { headers: { Authorization: authHeader(token), Accept: 'application/json' } })
      .then(function (r) {
        if (r.status === 401 || r.status === 403) throw { auth: true, status: r.status };
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.json();
      }).then(camel);
  }
  function tryCredentials(list, i) {
    if (i >= list.length) return Promise.reject({ auth: true });
    return fetchStats(list[i].token).then(function (data) {
      STATE.token = list[i].token; STATE.userId = data.userId || list[i].userId;
      return data;
    }, function (err) {
      if (err && err.auth) return tryCredentials(list, i + 1);
      throw err;
    });
  }
  function showLogin(message) {
    overlay.innerHTML = '';
    var err = h('div', { class: 'err', text: message || '' });
    var user = h('input', { placeholder: 'Usuario', autocomplete: 'username', autocapitalize: 'off' });
    var pass = h('input', { placeholder: 'Contraseña', type: 'password', autocomplete: 'current-password' });
    var form = h('form', { class: 'login', onsubmit: function (e) {
      e.preventDefault(); err.textContent = '';
      fetch(BASE + '/Users/AuthenticateByName', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: authHeader() },
        body: JSON.stringify({ Username: user.value, Pw: pass.value })
      }).then(function (r) { if (!r.ok) throw new Error(); return r.json(); })
        .then(function (res) {
          var cred = { token: res.AccessToken, userId: res.User && res.User.Id };
          try { sessionStorage.setItem('recap-credentials', JSON.stringify(cred)); } catch (e) { }
          return load([cred]);
        })
        .catch(function () { err.textContent = 'Usuario o contraseña incorrectos'; });
    } },
      h('h2', { text: 'Tu ' + YEAR + ' en Jellyfin' }),
      h('small', { text: 'Inicia sesión con tu cuenta del servidor' }),
      user, pass, h('button', { type: 'submit', text: 'Entrar' }), err,
      BOOT.demoAllowed ? h('a', { href: '?demo=1' + (params.get('theme') ? '&theme=' + params.get('theme') : ''), style: { color: 'inherit', opacity: .7, fontSize: '14px' }, text: 'Ver una demo' }) : null);
    overlay.append(h('div', { class: 'center-box' }, form));
    setTimeout(function () { user.focus(); }, 50);
  }
  function showLoader(text) {
    overlay.innerHTML = '';
    overlay.append(h('div', { class: 'center-box' }, h('div', { class: 'loader' }), text ? h('div', { text: text, style: { opacity: .7 } }) : null));
  }

  /* ------------------------------------------------------------ datos de demo */
  function demoData() {
    var r = rand(YEAR * 7);
    var pick = function (arr) { return arr[Math.floor(r() * arr.length)]; };
    var mk = function (names, subs, base) {
      return names.map(function (n, i) {
        var m = Math.round(base / (1 + i * 0.55) * (0.9 + r() * 0.2));
        return { id: 'demo' + hash(n), name: n, subtitle: subs ? subs[i] : null, minutes: m, plays: Math.max(1, Math.round(m / (subs ? 4 : 110))) };
      });
    };
    var hours = [], months = [], weekdays = [];
    for (var i = 0; i < 24; i++) hours.push(Math.round(80 + 900 * Math.exp(-Math.pow((i - 22) / 3.2, 2)) + 300 * Math.exp(-Math.pow((i - 14) / 2.5, 2)) + r() * 60));
    for (i = 0; i < 12; i++) months.push(Math.round(1400 + 1600 * Math.sin(i / 1.9) * Math.sin(i / 1.9) + r() * 500));
    for (i = 0; i < 7; i++) weekdays.push(Math.round(1800 + (i >= 4 ? 1500 : 0) + r() * 400));
    var total = months.reduce(function (a, b) { return a + b; }, 0);
    return {
      year: YEAR, userName: 'Invitado', serverName: 'Jellyfin', source: 'demo', estimated: false,
      totals: { minutes: total, videoMinutes: total * 0.58, musicMinutes: total * 0.42, plays: 2843, distinctItems: 1310, activeDays: 297, movies: 64, episodes: 412, songs: 834, series: 23, artists: 211 },
      topMovies: mk(['La Ciudad Sumergida', 'Ecos de Medianoche', 'El Último Faro', 'Vértigo Azul', 'Tres Lunas'], null, 520).map(function (x, i) { x.year = 2010 + i * 3; return x; }),
      topSeries: mk(['Estación Polar', 'Los Cartógrafos', 'Neón Sur', 'Casa de Arena', 'Frecuencia Cero'], ['38 episodios', '24 episodios', '19 episodios', '12 episodios', '10 episodios'], 2100),
      topSongs: mk(['Ruido Blanco', 'Verano en Cinta', 'Satélites', 'Caja de Ritmos', 'Lluvia Ácida'], ['Los Planetas Menores', 'Marea Baja', 'Kora Vega', 'Los Planetas Menores', 'Dúo Dínamo'], 260),
      topArtists: mk(['Los Planetas Menores', 'Kora Vega', 'Marea Baja', 'Dúo Dínamo', 'Orquesta Fantasma'], ['74 canciones', '41 canciones', '33 canciones', '29 canciones', '18 canciones'], 2600),
      topAlbums: mk(['Órbitas', 'Cassette Perdido', 'Mapas Mudos', 'Luz de Gas', 'Nocturno'], ['Los Planetas Menores', 'Marea Baja', 'Kora Vega', 'Dúo Dínamo', 'Orquesta Fantasma'], 900),
      topGenres: mk(['Indie', 'Ciencia ficción', 'Synth-pop', 'Drama', 'Electrónica'], null, 6000),
      topDevices: [{ name: 'Salón TV', subtitle: 'Jellyfin Android TV', minutes: total * 0.5 }, { name: 'Móvil', subtitle: 'Finamp', minutes: total * 0.3 }],
      months: months, hours: hours, weekdays: weekdays,
      topDay: { date: YEAR + '-08-15', minutes: 611 },
      firstPlay: { date: YEAR + '-01-01T00:42', name: pick(['Ruido Blanco', 'Estación Polar']) },
      longestStreak: 47
    };
  }

  /* ------------------------------------------------------------ construcción de slides */
  function argmax(a) { var b = 0; for (var i = 1; i < a.length; i++) if (a[i] > a[b]) b = i; return b; }

  function personality(d) {
    var t = d.totals, peak = argmax(d.hours || [0]);
    var music = t.musicMinutes / Math.max(1, t.minutes);
    if (peak >= 23 || peak <= 4) return { key: 'night', name: 'Criatura nocturna', desc: 'Tu hora punta fueron las ' + peak + ':00. Cuando el resto dormía, tú le dabas al play.' };
    if (d.longestStreak >= 30) return { key: 'streak', name: 'Constancia de acero', desc: d.longestStreak + ' días seguidos sin faltar a la cita. Eso es compromiso.' };
    if (t.episodes > 150 && t.series > 0 && t.episodes / t.series > 15) return { key: 'binge', name: 'Modo maratón', desc: 'Una media de ' + Math.round(t.episodes / t.series) + ' episodios por serie. «Solo uno más» nunca fue solo uno.' };
    if (music > 0.6) return { key: 'music', name: 'Alma melómana', desc: 'El ' + Math.round(music * 100) + '% de tu tiempo fue música. Tu vida tiene banda sonora.' };
    if (t.movies > 40) return { key: 'cinema', name: 'Espíritu cinéfilo', desc: t.movies + ' películas distintas. Tu sofá merece una alfombra roja.' };
    if (t.distinctItems > 500) return { key: 'explorer', name: 'Modo explorador', desc: fmt(t.distinctItems) + ' títulos distintos. Nada se te escapa.' };
    return { key: 'loyal', name: 'Fiel a lo tuyo', desc: 'Sabes lo que te gusta y vuelves a ello. Sin complejos.' };
  }

  function buildSlides(d) {
    var s = [];
    var t = d.totals || {};
    s.push({ type: 'intro', kicker: 'Recap ' + d.year, title: 'Tu ' + d.year + ' en ' + (d.serverName || 'Jellyfin'), sub: d.userName ? 'Hola, ' + d.userName : '' });
    if (d.source === 'missing') {
      s.push({ type: 'empty', title: 'Falta Playback Reporting', sub: 'Recap necesita el plugin Playback Reporting. Pide al administrador que lo instale desde el catálogo de Jellyfin.' });
      return s;
    }
    if (!t.minutes) {
      s.push({ type: 'empty', title: 'Aún no hay nada por aquí', sub: 'No encontramos reproducciones en ' + d.year + '. Dale al play y vuelve más tarde.' });
      return s;
    }
    s.push({ type: 'total', kicker: 'Este año', value: t.minutes, unit: 'minutos', title: fmt(t.minutes) + ' minutos', sub: 'Eso son ' + fmt(hoursOf(t.minutes)) + ' horas, o ' + (t.minutes / 1440).toFixed(1).replace('.', ',') + ' días enteros.', split: { video: t.videoMinutes, music: t.musicMinutes } });
    if (d.topGenres && d.topGenres.length) s.push({ type: 'genres', kicker: 'Tus géneros', title: d.topGenres[0].name, sub: 'fue tu género del año', items: d.topGenres });
    if (d.topMovies && d.topMovies.length) {
      s.push({ type: 'hero', cat: 'movie', kicker: 'Tu película del año', item: d.topMovies[0], title: d.topMovies[0].name, sub: d.topMovies[0].plays > 1 ? 'La viste ' + d.topMovies[0].plays + ' veces' : fmt(d.topMovies[0].minutes) + ' minutos de pantalla' });
      if (d.topMovies.length > 1) s.push({ type: 'list', cat: 'movies', kicker: 'Top películas', title: 'Tus películas', items: d.topMovies, metric: 'plays' });
    }
    if (d.topSeries && d.topSeries.length) {
      s.push({ type: 'hero', cat: 'series', kicker: 'Tu serie del año', item: d.topSeries[0], title: d.topSeries[0].name, sub: fmt(d.topSeries[0].minutes) + ' minutos · ' + (d.topSeries[0].subtitle || '') });
      if (d.topSeries.length > 1) s.push({ type: 'list', cat: 'series', kicker: 'Top series', title: 'Tus series', items: d.topSeries, metric: 'minutes' });
    }
    if (d.topArtists && d.topArtists.length) s.push({ type: 'hero', cat: 'artist', kicker: 'Tu artista del año', item: d.topArtists[0], title: d.topArtists[0].name, sub: fmt(d.topArtists[0].minutes) + ' minutos juntos', items: d.topArtists });
    if (d.topSongs && d.topSongs.length) s.push({ type: 'list', cat: 'songs', kicker: 'Top canciones', title: 'Tus canciones', items: d.topSongs, metric: 'plays' });
    if (d.topAlbums && d.topAlbums.length) s.push({ type: 'list', cat: 'albums', kicker: 'Top álbumes', title: 'Tus álbumes', items: d.topAlbums, metric: 'minutes' });
    var peakH = argmax(d.hours), peakM = argmax(d.months), peakW = argmax(d.weekdays || [0]);
    s.push({ type: 'clock', kicker: 'Tu reloj', title: 'Las ' + peakH + ':00', sub: 'fue tu hora favorita. Y los ' + WEEKDAYS[peakW] + ', tu día.', hours: d.hours, peak: peakH });
    s.push({ type: 'months', kicker: 'Tu calendario', title: MONTHS[peakM], sub: 'fue tu mes más intenso' + (d.topDay ? '. Tu día récord: ' + dayLabel(d.topDay.date) + ', con ' + fmt(d.topDay.minutes) + ' minutos.' : '.'), months: d.months, peak: peakM });
    var p = personality(d);
    s.push({ type: 'personality', kicker: 'Tu perfil', title: p.name, sub: p.desc, key: p.key });
    s.push({ type: 'summary', kicker: 'Recap ' + d.year, title: 'Tu ' + d.year });
    return s;
  }
  function dayLabel(iso) { var p = iso.split('-'); return parseInt(p[2], 10) + ' de ' + MONTHS[parseInt(p[1], 10) - 1]; }

  /* ------------------------------------------------------------ audio */
  var audioCtx = null, freq = null, bands = new Array(32).fill(0);
  function setupAudio() {
    var d = STATE.data;
    if (STATE.demo || !d || !d.topSongs || !d.topSongs.length || !STATE.token) return;
    var queue = d.topSongs.slice(0, 5), qi = 0;
    var a = new Audio();
    a.preload = 'auto';
    a.volume = 0.7;
    function src(item) {
      return BASE + '/Audio/' + item.id + '/universal?UserId=' + encodeURIComponent(STATE.userId || '') +
        '&DeviceId=' + DEVICE_ID + '&ApiKey=' + encodeURIComponent(STATE.token) +
        '&Container=opus,webm|opus,mp3,aac,m4a|aac,m4b|aac,flac,webma,webm|webma,wav,ogg' +
        '&TranscodingContainer=mp4&TranscodingProtocol=http&AudioCodec=aac&MaxStreamingBitrate=320000&StartTimeTicks=300000000';
    }
    a.src = src(queue[0]);
    a.addEventListener('ended', function () { qi = (qi + 1) % queue.length; a.src = src(queue[qi]); a.play().catch(function () { }); });
    a.addEventListener('error', function () { if (qi < queue.length - 1) { qi++; a.src = src(queue[qi]); a.play().catch(function () { }); } });
    STATE.audio = a;
    try {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      var node = audioCtx.createMediaElementSource(a);
      var an = audioCtx.createAnalyser();
      an.fftSize = 128; an.smoothingTimeConstant = 0.8;
      node.connect(an); an.connect(audioCtx.destination);
      STATE.analyser = an; freq = new Uint8Array(an.frequencyBinCount);
    } catch (e) { /* sin análisis: el tema usa movimiento sintético */ }
    $('btn-sound').hidden = false;
  }
  function readBands(t) {
    var real = false;
    if (STATE.analyser && STATE.audio && !STATE.audio.paused && !STATE.muted) {
      STATE.analyser.getByteFrequencyData(freq);
      for (var i = 0; i < 32; i++) bands[i] = freq[i] / 255;
      real = true;
    } else {
      for (var j = 0; j < 32; j++) bands[j] = bands[j] * 0.9 + 0.1 * (0.35 + 0.25 * Math.sin(t / 700 + j * 0.45) * Math.sin(t / 1300 + j * 0.2));
    }
    var level = 0; for (var k = 0; k < 32; k++) level += bands[k]; level /= 32;
    return { bands: bands, level: level, bass: (bands[1] + bands[2] + bands[3]) / 3, real: real };
  }

  /* ------------------------------------------------------------ reproductor de stories */
  function durationOf(slide) {
    var th = STATE.theme;
    var d = th.duration && th.duration(slide);
    if (d) return d;
    return { intro: 6000, summary: 15000, list: 8000, hero: 7000 }[slide.type] || 6500;
  }
  function renderBars() {
    barsEl.innerHTML = '';
    STATE.slides.forEach(function () { barsEl.append(h('div', { class: 'bar' }, h('i'))); });
  }
  function updateBars(progress) {
    var bars = barsEl.children;
    for (var i = 0; i < bars.length; i++) {
      bars[i].firstChild.style.width = (i < STATE.index ? 100 : i > STATE.index ? 0 : Math.min(100, progress * 100)) + '%';
    }
  }

  function go(i, dir) {
    if (i < 0) i = 0;
    if (i >= STATE.slides.length) { STATE.paused = true; updateBars(1); return; }
    var prevIdx = STATE.index;
    var prev = slidesEl.querySelector('.slide.is-active');
    STATE.index = i; STATE.elapsed = 0;
    var slide = STATE.slides[i];
    var el = slide._el;
    if (!el || STATE.theme.rerender) {
      if (el) el.remove();
      el = h('div', { class: 'slide s-' + slide.type + (slide.cat ? ' c-' + slide.cat : '') });
      el.setAttribute('data-index', i);
      var content = STATE.theme.render(slide, STATE.ctx, el);
      if (content && content !== el) el.append(content);
      slide._el = el;
      slidesEl.append(el);
    }
    // Reinicia las animaciones CSS del slide.
    el.classList.remove('is-active', 'is-leaving');
    void el.offsetWidth;
    el.classList.add('is-active');
    el.dataset.dir = dir || 'next';
    if (prev && prev !== el) {
      prev.classList.remove('is-active');
      prev.classList.add('is-leaving');
      prev.dataset.dir = dir || 'next';
      var leaving = prev;
      setTimeout(function () { leaving.classList.remove('is-leaving'); }, STATE.theme.leaveMs || 700);
    }
    stage.dataset.slide = slide.type;
    stage.dataset.index = i;
    if (STATE.theme.onSlide) STATE.theme.onSlide(slide, i, STATE.ctx, el, prevIdx);
    updateBars(0);
  }
  function next() { if (!STATE.started) return start(); go(STATE.index + 1, 'next'); }
  function prev() { go(STATE.index - 1, 'prev'); }
  function setPaused(p) {
    STATE.paused = p;
    stage.classList.toggle('paused', p);
    $('btn-pause').textContent = p ? '▶' : '❚❚';
    if (STATE.audio && STATE.started && !STATE.muted) { if (p) STATE.audio.pause(); else STATE.audio.play().catch(function () { }); }
  }

  function start() {
    if (STATE.started) return;
    STATE.started = true;
    stage.classList.add('started');
    var b = stage.querySelector('.start-btn'); if (b) b.remove();
    if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
    if (STATE.audio) STATE.audio.play().catch(function () { });
    setPaused(false);
    STATE.elapsed = 0;
    if (STATE.theme.onStart) STATE.theme.onStart(STATE.ctx);
  }

  function loop(t) {
    var dt = STATE.last ? t - STATE.last : 0; STATE.last = t;
    if (STATE.started && !STATE.paused && STATE.index >= 0) {
      STATE.elapsed += dt;
      var dur = durationOf(STATE.slides[STATE.index]);
      updateBars(STATE.elapsed / dur);
      if (STATE.elapsed >= dur) {
        if (STATE.index < STATE.slides.length - 1) go(STATE.index + 1, 'next');
        else { STATE.paused = true; }
      }
    }
    if (STATE.theme && STATE.theme.frame) STATE.theme.frame(t, readBands(t), STATE.ctx);
    requestAnimationFrame(loop);
  }

  function bindInput() {
    var downAt = 0, downX = 0, downY = 0, holdTimer = null, held = false, ignore = false;
    stage.addEventListener('pointerdown', function (e) {
      ignore = !!e.target.closest('[data-interactive], .ic, a, button, input, .center-box');
      if (ignore) return;
      downAt = performance.now(); downX = e.clientX; downY = e.clientY; held = false;
      holdTimer = setTimeout(function () { held = true; if (STATE.started) setPaused(true); }, 260);
    });
    stage.addEventListener('pointerup', function (e) {
      if (ignore) { ignore = false; return; }
      clearTimeout(holdTimer);
      if (held) { held = false; if (STATE.started) setPaused(false); return; }
      var dx = e.clientX - downX, dy = e.clientY - downY;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) { if (dx < 0) next(); else prev(); return; }
      var r = stage.getBoundingClientRect();
      if (e.clientX - r.left < r.width * 0.3) prev(); else next();
    });
    stage.addEventListener('pointercancel', function () { clearTimeout(holdTimer); if (held && STATE.started) setPaused(false); held = false; });
    stage.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    document.addEventListener('keydown', function (e) {
      if (e.target.tagName === 'INPUT') return;
      if (STATE.sharing) { if (e.key === 'Escape') closeShare(); return; }
      if (e.key === 'ArrowRight') next();
      else if (e.key === 'ArrowLeft') prev();
      else if (e.key === ' ') { e.preventDefault(); if (!STATE.started) start(); else setPaused(!STATE.paused); }
      else if (e.key === 'm' || e.key === 'M') toggleMute();
      else if ((e.key === 's' || e.key === 'S') && STATE.data) shareCurrent();
    });
    $('btn-share').addEventListener('click', function (e) { e.stopPropagation(); shareCurrent(); });
    $('btn-pause').addEventListener('click', function () { if (!STATE.started) start(); else setPaused(!STATE.paused); });
    $('btn-sound').addEventListener('click', toggleMute);
    document.addEventListener('visibilitychange', function () { if (document.hidden && STATE.started) setPaused(true); });
  }
  function toggleMute() {
    STATE.muted = !STATE.muted;
    $('btn-sound').classList.toggle('off', STATE.muted);
    if (STATE.audio) { if (STATE.muted) STATE.audio.pause(); else if (STATE.started && !STATE.paused) STATE.audio.play().catch(function () { }); }
  }


  /* ------------------------------------------------------------ compartir */
  var SLUG = { intro: 'intro', total: 'minutos', genres: 'generos', hero: 'top', list: 'lista', clock: 'reloj', months: 'calendario', personality: 'perfil', summary: 'resumen', empty: 'recap' };
  function shareText(s) {
    var d = STATE.data || {}, y = YEAR, tag = ' #MiRecap' + y + ' #Jellyfin';
    var top3 = function (items) { return (items || []).slice(0, 3).map(function (x, i) { return (i + 1) + '. ' + x.name; }).join('  '); };
    switch (s.type) {
      case 'intro': return 'Mi ' + y + ' en stories 🎬🎧' + tag;
      case 'total': return fmt(s.value) + ' minutos de pelis, series y música en ' + y + ' 🤯' + tag;
      case 'genres': return 'Mi género del año: ' + s.title + tag;
      case 'hero': return ({ movie: 'Mi película del año: ', series: 'Mi serie del año: ', artist: 'Mi artista del año: ' }[s.cat] || '') + s.title + ' ' + ({ movie: '🎬', series: '📺', artist: '🎧' }[s.cat] || '') + tag;
      case 'list': return ({ movies: 'Mis películas de ' + y, series: 'Mis series de ' + y, songs: 'Mis canciones de ' + y, albums: 'Mis álbumes de ' + y }[s.cat] || s.title) + ': ' + top3(s.items) + tag;
      case 'clock': return 'Mi hora favorita para darle al play: ' + s.title + ' ⏰' + tag;
      case 'months': return 'Mi mes más intenso de ' + y + ': ' + s.title + tag;
      case 'personality': return 'Mi perfil ' + y + ': ' + s.title + tag;
      case 'summary': return 'Mi ' + y + ': ' + fmt(d.totals && d.totals.minutes) + ' minutos' + (d.topArtists && d.topArtists[0] ? ' · artista: ' + d.topArtists[0].name : '') + (d.topMovies && d.topMovies[0] ? ' · peli: ' + d.topMovies[0].name : '') + tag;
      default: return 'Mi Recap ' + y + tag;
    }
  }
  var vendorPromise = null;
  function loadVendor() {
    if (window.modernScreenshot) return Promise.resolve();
    return vendorPromise || (vendorPromise = new Promise(function (res, rej) {
      var sc = document.createElement('script');
      sc.src = 'assets/vendor/modern-screenshot.js?v=' + (BOOT.version || '1');
      sc.onload = function () { res(); }; sc.onerror = rej;
      document.head.append(sc);
    }));
  }
  function frames(n) { return new Promise(function (r) { (function f() { if (n-- <= 0) r(); else requestAnimationFrame(f); })(); }); }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

  /** Imagen 1080×1920 del slide actual, sin controles. */
  function captureSlide() {
    var slide = STATE.slides[STATE.index];
    var prevStyle = stage.getAttribute('style') || '';
    var mark = h('div', { class: 'share-mark', text: 'Recap ' + YEAR + (STATE.data && STATE.data.serverName ? ' · ' + STATE.data.serverName : '') });
    return loadVendor().then(function () {
      stage.classList.add('recap-capture');
      stage.style.width = '405px'; stage.style.height = '720px'; stage.style.aspectRatio = 'auto';
      if (slide.type !== 'summary') stage.append(mark);
      window.dispatchEvent(new Event('resize'));
      return frames(3).then(function () { return wait(150); });
    }).then(function () {
      var skip = function (el) {
        if (!el || el.nodeType !== 1) return false;
        var c = el.classList;
        if (c.contains('chrome') || c.contains('overlay') || c.contains('start-btn')) return true;
        if (c.contains('slide') && !c.contains('is-active')) return true;
        if (el.hasAttribute('data-noshare')) return true;
        return el.closest && !!el.closest('.slide') && (el.tagName === 'BUTTON' || el.tagName === 'A');
      };
      return window.modernScreenshot.domToBlob(stage, {
        scale: 1080 / 405,
        type: 'image/png',
        backgroundColor: getComputedStyle(stage).backgroundColor || '#000',
        filter: function (n) { return !skip(n); },
        timeout: 15000
      });
    }).finally(function () {
      stage.classList.remove('recap-capture');
      stage.setAttribute('style', prevStyle);
      mark.remove();
      window.dispatchEvent(new Event('resize'));
    });
  }

  var shareBox = $('sharebox'), wasPlaying = false;
  function closeShare() {
    shareBox.hidden = true; shareBox.innerHTML = '';
    if (shareBox._url) URL.revokeObjectURL(shareBox._url);
    STATE.sharing = false;
    if (wasPlaying) setPaused(false);
  }
  function shareCurrent() {
    if (STATE.sharing || STATE.index < 0) return;
    STATE.sharing = true;
    wasPlaying = STATE.started && !STATE.paused;
    if (STATE.started) setPaused(true);
    var slide = STATE.slides[STATE.index];
    var text = shareText(slide);
    var name = 'recap-' + YEAR + '-' + String(STATE.index + 1).padStart(2, '0') + '-' + (SLUG[slide.type] || 'story') + (slide.cat ? '-' + slide.cat : '') + '.png';
    shareBox.innerHTML = '';
    shareBox.append(h('div', { class: 'panel' }, h('div', { class: 'loader' }), h('div', { text: 'Creando la imagen…' })));
    shareBox.hidden = false;
    captureSlide().then(function (blob) {
      var file = new File([blob], name, { type: 'image/png' });
      var url = URL.createObjectURL(blob); shareBox._url = url;
      var msg = h('div', { class: 'msg' });
      var acts = h('div', { class: 'acts' });
      var canShareFiles = !!(navigator.canShare && navigator.canShare({ files: [file] }));
      if (canShareFiles) {
        acts.append(h('button', { class: 'primary', text: 'Compartir…', onclick: function () {
          navigator.share({ files: [file], text: text }).catch(function (e) {
            // algunos destinos no aceptan texto + imagen: reintentamos solo con la imagen
            if (e && e.name !== 'AbortError') navigator.share({ files: [file] }).catch(function () { });
          });
        } }));
      }
      acts.append(h('a', { class: canShareFiles ? '' : 'primary', href: url, download: name, text: '⬇ Descargar' }));
      if (window.ClipboardItem && navigator.clipboard && navigator.clipboard.write) {
        acts.append(h('button', { text: '⧉ Copiar imagen', onclick: function () {
          navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })])
            .then(function () { msg.textContent = 'Imagen copiada. Pégala en tu publicación.'; })
            .catch(function () { msg.textContent = 'No se pudo copiar; descárgala.'; });
        } }));
      }
      acts.append(h('button', { text: '𝕏 Publicar en X', onclick: function () {
        window.open('https://x.com/intent/post?text=' + encodeURIComponent(text), '_blank', 'noopener');
        msg.textContent = canShareFiles ? '' : 'Adjunta la imagen descargada o copiada a tu post.';
      } }));
      acts.append(h('button', { text: '⧉ Copiar texto', onclick: function () {
        (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject()).then(function () { msg.textContent = 'Texto copiado.'; }, function () { msg.textContent = text; });
      } }));
      acts.append(h('button', { class: 'close', text: 'Cerrar', onclick: closeShare }));
      shareBox.innerHTML = '';
      shareBox.append(h('div', { class: 'panel' },
        h('h3', { text: 'Comparte esta story' }),
        h('img', { src: url, alt: 'Vista previa de la story' }),
        acts, msg,
        h('div', { class: 'hint', text: canShareFiles
          ? 'En el móvil, «Compartir…» abre Instagram, X, WhatsApp… Elige «Historia» en Instagram.'
          : 'Para Instagram, descarga la imagen y súbela como historia desde el móvil.' })));
    }).catch(function (err) {
      shareBox.innerHTML = '';
      shareBox.append(h('div', { class: 'panel' }, h('h3', { text: 'No se pudo crear la imagen' }), h('div', { class: 'hint', text: String(err && err.message || err) }), h('div', { class: 'acts' }, h('button', { class: 'close', text: 'Cerrar', onclick: closeShare }))));
    });
  }
  shareBox.addEventListener('click', function (e) { if (e.target === shareBox) closeShare(); });

  /* ------------------------------------------------------------ temas */
  var registered = {};
  function themeYear() {
    var forced = parseInt(params.get('theme'), 10);
    if (THEMES.indexOf(forced) >= 0) return forced;
    if (THEMES.indexOf(YEAR) >= 0) return YEAR;
    return THEMES[((YEAR - THEMES[0]) % THEMES.length + THEMES.length) % THEMES.length];
  }
  function loadTheme(y) {
    return new Promise(function (resolve, reject) {
      if (registered[y]) return resolve(registered[y]);
      var s = document.createElement('script');
      s.src = 'assets/themes/y' + y + '.js?v=' + (BOOT.version || '1');
      s.onload = function () { registered[y] ? resolve(registered[y]) : reject(new Error('tema no registrado')); };
      s.onerror = reject;
      document.head.append(s);
    });
  }
  function applyTheme(th) {
    if (th.fonts) document.head.append(h('link', { rel: 'stylesheet', crossorigin: 'anonymous', href: 'https://fonts.googleapis.com/css2?' + th.fonts + '&display=swap' }));
    if (th.css) document.head.append(h('style', { html: th.css }));
    document.documentElement.dataset.theme = th.id;
    stage.classList.add('theme-' + th.id);
  }

  var ctx = {
    year: YEAR, h: h, css: setStyle, esc: esc, fmt: fmt, cover: cover, imgUrl: imgUrl, rand: rand, hash: hash,
    MONTHS: MONTHS, WEEKDAYS: WEEKDAYS, stage: stage, bg: bg,
    get data() { return STATE.data; }, get slides() { return STATE.slides; }, get index() { return STATE.index; },
    get demo() { return STATE.demo; }, get started() { return STATE.started; },
    get audio() { return STATE.audio; },
    pause: function () { setPaused(true); }, resume: function () { setPaused(false); },
    extend: function (ms) { STATE.elapsed = Math.max(0, STATE.elapsed - ms); },
    next: next, prev: prev, go: go,
    metric: function (item, metric) {
      if (metric === 'plays') return item.plays === 1 ? '1 vez' : fmt(item.plays) + ' veces';
      return fmt(item.minutes) + ' min';
    },
    restart: function () { go(0, 'prev'); STATE.paused = false; stage.classList.remove('paused'); }
  };
  STATE.ctx = ctx;

  window.Recap = {
    registerTheme: function (year, theme) { theme.id = theme.id || 'y' + year; registered[year] = theme; }
  };

  /* ------------------------------------------------------------ arranque */
  function begin(data) {
    STATE.data = data;
    STATE.slides = buildSlides(data);
    overlay.innerHTML = '';
    $('brand').textContent = 'Recap ' + YEAR + (data.estimated ? ' · estimado' : '') + (STATE.demo ? ' · demo' : '');
    if (STATE.theme.setup) STATE.theme.setup(ctx);
    renderBars();
    setupAudio();
    $('btn-share').hidden = false;
    go(0);
    stage.append(h('button', { class: 'btn start-btn', text: STATE.theme.startLabel || 'Empezar', onclick: function (e) { e.stopPropagation(); start(); } }));
  }

  function load(creds) {
    showLoader('Preparando tu ' + YEAR + '…');
    return tryCredentials(creds, 0).then(begin, function (err) {
      if (err && err.auth) showLogin(creds.length ? 'Tu sesión ha caducado. Vuelve a entrar.' : '');
      else { overlay.innerHTML = ''; overlay.append(h('div', { class: 'center-box' }, h('h2', { text: 'No se pudo cargar el recap' }), h('p', { text: String(err && err.message || err) }))); }
    });
  }

  bindInput();
  loadTheme(themeYear()).then(function (th) {
    STATE.theme = th;
    applyTheme(th);
    requestAnimationFrame(loop);
    if (params.get('demo') && BOOT.demoAllowed) {
      STATE.demo = true;
      begin(demoData());
    } else {
      load(storedCredentials());
    }
  }).catch(function (e) {
    overlay.append(h('div', { class: 'center-box' }, h('p', { text: 'No se pudo cargar el tema: ' + e })));
  });
})();
