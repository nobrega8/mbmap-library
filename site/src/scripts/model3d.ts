// The low-poly model of a meter (docs/3d-models.md), drawn with plain WebGL:
// boxes (with rounded corners if asked) and 12-sided cylinders with flat faces, lit per pixel, with their
// edges. It turns on its own (not with reduced motion) and carries on as soon as
// it is let go; the space bar stops and restarts it.

type Vec = [number, number, number];
export interface Part {
  box?: Vec;
  /** rounds the four corners of a box, as seen from the front */
  radius?: number;
  cylinder?: [number, number];
  /** a cylinder stands along z unless this is "y" or "x" */
  axis?: "x" | "y";
  at: Vec;
  color: string;
  repeat?: { count: number; step: Vec };
}
export interface Model {
  size: Vec;
  /** how far the top is tipped towards the reader at first, in radians */
  tilt?: number;
  parts: Part[];
}

const VERTEX = `attribute vec3 p, n; uniform mat3 r; uniform vec2 s; varying vec3 q, normal, local;
void main() {
  local = p;
  q = r * p;
  normal = r * n;
  float w = 1.0 - q.z * 0.18;
  // Depth is not multiplied by w: it must end up linear in 1/w, or big faces cover what lies just above them.
  gl_Position = vec4(q.xy * s, -q.z * 0.5, w);
}`;
// The lights stay with the reader, so the highlights slide over the meter as it turns.
const FRAGMENT = `precision mediump float;
uniform vec3 c; uniform float gloss, glow, lcd, flatShade; varying vec3 q, normal, local;
void main() {
  if (flatShade > 0.5) { gl_FragColor = vec4(c, 1.0); return; }
  vec3 n = normalize(normal);
  vec3 eye = normalize(vec3(0.0, 0.0, 3.0) - q);
  vec3 key = normalize(vec3(-0.45, 0.65, 0.7));
  vec3 fill = normalize(vec3(0.8, -0.1, 0.35));
  vec3 sky = mix(vec3(0.46, 0.45, 0.47), vec3(0.66, 0.68, 0.72), n.y * 0.5 + 0.5);
  vec3 lit = c * (sky + max(dot(n, key), 0.0) * 0.42 + max(dot(n, fill), 0.0) * 0.16);
  float shine = pow(max(dot(n, normalize(key + eye)), 0.0), 8.0 + gloss * 70.0) * gloss;
  float rim = pow(1.0 - max(dot(n, eye), 0.0), 3.0) * 0.18;
  vec3 color = mix(lit, c, glow) + shine + rim * (1.0 - glow);
  if (lcd > 0.5) {
    // backlight falling off to the corners, pixel rows, and a slanted reflection on the glass
    float rows = 0.965 + 0.035 * step(0.5, fract(local.y * 260.0));
    float back = 1.08 - 0.55 * dot(local.xy - vec2(0.0, 0.25), local.xy - vec2(0.0, 0.25));
    float band = smoothstep(0.12, 0.0, abs(local.x * 0.8 + local.y - 0.25 - (n.x + n.y) * 0.9));
    color = c * rows * back + band * 0.16;
  }
  gl_FragColor = vec4(color, 1.0);
}`;

/** gloss, glow (own light) and LCD effect of each colour role */
const MATERIAL: Record<string, [number, number, number]> = {
  case: [0.12, 0, 0],
  "case-dark": [0.3, 0, 0],
  screen: [0, 1, 1],
  "lcd-green": [0, 1, 1],
  metal: [0.9, 0, 0],
  control: [0.22, 0, 0],
  signal: [0.5, 0.75, 0],
  accent: [0.4, 0.12, 0],
  marking: [0.4, 0.12, 0],
  connector: [0.3, 0, 0],
  board: [0.15, 0, 0],
  highlight: [0.4, 0.15, 0],
  "led-display": [0.6, 0.2, 0],
};

/** Triangles (position and normal) and edge lines of one solid. */
function solid(part: Part, at: Vec): { tris: number[]; lines: number[] } {
  const tris: number[] = [];
  const lines: number[] = [];
  // A cylinder along y or x is built along z and then has that axis and z swapped.
  const swap = part.box || !part.axis ? null : part.axis === "y" ? 1 : 0;
  const local: Vec = [...at];
  if (swap !== null) [local[swap], local[2]] = [local[2], local[swap]];
  const [x, y, z] = local;
  // A solid is a polygon in x/y pushed along z.
  let ring: [number, number][];
  let depth: number;
  if (part.box) {
    const [w, h] = part.box;
    const r = Math.min(part.radius ?? 0, w / 2, h / 2);
    // Counter-clockwise from the bottom right corner; a rounded one is a quarter circle in four steps.
    const corners = [[1, -1], [1, 1], [-1, 1], [-1, -1]] as const;
    ring = corners.flatMap(([sx, sy], c) =>
      Array.from({ length: r ? 5 : 1 }, (_, i): [number, number] => {
        const a = ((c - 1 + i / 4) * Math.PI) / 2;
        return [sx * (w / 2 - r) + r * Math.cos(a), sy * (h / 2 - r) + r * Math.sin(a)];
      }),
    );
    depth = part.box[2];
  } else {
    const [radius, length] = part.cylinder!;
    ring = Array.from({ length: 12 }, (_, i) => [radius * Math.cos((i * Math.PI) / 6), radius * Math.sin((i * Math.PI) / 6)]);
    depth = length;
  }
  const near = z + depth / 2;
  const far = z - depth / 2;
  const vertex = (p: [number, number], pz: number, n: Vec) => tris.push(x + p[0], y + p[1], pz, ...n);
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length]!;
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const n: Vec = [(b[1] - a[1]) / len, (a[0] - b[0]) / len, 0];
    vertex(a, far, n), vertex(b, far, n), vertex(b, near, n);
    vertex(a, far, n), vertex(b, near, n), vertex(a, near, n);
    for (const pz of [near, far]) lines.push(x + a[0], y + a[1], pz, 0, 0, 0, x + b[0], y + b[1], pz, 0, 0, 0);
    // Only a sharp box has edges front to back; on a curve they would show the facets.
    if (part.box && !part.radius) lines.push(x + a[0], y + a[1], near, 0, 0, 0, x + a[0], y + a[1], far, 0, 0, 0);
    if (i > 0 && i < ring.length - 1) {
      for (const [pz, s] of [[near, 1], [far, -1]] as const) {
        vertex(ring[0]!, pz, [0, 0, s]), vertex(a, pz, [0, 0, s]), vertex(b, pz, [0, 0, s]);
      }
    }
  });
  if (swap !== null) {
    for (const data of [tris, lines]) {
      for (let k = 0; k < data.length; k += 3) [data[k + swap], data[k + 2]] = [data[k + 2]!, data[k + swap]!];
    }
  }
  return { tris, lines };
}

export interface Shot {
  url: string;
  width: number;
  height: number;
}

/** One still picture of the model in its first pose, for the PDF, cut to the meter itself. */
export function snapshot(host: HTMLElement): Shot | null {
  return draw(host, document.createElement("canvas")) ?? null;
}

/** `still` draws a single frame on that canvas and returns it; without it the host's canvas comes alive. */
export function draw(host: HTMLElement, still?: HTMLCanvasElement): Shot | undefined {
  const model = JSON.parse(host.dataset.model!) as Model;
  const canvas = still ?? host.querySelector("canvas")!;
  if (still) still.width = still.height = 1000;
  const gl = canvas.getContext("webgl", { antialias: true, preserveDrawingBuffer: !!still });
  if (!gl) return;

  const program = gl.createProgram()!;
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
  gl.useProgram(program);

  // Scale so the whole meter stays in view however it is turned.
  const unit = 2 / Math.hypot(...model.size);
  const middle = model.size[2] / 2;
  const meshes = model.parts.flatMap((part) =>
    Array.from({ length: part.repeat?.count ?? 1 }, (_, i) => {
      const step = part.repeat?.step ?? [0, 0, 0];
      const at = part.at.map((v, k) => v + step[k]! * i) as Vec;
      const { tris, lines } = solid(part, at);
      const upload = (data: number[]) => {
        for (let k = 0; k < data.length; k += 6) {
          data[k]! *= unit;
          data[k + 1]! *= unit;
          data[k + 2] = (data[k + 2]! - middle) * unit;
        }
        const buffer = gl.createBuffer()!;
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
        return { buffer, count: data.length / 6 };
      };
      return { color: part.color, tris: upload(tris), lines: upload(lines) };
    }),
  );

  const attributes = [gl.getAttribLocation(program, "p"), gl.getAttribLocation(program, "n")];
  attributes.forEach((a) => gl.enableVertexAttribArray(a));
  const uR = gl.getUniformLocation(program, "r");
  const uS = gl.getUniformLocation(program, "s");
  const uC = gl.getUniformLocation(program, "c");
  const [uGloss, uGlow, uLcd, uFlat] = ["gloss", "glow", "lcd", "flatShade"].map((u) => gl.getUniformLocation(program, u));
  gl.enable(gl.DEPTH_TEST);
  gl.enable(gl.POLYGON_OFFSET_FILL);
  gl.polygonOffset(1, 1);

  // Colours are roles; the values come from the theme (--m3d-* in CSS).
  let colors: Record<string, Vec> = {};
  const readColors = () => {
    const style = getComputedStyle(host);
    colors = {};
    for (const role of ["case", "case-dark", "screen", "lcd-green", "metal", "control", "signal", "accent", "marking", "connector", "board", "highlight", "led-display", "edge"]) {
      const hex = style.getPropertyValue(`--m3d-${role}`).trim().slice(1);
      colors[role] = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255) as Vec;
    }
  };

  let yaw = -0.5;
  let pitch = model.tilt ?? 0.22;
  function render() {
    const scale = Math.min(window.devicePixelRatio || 1, 2);
    const w = still ? still.width : Math.round(canvas.clientWidth * scale);
    const h = still ? still.height : Math.round(canvas.clientHeight * scale);
    if (canvas.width !== w || canvas.height !== h) (canvas.width = w), (canvas.height = h);
    gl!.viewport(0, 0, w, h);
    gl!.clear(gl!.COLOR_BUFFER_BIT | gl!.DEPTH_BUFFER_BIT);
    const [cy, sy, cp, sp] = [Math.cos(yaw), Math.sin(yaw), Math.cos(pitch), Math.sin(pitch)];
    // Column-major: turn about y, then tip about x.
    gl!.uniformMatrix3fv(uR, false, [cy, sp * sy, -cp * sy, 0, cp, sp, sy, -sp * cy, cp * cy]);
    const fit = 0.96;
    gl!.uniform2f(uS, fit * Math.min(1, h / w), fit * Math.min(1, w / h));
    for (const mesh of meshes) {
      for (const [part, mode, color] of [[mesh.tris, gl!.TRIANGLES, mesh.color], [mesh.lines, gl!.LINES, "edge"]] as const) {
        gl!.uniform3fv(uC, colors[color] ?? colors.case!);
        const [gloss, glow, lcd] = MATERIAL[color] ?? MATERIAL.case!;
        gl!.uniform1f(uGloss!, gloss);
        gl!.uniform1f(uGlow!, glow);
        gl!.uniform1f(uLcd!, lcd);
        gl!.uniform1f(uFlat!, mode === gl!.LINES ? 1 : 0);
        gl!.bindBuffer(gl!.ARRAY_BUFFER, part.buffer);
        attributes.forEach((a, i) => gl!.vertexAttribPointer(a, 3, gl!.FLOAT, false, 24, i * 12));
        gl!.drawArrays(mode, 0, part.count);
      }
    }
  }

  if (still) {
    readColors();
    render();
    const shot = trim(still);
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return shot;
  }

  // One turn in about 18 seconds, only while on screen. A drag or a key holds it
  // (released, it carries on at once); the space bar stops it. Reduced motion
  // starts it stopped.
  let playing = !matchMedia("(prefers-reduced-motion: reduce)").matches;
  let visible = false;
  let held = 0;
  let frame = 0;
  let before = 0;
  const tick = (now: number) => {
    const passed = before ? Math.min(now - before, 50) : 0;
    before = now;
    if (!last && now > held) {
      yaw += passed * 0.00035;
      render();
    }
    frame = requestAnimationFrame(tick);
  };
  const run = () => {
    cancelAnimationFrame(frame);
    before = 0;
    if (playing && visible) frame = requestAnimationFrame(tick);
  };
  const toggle = () => {
    playing = !playing;
    held = 0;
    run();
  };
  new IntersectionObserver(([entry]) => ((visible = entry!.isIntersecting), run())).observe(canvas);

  const turn = (dx: number, dy: number) => {
    held = performance.now() + 2500;
    yaw += dx;
    pitch = Math.max(-1.2, Math.min(1.2, pitch + dy));
    render();
  };
  let last: [number, number] | null = null;
  canvas.addEventListener("pointerdown", (e) => {
    last = [e.clientX, e.clientY];
    canvas.setPointerCapture(e.pointerId);
    document.dispatchEvent(new Event("mb:model3d"));
  });
  canvas.addEventListener("pointermove", (e) => {
    if (!last) return;
    turn((e.clientX - last[0]) * 0.012, (e.clientY - last[1]) * 0.012);
    last = [e.clientX, e.clientY];
  });
  for (const type of ["pointerup", "pointercancel"]) canvas.addEventListener(type, () => ((last = null), (held = 0)));
  canvas.addEventListener("keydown", (e) => {
    if (e.key === " ") {
      e.preventDefault();
      toggle();
      return;
    }
    const step: Record<string, [number, number]> = { ArrowLeft: [-0.25, 0], ArrowRight: [0.25, 0], ArrowUp: [0, -0.2], ArrowDown: [0, 0.2] };
    const by = step[e.key];
    if (!by) return;
    e.preventDefault();
    turn(...by);
    document.dispatchEvent(new Event("mb:model3d"));
  });

  host.hidden = false;
  readColors();
  render();
  const retheme = () => (readColors(), render());
  new MutationObserver(retheme).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  matchMedia("(prefers-color-scheme: dark)").addEventListener("change", retheme);
  new ResizeObserver(render).observe(canvas);
}

/** A copy of the canvas without its transparent margins. */
function trim(source: HTMLCanvasElement): Shot {
  const { width, height } = source;
  const copy = document.createElement("canvas");
  copy.width = width;
  copy.height = height;
  const ctx = copy.getContext("2d")!;
  ctx.drawImage(source, 0, 0);
  const { data } = ctx.getImageData(0, 0, width, height);
  let [left, top, right, bottom] = [width, height, 0, 0];
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (!data[(y * width + x) * 4 + 3]) continue;
      left = Math.min(left, x);
      right = Math.max(right, x + 1);
      top = Math.min(top, y);
      bottom = y + 1;
    }
  }
  const out = document.createElement("canvas");
  out.width = Math.max(1, right - left);
  out.height = Math.max(1, bottom - top);
  out.getContext("2d")!.drawImage(copy, -left, -top);
  return { url: out.toDataURL("image/png"), width: out.width, height: out.height };
}
