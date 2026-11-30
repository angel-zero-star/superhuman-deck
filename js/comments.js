/* Comment mode: press C, click a spot on a slide, write what to change.
   "Submit to Claude" hands the open comments over. Claude makes the changes and replies,
   and the pin turns green.

   Needs the local server (npm run serve), which stores everything in comments.json.
   Not loaded in print mode. Pins only show while comment mode is on. */
(function () {
  'use strict';
  if (new URLSearchParams(location.search).has('print')) return;
  /* only with the local server: off on the published site (GitHub Pages) */
  if (!/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname)) return;
  var frame = document.getElementById('frame');
  if (!frame) return;

  var API = '/api/comments';
  var on = false;
  /* Current slide index. The deck has already shown its first slide by the time this runs. */
  var cur = Math.max(0, [].indexOf.call(frame.querySelectorAll(':scope > .slide'), frame.querySelector(':scope > .slide.is-active')));
  var data = { comments: [] };
  var lastJSON = '';
  var pollTimer = null;
  var editing = null;   /* { id } or { x, y, target } while the popover is open */
  var offline = false;

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /* ---------- DOM ---------- */
  frame.insertAdjacentHTML('beforeend',
    '<div class="cm-catcher" aria-hidden="true"></div>' +
    '<div class="cm-pins" aria-label="Comments on this slide"></div>' +
    '<div class="cm-pop" role="dialog" aria-label="Comment"></div>' +
    '<div class="cm-bar note" role="toolbar" aria-label="Comment mode">' +
      '<span class="cm-status">Comment mode</span>' +
      '<button type="button" class="cm-submit">Submit to Claude</button>' +
      '<button type="button" class="cm-clear" title="Remove all finished (green) pins, on every slide">Clear done</button>' +
      '<button type="button" class="cm-exit" title="Exit comment mode (C or Esc)">Done</button>' +
    '</div>');
  var catcher = frame.querySelector('.cm-catcher');
  var pinsEl = frame.querySelector('.cm-pins');
  var pop = frame.querySelector('.cm-pop');
  var bar = frame.querySelector('.cm-bar');
  var statusEl = bar.querySelector('.cm-status');
  var submitBtn = bar.querySelector('.cm-submit');
  var clearBtn = bar.querySelector('.cm-clear');

  /* ---------- Server ---------- */
  function request(body) {
    return fetch(API, body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : { cache: 'no-store' })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (d) { offline = false; setData(d); return d; })
      .catch(function (e) { offline = true; renderBar(); throw e; });
  }
  function setData(d) {
    var j = JSON.stringify(d);
    if (j === lastJSON) return;
    lastJSON = j;
    data = d || { comments: [] };
    render();
  }

  /* ---------- Geometry: everything in Figma pixels (1920 x 1080) ---------- */
  function toFigma(e) {
    var r = frame.getBoundingClientRect();
    return { x: (e.clientX - r.left) / r.width * 1920, y: (e.clientY - r.top) / r.height * 1080 };
  }

  /* What is under the click, in words, so the comment has context.
     Skips wrappers that cover most of the slide, so a click on the background gradient
     says "div.blob" rather than the whole slide's text. */
  function describe(e) {
    var slide = frame.querySelector('.slide.is-active');
    var fr = frame.getBoundingClientRect();
    var big = fr.width * fr.height * 0.45;
    var els = document.elementsFromPoint(e.clientX, e.clientY);
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (el === slide || !slide.contains(el)) continue;
      var media = el.closest('img, video, iframe');
      if (media) return media.tagName.toLowerCase() + ' ' + (media.getAttribute('data-src') || media.getAttribute('src') || media.getAttribute('poster') || '');
      var r = el.getBoundingClientRect();
      var cls = (el.className && typeof el.className === 'string') ? '.' + el.className.trim().split(/\s+/).join('.') : '';
      if (r.width * r.height > big && !el.matches('.blob')) continue;
      var t = (el.innerText || '').replace(/\s+/g, ' ').trim();
      if (!t) return el.tagName.toLowerCase() + cls + (el.matches('.blob') ? ' (background gradient)' : '');
      return el.tagName.toLowerCase() + cls + ' "' + (t.length > 120 ? t.slice(0, 117) + '...' : t) + '"';
    }
    return 'empty space';
  }

  /* ---------- Render ---------- */
  function slideComments() {
    return data.comments.filter(function (c) { return c.slide === cur + 1; });
  }
  function pos(el, x, y) {
    el.style.left = 'calc(' + x + ' * var(--px))';
    el.style.top = 'calc(' + y + ' * var(--px))';
  }
  function render() {
    pinsEl.innerHTML = slideComments().map(function (c) {
      return '<button type="button" class="cm-pin is-' + c.status + '" data-id="' + c.id + '" title="' + esc(c.text) + '" style="left:calc(' + c.x + ' * var(--px));top:calc(' + c.y + ' * var(--px))">' + c.n + '</button>';
    }).join('');
    if (editing && editing.id && !document.activeElement.closest('.cm-pop')) openPop(editing.id);
    renderBar();
  }
  function renderBar() {
    if (offline) {
      statusEl.textContent = 'Not saving. Open the deck with npm run serve (localhost:5194)';
      submitBtn.disabled = true;
      clearBtn.disabled = true;
      return;
    }
    var all = data.comments;
    var open = all.filter(function (c) { return c.status === 'open'; }).length;
    var sent = all.filter(function (c) { return c.status === 'submitted'; }).length;
    var done = all.filter(function (c) { return c.status === 'done'; }).length;
    var parts = [];
    parts.push(open ? open + ' to submit' : 'Click anywhere to comment');
    if (sent) parts.push(sent + ' with Claude');
    if (done) parts.push(done + ' done');
    statusEl.textContent = parts.join(', ');
    submitBtn.disabled = !open;
    clearBtn.disabled = !done;
  }

  /* ---------- Popover ---------- */
  function placePop(x, y) {
    var left = x + 28, top = y - 24;
    if (left > 1920 - 560) left = x - 28 - 520;
    top = Math.max(40, Math.min(top, 1080 - 360));
    pos(pop, left, top);
  }
  function openNew(x, y, target) {
    editing = { x: x, y: y, target: target };
    placePop(x, y);
    pop.innerHTML =
      '<div class="cm-target note">' + esc(target) + '</div>' +
      '<textarea class="body-3" rows="3" placeholder="What should change here?"></textarea>' +
      '<div class="cm-actions note"><span>Enter to save, Shift Enter for a new line</span><button type="button" class="cm-save">Save</button></div>';
    pinsEl.insertAdjacentHTML('beforeend', '<span class="cm-pin is-draft" style="left:calc(' + x + ' * var(--px));top:calc(' + y + ' * var(--px))">+</span>');
    pop.classList.add('is-on');
    pop.querySelector('textarea').focus();
  }
  function openPop(id) {
    var c = data.comments.find(function (x) { return x.id === id; });
    if (!c) { closePop(); return; }
    editing = { id: id };
    placePop(c.x, c.y);
    var label = { open: 'Not submitted yet', submitted: 'With Claude', done: 'Done' }[c.status] || c.status;
    pop.innerHTML =
      '<div class="cm-head note"><strong>#' + c.n + '</strong><span class="cm-state is-' + c.status + '">' + label + '</span></div>' +
      (c.status === 'open'
        ? '<textarea class="body-3" rows="3">' + esc(c.text) + '</textarea>'
        : '<p class="cm-text body-3">' + esc(c.text) + '</p>') +
      (c.reply ? '<div class="cm-reply note"><strong>Claude</strong> ' + esc(c.reply) + '</div>' : '') +
      '<div class="cm-actions note">' +
        '<button type="button" class="cm-delete">' + (c.status === 'done' ? 'Clear' : 'Delete') + '</button>' +
        (c.status === 'done' ? '<button type="button" class="cm-reopen">Not right, reopen</button>' : '') +
        (c.status === 'open' ? '<button type="button" class="cm-save">Save</button>' : '') +
      '</div>';
    pop.classList.add('is-on');
  }
  function closePop() {
    editing = null;
    pop.classList.remove('is-on');
    pop.innerHTML = '';
    var draft = pinsEl.querySelector('.is-draft');
    if (draft) draft.remove();
  }
  function save() {
    var ta = pop.querySelector('textarea');
    var text = ta ? ta.value.trim() : '';
    if (!editing) return;
    if (editing.id) {
      var id = editing.id;
      closePop();
      if (text) request({ op: 'update', id: id, text: text });
      return;
    }
    if (!text) { closePop(); return; }
    var s = (window.SLIDES || []).filter(function (x) { return !x.hidden; })[cur] || {};  /* slide numbers skip hidden slides */
    var body = { op: 'add', slide: cur + 1, slideTitle: s.title || s.heading || '', x: editing.x, y: editing.y, target: editing.target, text: text };
    closePop();
    request(body).catch(function () {});
  }

  /* ---------- Events ---------- */
  catcher.addEventListener('click', function (e) {
    if (editing) { save(); return; }
    var p = toFigma(e);
    catcher.style.pointerEvents = 'none';          /* look through the catcher */
    var target = describe(e);
    catcher.style.pointerEvents = '';
    openNew(Math.round(p.x), Math.round(p.y), target);
  });
  pinsEl.addEventListener('click', function (e) {
    var pin = e.target.closest('.cm-pin[data-id]');
    if (!pin) return;
    if (editing && editing.id === pin.dataset.id) closePop(); else openPop(pin.dataset.id);
  });
  pop.addEventListener('click', function (e) {
    var id = editing && editing.id;
    if (e.target.closest('.cm-save')) save();
    else if (e.target.closest('.cm-delete') && id) { closePop(); request({ op: 'delete', id: id }); }
    else if (e.target.closest('.cm-reopen') && id) { request({ op: 'update', id: id, status: 'open' }).then(function () { openPop(id); }); }
  });
  pop.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); save(); }
    else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closePop(); }
  });
  submitBtn.addEventListener('click', function () {
    request({ op: 'submit' }).then(function () { statusEl.textContent = 'Sent. Claude is on it.'; setTimeout(renderBar, 2500); });
  });
  clearBtn.addEventListener('click', function () {
    closePop();
    request({ op: 'clearDone' }).catch(function () {});
  });
  bar.querySelector('.cm-exit').addEventListener('click', function () { toggle(false); });

  window.addEventListener('deck:slide', function (e) {
    cur = e.detail.index;
    closePop();
    render();
  });

  window.addEventListener('keydown', function (e) {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.target && e.target.closest && e.target.closest('input, textarea, select, [contenteditable="true"]')) return;
    if (e.key === 'c' || e.key === 'C') { e.preventDefault(); toggle(); }
    else if (e.key === 'Escape' && on) { if (editing) closePop(); else toggle(false); }
  });

  function toggle(force) {
    on = force == null ? !on : force;
    frame.classList.toggle('is-commenting', on);
    closePop();
    clearInterval(pollTimer);
    if (on) {
      request().catch(function () {});
      pollTimer = setInterval(function () { if (!editing || editing.id) request().catch(function () {}); }, 2500);
    }
  }
  window.DeckComments = { toggle: toggle };
})();
