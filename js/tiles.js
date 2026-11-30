/* Tile grid behind a slide (from a comment): the hero animation from angelowellens.eu/ai.html,
   ported from initTilesHero / runTilesHero in the portfolio's js/angelo.js.

   An isometric grid of cubes. A ripple spreads through it now and then, and the cubes under the
   pointer rise. Their sides show a slow colour flow. Put `tiles: true` on a slide to use it.

   Dark by default, to match the inverted section covers. In the dark deck (T) the covers turn
   light, and so does the grid. Three.js r128 is vendored in js/vendor and only loaded when a
   tiles slide is opened. It only animates while its slide is showing. Skipped in print mode;
   with reduced motion it draws one still frame. */
(function () {
  'use strict';
  if (new URLSearchParams(location.search).has('print')) return;
  var probe = document.createElement('canvas');
  if (!(probe.getContext('webgl') || probe.getContext('experimental-webgl'))) return;

  var reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var waiting = null;
  function loadThree(cb) {
    if (window.THREE) return cb();
    if (waiting) return waiting.push(cb);
    waiting = [cb];
    var s = document.createElement('script');
    s.src = 'js/vendor/three-r128.min.js';
    s.onload = function () { var q = waiting; waiting = null; q.forEach(function (f) { f(); }); };
    document.head.appendChild(s);
  }
  /* covers are dark in the light deck and light in the dark deck */
  function wantDark() { return document.documentElement.getAttribute('data-theme') === 'dark' ? 0 : 1; }

  function run(canvas) {
    var THREE = window.THREE;
    var renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    var scene = new THREE.Scene();

    var SIZE = 1, H = 1.5;
    var geo = new THREE.BoxGeometry(SIZE, H, SIZE);
    geo.translate(0, -H / 2, 0);

    var mat = new THREE.ShaderMaterial({
      uniforms: { uDark: { value: wantDark() }, uTime: { value: 0 }, uHalf: { value: new THREE.Vector3(SIZE / 2, H / 2, SIZE / 2) } },
      extensions: { derivatives: true },
      vertexShader: [
        'attribute float aLift;',
        'varying vec3 vN; varying vec3 vW; varying float vLift; varying float vLocalY; varying vec3 vP;',
        'void main(){',
        '  vP = position;',
        '  vec4 w = modelMatrix * instanceMatrix * vec4(position, 1.0);',
        '  vN = normalize(mat3(modelMatrix) * mat3(instanceMatrix) * normal);',
        '  vW = w.xyz; vLift = aLift; vLocalY = position.y;',
        '  gl_Position = projectionMatrix * viewMatrix * w;',
        '}'
      ].join('\n'),
      fragmentShader: [
        'uniform float uDark; uniform float uTime; uniform vec3 uHalf;',
        'varying vec3 vN; varying vec3 vW; varying float vLift; varying float vLocalY; varying vec3 vP;',
        'vec3 pal(float t){',
        '  vec3 c0 = vec3(0.47,0.20,1.00);',
        '  vec3 c1 = vec3(0.10,0.30,1.00);',
        '  vec3 c2 = vec3(0.00,0.78,1.00);',
        '  vec3 c3 = vec3(1.00,0.20,0.62);',
        '  vec3 c4 = vec3(1.00,0.42,0.08);',
        '  t = fract(t) * 5.0; float f = smoothstep(0.0, 1.0, fract(t));',
        '  if (t < 1.0) return mix(c0, c1, f);',
        '  if (t < 2.0) return mix(c1, c2, f);',
        '  if (t < 3.0) return mix(c2, c3, f);',
        '  if (t < 4.0) return mix(c3, c4, f);',
        '  return mix(c4, c0, f);',
        '}',
        'float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }',
        'float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);',
        '  return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y); }',
        'void main(){',
        '  vec3 N = normalize(vN);',
        '  float seed = vW.x * 0.045 - vW.z * 0.03;',
        '  vec3 topL = mix(vec3(0.985,0.982,0.995), pal(seed + uTime*0.02), 0.06);',
        /* dark tops match the cover colour (#1c1c1f) so the grid melts into the slide */
        '  vec3 topD = mix(vec3(0.11,0.11,0.12), pal(seed + uTime*0.02), 0.08);',
        '  vec3 top = mix(topL, topD, uDark);',
        '  vec3 col;',
        '  if (N.y > 0.5) {',
        '    col = top;',
        '    col = mix(col, pal(seed + uTime*0.03), vLift * 0.12);',
        '  } else {',
        '    float depth = -vLocalY;',
        '    float field = (vW.x - vW.z) * 0.035 + noise(vW.xz * 0.12 + uTime * 0.05) * 0.18;',
        '    vec2 q = vec2(vW.x + vW.z, depth * 2.4);',
        '    float flow = noise(q * 0.9 + vec2(uTime * 0.25, -uTime * 0.4)) * 0.7',
        '               + noise(q * 2.2 - vec2(uTime * 0.2, uTime * 0.15)) * 0.3;',
        '    vec3 g = pal(field + depth * 0.45 + flow * 0.55 + uTime * 0.025);',
        '    float side = abs(N.x) > 0.5 ? 0.9 : 1.0;',
        '    vec3 lit = g * side;',
        '    vec3 rest = top * mix(0.82, 1.7, uDark);',
        '    float show = smoothstep(0.02, 0.25, vLift) * (1.0 - smoothstep(0.0, 0.9, depth - vLift * 1.2));',
        '    col = mix(rest, lit, clamp(show, 0.0, 1.0));',
        '    col = mix(col, top, (1.0 - smoothstep(0.0, 0.06, depth)) * 0.6);',
        '  }',
        '  vec3 e = uHalf - abs(vP - vec3(0.0, -uHalf.y, 0.0));',
        '  float m1 = min(e.x, min(e.y, e.z));',
        '  float m2 = e.x + e.y + e.z - m1 - max(e.x, max(e.y, e.z));',
        '  float px = fwidth(m2);',
        '  float edge = 1.0 - smoothstep(px * 0.35, px * 1.05, m2);',
        '  vec3 stroke = N.y > 0.5 ? mix(vec3(0.76), vec3(0.30), uDark) : mix(col, vec3(1.0), 0.65);',
        '  col = mix(col, stroke, edge * mix(0.9, 1.0, vLift));',
        '  gl_FragColor = vec4(col, 1.0);',
        '}'
      ].join('\n')
    });

    var COLS = 34, ROWS = 34, N = COLS * ROWS;
    var mesh = new THREE.InstancedMesh(geo, mat, N);
    var lift = new Float32Array(N), liftAttr = new THREE.InstancedBufferAttribute(lift, 1);
    geo.setAttribute('aLift', liftAttr);
    scene.add(mesh);
    var cur = new Float32Array(N), vel = new Float32Array(N);
    var ox = -COLS / 2 + 0.5, oz = -ROWS / 2 + 0.5;

    var camera = new THREE.OrthographicCamera(-1, 1, 1, -1, -100, 100);
    function resize() {
      var w = canvas.clientWidth, h = canvas.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      /* tiles scale with the 16:9 frame: about as big on a 1920 wide slide as on the site */
      var frame = canvas.closest('.frame');
      var tilePx = Math.max(60, (frame ? frame.clientWidth : w) / 1920 * 150);
      var half = w / tilePx / 2 * 1.2;
      camera.left = -half; camera.right = half;
      camera.top = half * h / w; camera.bottom = -half * h / w;
      camera.position.set(10, 8.165, 10);
      camera.lookAt(0, 0, 0);
      camera.updateProjectionMatrix();
    }
    addEventListener('resize', resize);
    resize();

    var ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    var hit = new THREE.Vector3(), hover = null;
    if (!reduced && matchMedia('(hover: hover)').matches) {
      addEventListener('pointermove', function (e) {
        var r = canvas.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        if (x < 0 || x > 1 || y < 0 || y > 1) { hover = null; return; }
        ndc.set(x * 2 - 1, -(y * 2 - 1));
        ray.setFromCamera(ndc, camera);
        hover = ray.ray.intersectPlane(plane, hit) ? { x: hit.x, z: hit.z } : null;
      }, { passive: true });
      document.documentElement.addEventListener('pointerleave', function () { hover = null; });
    }

    var m4 = new THREE.Matrix4();
    var dark = wantDark();
    var sh = { x: 0, z: 0 }, hs = 0;
    var drops = [], nextDrop = 0.6, LIFE = 8, PAUSE = 1.2;
    function smooth(a, b, v) { v = Math.max(0, Math.min(1, (v - a) / (b - a))); return v * v * (3 - 2 * v); }
    function ripple(x, z, t) {
      var h = 0;
      for (var i = 0; i < drops.length; i++) {
        var dr = drops[i], age = t - dr.t;
        if (age < 0) continue;
        var d = Math.hypot(x - dr.x, z - dr.z) - age * 1.8;
        var env = smooth(0, 0.8, age) * (1 - smooth(LIFE * 0.35, LIFE, age));
        h += 0.3 * env * Math.exp(-(d * d) / (2 * 0.8 * 0.8));
      }
      return h;
    }

    function step(t) {
      dark += (wantDark() - dark) * 0.08;
      mat.uniforms.uDark.value = dark;
      mat.uniforms.uTime.value = t;
      if (hover) {
        if (hs < 0.01) { sh.x = hover.x; sh.z = hover.z; }
        sh.x += (hover.x - sh.x) * 0.12; sh.z += (hover.z - sh.z) * 0.12;
      }
      hs += ((hover ? 1 : 0) - hs) * 0.06;
      if (t > nextDrop) {
        drops.push({ x: -8 + Math.random() * 8, z: -8 + Math.random() * 8, t: t });
        nextDrop = t + LIFE + PAUSE + Math.random();
      }
      drops = drops.filter(function (dr) { return t - dr.t < LIFE; });

      for (var r = 0; r < ROWS; r++) for (var c = 0; c < COLS; c++) {
        var k = r * COLS + c, x = ox + c, z = oz + r;
        var target = ripple(x, z, t);
        if (hs > 0.001) {
          var dx = x - sh.x, dz = z - sh.z;
          target += hs * 1.3 * Math.exp(-(dx * dx + dz * dz) / (2 * 0.8 * 0.8));
        }
        vel[k] += (target - cur[k]) * 0.1;
        vel[k] *= 0.76;
        cur[k] += vel[k];
        if (target === 0 && Math.abs(cur[k]) < 0.002 && Math.abs(vel[k]) < 0.002) { cur[k] = 0; vel[k] = 0; }
        lift[k] = Math.max(0, Math.min(1, cur[k] / 1.1));
        m4.makeTranslation(x, Math.max(-0.2, cur[k]), z);
        mesh.setMatrixAt(k, m4);
      }
      mesh.instanceMatrix.needsUpdate = true;
      liftAttr.needsUpdate = true;
      renderer.render(scene, camera);
    }

    if (reduced) {
      var still = function () { dark = wantDark(); step(0); };
      still();
      addEventListener('resize', still);
      new MutationObserver(still).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
      return;
    }

    /* only runs while its slide is the current one; time keeps going so a ripple is under way on arrival */
    var t0 = performance.now(), running = false;
    function active() { var s = canvas.closest('.slide'); return s && s.classList.contains('is-active'); }
    function loop(now) {
      if (!active()) { running = false; return; }
      step((now - t0) / 1000);
      requestAnimationFrame(loop);
    }
    canvas._tilesWake = function () { if (!running && active()) { running = true; resize(); requestAnimationFrame(loop); } };
    canvas._tilesWake();
  }

  function wake() {
    var c = document.querySelector('.slide.is-active > .tiles canvas');
    if (!c) return;
    if (c._tilesWake) return c._tilesWake();
    if (c.dataset.ready) return;
    c.dataset.ready = '1';
    loadThree(function () { run(c); });
  }
  addEventListener('deck:slide', function () { setTimeout(wake, 0); });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wake); else wake();
})();
