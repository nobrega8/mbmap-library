// The terrain behind the page, from nobrega.me (js/bg.js): a slowly shifting
// landscape drawn as ASCII contour lines. The mouse raises the ground under it,
// a click sends a ring across it. Two passes: the height field is computed once
// per character cell, then the screen pass only looks up which glyph each cell
// shows. A single still frame under prefers-reduced-motion.
// @ts-nocheck (plain JavaScript, kept close to its origin)
(function () {
  var cv = document.getElementById("field");
  if (!cv) return;
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var root = document.documentElement;
  var opts = { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'low-power' };
  var gl = cv.getContext('webgl', Object.assign({ failIfMajorPerformanceCaveat: true }, opts));
  var still = reduced;
  if (!gl) { gl = cv.getContext('webgl', opts); still = true; }   // software GL: one frame only
  if (!gl) return;

  var CW = 9, CH = 15;
  // order matters: the screen shader picks by index
  var GLYPHS = [' ', '.', ':', '-', '/', '|', '\\', '+', '~', '^', '*', '#'];

  var VS = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  var HEAD = '#ifdef GL_FRAGMENT_PRECISION_HIGH\nprecision highp float;\n#else\nprecision mediump float;\n#endif\n';

  // pass 1: r = height, g = energy from pointer and ring
  var FIELD = HEAD +
    'uniform vec2 grid;uniform float t,aspect;uniform vec3 ptr,ring;' +
    'float h21(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}' +
    'float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);' +
    'return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}' +
    'float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*vn(p);p=p*2.03+vec2(17.1,9.2);a*=.5;}return v;}' +
    'void main(){' +
    ' vec2 c=vec2(gl_FragCoord.x,gl_FragCoord.y);' +            // cell centre, row 0 = top of screen
    ' vec2 p=c*vec2(1.,aspect)/66.;' +
    ' vec2 w=vec2(fbm(p+vec2(0.,t*.035)),fbm(p+vec2(5.2,-t*.028)));' +
    ' float h=fbm(p+1.3*w+vec2(t*.008,0.));' +
    ' float d=distance(c*vec2(1.,aspect),ptr.xy*vec2(1.,aspect));' +
    ' float lift=ptr.z*exp(-d*d/90.);' +
    ' float r=distance(c*vec2(1.,aspect),ring.xy*vec2(1.,aspect));' +
    ' float wave=exp(-pow((r-ring.z*46.)/2.5,2.))*max(0.,1.-ring.z/1.8);' +
    ' h+=lift*.16+wave*.07;' +
    ' gl_FragColor=vec4(clamp(h,0.,1.),clamp(lift+wave,0.,1.),0.,1.);}';

  // pass 2: a cell is on a contour when a neighbour falls in another band
  var SCREEN = HEAD +
    'uniform sampler2D field,atlas;uniform vec2 grid,cell,res;uniform float t,count;uniform vec3 bg,ink,hi;uniform float gain;' +
    'float H(vec2 id){return texture2D(field,(id+.5)/grid).r;}' +
    'void main(){' +
    ' vec2 px=vec2(gl_FragCoord.x,res.y-gl_FragCoord.y);' +
    ' vec2 id=floor(px/cell),f=fract(px/cell);' +
    ' vec4 s=texture2D(field,(id+.5)/grid);float h=s.r,e=s.g;' +
    ' float N=13.;float hx=H(id+vec2(1,0)),hy=H(id+vec2(0,1));' +
    ' float b=floor(h*N),bx=floor(hx*N),by=floor(hy*N);' +
    ' float g=0.;float a=0.;vec3 col=ink;' +
    ' if(b!=bx||b!=by){' +
    '  float gx=hx-h,gy=(hy-h)*.6;' +                              // line runs across the slope
    '  float ang=mod(atan(gy,gx)+1.5708,3.14159);' +
    '  g=3.;if(ang>.39)g=6.;if(ang>1.18)g=5.;if(ang>1.96)g=4.;if(ang>2.75)g=3.;' +
    '  float major=step(mod(max(b,max(bx,by)),4.),.5);' +
    '  col=mix(ink,hi,major);a=mix(.5,.7,major);' +
    ' }else if(h<.36){g=8.;a=.3*step(.55,fract((id.x+id.y*3.)*.17+t*.12));}' +
    ' else if(h>.66){g=9.;a=.34*step(.35,fract(sin(dot(id,vec2(12.9,78.2)))*437.5));col=mix(ink,hi,.6);}' +
    ' else{g=1.;a=.2*step(.5,mod(id.x+id.y,2.));}' +
    ' if(e>.04){a=max(a,e*.9);col=mix(col,hi,min(1.,e*1.6));if(g<1.5&&e>.3)g=7.;if(e>.75&&g<8.)g=10.;}' +
    ' float m=texture2D(atlas,vec2((g+f.x)/count,f.y)).a;' +
    ' gl_FragColor=vec4(mix(bg,col,m*a*gain),1.);}';

  function shader(type, src) {
    var s = gl.createShader(type);
    gl.shaderSource(s, src); gl.compileShader(s);
    return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
  }
  function program(fs) {
    var p = gl.createProgram(), v = shader(gl.VERTEX_SHADER, VS), f = shader(gl.FRAGMENT_SHADER, fs);
    if (!v || !f) return null;
    gl.attachShader(p, v); gl.attachShader(p, f); gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p);
    return gl.getProgramParameter(p, gl.LINK_STATUS) ? p : null;
  }
  var pField = program(FIELD), pScreen = program(SCREEN);
  if (!pField || !pScreen) return;
  function uni(p, names) { var o = {}; names.forEach(function (n) { o[n] = gl.getUniformLocation(p, n); }); return o; }
  var uf = uni(pField, ['grid', 't', 'aspect', 'ptr', 'ring']);
  var us = uni(pScreen, ['field', 'atlas', 'grid', 'cell', 'res', 't', 'count', 'bg', 'ink', 'hi', 'gain']);

  var quad = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, quad);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  function texture(unit, filter) {
    var t = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, t);
    [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(function (k) { gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); });
    [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER].forEach(function (k) { gl.texParameteri(gl.TEXTURE_2D, k, filter); });
    return t;
  }
  var fieldTex = texture(0, gl.NEAREST), atlasTex = texture(1, gl.LINEAR);
  var fbo = gl.createFramebuffer();

  var cols = 0, rows = 0, cellW = CW, cellH = CH;
  function atlas() {
    var c = document.createElement('canvas');
    c.width = cellW * GLYPHS.length; c.height = cellH;
    var x = c.getContext('2d');
    x.font = Math.round(cellH * 0.84) + 'px "JetBrains Mono", ui-monospace, Menlo, Consolas, monospace';
    x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff';
    GLYPHS.forEach(function (g, i) { x.fillText(g, i * cellW + cellW / 2, cellH / 2); });
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, atlasTex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
  }

  function resize() {
    var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    var w = Math.round(cv.clientWidth * dpr), h = Math.round(cv.clientHeight * dpr);
    if (!w || !h) return;
    cv.width = w; cv.height = h;
    cellW = Math.round(CW * dpr); cellH = Math.round(CH * dpr);
    cols = Math.ceil(w / cellW) + 1; rows = Math.ceil(h / cellH) + 1;
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, fieldTex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, cols, rows, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, fieldTex, 0);
    atlas();
  }

  var colour = {};
  function theme() {
    var css = getComputedStyle(root);
    // the tokens are "r g b" triplets (base.css)
    function rgb(name) {
      return css.getPropertyValue(name).trim().split(/\s+/).map(function (n) { return n / 255; });
    }
    colour = { bg: rgb('--bg-rgb'), ink: rgb('--field-ink-rgb'), hi: rgb('--field-hi-rgb') };
    // Faint, well under nobrega.me's strength: this site is read for its tables.
    // Ink on white reads heavier than ink on black.
    colour.gain = colour.bg[0] > 0.5 ? 0.35 : 0.45;
  }

  var ptr = { x: -999, y: -999, z: 0, on: false }, ring = { x: 0, y: 0, at: -1e9 };

  function draw() {
    if (!cols) return;
    // wall-clock time, so the terrain carries on from page to page
    var t = (Date.now() / 1000) % 3600;
    var age = Math.min(10, (performance.now() - ring.at) / 1000);

    gl.useProgram(pField);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.viewport(0, 0, cols, rows);
    gl.uniform2f(uf.grid, cols, rows);
    gl.uniform1f(uf.t, t);
    gl.uniform1f(uf.aspect, cellH / cellW);
    gl.uniform3f(uf.ptr, ptr.x, ptr.y, ptr.z);
    gl.uniform3f(uf.ring, ring.x, ring.y, age);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    gl.useProgram(pScreen);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, cv.width, cv.height);
    gl.uniform1i(us.field, 0);
    gl.uniform1i(us.atlas, 1);
    gl.uniform2f(us.grid, cols, rows);
    gl.uniform2f(us.cell, cellW, cellH);
    gl.uniform2f(us.res, cv.width, cv.height);
    gl.uniform1f(us.t, t);
    gl.uniform1f(us.count, GLYPHS.length);
    gl.uniform3fv(us.bg, colour.bg);
    gl.uniform3fv(us.ink, colour.ink);
    gl.uniform3fv(us.hi, colour.hi);
    gl.uniform1f(us.gain, colour.gain);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  theme(); resize(); draw();
  if (document.fonts) document.fonts.ready.then(function () { if (cols) { atlas(); draw(); } });

  function retheme() { theme(); draw(); }
  new MutationObserver(retheme).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', retheme);
  var pending;
  window.addEventListener('resize', function () { clearTimeout(pending); pending = setTimeout(function () { resize(); draw(); }, 120); });
  cv.addEventListener('webglcontextlost', function () { cols = 0; cv.style.display = 'none'; });

  if (still) return;

  function cellAt(e) {
    var dpr = cv.width / cv.clientWidth;
    return { x: e.clientX * dpr / cellW, y: e.clientY * dpr / cellH };
  }
  window.addEventListener('pointermove', function (e) {
    if (e.pointerType !== 'mouse') return;
    var c = cellAt(e);
    if (!ptr.on) { ptr.x = c.x; ptr.y = c.y; }
    ptr.tx = c.x; ptr.ty = c.y; ptr.on = true;
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', function () { ptr.on = false; });
  window.addEventListener('pointerdown', function (e) {
    var c = cellAt(e);
    ring.x = c.x; ring.y = c.y; ring.at = performance.now();
  }, { passive: true });

  var last = 0;
  requestAnimationFrame(function frame(now) {
    requestAnimationFrame(frame);
    if (now - last < 40) return;     // ~25 fps is plenty for characters
    last = now;
    if (ptr.on) { ptr.x += (ptr.tx - ptr.x) * 0.25; ptr.y += (ptr.ty - ptr.y) * 0.25; }
    ptr.z += ((ptr.on ? 1 : 0) - ptr.z) * 0.08;
    draw();
  });
})();
