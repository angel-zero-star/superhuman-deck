/* Liquid blob: warps the Figma gradient (assets/img/blob.webp) with slow, layered noise in WebGL,
   so its edges flow and bulge like liquid while colours and grain stay the same.

   Only the blob on the current slide animates. Falls back to the CSS drift in css/deck.css when
   WebGL is missing, when opened from file:// (browsers block the image as a texture there),
   with reduced motion on (then it stays still), and in print mode.

   Tuning: AMP is how far the edges move (share of the blob height), SPEED is how fast they flow. */
(function () {
  'use strict';
  if (new URLSearchParams(location.search).has('print')) return;
  if (location.protocol === 'file:') return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var AMP = 0.2;
  var SPEED = 0.06;   /* slow, like a jellyfish */
  var IMG_W = 1340, IMG_H = 1080;

  var VS = 'attribute vec2 a; varying vec2 v; void main(){ v = a * 0.5 + 0.5; gl_Position = vec4(a, 0.0, 1.0); }';
  var FS = [
    'precision highp float;',
    'varying vec2 v;',
    'uniform sampler2D tex;',
    'uniform vec2 box;',      /* element size, css px */
    'uniform vec2 dsize;',    /* drawn image size (background-size: cover) */
    'uniform vec2 doff;',     /* drawn image offset (left, centred vertically) */
    'uniform float t;',
    'uniform float amp;',
    '#define GRAIN 0.035',  /* was 0.7: just enough dither to stop banding, no visible grain */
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
    '  vec2 px = vec2(v.x, 1.0 - v.y) * box;',          /* css px, y down */
    '  vec2 p = px / box.y * 0.7;',                     /* low frequency: big lobes, not marbling */
    /* Two levels of smooth noise. Kept gentle enough that the image never folds over itself,
       so the grain stays clean while the outline bulges and flows. */
    '  vec2 q = vec2(snoise(p + vec2(0.0, t)), snoise(p + vec2(5.2, 1.3) - t * 0.8));',
    '  vec2 r = vec2(snoise(p + 1.1 * q + vec2(1.7, 9.2) + t * 0.6), snoise(p + 1.1 * q + vec2(8.3, 2.8) - t * 0.5));',
    /* Jellyfish pulse around the blob centre: contracts in about a third of the beat,
       then relaxes slowly. One beat is about 6 seconds at SPEED 0.06. */
    '  vec2 c = vec2(box.x * 0.55, box.y * 0.45);',
    '  float ph = fract(t * 2.78);',
    '  float pulse = ph < 0.3 ? smoothstep(0.0, 0.3, ph) : 1.0 - smoothstep(0.3, 1.0, ph);',
    '  vec2 breathe = (px - c) * 0.08 * pulse;',
    '  vec2 uv = (px + r * amp * box.y + breathe - doff) / dsize;',
    /* Sample a softened copy (9 taps) so the original grain does not smear when stretched, */
    /* a wide 5x5 blur washes the grain baked into the texture out, so the gradient reads smooth */
    '  vec4 col = texture2D(tex, clamp(uv, 0.0, 1.0));',
    /* then add fresh grain in screen space: crisp, still, same feel as the Figma texture */
    '  float g = fract(sin(dot(floor(px), vec2(12.9898, 78.233))) * 43758.5453) - 0.5;',
    '  col *= clamp(1.0 + g * GRAIN, 0.0, 2.0);',
    '  gl_FragColor = col;',
    '}'
  ].join('\n');

  var img = new Image();
  var ready = false;
  var blobs = [];       /* { el, canvas, gl, prog, u, w, h } */
  img.onload = function () { ready = true; setup(); };
  img.src = 'assets/img/blob-smooth.png';  /* pre-blurred copy of blob.webp, no baked grain */

  function compile(gl, type, src) {
    var s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  }

  function init(el) {
    var canvas = document.createElement('canvas');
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

      var u = {};
      ['box', 'dsize', 'doff', 't', 'amp'].forEach(function (n) { u[n] = gl.getUniformLocation(prog, n); });
      gl.uniform1f(u.amp, AMP);
    } catch (e) {
      console.warn('[blob] WebGL failed, using the CSS fallback', e);
      return null;
    }
    el.appendChild(canvas);
    el.classList.add('is-gl');
    var b = { el: el, canvas: canvas, gl: gl, u: u, w: 0, h: 0 };
    size(b);
    if (window.ResizeObserver) new ResizeObserver(function () { size(b); }).observe(el);
    return b;
  }

  /* Match the canvas to the element and recompute the cover mapping.
     Rendered at 1x: the source image is lower resolution than the screen anyway. */
  function size(b) {
    var r = b.el.getBoundingClientRect();
    var w = Math.max(1, Math.round(r.width)), h = Math.max(1, Math.round(r.height));
    if (w === b.w && h === b.h) return;
    b.w = w; b.h = h;
    b.canvas.width = w; b.canvas.height = h;
    var gl = b.gl;
    gl.viewport(0, 0, w, h);
    var s = Math.max(w / IMG_W, h / IMG_H);
    var dw = IMG_W * s, dh = IMG_H * s;
    gl.uniform2f(b.u.box, w, h);
    gl.uniform2f(b.u.dsize, dw, dh);
    gl.uniform2f(b.u.doff, 0, (h - dh) / 2);
  }

  function activeBlob() {
    var el = document.querySelector('.slide.is-active > .blob');
    if (!el || el.closest('.t-title, .t-closing')) return null;  /* slide 1 shows the reference image instead (css/deck.css) */
    for (var i = 0; i < blobs.length; i++) if (blobs[i].el === el) return blobs[i];
    var b = init(el);
    if (b) blobs.push(b);
    return b;
  }

  var current = null;
  var start = performance.now();
  function frame(now) {
    if (current && !document.hidden) {
      var gl = current.gl;
      gl.uniform1f(current.u.t, (now - start) / 1000 * SPEED);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    requestAnimationFrame(frame);
  }

  function setup() {
    if (!ready) return;
    current = activeBlob();
    window.addEventListener('deck:slide', function () { current = activeBlob(); if (current) size(current); });
    requestAnimationFrame(frame);
  }
})();
