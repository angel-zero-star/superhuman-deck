/* Slide 1 blob: the user's reference image (assets/img/cover-blob-alpha.png) flowing like water.
   The pixels are only displaced, never recoloured, so the rim light and the layered blues stay as they are.
   Smooth low-frequency flow noise, no grain. Runs only while slide 1 is showing.
   Falls back to the CSS drift (css/deck.css) without WebGL, from file://, with reduced motion or in print.

   Tuning: AMP is how far the colour moves (share of the image height), SPEED how fast it flows. */
(function () {
  'use strict';
  if (new URLSearchParams(location.search).has('print')) return;
  if (location.protocol === 'file:') return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  /* motion taken from the closing slide (js/blob.js), from a comment: same colours, that liquid movement */
  var AMP = 0.12;     /* share of the image height (0.2 on the closing slide, smaller here so it stays off the name) */
  var SPEED = 0.06;   /* slow, like a jellyfish */

  var VS = 'attribute vec2 a; varying vec2 v; void main(){ v = a * 0.5 + 0.5; gl_Position = vec4(a, 0.0, 1.0); }';
  var FS = [
    'precision highp float;',
    'varying vec2 v;',
    'uniform sampler2D tex;',
    'uniform float t;',
    'uniform float amp;',
    'uniform float aspect;',  /* height / width */
    /* 2D simplex noise, Ashima Arts / Stefan Gustavson, MIT */
    'vec3 perm(vec3 x){ return mod(((x * 34.0) + 1.0) * x, 289.0); }',
    'float snoise(vec2 v2){',
    '  const vec4 C = vec4(0.211324865405187, 0.366025403784439, -0.577350269189626, 0.024390243902439);',
    '  vec2 i = floor(v2 + dot(v2, C.yy)); vec2 x0 = v2 - i + dot(i, C.xx);',
    '  vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);',
    '  vec4 x12 = x0.xyxy + C.xxzz; x12.xy -= i1; i = mod(i, 289.0);',
    '  vec3 p = perm(perm(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));',
    '  vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)), 0.0); m = m * m; m = m * m;',
    '  vec3 x = 2.0 * fract(p * C.www) - 1.0; vec3 h = abs(x) - 0.5; vec3 ox = floor(x + 0.5); vec3 a0 = x - ox;',
    '  m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);',
    '  vec3 g; g.x = a0.x * x0.x + h.x * x0.y; g.yz = a0.yz * x12.xz + h.yz * x12.yw;',
    '  return 130.0 * dot(m, g);',
    '}',
    'void main(){',
    '  vec2 uv = vec2(v.x, 1.0 - v.y);',
    '  vec2 p = vec2(uv.x / aspect, uv.y) * 0.7;',     /* height units, low frequency: big lobes, as on the closing slide */
    '  vec2 q = vec2(snoise(p + vec2(0.0, t)), snoise(p + vec2(5.2, 1.3) - t * 0.8));',
    '  vec2 r = vec2(snoise(p + 1.1 * q + vec2(1.7, 9.2) + t * 0.6), snoise(p + 1.1 * q + vec2(8.3, 2.8) - t * 0.5));',
    /* jellyfish pulse: contracts in about a third of the beat, then relaxes slowly */
    '  float ph = fract(t * 2.78);',
    '  float pulse = ph < 0.3 ? smoothstep(0.0, 0.3, ph) : 1.0 - smoothstep(0.3, 1.0, ph);',
    '  vec2 breathe = (uv - vec2(0.55, 0.45)) * 0.08 * pulse;',
    '  uv += vec2(r.x * amp * aspect, r.y * amp) + breathe;',
    /* fade out past the image edge instead of smearing the edge pixels */
    '  vec2 e = smoothstep(vec2(0.0), vec2(0.03), uv) * smoothstep(vec2(0.0), vec2(0.03), 1.0 - uv);',
    '  gl_FragColor = texture2D(tex, clamp(uv, 0.0, 1.0)) * e.x * e.y;',
    '}'
  ].join('\n');

  var made = [];  /* slide 1 and the closing slide each get their own canvas */
  var img = new Image(), b = null, raf = 0, start = performance.now();
  img.onload = function () { window.addEventListener('deck:slide', check); check(); };
  img.src = 'assets/img/cover-blob-alpha.png?v=1';

  function compile(gl, type, src) {
    var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  }

  function init(el) {
    var canvas = document.createElement('canvas');
    canvas.className = 'tb-canvas';
    var gl = canvas.getContext('webgl', { premultipliedAlpha: true, alpha: true, antialias: false });
    if (!gl) return null;
    try {
      var prog = gl.createProgram();
      gl.attachShader(prog, compile(gl, gl.VERTEX_SHADER, VS));
      gl.attachShader(prog, compile(gl, gl.FRAGMENT_SHADER, FS));
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
      gl.useProgram(prog);
      var buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      var loc = gl.getAttribLocation(prog, 'a');
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      var tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      var u = { t: gl.getUniformLocation(prog, 't') };
      gl.uniform1f(gl.getUniformLocation(prog, 'amp'), AMP);
      gl.uniform1f(gl.getUniformLocation(prog, 'aspect'), img.height / img.width);
    } catch (e) {
      console.warn('[title-blob] WebGL failed, using the CSS drift', e);
      return null;
    }
    el.appendChild(canvas);
    el.classList.add('is-gl');
    var o = { el: el, canvas: canvas, gl: gl, u: u, w: 0, h: 0 };
    size(o);
    if (window.ResizeObserver) new ResizeObserver(function () { size(o); }).observe(canvas);
    return o;
  }

  /* render at the shown size (capped at 2x), the source is soft anyway */
  function size(o) {
    var r = o.canvas.getBoundingClientRect(), k = Math.min(window.devicePixelRatio || 1, 1.5);
    var w = Math.max(1, Math.round(r.width * k)), h = Math.max(1, Math.round(r.height * k));
    if (w === o.w && h === o.h) return;
    o.w = o.canvas.width = w; o.h = o.canvas.height = h;
    o.gl.viewport(0, 0, w, h);
  }

  function frame(now) {
    raf = 0;
    if (!b || !b.el.closest('.slide').classList.contains('is-active')) return;
    if (!document.hidden) { b.gl.uniform1f(b.u.t, (now - start) / 1000 * SPEED); b.gl.drawArrays(b.gl.TRIANGLE_STRIP, 0, 4); }
    raf = requestAnimationFrame(frame);
  }

  function check() {
    var el = document.querySelector('.slide.is-active.t-title > .blob, .slide.is-active.t-closing > .blob');
    if (!el) return;
    b = null;
    for (var i = 0; i < made.length; i++) if (made[i].el === el) b = made[i];
    if (!b) { b = init(el); if (b) made.push(b); }
    if (b && !raf) { size(b); raf = requestAnimationFrame(frame); }
  }
})();
