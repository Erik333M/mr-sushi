import { useEffect, useRef } from 'react';
import { still } from './Swim';

const VERTEX = '#version 300 es\nvoid main(){vec2 p=vec2(gl_VertexID==1?3.0:-1.0,gl_VertexID==2?3.0:-1.0);gl_Position=vec4(p,0.0,1.0);}';
// Sunlight through moving water, on the brand blue, with rings where the pointer touches.
const FRAGMENT = `#version 300 es
precision highp float;
uniform vec2 size; uniform float time; uniform vec3 drops[8];
out vec4 o;
float net(vec2 p, float t) {
  vec2 i = p; float c = 1.0;
  for (int n = 0; n < 4; n++) {
    float k = t * (1.0 - 3.5 / float(n + 1));
    i = p + vec2(cos(k - i.x) + sin(k + i.y), sin(k - i.y) + cos(k + i.x));
    c += 1.0 / length(vec2(p.x / (sin(i.x + k) / 0.006), p.y / (cos(i.y + k) / 0.006)));
  }
  return pow(abs(1.17 - pow(c / 4.0, 1.4)), 7.0);
}
void main() {
  vec2 p = gl_FragCoord.xy / size.y;
  float ring = 0.0; vec2 push = vec2(0.0);
  for (int n = 0; n < 8; n++) {
    float age = time - drops[n].z;
    if (drops[n].z <= 0.0 || age > 3.2) continue;
    vec2 d = p - drops[n].xy; float r = length(d);
    float w = sin((r - age * 0.24) * 60.0) * exp(-pow((r - age * 0.24) * 13.0, 2.0)) * exp(-age * 1.3);
    ring += w; push += normalize(d + 0.0001) * w * 0.05;
  }
  vec2 q = mod((p + push) * 5.2, 6.28318) - 250.0;
  float light = clamp(net(q, time * 0.32 + 20.0), 0.0, 1.0);
  vec3 blue = mix(vec3(0.50, 0.82, 0.96), vec3(0.62, 0.88, 0.985), gl_FragCoord.y / size.y);
  o = vec4(blue + light * 0.2 + ring * 0.09, 1.0);
}`;

export default function Water() {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    const box = el.parentElement;
    const gl = el.getContext('webgl2', { alpha: false, antialias: false });
    if (!gl) return undefined;
    const program = gl.createProgram();
    for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]]) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return undefined;
    gl.useProgram(program);
    const at = (n) => gl.getUniformLocation(program, n);
    const [sizeAt, timeAt, dropsAt] = [at('size'), at('time'), at('drops')];
    const drops = new Float32Array(24);
    const began = performance.now();
    const time = () => (performance.now() - began) / 1000 + 1;
    let frame = 0, next = 0, lastX = 0, lastY = 0, lastDraw = 0;
    const draw = () => {
      gl.uniform2f(sizeAt, el.width, el.height);
      gl.uniform1f(timeAt, time());
      gl.uniform3fv(dropsAt, drops);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const tick = (now) => {
      frame = requestAnimationFrame(tick);
      if (now - lastDraw < 30) return;
      lastDraw = now;
      draw();
    };
    // Light patterns are soft, so half resolution is plenty.
    const size = new ResizeObserver(() => {
      el.width = Math.max(1, el.clientWidth / 2);
      el.height = Math.max(1, el.clientHeight / 2);
      gl.viewport(0, 0, el.width, el.height);
      draw();
    });
    size.observe(el);
    const drop = (e) => {
      if (e.type === 'pointermove' && Math.hypot(e.clientX - lastX, e.clientY - lastY) < 70) return;
      lastX = e.clientX;
      lastY = e.clientY;
      const r = el.getBoundingClientRect();
      drops.set([(e.clientX - r.left) / r.height, 1 - (e.clientY - r.top) / r.height, time()], next * 3);
      next = (next + 1) % 8;
    };
    // Give the graphics memory back once this page is gone.
    const release = () => setTimeout(() => { if (!el.isConnected) gl.getExtension('WEBGL_lose_context')?.loseContext(); });
    if (still()) return () => { size.disconnect(); release(); };
    box.addEventListener('pointermove', drop);
    box.addEventListener('pointerdown', drop);
    const seen = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(frame);
      if (e.isIntersecting) frame = requestAnimationFrame(tick);
    });
    seen.observe(el);
    return () => {
      cancelAnimationFrame(frame);
      size.disconnect();
      seen.disconnect();
      box.removeEventListener('pointermove', drop);
      box.removeEventListener('pointerdown', drop);
      release();
    };
  }, []);
  return <canvas ref={ref} className="water" aria-hidden="true" />;
}
