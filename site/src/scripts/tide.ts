// Full-screen tide drawn in characters, with currents and ring discharges (the NEMOGATE login
// background). The GPU does all the work on one triangle. The text of `word` is carved into the
// tide; without graphics acceleration nothing is drawn and that text stays visible instead.
const SHADER = `precision mediump float;
uniform sampler2D atlas,mask;uniform vec2 res,cel,mouse,vel;uniform float t,R,N,scroll;uniform vec3 ground,blue,green;
float h(vec2 p){p=fract(p*vec2(.1031,.1137));p+=dot(p,p.yx+19.19);return fract((p.x+p.y)*p.x);}
float noise(vec2 p){vec2 i=mod(floor(p),256.),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){
  vec2 px=vec2(gl_FragCoord.x,res.y-gl_FragCoord.y)/R;
  vec2 c=floor(px/cel),p=c*cel;
  vec2 d=p-mouse;p-=vel*exp(-dot(d,d)/7000.)*3.;
  vec2 s=p*.0026;
  vec2 q=vec2(noise(s+vec2(t*.07,0)),noise(s+vec2(5.2,1.3-t*.06)));
  float n=noise(s+q*2.4+vec2(-t*.05,t*.02));
  float v=clamp((n-.22)*1.9,0.,1.);
  float ring=0.;
  for(int k=0;k<2;k++){float T=t/4.5+float(k)*.5,i=floor(T),id=fract(T)*4.5;
    vec2 o=res/R*vec2(h(vec2(i,float(k)+1.)),h(vec2(i,float(k)+7.)));
    ring+=max(0.,1.-abs(length(p-o)-id*240.)/60.)*max(0.,1.-id/3.);}
  // currents: contour lines of the liquid, lit only where the energy is passing
  float line=1.-smoothstep(.0,.07,abs(fract(n*3.+q.x*1.5)-.5));
  float e=line*smoothstep(.5,.85,noise(p*.006+q*3.+vec2(-t*.55,t*.3)));
  float m=texture2D(mask,(p+cel*.5+vec2(0,scroll))*R/res).a;
  v=clamp(mix(v+ring*.45+e,.55+.45*n+ring,m),0.,1.);
  float g=clamp(floor((v+(h(c)-.5)*.13)*N),0.,N-1.)*step(.05,v);
  vec2 inside=fract(px/cel);
  float ink=texture2D(atlas,vec2((g+inside.x)/N,inside.y)).a;
  float a=mix(.14+.5*g/(N-1.)+min(.3,ring*.4),.2+.8*e,step(.12,e));
  vec3 col=mix(blue,green,smoothstep(.08,.3,e));
  gl_FragColor=vec4(mix(ground,col,ink*mix(a*.55,1.,m)),1.);
}`;

const CW = 7;
const CH = 11;
const RAMP = " .·:-=+*ic1tx%&#";

export function tide(word: HTMLElement) {
  const cv = document.createElement("canvas");
  cv.className = "tide";
  cv.setAttribute("aria-hidden", "true");
  const gl = cv.getContext("webgl", { alpha: false, antialias: false, depth: false, powerPreference: "low-power", failIfMajorPerformanceCaveat: true });
  if (!gl) return;
  const shader = (type: number, source: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, source);
    gl.compileShader(s);
    return s;
  };
  const prog = gl.createProgram()!;
  gl.attachShader(prog, shader(gl.VERTEX_SHADER, "attribute vec2 a;void main(){gl_Position=vec4(a,0,1);}"));
  gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, SHADER));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const u = (name: string) => gl.getUniformLocation(prog, name);
  const [uT, uMouse, uVel, uScroll] = ["t", "mouse", "vel", "scroll"].map(u);
  gl.uniform1i(u("atlas"), 0);
  gl.uniform1i(u("mask"), 1);
  const textures = [gl.createTexture(), gl.createTexture()];
  const upload = (unit: number, image: HTMLCanvasElement) => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, textures[unit]);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    for (const [p, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]])
      gl.texParameteri(gl.TEXTURE_2D, p, v);
  };

  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const mouse = { x: -999, y: -999, vx: 0, vy: 0 };
  let last = 0;

  const draw = (ms: number) => {
    gl.uniform1f(uT, (ms / 1000 + 20) % 3600);
    gl.uniform2f(uMouse, mouse.x, mouse.y);
    gl.uniform2f(uVel, mouse.vx, mouse.vy);
    gl.uniform1f(uScroll, scrollY);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  // The colours are those of the theme in use
  const colours = () => {
    const style = getComputedStyle(document.documentElement);
    const rgb = (name: string) => style.getPropertyValue(name).trim().split(/\s+/).map((x) => Number(x) / 255);
    gl.uniform3fv(u("ground"), rgb("--bg-rgb"));
    gl.uniform3fv(u("blue"), rgb("--tx-rgb"));
    gl.uniform3fv(u("green"), rgb("--rx-rgb"));
    if (still) draw(0);
  };
  // The characters and the word are drawn into textures at screen resolution (up to 1.5x)
  const size = () => {
    const R = Math.min(devicePixelRatio || 1, 1.5);
    cv.width = Math.round(innerWidth * R);
    cv.height = Math.round(innerHeight * R);
    gl.viewport(0, 0, cv.width, cv.height);
    gl.uniform2f(u("res"), cv.width, cv.height);
    gl.uniform2f(u("cel"), CW, CH);
    gl.uniform1f(u("R"), R);
    gl.uniform1f(u("N"), RAMP.length);

    const atlas = document.createElement("canvas");
    const w = Math.round(CW * R);
    atlas.width = w * RAMP.length;
    atlas.height = Math.round(CH * R);
    const a = atlas.getContext("2d")!;
    a.font = `${11 * R}px 'Cascadia Mono', Consolas, ui-monospace, monospace`;
    a.textAlign = "center";
    a.textBaseline = "middle";
    a.fillStyle = "#fff";
    [...RAMP].forEach((char, i) => a.fillText(char, w * (i + 0.5), atlas.height / 2));
    upload(0, atlas);

    const mask = document.createElement("canvas");
    mask.width = cv.width;
    mask.height = cv.height;
    const m = mask.getContext("2d")!;
    const box = word.getBoundingClientRect();
    m.scale(R, R);
    m.font = `600 ${box.height}px "IBM Plex Sans", system-ui, sans-serif`;
    m.textAlign = "center";
    m.textBaseline = "middle";
    m.fillText(word.textContent!.trim(), box.x + box.width / 2, box.y + scrollY + box.height / 2, box.width);
    upload(1, mask);
    if (still) draw(0);
  };
  const loop = (ms: number) => {
    requestAnimationFrame(loop);
    if (ms - last < 40) return;
    last = ms;
    mouse.vx *= 0.88;
    mouse.vy *= 0.88;
    draw(ms);
  };
  const move = (e: PointerEvent) => {
    const limit = (v: number) => Math.max(-30, Math.min(30, v));
    if (mouse.x > -999) {
      mouse.vx = limit(mouse.vx + (e.clientX - mouse.x) * 0.3);
      mouse.vy = limit(mouse.vy + (e.clientY - mouse.y) * 0.3);
    }
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  };

  new MutationObserver(colours).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  matchMedia("(prefers-color-scheme: dark)").addEventListener("change", colours);
  addEventListener("resize", size);
  document.body.prepend(cv);
  word.classList.add("carved");
  size();
  colours();
  document.fonts.ready.then(size);
  if (still) addEventListener("scroll", () => draw(0), { passive: true });
  else {
    addEventListener("pointermove", move);
    requestAnimationFrame(loop);
  }
}
