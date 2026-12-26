// The brandbook's own photograph of the fish, brought to life: the photo is a sheet of small squares
// that bends along a spine, spreads and ripples its fins, and catches light as it moves.
const TAU = Math.PI * 2;
const JOINTS = 18;
export const turn = (from, to) => ((((to - from + Math.PI) % TAU) + TAU) % TAU) - Math.PI;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

// The photo is 920 x 1020. All places below are in its pixels; the fish swims towards the top.
const PHOTO = { w: 920, h: 1020, top: 46, end: 975, axis: 440 };
const COLS = 46;
const ROWS = 52;
const LENGTH = PHOTO.end - PHOTO.top;
// Middle of the body, from snout to tail root, so the S-bend frozen in the photo can be eased out.
const MIDDLE = [[0, 474], [110, 440], [200, 392], [300, 345], [400, 350], [500, 382], [600, 415], [1020, 440]];
function middle(y) {
  let i = 1;
  while (i < MIDDLE.length - 1 && MIDDLE[i][0] < y) i++;
  const [a, m] = MIDDLE[i - 1];
  const [b, n] = MIDDLE[i];
  return m + (n - m) * smooth(0, 1, (y - a) / (b - a));
}

export function createFish(length, x, y, angle) {
  const gap = length / (JOINTS - 1);
  return {
    length, gap, x, y, angle, speed: length * 0.3, phase: 0, spin: 0,
    spine: Array.from({ length: JOINTS }, (_, i) => ({ x: x - Math.cos(angle) * gap * i, y: y - Math.sin(angle) * gap * i })),
  };
}

// Swim towards (tx, ty). hurry scales the pace: 1 cruises, 2 to 3 darts.
export function swim(f, tx, ty, hurry, dt) {
  const want = turn(f.angle, Math.atan2(ty - f.y, tx - f.x));
  const grip = 0.8 + hurry * 0.55;
  f.spin += (clamp(want * 1.3, -grip, grip) - f.spin) * Math.min(1, dt * 2.6);
  f.angle += f.spin * dt;
  // Push and glide: each beat of the tail gives a small surge.
  const surge = 1 + 0.24 * Math.sin(f.phase * 2 + 0.6);
  f.speed += (f.length * 0.35 * hurry * surge - f.speed) * Math.min(1, dt * 2);
  f.phase += dt * (1.9 + (f.speed / f.length) * 7.5);
  f.x += Math.cos(f.angle) * f.speed * dt;
  f.y += Math.sin(f.angle) * f.speed * dt;
  settle(f);
}

export function settle(f) {
  f.spine[0].x = f.x;
  f.spine[0].y = f.y;
  let before = f.angle;
  for (let i = 1; i < JOINTS; i++) {
    const a = f.spine[i - 1];
    const b = f.spine[i];
    // The front half is stiff muscle, the tail is loose silk.
    const limit = i < 8 ? 0.09 : 0.115;
    const dir = before + clamp(turn(before, Math.atan2(a.y - b.y, a.x - b.x)), -limit, limit);
    b.x = a.x - Math.cos(dir) * f.gap;
    b.y = a.y - Math.sin(dir) * f.gap;
    before = dir;
  }
}

const VERTEX = `#version 300 es
in vec2 at; in vec2 uv; in float glow;
uniform vec2 size; uniform vec2 shift;
out vec2 v; out float g;
void main() { v = uv; g = glow; vec2 p = (at + shift) / size * 2.0 - 1.0; gl_Position = vec4(p.x, -p.y, 0.0, 1.0); }`;
const FRAGMENT = `#version 300 es
precision mediump float;
in vec2 v; in float g;
uniform sampler2D photo; uniform float shade;
out vec4 o;
void main() {
  if (shade > 0.0) {
    float a = textureLod(photo, v, 4.6).a * 0.5 + textureLod(photo, v, 5.6).a * 0.5;
    o = vec4(0.02, 0.1, 0.2, 1.0) * a * shade; return;
  }
  vec4 c = texture(photo, v);
  vec3 lit = c.rgb * (1.0 + g * 0.62);
  float wet = max(0.0, g - 0.16);
  lit += c.a * vec3(1.0, 0.94, 0.98) * wet * wet * 0.9;
  o = vec4(min(lit, vec3(c.a)), c.a);
}`;

// Returns { ready(), draw(fish, top, bottom), resize(w, h, ratio), clear } or null when WebGL 2 is missing.
export function createPainter(canvas, onReady) {
  const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: true });
  if (!gl) return null;
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  const uniform = (name) => gl.getUniformLocation(program, name);
  const sizeAt = uniform('size');
  const shiftAt = uniform('shift');
  const shadeAt = uniform('shade');

  const count = (COLS + 1) * (ROWS + 1);
  const rest = [];
  const uvs = new Float32Array(count * 2);
  for (let r = 0, n = 0; r <= ROWS; r++) {
    for (let k = 0; k <= COLS; k++, n++) {
      const x = (k / COLS) * PHOTO.w;
      const y = (r / ROWS) * PHOTO.h;
      uvs[n * 2] = k / COLS;
      uvs[n * 2 + 1] = r / ROWS;
      const root = Math.hypot(x - 390, y - 515);
      rest.push({
        x, y,
        s: (y - PHOTO.top) / LENGTH,
        d: x - PHOTO.axis - (middle(y) - PHOTO.axis) * 0.55 * smooth(1000, 300, y),
        // How freely each spot moves: fins and tail, but never the body.
        silk: smooth(430, 640, y) * smooth(70, 400, root),
        left: smooth(345, 250, x) * smooth(120, 200, y) * smooth(510, 430, y),
        right: smooth(430, 510, x) * smooth(205, 270, y) * smooth(500, 430, y),
        skirt: smooth(345, 230, x) * smooth(440, 560, y) * smooth(820, 600, y),
        ray: Math.atan2(x - 390, y - 515),
        root,
      });
    }
  }
  const index = new Uint16Array(COLS * ROWS * 6);
  for (let r = 0, n = 0; r < ROWS; r++) {
    for (let k = 0; k < COLS; k++) {
      const a = r * (COLS + 1) + k;
      index.set([a, a + 1, a + COLS + 1, a + 1, a + COLS + 2, a + COLS + 1], n);
      n += 6;
    }
  }
  const moving = new Float32Array(count * 3);
  const buffer = (data, target, use) => {
    const b = gl.createBuffer();
    gl.bindBuffer(target, b);
    gl.bufferData(target, data, use);
    return b;
  };
  const link = (name, parts, stride, offset) => {
    const at = gl.getAttribLocation(program, name);
    gl.enableVertexAttribArray(at);
    gl.vertexAttribPointer(at, parts, gl.FLOAT, false, stride, offset);
  };
  buffer(uvs, gl.ARRAY_BUFFER, gl.STATIC_DRAW);
  link('uv', 2, 0, 0);
  const live = buffer(moving, gl.ARRAY_BUFFER, gl.DYNAMIC_DRAW);
  link('at', 2, 12, 0);
  link('glow', 1, 12, 8);
  buffer(index, gl.ELEMENT_ARRAY_BUFFER, gl.STATIC_DRAW);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  let ready = false;
  const photo = new Image();
  photo.onload = () => {
    if (gl.isContextLost()) return;
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, photo);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    ready = true;
    onReady?.();
  };
  photo.fetchPriority = 'high';
  photo.src = '/fish.webp';

  const lift = new Float32Array(count);
  const bend = Array.from({ length: JOINTS }, () => ({ x: 0, y: 0, dir: 0 }));

  function shape(f) {
    const beat = f.phase;
    const unit = f.length / LENGTH;
    // Body wave: nothing at the head, wide at the tail, travelling backwards.
    f.spine.forEach((p, i) => {
      const s = i / (JOINTS - 1);
      const a = f.spine[Math.max(0, i - 1)];
      const b = f.spine[Math.min(JOINTS - 1, i + 1)];
      const dir = Math.atan2(a.y - b.y, a.x - b.x);
      const sway = f.length * (0.007 * Math.cos(beat) * (1 - s) + 0.075 * s * s * Math.sin(beat - s * 3.4));
      bend[i].x = p.x - Math.sin(dir) * sway;
      bend[i].y = p.y + Math.cos(dir) * sway;
    });
    for (let i = 0; i < JOINTS; i++) {
      const a = bend[Math.max(0, i - 1)];
      const b = bend[Math.min(JOINTS - 1, i + 1)];
      const dir = Math.atan2(a.y - b.y, a.x - b.x);
      bend[i].dir = i ? bend[i - 1].dir + turn(bend[i - 1].dir, dir) : dir;
    }
    const spread = 1 + 0.1 * Math.sin(beat * 2 - 2.2) - Math.min(0.12, Math.max(0, f.speed / f.length - 0.3) * 0.2);
    const flapL = Math.sin(beat * 0.9 + 0.4);
    const flapR = Math.sin(beat * 0.9 + 1.7);
    for (let n = 0; n < count; n++) {
      const v = rest[n];
      let { d } = v;
      let along = v.s * (JOINTS - 1);
      // Waves running out along the fin rays, seen as folds.
      const fold = Math.sin(beat * 1.25 - v.root * 0.0115 + v.ray * 2.6) * 0.62 + Math.sin(beat * 0.8 - v.root * 0.007 - v.ray * 5.2) * 0.38;
      let z = v.silk * fold;
      d *= 1 + (spread - 1) * v.silk;
      d += v.silk * 17 * Math.sin(beat - v.root * 0.009 + v.ray * 3.4);
      along += v.silk * 0.34 * Math.sin(beat * 1.1 - v.ray * 4.2 - v.root * 0.004);
      // Pectoral fins row: they fold towards the body and open again.
      if (v.left > 0) {
        const o = 320 - v.x;
        d += v.left * o * (0.2 + 0.2 * flapL);
        along += v.left * o * 0.0062 * flapL;
        z += v.left * 0.34 * Math.sin(beat * 0.9 + 0.4 - o * 0.012);
      }
      if (v.right > 0) {
        const o = v.x - 450;
        d -= v.right * o * (0.16 + 0.22 * flapR);
        along += v.right * o * 0.006 * flapR;
        z += v.right * 0.36 * Math.sin(beat * 0.9 + 1.7 - o * 0.014);
      }
      if (v.skirt > 0) along += v.skirt * 0.3 * Math.sin(beat - 1.2 - v.x * 0.008);
      lift[n] = z;

      const i = clamp(Math.floor(along), 0, JOINTS - 2);
      const m = along - i;
      const p = bend[i];
      const q = bend[i + 1];
      const t = clamp(m, 0, 1);
      // Wide parts follow a calmer direction, so the sheet never folds over itself.
      let dir = p.dir + (q.dir - p.dir) * t;
      const wide = clamp(Math.abs(d) / 420, 0, 1) * 0.55;
      if (wide > 0.02) {
        const e = bend[Math.max(0, i - 3)].dir;
        const g = bend[Math.min(JOINTS - 1, i + 4)].dir;
        dir += ((e + g) / 2 - dir) * wide;
      }
      moving[n * 3] = p.x + (q.x - p.x) * m - Math.sin(dir) * d * unit;
      moving[n * 3 + 1] = p.y + (q.y - p.y) * m + Math.cos(dir) * d * unit;
    }
    for (let r = 0, n = 0; r <= ROWS; r++) {
      for (let k = 0; k <= COLS; k++, n++) {
        const side = lift[k < COLS ? n + 1 : n] - lift[k ? n - 1 : n];
        const down = lift[r < ROWS ? n + COLS + 1 : n] - lift[r ? n - COLS - 1 : n];
        moving[n * 3 + 2] = clamp(side * 1.5 - down * 0.9, -0.5, 0.6);
      }
    }
  }

  return {
    resize(w, h, ratio) {
      canvas.width = Math.round(w * ratio);
      canvas.height = Math.round(h * ratio);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(sizeAt, w, h);
    },
    ready: () => ready,
    clear: () => { gl.disable(gl.SCISSOR_TEST); gl.clear(gl.COLOR_BUFFER_BIT); },
    // Nothing is ever painted above `top` or below `bottom`.
    draw(f, top, bottom) {
      gl.disable(gl.SCISSOR_TEST);
      gl.clear(gl.COLOR_BUFFER_BIT);
      if (!ready) return;
      const k = canvas.height / canvas.clientHeight;
      gl.enable(gl.SCISSOR_TEST);
      gl.scissor(0, Math.ceil(canvas.height - bottom * k), canvas.width, Math.max(0, Math.floor((bottom - top) * k)));
      shape(f);
      gl.bindBuffer(gl.ARRAY_BUFFER, live);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, moving);
      gl.uniform2f(shiftAt, f.length * 0.035, f.length * 0.085);
      gl.uniform1f(shadeAt, 0.24);
      gl.blendEquation(gl.MAX);
      gl.drawElements(gl.TRIANGLES, index.length, gl.UNSIGNED_SHORT, 0);
      gl.blendEquation(gl.FUNC_ADD);
      gl.uniform2f(shiftAt, 0, 0);
      gl.uniform1f(shadeAt, 0);
      gl.drawElements(gl.TRIANGLES, index.length, gl.UNSIGNED_SHORT, 0);
    },
  };
}
