/* =========================================================================
   Deck engine. Reads window.SLIDES (slides.js) and renders the deck.
   You should not need to edit this file to change content.
   ========================================================================= */
(function () {
  'use strict';

  var ALL = Array.isArray(window.SLIDES) ? window.SLIDES : [];
  var SLIDES = ALL.filter(function (s) { return s && !s.hidden; });
  var N = SLIDES.length;
  var params = new URLSearchParams(location.search);
  var PRINT = params.has('print');
  var PROTO_TIMEOUT = 8000;
  var DIGIT_WAIT = 700;

  /* ---------- Small helpers ---------- */
  var store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /* Escape text, keep line breaks, **bold** phrases, highlight TODO markers. */
  function txt(s) {
    if (s == null) return '';
    return esc(s)
      .replace(/\n/g, '<br>')
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/\bTODO\b:?/g, function (m) { return '<mark class="todo">' + m + '</mark>'; });
  }

  function paras(v) {
    if (v == null) return '';
    var list = Array.isArray(v) ? v : [v];
    /* Lines starting with "- " become a bullet list */
    var out = '', items = [];
    function flush() { if (items.length) { out += '<ul>' + items.join('') + '</ul>'; items = []; } }
    list.forEach(function (p) {
      var t = String(p);
      if (t.indexOf('- ') === 0) items.push('<li>' + txt(t.slice(2)) + '</li>');
      else { flush(); out += '<p>' + txt(t) + '</p>'; }
    });
    flush();
    return out;
  }

  function attr(name, val) { return val == null || val === '' ? '' : ' ' + name + '="' + esc(val) + '"'; }

  function isVideo(src) { return /\.(mp4|webm|mov|m4v)(\?|#|$)/i.test(src || ''); }
  function posterFor(m) {
    if (m.poster) return m.poster;
    if (isVideo(m.src)) return m.src.replace(/\.(mp4|webm|mov|m4v)$/i, '.jpg');
    return '';
  }
  function isRemote(url) { return /^https?:\/\//i.test(url || ''); }
  function hasTodo(s) { return JSON.stringify(s).indexOf('TODO') !== -1; }
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function clamp(n) { return Math.max(0, Math.min(N - 1, n)); }

  /* ---------- Media markup ----------
     m = { src, poster, alt, fit: 'cover'|'contain', device: 'phone', aspect: '16/10' }
     Video src is set lazily from data-src. Missing files show a TODO box. */
  function media(m, extraClass) {
    if (!m) return '';
    var src = m.src || '';
    var video = m.type ? m.type === 'video' : isVideo(src);
    var poster = posterFor(m);
    var cls = ['media'];
    if (extraClass) cls.push(extraClass);
    if (m.device === 'phone') cls.push('is-phone');
    if (m.fit === 'contain') cls.push('fit-contain');
    if (m.bare) cls.push('is-bare'); /* no card behind it, for cut-out images like phones */
    if (m.zoom === true) cls.push('can-zoom');
    if (m.zoom === false) cls.push('no-zoom');
    if (!src) cls.push('is-missing');
    /* focus: which part of the image to keep when it is cropped, e.g. 'center 30%' */
    /* bg: panel colour behind a contained image, e.g. '#fff' for images with a white background */
    var st = (m.aspect ? 'aspect-ratio:' + m.aspect + ';' : '') + (m.focus ? '--focus:' + m.focus + ';' : '') + (m.bg ? 'background:' + m.bg + ';' : '');
    var style = st ? ' style="' + esc(st) + '"' : '';
    var label = m.alt || '';
    var missing = '<div class="missing">' + txt('TODO: add ' + (src || 'media')) + '</div>';
    var inner;
    if (PRINT) {
      var still = video ? poster : src;
      inner = still ? '<img src="' + esc(still) + '"' + attr('alt', label) + '>' : '';
      if (!still && cls.indexOf('is-missing') === -1) cls.push('is-missing');
    } else if (video) {
      inner = '<video muted loop playsinline preload="none"' + attr('data-src', src) + attr('poster', poster) +
        attr('aria-label', label) + (m.restart === false ? ' data-keep-time' : '') + '></video>';
    } else {
      inner = src ? '<img decoding="async"' + attr('data-src', src) + attr('alt', label) + '>' : '';
    }
    return '<div class="' + cls.join(' ') + '"' + style + '>' + inner + missing + '</div>';
  }

  /* =========================================================================
     Templates. Each returns the inner HTML for one slide type.
     ========================================================================= */
  var T = {};

  function head(s, compact, extra) {
    if (!s.heading && !extra) return '';
    return '<div class="head' + (compact ? ' is-compact' : '') + '">' +
      (s.heading ? '<h2 class="header-2">' + txt(s.heading) + '</h2>' : '') + (extra || '') + '</div>';
  }

  function pills(tags) {
    if (!tags || !tags.length) return '';
    return '<div class="pills">' + tags.map(function (t) { return '<span class="pill body-3">' + txt(t) + '</span>'; }).join('') + '</div>';
  }

  /* Sentence-case facts row, as on Figma slide 1: Role, Duration, Outcome */
  function facts(list) {
    if (!list || !list.length) return '';
    return '<dl class="facts">' + list.map(function (f) {
      var v = f.href ? '<a href="' + esc(f.href) + '" target="_blank" rel="noopener">' + txt(f.value) + '</a>' : txt(f.value);
      return '<div><dt class="note">' + txt(f.label) + '</dt><dd class="body-3">' + v + '</dd></div>';
    }).join('') + '</dl>';
  }

  /* Uppercase label blocks, as on Figma slide 2 */
  function details(list) {
    if (!list || !list.length) return '';
    return '<dl class="details">' + list.map(function (d) {
      var v = d.href ? '<a href="' + esc(d.href) + '" target="_blank" rel="noopener">' + txt(d.value) + '</a>' : txt(d.value);
      return '<div><dt class="label">' + txt(d.label) + '</dt><dd class="body-3">' + v + '</dd></div>';
    }).join('') + '</dl>';
  }

  T.title = function (s) {
    return (s.logo ? '<img class="logo" src="' + esc(s.logo) + '" alt="' + esc(s.logoAlt || '') + '">' : '') +
      '<div class="hero">' +
      '<h1 class="title-xl">' + txt(s.name || s.title) + '</h1>' +
      (s.subtitle ? '<p class="body-2">' + txt(s.subtitle) + '</p>' : '') +
      pills(s.tags) + '</div>' + facts(s.facts) +
      /* hint: a nod to the command palette, e.g. { keys: ['⌘', 'K'], text: 'to jump anywhere' }; clicking it opens the palette */
      (s.hint && !PRINT ? '<button type="button" class="kbd-hint note" data-open-palette>' +
        (s.hint.keys || []).map(function (k) { return '<kbd>' + esc(k) + '</kbd>'; }).join('') +
        '<span>' + txt(s.hint.text || '') + '</span></button>' : '');
  };

  T.statement = function (s) {
    var long = String(s.text || '').length > 70;
    return '<p class="statement ' + (long ? 'header-1' : 'title-xl') + '">' + txt(s.text) + '</p>' +
      (s.attribution ? '<p class="attribution body-3">' + txt(s.attribution) + '</p>' : '');
  };

  /* A single image on the right bleeds to the edges of the slide. bleed: false keeps it in its card. */
  function isBleed(s) {
    var m = s.media || (s.live && {});
    return s.type === 'split' && m && !Array.isArray(m) && s.bleed !== false && !s.flip && m.device !== 'phone' && !PRINT;
  }

  T.split = function (s) {
    var body = s.body ? '<div class="body ' + (s.media || s.live || s.details ? 'body-3' : 'body-2') + '">' + paras(s.body) + '</div>' : '<div class="body"></div>';
    var side = '';
    if (Array.isArray(s.media)) {
      /* Several images or clips side by side */
      /* More than 3 becomes a 3 column grid that fills the column height */
      side = '<div class="stage gallery' + (s.media.length > 3 ? ' is-grid' : '') + '">' + s.media.map(function (m) {
        return '<figure>' + media(m) + (m.caption ? '<figcaption class="caption note">' + txt(m.caption) + '</figcaption>' : '') + '</figure>';
      }).join('') + '</div>';
    } else if ((s.media || s.live) && isBleed(s)) {
      /* The image fills the right half edge to edge, cropped. The caption moves under the text,
         and the lightbox shows the whole image. */
      var cap = s.media && s.media.caption ? '<p class="caption note">' + txt(s.media.caption) + '</p>' : '';
      body = body.replace(/<\/div>$/, cap + '</div>');
      /* live: a live page strip above the image, e.g. { url, width: 1474, height: 600 } */
      var lv = s.live ? '<div class="live-embed" style="aspect-ratio:' + s.live.width + '/' + s.live.height + '">' +
        '<iframe' + attr('src', s.live.url) + attr('title', s.live.title || 'Live components') + attr('data-w', s.live.width) + attr('data-h', s.live.height) + '></iframe></div>' : '';
      /* aside: a tall image next to the live strip, e.g. a Figma properties panel */
      side = '<div class="stage is-bleed' + (lv ? ' has-live' : '') + (s.media ? '' : ' live-only') + (s.aside ? ' has-aside' : '') + '">' + lv + (s.media ? media(s.media) : '') + (s.aside ? media(s.aside, 'aside') : '') + '</div>';
    } else if (s.media) {
      side = '<div class="stage">' + media(s.media) +
        (s.media.caption ? '<p class="caption note">' + txt(s.media.caption) + '</p>' : '') + '</div>';
    } else if (s.details) {
      side = '<div class="side">' + details(s.details) + '</div>';
    }
    return head(s) + '<div class="cols">' + body + side + '</div>';
  };

  T.video = function (s) {
    var m = s.media || {};
    /* heading: a short title over the video, for light videos (with light: true the header line stays dark too) */
    return media(m) + (s.heading ? '<h2 class="video-head header-1">' + txt(s.heading) + '</h2>' : '') +
      (m.caption ? '<p class="caption note">' + txt(m.caption) + '</p>' : '');
  };

  T.prototype = function (s) {
    var fb = s.fallback || {};
    var link = s.publicUrl || (isRemote(s.url) ? s.url : '');
    var cls = 'media proto' + (s.device === 'phone' ? ' is-phone' : '');
    var style = s.aspect ? ' style="--aspect:' + esc(s.aspect) + '"' : '';
    var inner;
    if (PRINT) {
      inner = '<div class="fallback">' + media(fb) + '</div>';
    } else {
      inner = '<iframe' + attr('data-src', s.url) + attr('title', s.heading || 'Prototype') +
        ' allow="fullscreen; clipboard-read; clipboard-write" referrerpolicy="no-referrer"' +
        attr('data-design-width', s.designWidth) + '></iframe>' +
        '<div class="fallback">' + media(fb) + '</div>';
    }
    var printLink = link
      ? '<p class="print-link note">Live prototype: <a href="' + esc(link) + '">' + txt(link) + '</a></p>'
      : '<p class="print-link note">Shown live during the presentation.</p>';
    if (s.full) return '<div class="' + cls + ' is-full">' + inner + '</div>';
    return head(s, true, '<span class="status note" aria-live="polite"></span>') +
      '<div class="viewport"><div class="' + cls + '"' + style + '>' + inner + '</div></div>' +
      (s.caption ? '<p class="caption note">' + txt(s.caption) + '</p>' : '') + printLink;
  };

  T.compare = function (s) {
    var b = s.before || {}, a = s.after || {};
    var mode = PRINT ? 'side' : (s.mode || 'slider');
    var body;
    if (mode === 'side') {
      body = '<div class="side">' +
        '<figure>' + media(b) + '<figcaption class="note">' + txt(b.label || 'Before') + '</figcaption></figure>' +
        '<figure>' + media(a) + '<figcaption class="note">' + txt(a.label || 'After') + '</figcaption></figure></div>';
    } else {
      var style = '--pos:' + (s.start != null ? s.start : 50) + '%' + (s.aspect ? ';--aspect:' + esc(s.aspect) : '');
      body = '<div class="slider" style="' + style + '" role="img" aria-label="Before and after comparison. Drag to compare.">' +
        '<div class="layer before">' + media(b) + '</div>' +
        '<div class="layer after">' + media(a) + '</div>' +
        '<div class="handle"></div>' +
        '<span class="tag before note">' + txt(b.label || 'Before') + '</span>' +
        '<span class="tag after note">' + txt(a.label || 'After') + '</span></div>';
    }
    /* intro sits under the heading, caption under the images */
    var intro = s.intro ? '<p class="intro body-3">' + txt(s.intro) + '</p>' : '';
    return head(s, true, intro) + '<div class="viewport">' + body + '</div>' +
      (s.caption ? '<p class="caption note">' + txt(s.caption) + '</p>' : '');
  };

  /* Small line icons (Lucide, ISC licence) for the facts on a process card */
  var ICONS = {
    place: '<path d="M20 10c0 4.99-5.54 10.19-7.4 11.8a1 1 0 0 1-1.2 0C9.54 20.19 4 14.99 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/>',
    years: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    role: '<path d="M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/><rect width="20" height="14" x="2" y="6" rx="2"/>'
  };
  /* place, years, role on a step become icon rows: where, how long, what I did */
  function stepMeta(st) {
    var rows = ['place', 'years', 'role'].filter(function (k) { return st[k]; }).map(function (k) {
      return '<li><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICONS[k] + '</svg><span>' + txt(st[k]) + '</span></li>';
    });
    return rows.length ? '<ul class="meta note" aria-label="Details">' + rows.join('') + '</ul>' : '';
  }

  /* Callouts: a clean product shot with numbered markers on the exact spots, and the matching points
     as a numbered list beside it. Hovering a point lifts its marker. Points: { text, x, y } with x / y
     in % of the image. */
  T.callouts = function (s) {
    var pts = s.points || [];
    var list = pts.map(function (p, i) {
      return '<li data-i="' + i + '"><span class="co-num">' + (i + 1) + '</span><span class="co-text">' + txt(p.text) + '</span></li>';
    }).join('');
    var dots = pts.map(function (p, i) {
      return '<span class="co-dot" data-i="' + i + '" style="left:' + p.x + '%;top:' + p.y + '%;--d:' + (i * 120 + 300) + 'ms">' + (i + 1) + '</span>';
    }).join('');
    var m = s.media || {};
    return '<div class="co-side">' + head(s, true) +
        (s.intro ? '<p class="co-intro body-2">' + txt(s.intro) + '</p>' : '') +
        '<ol class="co-list body-2">' + list + '</ol>' +
        (s.outro ? '<p class="co-outro body-3">' + txt(s.outro) + '</p>' : '') + '</div>' +
      '<figure class="co-shot"' + (m.aspect ? ' style="aspect-ratio:' + esc(m.aspect) + '"' : '') + '>' +
        '<img src="' + esc(m.src || '') + '"' + attr('alt', m.alt || '') + '>' + dots + '</figure>';
  };

  /* Stage: text on the left, and on the right a deep coloured panel with the raw work in it, the way
     superhuman.com shows its product. The screenshot sits muted inside the panel and the cards (e.g. the
     original sticky notes) float on top, crisp. stage: { bg, shot: { src, x, y, w, dim }, cards: [{ src, x, y, w, r }] },
     positions and widths in % of the panel. */
  /* Flow: a flow diagram rebuilt in HTML (crisp at any size), e.g. the TeamViewer "call to connect" scenario.
     lanes: [{ title, tone: 'blue'|'grey', w, h, nodes: [{ kind, text, x, y, w, h }], arrows: ['svg path', ...] }]
     All numbers are Figma px inside the lane. kind: start | step | decision | ok | no | end | label.
     aside: text next to the last lane (lines, **bold** works). Nodes and arrows appear left to right. */
  T.flow = function (s) {
    var lanes = (s.lanes || []).map(function (L, li) {
      var nodes = (L.nodes || []).map(function (n) {
        var d = Math.round((n.x / (L.w || 1664)) * 900) + li * 500 + 200;
        return '<div class="fl-node is-' + (n.kind || 'step') + '" style="left:calc(' + n.x + ' * var(--px));top:calc(' + n.y + ' * var(--px));width:calc(' + n.w + ' * var(--px));height:calc(' + (n.h || 0) + ' * var(--px));--d:' + d + 'ms">' +
          '<span>' + txt(n.text) + '</span></div>';
      }).join('');
      var arrows = (L.arrows || []).map(function (a) {
        var x = +(/M\s*([\d.]+)/.exec(a) || [0, 0])[1];
        var d = Math.round((x / (L.w || 1664)) * 900) + li * 500 + 320;
        return '<path d="' + esc(a) + '" marker-end="url(#fl-head)" style="--d:' + d + 'ms"/>';
      }).join('');
      var lane = '<div class="fl-lane is-' + (L.tone || 'blue') + '" style="--w:' + (L.w || 1664) + ';--h:' + (L.h || 340) + '">' +
        '<span class="fl-tag">' + txt(L.title) + '</span>' +
        '<div class="fl-plane"><svg viewBox="0 0 ' + (L.w || 1664) + ' ' + (L.h || 340) + '" aria-hidden="true">' +
        '<defs><marker id="fl-head" viewBox="0 0 12 12" refX="10" refY="6" markerWidth="12" markerHeight="12" markerUnits="userSpaceOnUse" orient="auto">' +
        '<path d="M2 1 L10 6 L2 11" fill="none" stroke="#6e6e6e" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></marker></defs>' +
        arrows + '</svg>' + nodes + '</div></div>';
      return lane;
    });
    var last = lanes.pop() || '';
    return head(s, true) + lanes.join('') +
      '<div class="fl-row">' + last + (s.aside ? '<div class="fl-aside body-3">' + paras(s.aside) + '</div>' : '') + '</div>';
  };

  /* Memeo case study (template memeo). The flashcard is the motif: content on rounded cards, slightly stacked.
     Accent colours come from the app's own tokens: --mm-ok (accent, correct) and --mm-no (danger, try again).
     layout: hero | system | callouts | compare | loop. Positions are Figma px (boards) or % of the phone image. */
  function mmPhone(src, alt, extra, cls) {
    return '<figure class="mm-phone' + (cls ? ' ' + cls : '') + '"><img src="' + esc(src) + '"' + attr('alt', alt || '') + '>' + (extra || '') + '</figure>';
  }
  function mmPct(o) { return 'left:' + o.x + '%;top:' + o.y + '%;width:' + o.w + '%;height:' + o.h + '%'; }
  T.memeo = function (s) {
    var L = s.layout, side = '<div class="mm-side">' + head(s, true) + (s.body ? '<div class="body-3 mm-body">' + paras(s.body) + '</div>' : '');
    var d = function (i, base) { return ';--d:' + ((base || 250) + i * 140) + 'ms'; };
    if (L === 'hero') {
      var fan = (s.cards || []).map(function (c, i) {
        return '<div class="mm-fcard mm-stack is-' + (c.side || 'r') + '" style="--r:' + c.r + 'deg;--x:calc(' + (c.x || 0) + ' * var(--px));z-index:' + (c.z || 1) + d(i, 300) + '">' +
          '<span class="label">' + txt(c.label) + '</span><span class="mm-word">' + txt(c.word) + '</span><span class="mm-hint">' + txt(c.hint) + '</span></div>';
      }).join('');
      return side + '</div><div class="mm-stage mm-hero-stage"><div class="mm-fan">' + fan + '</div>' + (s.phone2 ? mmPhone(s.phone2.src, s.phone2.alt, '', 'mm-phone2') : '') + mmPhone(s.phone.src, s.phone.alt) + '</div>';
    }
    if (L === 'system') {
      var steps = (s.steps || []).map(function (st, i) {
        var imgs = (st.imgs || []).map(function (m) {
          return '<img src="' + esc(m.src) + '"' + attr('alt', m.alt || '') + ' style="' + (m.style || '') + '">';
        }).join('');
        return (i ? '<span class="mm-arrow" style="' + d(i, 200).slice(1) + '"><svg viewBox="0 0 40 16"><path d="M2 8h34M29 2l7 6-7 6"/></svg></span>' : '') +
          '<div class="mm-step mm-stack" style="' + d(i, 250).slice(1) + '"><div class="mm-shot is-' + (st.shot || 'dark') + '">' + imgs + '</div>' +
          '<div class="mm-cap"><span class="label">' + txt(st.label) + '</span><span class="mm-cap-title">' + txt(st.title) + '</span>' +
          (st.text ? '<span class="mm-cap-text">' + txt(st.text) + '</span>' : '') + '</div></div>';
      }).join('');
      return head(s, true) + (s.body ? '<div class="body-3 mm-intro">' + paras(s.body) + '</div>' : '') +
        '<div class="mm-flow">' + (s.chip ? '<span class="mm-chip">' + txt(s.chip) + '</span>' : '') + steps + '</div>';
    }
    if (L === 'callouts') {
      var B = s.board, P = B.phone, svg = '', cards = '';
      var px = function (t) { return [P.x + t[0] / 100 * P.w, P.y + t[1] / 100 * P.h]; };
      (s.callouts || []).forEach(function (c, i) {
        var right = c.x > P.x, ax = right ? c.x : c.x + c.w, ay = c.y + 38, t = px(c.to), ex = right ? ax - 40 : ax + 40;
        svg += '<path d="M' + ax + ' ' + ay + ' H' + ex + ' L' + t[0].toFixed(1) + ' ' + t[1].toFixed(1) + '" style="' + d(i, 600).slice(1) + '"/>' +
          '<circle cx="' + t[0].toFixed(1) + '" cy="' + t[1].toFixed(1) + '" r="6" style="' + d(i, 600).slice(1) + '"/>';
        cards += '<div class="mm-call mm-stack" style="left:calc(' + c.x + ' * var(--px));top:calc(' + c.y + ' * var(--px));width:calc(' + c.w + ' * var(--px))' + d(i, 400) + '">' +
          '<span class="mm-call-title">' + txt(c.title) + '</span><span class="mm-call-text">' + txt(c.text) + '</span>' +
          (c.img ? '<span class="mm-evidence is-' + (c.tone || 'ok') + '"><img src="' + esc(c.img) + '"' + attr('alt', c.alt || '') + '>' + (c.tag ? '<b>' + txt(c.tag) + '</b>' : '') + '</span>' : '') +
          (c.libs ? '<span class="mm-libs">' + [].concat(c.libs).map(function (l) { return '<span>' + txt(l) + '</span>'; }).join('') + '</span>' : '') + '</div>';
      });
      return head(s, true) + '<div class="mm-board" style="--bw:' + B.w + ';--bh:' + B.h + '">' +
        '<svg class="mm-lines" viewBox="0 0 ' + B.w + ' ' + B.h + '" aria-hidden="true">' + svg + '</svg>' +
        '<div class="mm-board-phone" style="left:calc(' + P.x + ' * var(--px));top:calc(' + P.y + ' * var(--px));width:calc(' + P.w + ' * var(--px));height:calc(' + P.h + ' * var(--px))">' +
        mmPhone(P.src, P.alt) + '</div>' + cards + '</div>';
    }
    if (L === 'compare') {
      var pair = (s.pair || []).map(function (c, i) {
        /* video: a screen recording of the real app, laid over the screen below the status bar (from a comment).
           The box is fixed to the phone frame PNG (992 x 2000): screen x 62-930, video from y 140 down. */
        var extra = (c.video ? '<video class="mm-screen" muted loop playsinline preload="none"' + attr('data-src', c.video.src) + attr('poster', c.video.poster) + attr('aria-label', c.video.alt || '') + '></video>' : '') +
          (c.mask ? '<span class="mm-mask" style="' + mmPct(c.mask) + '"></span>' : '') +
          (c.ring ? '<span class="mm-ring" style="' + mmPct(c.ring) + '"></span>' : '') +
          (c.swipe ? '<span class="mm-swipe" style="' + mmPct(c.swipe) + '"><svg viewBox="0 0 200 60" preserveAspectRatio="none"><path d="M190 30 C140 18 70 18 16 30"/><path d="M28 18 L14 30 L28 42"/></svg><i></i></span>' : '');
        return '<div class="mm-pcard mm-stack is-' + c.tone + '" style="' + d(i, 300).slice(1) + '"><div class="mm-ptag"><u></u><b>' + txt(c.tag) + '</b><span>' + txt(c.caption) + '</span></div>' +
          mmPhone(c.src, c.alt, extra, c.video ? 'has-video' : '') + '</div>';
      }).join('');
      return side + '</div><div class="mm-stage mm-pair">' + pair + '</div>';
    }
    if (L === 'loop') {
      var lp = s.loop || [];
      var nodes = lp.map(function (n, i) {
        return '<div class="mm-node mm-stack is-' + (n.tone || 'n') + ' at-' + i + '" style="' + d(i, 350).slice(1) + '"><u></u>' + txt(n.text) + '</div>';
      }).join('');
      var arcs = '<svg class="mm-arcs" viewBox="0 0 520 520" aria-hidden="true">' +
        ['M388.6 106.8 A200 200 0 0 1 452.3 204.9', 'M452.3 315.1 A200 200 0 0 1 388.6 413.2', 'M131.4 413.2 A200 200 0 0 1 67.7 315.1', 'M67.7 204.9 A200 200 0 0 1 131.4 106.8'].map(function (a, i) {
          return '<path d="' + a + '" marker-end="url(#mm-head)" style="' + d(i, 500).slice(1) + '"/>';
        }).join('') +
        '<defs><marker id="mm-head" viewBox="0 0 12 12" refX="9" refY="6" markerWidth="12" markerHeight="12" markerUnits="userSpaceOnUse" orient="auto"><path d="M2 1 L10 6 L2 11" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></marker></defs></svg>';
      var stores = (s.stores || []).map(function (st) {
        return '<a class="mm-store" href="' + esc(st.href) + '" target="_blank" rel="noopener">' + txt(st.label) + ' <span aria-hidden="true">↗</span></a>';
      }).join('');
      return side + (stores ? '<div class="mm-stores">' + (s.icon ? '<img class="mm-icon" src="' + esc(s.icon) + '" alt="Memeo app icon">' : '') + stores + '</div>' : '') +
        '</div><div class="mm-stage mm-loopwrap"><div class="mm-loop">' + arcs + nodes + '</div>' + mmPhone(s.phone.src, s.phone.alt) + '</div>';
    }
    if (L === 'ship') {
      var rows = (s.timeline || []).map(function (r, i) {
        return '<li class="mm-trow mm-stack' + (r.tone ? ' is-' + r.tone : '') + '" style="' + d(i, 250).slice(1) + '"><span class="mm-tdate">' + txt(r.date) + '</span>' +
          '<span class="mm-tlabel">' + txt(r.label) + '</span>' + (r.tone ? '<u></u>' : '') + '</li>';
      }).join('');
      var st2 = (s.stores || []).map(function (st) {
        return '<a class="mm-store" href="' + esc(st.href) + '" target="_blank" rel="noopener">' + txt(st.label) + ' <span aria-hidden="true">↗</span></a>';
      }).join('');
      /* stat: label on top, the number big with its total lighter, a hairline bar for the share (from a comment: was messy) */
      var sv = s.stat ? String(s.stat.value).match(/^(\S+)\s+of\s+(\S+)$/) : null;
      var statHtml = !s.stat ? '' : '<div class="mm-stat"><span class="label">' + txt(s.stat.label) + '</span>' +
        (sv ? '<b>' + txt(sv[1]) + '<i>of ' + txt(sv[2]) + '</i></b><u style="--p:' + (100 * parseFloat(sv[1]) / parseFloat(sv[2])).toFixed(1) + '%"></u>'
            : '<b>' + txt(s.stat.value) + '</b>') + '</div>';
      return side + statHtml +
        (st2 ? '<div class="mm-stores">' + (s.icon ? '<img class="mm-icon" src="' + esc(s.icon) + '" alt="Memeo app icon">' : '') + st2 + '</div>' : '') +
        '</div><div class="mm-stage mm-shipwrap"><ol class="mm-timeline">' + rows + '</ol>' + mmPhone(s.phone.src, s.phone.alt) + '</div>';
    }
    return side + '</div>';
  };

  T.stage = function (s) {
    var st = s.stage || {}, sh = st.shot || {};
    var cards = (st.cards || []).map(function (c, i) {
      return '<img class="st-card' + (c.pad === false ? ' no-pad' : '') + '" src="' + esc(c.src) + '"' + attr('alt', c.alt || '') +
        ' style="left:' + c.x + '%;top:' + c.y + '%;width:' + c.w + '%;--r:' + (c.r || 0) + 'deg;--d:' + (c.delay != null ? c.delay : i * 140 + 350) + 'ms' +
        (c.bg ? ';--card-bg:' + esc(c.bg) : '') + '">';
    }).join('');
    /* notes: sticky notes written as text (not images), floating over the panel like the cards.
       [{ marker, label, text, x, y, w, r }], positions and widths in % of the panel */
    var notes = (st.notes || []).map(function (n, i) {
      return '<div class="st-note" style="left:' + n.x + '%;top:' + n.y + '%;width:' + n.w + '%;--r:' + (n.r || 0) + 'deg;--d:' + (n.delay != null ? n.delay : i * 140 + 350) + 'ms">' +
        (n.marker ? '<span class="label">' + txt(n.marker) + '</span>' : '') +
        '<span class="st-note-title">' + txt(n.label) + '</span>' +
        (n.text ? '<span class="st-note-text">' + txt(n.text) + '</span>' : '') + '</div>';
    }).join('');
    cards += notes;
    return '<div class="st-side">' + head(s, true) + '<div class="body-3 st-body">' + paras(s.body) + '</div>' +
        (s.caption ? '<p class="caption note">' + txt(s.caption) + '</p>' : '') + '</div>' +
      '<div class="st-panel' + (st.stroke ? ' has-stroke' : '') + '" style="--panel:' + esc(st.bg || 'var(--atlas-panel)') + '"' +
        attr('data-full', st.full || sh.src || '') + attr('data-alt', s.caption || sh.alt || '') + '>' +
        (sh.src ? '<img class="st-shot" src="' + esc(sh.src) + '"' + attr('alt', sh.alt || '') +
          ' style="left:' + (sh.x || 0) + '%;top:' + (sh.y || 0) + '%;width:' + (sh.w || 100) + '%">' +
          '<span class="st-dim" style="opacity:' + (sh.dim || 0) + '"></span>' : '') +
        /* type: an empty line with a blinking cursor over the screenshot, then the text gets typed,
           e.g. the / that opens the insert menu. { x, y, w, h, text, delay } in % of the panel and ms */
        /* mask: hides part of the screenshot (e.g. a menu that is baked in) until the card replaces it */
        (st.mask ? '<span class="st-mask" style="left:' + st.mask.x + '%;top:' + st.mask.y + '%;width:' + st.mask.w + '%;height:' + st.mask.h + '%;--mt:' + (st.mask.until || 1300) + 'ms"></span>' : '') +
        (st.type ? '<span class="st-type" style="left:' + st.type.x + '%;top:' + st.type.y + '%;width:' + st.type.w + '%;height:' + st.type.h + '%">' +
          (st.type.text || '').split('').map(function (ch, k) { return '<b style="--td:' + ((st.type.delay || 900) + k * 120) + 'ms">' + esc(ch) + '</b>'; }).join('') + '<i></i>' +
          /* hint: the light grey placeholder the editor shows after the slash ("Insert") */
          (st.type.hint ? '<b class="hint" style="--td:' + ((st.type.delay || 900) + ((st.type.text || '').length - 1) * 120) + 'ms">' + esc(st.type.hint) + '</b>' : '') + '</span>' : '') +
        cards + '</div>';
  };

  T.process = function (s) {
    var steps = s.steps || [];
    var hl = s.highlight;
    var items = steps.map(function (st, i) {
      var on = hl != null && (Array.isArray(hl) ? hl.indexOf(i + 1) !== -1 : hl === i + 1);
      return '<li class="step card' + (on ? ' is-highlight' : '') + '">' +
        '<span class="label">' + txt(st.marker != null ? st.marker : 'Step ' + (i + 1)) + '</span>' +
        '<span class="header-3">' + txt(st.label) + '</span>' +
        stepMeta(st) +
        (st.text ? '<span class="text body-3">' + txt(st.text) + '</span>' : '') + '</li>';
    }).join('');
    return '<div>' + head(s) + (s.intro ? '<div class="intro body-3">' + paras(s.intro) + '</div>' : '') + '</div>' +
      '<ol class="steps" style="--n:' + steps.length + '">' + items + '</ol>';
  };

  T.metrics = function (s) {
    var list = s.items || [];
    var cols = s.columns || (list.length === 4 ? 2 : Math.min(3, list.length));
    var items = list.map(function (m) {
      return '<div class="card"><span class="label">' + txt(m.label) + '</span><span class="value">' + txt(m.value) + '</span></div>';
    }).join('');
    var st = s.statement
      ? '<div class="card statement-card"><span class="label">' + txt(s.statement.label) + '</span><p class="text">' + txt(s.statement.text) + '</p></div>'
      : '';
    return head(s) + '<div class="grid' + (s.compact ? ' is-compact' : '') + '" style="--cols:' + cols + '">' + items + '</div>' + st +
      (s.footnote ? '<p class="caption footnote note">' + txt(s.footnote) + '</p>' : '');
  };

  T.grid = function (s) {
    var items = s.items || [];
    var cols = s.columns || (items.length <= 4 ? 2 : items.length <= 6 ? 3 : 4);
    var tiles = items.map(function (it) {
      var m = it.media || { src: it.img || '', alt: it.title };
      /* aspect on the slide keeps every tile at that shape, e.g. '4/3' for clips */
      if (s.aspect && !m.aspect) m = Object.assign({}, m, { aspect: s.aspect });
      var tag = it.href ? 'a' : 'div';
      var href = it.href ? ' href="' + esc(it.href) + '" target="_blank" rel="noopener"' : '';
      return '<' + tag + ' class="tile"' + href + '>' + media(m) +
        '<span class="title body-3">' + txt(it.title) + '</span>' +
        (it.meta && s.meta !== false ? '<span class="meta note">' + txt(it.meta) + '</span>' : '') + '</' + tag + '>';
    }).join('');
    return head(s, true) + '<div class="tiles' + (s.aspect ? ' has-aspect' : '') + (s.layout === 'rows' ? ' is-rows' : '') + (s.layout === 'clips' ? ' is-clips' : '') + '" style="--cols:' + cols + '">' + tiles + '</div>';
  };

  T['case'] = function (s) {
    return '<div class="hero">' +
      /* logo replaces the small project name above the heading */
      (s.logo ? '<img class="project-logo' + (/\.svg$/i.test(s.logo) ? ' is-wordmark' : '') + '" src="' + esc(s.logo) + '" alt="' + esc(s.logoAlt || s.project || '') + '">' :
        s.project ? '<p class="project body-3">' + txt(s.project) + '</p>' : '') +
      '<h2 class="title-xl">' + txt(s.heading || s.title) + '</h2>' +
      (s.subtitle ? '<p class="body-2">' + txt(s.subtitle) + '</p>' : '') +
      pills(s.tags) + '</div>' + facts(s.facts);
  };

  T.closing = function (s) {
    return '<div class="hero"><h2 class="title-xl">' + txt(s.heading || s.title) + '</h2>' +
      (s.sub ? '<div class="body-2">' + paras(s.sub) + '</div>' : '') + '</div>' + facts(s.contact);
  };

  /* ---------- Build one slide element ---------- */
  function slideEl(s, i) {
    var type = T[s.type] ? s.type : 'statement';
    var el = document.createElement('section');
    var cls = ['slide', 't-' + type];
    if (type === 'split' && (s.media || s.live)) cls.push('has-media');
    if (type === 'split' && Array.isArray(s.media)) cls.push('has-gallery');
    if (type === 'split' && !s.media && !s.details) cls.push('is-text-only');
    if (type === 'split' && s.flip) cls.push('is-flipped');
    if (type === 'split' && isBleed(s)) cls.push('has-bleed');
    if (type === 'prototype' && s.full) cls.push('is-full');
    if (type === 'process' && s.highlight != null) cls.push('has-highlight');
    if (type === 'process' && s.sticky) cls.push('is-sticky'); /* steps as sticky notes */
    if (type === 'memeo' && s.layout) cls.push('mm-' + s.layout);
    el.className = cls.join(' ');
    el.dataset.index = i;
    el.setAttribute('role', 'group');
    el.setAttribute('aria-roledescription', 'slide');
    el.setAttribute('aria-label', (i + 1) + ' of ' + N + ': ' + (s.title || ''));
    /* The blue grain gradient sits on title and case slides unless blob: false */
    var blob = s.blob != null ? s.blob : (type === 'title' || type === 'case');
    el.innerHTML = (blob ? '<div class="blob" aria-hidden="true"></div>' : '') +
      /* tiles: the tile grid from angelowellens.eu/ai.html, drawn by js/tiles.js */
      (s.tiles && !PRINT ? '<div class="tiles" aria-hidden="true"><canvas></canvas></div>' : '') +
      /* backdrop: an image behind the slide, washed out under a white veil so the text stays readable.
         backdrop: { src, veil (0-1, default .72), focus } */
      (s.backdrop ? '<div class="backdrop" aria-hidden="true" style="background-image:url(' + s.backdrop.src + ');background-position:' + (s.backdrop.focus || 'center') + ';--veil:' + (s.backdrop.veil != null ? s.backdrop.veil : 0.72) + '"></div>' : '') +
      '<div class="inner">' + T[type](s) + '</div>';
    if (!PRINT) el.setAttribute('aria-hidden', 'true');
    return el;
  }

  /* Header line, as in the Figma deck:
     left  "label - sublabel"     right  "section - 3 / 24"
     The dash is drawn in CSS (.sep), so slide text stays free of dashes. */
  var SEP = '<span class="sep" aria-hidden="true"></span>';
  function chromeInner(s, i) {
    var left = s.label ? txt(s.label) + (s.sublabel ? SEP + txt(s.sublabel) : '') : '';
    var right = (s.section ? esc(s.section) + SEP : '') + '<span class="num"><span class="cur">' + (i + 1) + '</span> / ' + N + '</span>';
    return '<span class="left">' + left + '</span><span class="right">' + right + '</span>';
  }
  function chromeOff(s) {
    if (s.chrome != null) return !s.chrome;
    return s.type === 'title' || s.type === 'case' || s.type === 'video' || s.type === 'closing';
  }
  function footerHTML(s, i) {
    return '<div class="chrome note">' + chromeInner(s, i) + '</div>';
  }

  /* Mark media frames as missing when a file fails to load. */
  function watchMissing(root) {
    $$('video, img', root).forEach(function (m) {
      m.addEventListener('error', function () { m.parentNode.classList.add('is-missing'); });
    });
  }

  /* =========================================================================
     PRINT MODE: all slides stacked, one per page.
     ========================================================================= */
  if (PRINT) {
    document.documentElement.classList.add('print-mode');
    var deckP = document.getElementById('deck');
    SLIDES.forEach(function (s, i) {
      var f = document.createElement('div');
      f.className = 'frame';
      if (s.type === 'video' && !s.light) f.classList.add('chrome-dark');
      if (chromeOff(s)) f.classList.add('chrome-off');
      var el = slideEl(s, i);
      el.classList.add('is-active');
      f.appendChild(el);
      f.insertAdjacentHTML('beforeend', footerHTML(s, i));
      deckP.appendChild(f);
    });
    watchMissing(deckP);
    var imgs = $$('img', deckP);
    window.__deckReady = Promise.all([
      document.fonts ? document.fonts.ready : Promise.resolve()
    ].concat(imgs.map(function (img) {
      return img.complete ? Promise.resolve() : new Promise(function (r) { img.onload = img.onerror = r; });
    }))).then(function () { return { pages: SLIDES.length, todos: SLIDES.filter(hasTodo).length }; });
    return;
  }

  /* =========================================================================
     PRESENTING MODE
     ========================================================================= */
  var deck = document.getElementById('deck');
  var frame = document.createElement('div');
  frame.className = 'frame';
  frame.id = 'frame';
  deck.appendChild(frame);

  var slideEls = SLIDES.map(function (s, i) {
    var el = slideEl(s, i);
    frame.appendChild(el);
    return el;
  });
  watchMissing(frame);

  frame.insertAdjacentHTML('beforeend',
    '<div class="overlay palette" role="dialog" aria-label="Go to slide"><div class="panel">' +
      '<div class="pal-search"><svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="8.5" cy="8.5" r="5.75"/><path d="M13 13l4 4"/></svg>' +
        '<input type="text" spellcheck="false" autocomplete="off" placeholder="Go to a slide, section or command" aria-label="Search slides"><kbd>esc</kbd></div>' +
      '<ul role="listbox"></ul>' +
      '<div class="hint"><span><kbd>↑</kbd><kbd>↓</kbd> Navigate</span><span><kbd>↵</kbd> Open</span><span class="hint-r"><kbd>⌘</kbd><kbd>K</kbd> Toggle</span></div>' +
    '</div></div>' +
    '<div class="overlay help" role="dialog" aria-label="Keyboard shortcuts"><div class="panel"><h2 class="header-3">Keyboard shortcuts</h2><dl class="body-3">' +
      '<dt><kbd>→</kbd> <kbd>Space</kbd></dt><dd>Next slide</dd>' +
      '<dt><kbd>⌘K</kbd> <kbd>Ctrl K</kbd></dt><dd>Go to slide or section</dd>' +
      '<dt><kbd>←</kbd> <kbd>⇧ Space</kbd></dt><dd>Previous slide</dd>' +
      '<dt><kbd>P</kbd></dt><dd>Presenter window</dd>' +
      '<dt><kbd>Home</kbd> <kbd>End</kbd></dt><dd>First or last slide</dd>' +
      '<dt><kbd>N</kbd></dt><dd>Notes on this screen</dd>' +
      '<dt><kbd>1</kbd> <kbd>2</kbd> …</dt><dd>Type a number to jump</dd>' +
      '<dt><kbd>L</kbd></dt><dd>Prototype: live or recording</dd>' +
      '<dt><kbd>T</kbd></dt><dd>Light or dark</dd>' +
      '<dt><kbd>B</kbd></dt><dd>Blank screen</dd>' +
      '<dt><kbd>F</kbd></dt><dd>Full screen</dd>' +
      '<dt><kbd>⌥</kbd> + drag</dt><dd>Draw on the slide, fades after a few seconds</dd>' +
      '<dt><kbd>C</kbd></dt><dd>Comment mode</dd>' +
      '<dt><kbd>?</kbd></dt><dd>This list</dd>' +
    '</dl></div></div>' +
    '<div class="overlay notes" aria-hidden="true"><div class="panel"><div class="text body-3"></div><div class="side note"></div></div></div>' +
    '<div class="overlay blank" aria-hidden="true"></div>' +
    '<div class="toast" role="status"></div>');

  /* The header line lives outside the slide, pinned to the top of the browser window */
  deck.insertAdjacentHTML('beforeend', '<div class="chrome chrome-top note" aria-hidden="true"></div>');
  var chrome = $('.chrome-top', deck);

  /* ---------- Expand button and full screen image, as on angelowellens.eu ----------
     Images on compare and split slides get the button. zoom: true on any media adds it,
     zoom: false removes it. Click, Esc or an arrow key closes the view. */
  deck.insertAdjacentHTML('beforeend', '<div class="lightbox" aria-hidden="true"><img alt=""></div>');
  var lightbox = $('.lightbox', deck);
  var EXPAND_ICON = '<svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M6 2H2v4M10 2h4v4M6 14H2v-4M10 14h4v-4" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  if (!PRINT) {
    /* Every image gets it (not videos, not the drag slider). zoom: false on a media removes it. */
    $$('.st-panel[data-full]', frame).forEach(function (m) {
      m.insertAdjacentHTML('beforeend', '<button type="button" class="expand-btn" aria-label="Expand image">' + EXPAND_ICON + '</button>');
    });
    $$('.media', frame).forEach(function (m) {
      if (m.classList.contains('no-zoom') || m.closest('.slider') || !m.querySelector(':scope > img')) return;
      m.insertAdjacentHTML('beforeend', '<button type="button" class="expand-btn" aria-label="Expand image">' + EXPAND_ICON + '</button>');
    });
  }
  function openLightbox(img) {
    if (!img) return;
    var li = $('img', lightbox);
    li.src = img.currentSrc || img.src || img.getAttribute('data-src');
    li.alt = img.alt || '';
    lightbox.classList.add('is-open');
    lightbox.setAttribute('aria-hidden', 'false');
  }
  function closeLightbox() {
    lightbox.classList.remove('is-open');
    lightbox.setAttribute('aria-hidden', 'true');
  }
  function lightboxOpen() { return lightbox.classList.contains('is-open'); }
  /* The button or the image itself opens it, as on the portfolio */
  frame.addEventListener('click', function (e) {
    if (!e.target.closest) return;
    var btn = e.target.closest('.expand-btn');
    var m = btn ? btn.parentNode : e.target.closest('.media, .st-panel');
    if (!m || !m.querySelector(':scope > .expand-btn')) return;
    e.preventDefault();
    e.stopPropagation();
    /* a stage panel opens its full original image, not the cropped pieces */
    openLightbox(m.classList.contains('st-panel') ? { src: m.getAttribute('data-full'), alt: m.getAttribute('data-alt') } : $(':scope > img', m));
  });
  lightbox.addEventListener('click', function (e) { e.stopPropagation(); closeLightbox(); });
  var toastEl = $('.toast', frame);
  var ov = {
    palette: $('.palette', frame),
    help: $('.help', frame),
    notes: $('.notes', frame),
    blank: $('.blank', frame)
  };

  var cur = -1;
  var talkStart = null;
  var presenter = null;

  /* ---------- Toast ---------- */
  var toastTimer;
  function toast(msg, ms) {
    toastEl.textContent = msg;
    toastEl.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('is-on'); }, ms || 1600);
  }

  /* ---------- Media policy ----------
     Current and next slide load their media. The current slide plays.
     Everything else pauses. Far-away videos release their source. */
  function updateMedia() {
    slideEls.forEach(function (el, i) {
      var d = i - cur;
      var near = d === 0 || d === 1;
      var warm = d >= -1 && d <= 2;

      $$('img[data-src]', el).forEach(function (img) {
        if (warm && !img.getAttribute('src')) img.src = img.dataset.src;
      });

      $$('video[data-src]', el).forEach(function (v) {
        var hiddenLayer = v.closest('.t-prototype') && el.dataset.mode === 'live';
        if (near && !v.getAttribute('src')) {
          v.preload = 'auto';
          v.src = v.dataset.src;
        }
        if (d === 0 && !hiddenLayer) {
          var p = v.play();
          if (p && p.catch) p.catch(function () {});
        } else if (!v.paused) {
          v.pause();
        }
        if (Math.abs(d) > 3 && v.getAttribute('src')) {
          v.removeAttribute('src');
          v.preload = 'none';
          v.load();
        }
      });

      if (el.classList.contains('t-prototype') && near) loadPrototype(el);
    });
  }

  /* ---------- Live prototype ---------- */
  function setProtoMode(el, mode, quiet) {
    el.dataset.mode = mode;
    var st = $('.status', el);
    if (st) st.textContent = mode === 'live' ? 'Live' : 'Recording';
    if (!quiet) updateMedia();
  }

  function loadPrototype(el) {
    var s = SLIDES[+el.dataset.index];
    var frameEl = $('iframe', el);
    if (!el.dataset.mode) {
      var offline = isRemote(s.url) && navigator.onLine === false;
      setProtoMode(el, (s.fallbackFirst || offline || !s.url) ? 'recording' : 'live', true);
    }
    if (!frameEl || el.dataset.mode !== 'live' || frameEl.getAttribute('src')) return;
    frameEl.src = frameEl.dataset.src;
    var timer = setTimeout(function () {
      if (el.dataset.mode === 'live' && !frameEl.dataset.loaded) {
        setProtoMode(el, 'recording');
        if (+el.dataset.index === cur) toast("Prototype didn't load. Showing the recording.", 2600);
      }
    }, PROTO_TIMEOUT);
    frameEl.addEventListener('load', function () {
      frameEl.dataset.loaded = '1';
      clearTimeout(timer);
      /* Same-origin prototypes: let Esc inside the iframe hand focus back. */
      try {
        frameEl.contentWindow.addEventListener('keydown', function (e) {
          if (e.key === 'Escape') { frameEl.blur(); window.focus(); }
        });
      } catch (e) { /* cross-origin, ignore */ }
    }, { once: true });
    fitIframe(el);
  }

  /* Optional designWidth: render the iframe at a fixed width, scaled to fit. */
  function fitIframe(el) {
    var f = $('iframe[data-design-width]', el);
    if (!f) return;
    var box = f.parentNode.getBoundingClientRect();
    var dw = +f.dataset.designWidth;
    if (!box.width || !dw) return;
    var k = box.width / dw;
    f.style.width = dw + 'px';
    f.style.height = (box.height / k) + 'px';
    f.style.transform = 'scale(' + k + ')';
  }

  /* Live strips render at their design width and scale down to fit their box */
  function fitLive(el) {
    $$('.live-embed iframe', el).forEach(function (f) {
      var w = +f.dataset.w, h = +f.dataset.h, box = f.parentNode.clientWidth;
      if (!w || !box) return;
      f.style.width = w + 'px'; f.style.height = h + 'px';
      f.style.transform = 'scale(' + (box / w) + ')';
    });
  }

  function toggleProto() {
    var el = slideEls[cur];
    if (!el.classList.contains('t-prototype')) { toast('No prototype on this slide'); return; }
    setProtoMode(el, el.dataset.mode === 'live' ? 'recording' : 'live');
    loadPrototype(el);
    toast(el.dataset.mode === 'live' ? 'Showing the live prototype' : 'Showing the recording');
  }


  /* ---------- Before / after slider (pointer only, so arrows stay with the deck) ---------- */
  $$('.t-compare .slider', frame).forEach(function (sl) {
    var dragging = false;
    function set(e) {
      var r = sl.getBoundingClientRect();
      var p = Math.max(0, Math.min(100, ((e.clientX - r.left) / r.width) * 100));
      sl.style.setProperty('--pos', p + '%');
    }
    sl.addEventListener('pointerdown', function (e) { dragging = true; sl.setPointerCapture(e.pointerId); set(e); });
    sl.addEventListener('pointermove', function (e) { if (dragging) set(e); });
    sl.addEventListener('pointerup', function () { dragging = false; });
    sl.addEventListener('pointercancel', function () { dragging = false; });
  });

  /* ---------- Navigation ---------- */
  function go(n, opts) {
    n = clamp(n);
    if (n === cur || !N) return;
    var prev = cur;
    cur = n;
    slideEls.forEach(function (el, i) {
      var on = i === n;
      el.classList.toggle('is-active', on);
      el.setAttribute('aria-hidden', on ? 'false' : 'true');
      if (on) el.removeAttribute('inert'); else el.setAttribute('inert', '');
    });

    var s = SLIDES[n];
    var el = slideEls[n];
    chrome.innerHTML = chromeInner(s, n);
    frame.classList.toggle('chrome-off', chromeOff(s));
    frame.classList.toggle('chrome-dark', s.type === 'video' && !s.light);
    chrome.classList.toggle('is-off', chromeOff(s));

    /* Restart videos on the slide we enter, unless restart:false. */
    $$('video', el).forEach(function (v) {
      if (!v.hasAttribute('data-keep-time') && prev !== -1) { try { v.currentTime = 0; } catch (e) {} }
    });

    /* tell a stepping prototype which way we came in: backwards lands on its last step */
    $$('iframe', el).forEach(function (f) {
      f.dataset.enter = n < prev ? '-1' : '1';
      try { if (f.contentWindow && typeof f.contentWindow.deckEnter === 'function') f.contentWindow.deckEnter(n < prev ? -1 : 1); } catch (e) {}
    });
    updateMedia();
    if (el.classList.contains('t-prototype')) fitIframe(el);
    fitLive(el);

    if (!opts || !opts.fromHash) history.replaceState(null, '', '#' + (n + 1));
    document.title = (s.title || 'Slide') + ' (' + (n + 1) + '/' + N + ')';
    renderNotes();
    postState();
    window.dispatchEvent(new CustomEvent('deck:slide', { detail: { index: n } }));
  }

  /* A prototype can take the arrow keys first (from a comment, the Parco version switcher): if its window has
     deckStep(dir) and that returns true, the step happened inside it and the slide stays. Page Down / Up skip it. */
  function protoStep(dir) {
    var el = slideEls[cur], f = el && el.dataset.mode === 'live' && $('iframe', el);
    try { return !!(f && f.contentWindow && typeof f.contentWindow.deckStep === 'function' && f.contentWindow.deckStep(dir)); }
    catch (e) { return false; }
  }
  function next() { if (!protoStep(1)) go(cur + 1); }
  function prev() { if (!protoStep(-1)) go(cur - 1); }

  function fromHash() {
    var m = /^#(\d+)/.exec(location.hash);
    return m ? clamp(parseInt(m[1], 10) - 1) : 0;
  }
  window.addEventListener('hashchange', function () { go(fromHash(), { fromHash: true }); });

  /* ---------- Number jump with a short buffer, so "12" works ---------- */
  var digits = '';
  var digitTimer;
  function pushDigit(d) {
    digits += d;
    clearTimeout(digitTimer);
    toast('Go to ' + digits, DIGIT_WAIT + 200);
    digitTimer = setTimeout(commitDigits, DIGIT_WAIT);
  }
  function commitDigits() {
    clearTimeout(digitTimer);
    var n = parseInt(digits, 10);
    digits = '';
    if (n >= 1) go(n - 1);
  }

  /* ---------- Overlays ---------- */
  function isOpen(name) { return ov[name].classList.contains('is-open'); }
  function setOverlay(name, on) {
    ov[name].classList.toggle('is-open', on);
    if (name === 'notes') renderNotes();
  }

  /* ---------- Command palette ---------- */
  var input = $('input', ov.palette);
  var list = $('ul', ov.palette);
  var results = [];
  var sel = 0;

  var commands = [
    { label: 'Presenter window', hint: 'P', run: function () { togglePresenter(); } },
    { label: 'Notes on this screen', hint: 'N', run: function () { setOverlay('notes', !isOpen('notes')); } },
    { label: 'Switch light or dark', hint: 'T', run: function () { toggleTheme(); } },
    { label: 'Full screen', hint: 'F', run: function () { toggleFullscreen(); } },
    { label: 'Keyboard shortcuts', hint: '?', run: function () { setOverlay('help', true); } },
    { label: 'Comment mode: pin comments for Claude', hint: 'C', run: function () { if (window.DeckComments) window.DeckComments.toggle(true); } },
    { label: 'Open print view for PDF', hint: '', run: function () { window.open(location.pathname + '?print=1', '_blank'); } },
    { label: 'Restart talk timer', hint: '', run: function () { talkStart = Date.now(); postState(); toast('Timer restarted'); } },
    { label: 'Slides with TODOs', hint: '', run: function () { input.value = 'todo'; filter(); return true; } }
  ];

  function sectionsList() {
    var seen = {};
    var out = [];
    SLIDES.forEach(function (s, i) {
      if (s.section && !seen[s.section]) { seen[s.section] = { section: s.section, index: i, count: 0 }; out.push(seen[s.section]); }
      if (s.section) seen[s.section].count++;
    });
    return out;
  }

  function filter() {
    var q = input.value.trim().toLowerCase();
    var words = q.split(/\s+/).filter(Boolean);
    var items = [];

    var wantTodo = q === 'todo' || q === 'todos';
    var slides = SLIDES.map(function (s, i) {
      return { kind: 'slide', index: i, label: s.title || ('Slide ' + (i + 1)), section: s.section || '',
        hay: ((i + 1) + ' ' + (s.title || '') + ' ' + (s.section || '') + ' ' + s.type).toLowerCase(),
        todo: hasTodo(s) };
    });

    if (!words.length) {
      items.push({ kind: 'group', label: 'Sections' });
      sectionsList().forEach(function (x) {
        items.push({ kind: 'slide', index: x.index, label: x.section, section: x.count + (x.count === 1 ? ' slide' : ' slides'), isSection: true });
      });
      items.push({ kind: 'group', label: 'Slides' });
      items = items.concat(slides);
      items.push({ kind: 'group', label: 'Commands' });
      commands.forEach(function (c) { items.push({ kind: 'cmd', cmd: c, label: c.label, section: c.hint }); });
    } else if (wantTodo) {
      items = slides.filter(function (x) { return x.todo; });
    } else {
      var num = /^\d+$/.test(q) ? parseInt(q, 10) - 1 : -1;
      var scored = slides.map(function (x) {
        if (!words.every(function (w) { return x.hay.indexOf(w) !== -1; })) return null;
        var t = x.label.toLowerCase();
        var score = x.index === num ? 100 : t.indexOf(q) === 0 ? 50 : t.indexOf(q) !== -1 ? 30 : 10;
        return { x: x, score: score };
      }).filter(Boolean).sort(function (a, b) { return b.score - a.score || a.x.index - b.x.index; })
        .map(function (r) { return r.x; });
      items = scored.concat(commands.filter(function (c) {
        return words.every(function (w) { return c.label.toLowerCase().indexOf(w) !== -1; });
      }).map(function (c) { return { kind: 'cmd', cmd: c, label: c.label, section: c.hint }; }));
    }

    results = items;
    var first = items.findIndex(function (r) { return r.kind !== 'group'; });
    sel = first === -1 ? 0 : first;
    renderList();
  }

  function renderList() {
    if (!results.some(function (r) { return r.kind !== 'group'; })) {
      list.innerHTML = '<li class="empty">No slides match. Try a section name or a number.</li>';
      return;
    }
    list.innerHTML = results.map(function (r, i) {
      if (r.kind === 'group') return '<li class="group" role="presentation">' + esc(r.label) + '</li>';
      var n = r.kind === 'slide' ? String(r.index + 1) : '';
      var meta = r.kind === 'cmd' ? (r.section ? '<kbd>' + esc(r.section) + '</kbd>' : '') : esc(r.section || '');
      var cls = (r.kind === 'cmd' ? 'is-cmd' : r.isSection ? 'is-section' : '') + (i === sel ? ' is-selected' : '');
      return '<li role="option" data-i="' + i + '" class="' + cls + '"' + (i === sel ? ' aria-selected="true"' : '') + '>' +
        '<span class="n">' + (r.kind === 'cmd' ? '<i></i>' : n) + '</span><span class="l">' + esc(r.label) + '</span><span class="s">' + meta + '</span><kbd class="go">↵</kbd></li>';
    }).join('');
    var on = $('.is-selected', list);
    if (on) on.scrollIntoView({ block: 'nearest' });
  }

  function moveSel(d) {
    var i = sel;
    do { i += d; } while (results[i] && results[i].kind === 'group');
    if (results[i]) { sel = i; renderList(); }
  }

  function runSel() {
    var r = results[sel];
    if (!r || r.kind === 'group') return;
    if (r.kind === 'slide') { closePalette(); go(r.index); return; }
    var keepOpen = r.cmd.run();
    if (!keepOpen) closePalette();
  }

  /* callouts: hovering a point lifts its marker */
  document.addEventListener('mouseover', function (e) {
    var li = e.target.closest && e.target.closest('.co-list li');
    var slide = e.target.closest && e.target.closest('.t-callouts');
    if (!slide) return;
    var i = li ? li.getAttribute('data-i') : null;
    slide.classList.toggle('co-focus', i != null);
    $$('.co-dot, .co-list li', slide).forEach(function (el) { el.classList.toggle('is-on', el.getAttribute('data-i') === i); });
  });
  document.addEventListener('click', function (e) {
    if (e.target.closest && e.target.closest('[data-open-palette]')) { e.preventDefault(); openPalette(); }
  });
  function openPalette() {
    setOverlay('help', false);
    setOverlay('palette', true);
    input.value = '';
    filter();
    input.focus();
  }
  function closePalette() { setOverlay('palette', false); input.blur(); }

  input.addEventListener('input', filter);
  input.addEventListener('keydown', function (e) {
    e.stopPropagation();
    var mod = e.metaKey || e.ctrlKey;
    if (e.key === 'ArrowDown' || (mod && e.key === 'j')) { e.preventDefault(); moveSel(1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); moveSel(-1); }
    else if (e.key === 'Enter') { e.preventDefault(); runSel(); }
    else if (e.key === 'Escape' || (mod && (e.key === 'k' || e.key === 'K'))) { e.preventDefault(); closePalette(); }
  });
  list.addEventListener('mousemove', function (e) {
    var li = e.target.closest('li[data-i]');
    if (li && +li.dataset.i !== sel) { sel = +li.dataset.i; renderList(); }
  });
  list.addEventListener('click', function (e) {
    var li = e.target.closest('li[data-i]');
    if (li) { sel = +li.dataset.i; runSel(); }
  });
  ov.palette.addEventListener('pointerdown', function (e) { if (e.target === ov.palette) closePalette(); });
  ov.help.addEventListener('pointerdown', function (e) { if (e.target === ov.help) setOverlay('help', false); });

  /* ---------- Notes overlay ---------- */
  function renderNotes() {
    if (!isOpen('notes') || cur < 0) return;
    var s = SLIDES[cur];
    var nx = SLIDES[cur + 1];
    $('.text', ov.notes).innerHTML = s.notes ? txt(s.notes) : '<span style="color:var(--ink-3)">No notes for this slide.</span>';
    $('.side', ov.notes).innerHTML =
      '<span>Slide <strong>' + (cur + 1) + '</strong> of ' + N + '</span>' +
      '<span>Next: <strong>' + esc(nx ? nx.title : 'End') + '</strong></span>' +
      '<span>Press N to hide</span>';
  }

  /* ---------- Presenter window (postMessage, works on file:// too) ---------- */
  function togglePresenter() {
    if (presenter && !presenter.closed) { presenter.close(); presenter = null; return; }
    if (!talkStart) talkStart = Date.now();
    presenter = window.open('presenter.html', 'deck-presenter', 'width=1180,height=760');
    if (!presenter) {
      setOverlay('notes', true);
      toast('The browser blocked the window. Showing notes here instead.', 2800);
    }
  }

  function postState() {
    if (!presenter || presenter.closed) return;
    presenter.postMessage({
      deck: 1,
      type: 'state',
      index: cur,
      total: N,
      talkStart: talkStart,
      slides: SLIDES.map(function (s) {
        return { title: s.title || '', section: s.section || '', notes: s.notes || '', minutes: s.minutes || 0, type: s.type };
      })
    }, '*');
  }

  window.addEventListener('message', function (e) {
    if (!presenter || e.source !== presenter) return;
    var d = e.data || {};
    if (d.deck !== 1) return;
    if (d.type === 'hello') postState();
    else if (d.type === 'next') next();
    else if (d.type === 'prev') prev();
    else if (d.type === 'go') go(+d.index);
    else if (d.type === 'reset') { talkStart = Date.now(); postState(); }
  });
  window.addEventListener('beforeunload', function () { if (presenter && !presenter.closed) presenter.close(); });

  /* ---------- Theme and full screen ---------- */
  function toggleTheme() {
    var t = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', t);
    store.set('deck-theme', t);
    toast(t === 'dark' ? 'Dark' : 'Light');
  }
  function toggleFullscreen() {
    if (document.fullscreenElement) document.exitFullscreen();
    else if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(function () {});
  }

  /* ---------- Keyboard ---------- */
  window.addEventListener('keydown', function (e) {
    var k = e.key;
    var mod = e.metaKey || e.ctrlKey;

    if (mod && (k === 'k' || k === 'K')) {
      e.preventDefault();
      if (isOpen('palette')) closePalette(); else openPalette();
      return;
    }
    if (isOpen('palette')) return;
    if (lightboxOpen()) {
      if (k === 'Escape' || k.indexOf('Arrow') === 0 || k === ' ') { e.preventDefault(); closeLightbox(); }
      return;
    }
    if (e.target && e.target.closest && e.target.closest('input, textarea, select, [contenteditable="true"]')) return;
    if (mod || e.altKey) return;

    if (k === 'Escape') {
      if (digits) { digits = ''; clearTimeout(digitTimer); return; }
      ['help', 'blank', 'notes'].forEach(function (n) { setOverlay(n, false); });
      return;
    }
    if (isOpen('help') && k !== '?') { setOverlay('help', false); }
    if (isOpen('blank') && k !== 'b' && k !== 'B' && k !== '.') { setOverlay('blank', false); return; }

    if (/^[0-9]$/.test(k)) { e.preventDefault(); pushDigit(k); return; }
    if (k === 'Enter' && digits) { e.preventDefault(); commitDigits(); return; }

    switch (k) {
      case 'ArrowRight': case 'ArrowDown':
        e.preventDefault(); next(); break;
      case 'ArrowLeft': case 'ArrowUp':
        e.preventDefault(); prev(); break;
      case 'PageDown': e.preventDefault(); go(cur + 1); break;
      case 'PageUp': e.preventDefault(); go(cur - 1); break;
      case ' ':
        e.preventDefault(); if (e.shiftKey) prev(); else next(); break;
      case 'Home': e.preventDefault(); go(0); break;
      case 'End': e.preventDefault(); go(N - 1); break;
      case '?': e.preventDefault(); setOverlay('help', !isOpen('help')); break;
      case 'p': case 'P': togglePresenter(); break;
      case 'n': case 'N': setOverlay('notes', !isOpen('notes')); break;
      case 't': case 'T': toggleTheme(); break;
      case 'f': case 'F': toggleFullscreen(); break;
      case 'l': case 'L': toggleProto(); break;
      case 'b': case 'B': case '.': setOverlay('blank', !isOpen('blank')); break;
    }
  });

  window.addEventListener('resize', function () {
    if (cur >= 0 && slideEls[cur].classList.contains('t-prototype')) fitIframe(slideEls[cur]);
    if (cur >= 0) fitLive(slideEls[cur]);
    bleedInset();
  });

  /* A bleeding image keeps the same small gap on top, bottom and right.
     When the window is taller than 16:9 the slide already has a band above and below it,
     so the image runs to the slide edges and gets that band as its right gap.
     On an exact 16:9 window there is no band, so it gets 12px on all three sides. */
  function bleedInset() {
    var r = frame.getBoundingClientRect();
    var band = Math.max(0, (window.innerHeight - r.height) / 2);
    var y = band >= 6 ? 0 : 12;
    var x = band >= 6 ? band : 12;
    frame.style.setProperty('--bleed-y', y + 'px');
    frame.style.setProperty('--bleed-x', x + 'px');
    /* The bands around the slide, so a full page prototype can fill the whole window */
    frame.style.setProperty('--band-y', band + 'px');
    frame.style.setProperty('--band-x', Math.max(0, (window.innerWidth - r.width) / 2) + 'px');
  }
  bleedInset();

  /* ---------- Pen: hold Option (Alt) and drag to draw on any slide ----------
     Works over live prototypes too: the key is picked up inside same-origin iframes.
     Each stroke stays for a moment, then fades out. */
  var pen = null;
  if (!PRINT) (function () {
    var cv = document.createElement('canvas');
    cv.className = 'pen-layer';
    cv.setAttribute('aria-hidden', 'true');
    deck.appendChild(cv);
    var ctx = cv.getContext('2d');
    var strokes = [], current = null, held = false, raf = 0;
    var HOLD = 2200, FADE = 700;

    function size() {
      var d = window.devicePixelRatio || 1;
      cv.width = Math.round(innerWidth * d); cv.height = Math.round(innerHeight * d);
      ctx.setTransform(d, 0, 0, d, 0, 0);
      draw();
    }
    function set(on) {
      held = on;
      cv.classList.toggle('is-on', held || !!current);
    }
    function draw() {
      var now = performance.now();
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      strokes = strokes.filter(function (st) { return st === current || now - st.end < HOLD + FADE; });
      strokes.forEach(function (st) {
        var age = st === current ? 0 : now - st.end;
        var a = age < HOLD ? 1 : Math.max(0, 1 - (age - HOLD) / FADE);
        if (!a || st.pts.length < 1) return;
        ctx.globalAlpha = a;
        ctx.strokeStyle = '#ff3b30';
        ctx.lineWidth = 5;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.shadowColor = 'rgba(0,0,0,0.25)';
        ctx.shadowBlur = 4;
        ctx.beginPath();
        ctx.moveTo(st.pts[0][0], st.pts[0][1]);
        for (var i = 1; i < st.pts.length; i++) ctx.lineTo(st.pts[i][0], st.pts[i][1]);
        if (st.pts.length === 1) ctx.lineTo(st.pts[0][0] + 0.1, st.pts[0][1]);
        ctx.stroke();
      });
      ctx.globalAlpha = 1;
      raf = strokes.length ? requestAnimationFrame(draw) : 0;
    }
    function kick() { if (!raf) raf = requestAnimationFrame(draw); }

    cv.addEventListener('pointerdown', function (e) {
      if (!held) return;
      e.preventDefault();
      cv.setPointerCapture(e.pointerId);
      current = { pts: [[e.clientX, e.clientY]], end: 0 };
      strokes.push(current);
      kick();
    });
    cv.addEventListener('pointermove', function (e) {
      if (!current) return;
      current.pts.push([e.clientX, e.clientY]);
      kick();
    });
    function finish() {
      if (!current) return;
      current.end = performance.now();
      current = null;
      set(held);
      kick();
    }
    cv.addEventListener('pointerup', finish);
    cv.addEventListener('pointercancel', finish);

    /* Option can be pressed while focus is inside a prototype, so listen in every
       same-origin window: this one, the prototype, and the app frame inside it. */
    function onKey(e) { if (e.key === 'Alt' || e.altKey !== held) set(e.altKey); }
    /* Inside a prototype the slide keys still work: Page Down / Page Up always,
       and the left and right arrows unless the prototype used them itself. */
    function slideKeys(e) {
      if (!e.isTrusted || e.metaKey || e.ctrlKey || e.altKey) return;  /* a prototype's own synthetic keys (Atlas toApp) must not loop back */
      var k = e.key, dir = 0;
      if (k === 'PageDown') dir = 1;
      else if (k === 'PageUp') dir = -1;
      else if (k === 'ArrowRight' || k === 'ArrowLeft') {
        var t = e.target, tag = t && t.tagName;
        if (e.defaultPrevented || tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (t && t.isContentEditable)) return;
        dir = k === 'ArrowRight' ? 1 : -1;
      }
      if (!dir) return;
      e.preventDefault();
      try { var a = e.view && e.view.document.activeElement; if (a && a.blur) a.blur(); } catch (err) {}
      if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
      window.focus();
      if (k === 'PageDown' || k === 'PageUp') go(cur + dir); else if (dir > 0) next(); else prev();
    }
    function hookWin(w) {
      try {
        if (!w || w.__penHooked) return;
        w.__penHooked = true;
        w.addEventListener('keydown', onKey, true);
        w.addEventListener('keyup', onKey, true);
        if (w !== window) w.addEventListener('keydown', slideKeys);
        hookFrames(w.document);
      } catch (err) { /* cross-origin: Option works once focus is back on the deck */ }
    }
    function hookFrames(doc) {
      Array.prototype.forEach.call(doc.querySelectorAll('iframe'), function (f) {
        if (!f.__penLoad) { f.__penLoad = true; f.addEventListener('load', function () { hookWin(f.contentWindow); }); }
        hookWin(f.contentWindow);
      });
    }
    hookWin(window);
    document.addEventListener('visibilitychange', function () { set(false); });
    window.addEventListener('resize', size);
    size();
    pen = { set: set };
  })();

  /* ---------- Start ---------- */
  if (!N) {
    frame.innerHTML = '<div class="slide is-active"><p class="caption">No slides yet. Add some to slides.js.</p></div>';
    return;
  }
  go(fromHash(), { fromHash: !!location.hash });
  if (!location.hash) history.replaceState(null, '', '#1');
})();
