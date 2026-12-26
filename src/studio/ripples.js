// Real koi footage under a simulated water surface. The surface is a height field that
// spreads like a real ripple; its slope bends the footage and catches the light.
const QUAD = `#version 300 es
in vec2 p; out vec2 uv; void main(){uv=p*.5+.5;gl_Position=vec4(p,0.,1.);}`;

const STEP = `#version 300 es
precision highp float; in vec2 uv; out vec4 o;
uniform sampler2D last; uniform vec2 texel; uniform vec4 touch; uniform float aspect;
void main(){
  vec2 c=texture(last,uv).rg;
  float n=texture(last,uv+vec2(0.,texel.y)).r+texture(last,uv-vec2(0.,texel.y)).r
         +texture(last,uv+vec2(texel.x,0.)).r+texture(last,uv-vec2(texel.x,0.)).r;
  float v=(c.g+(n*.25-c.r)*1.7)*.992;
  float h=(c.r+v)*.997;
  float d=length((uv-touch.xy)*vec2(aspect,1.));
  h-=touch.w*exp(-d*d/(touch.z*touch.z));
  o=vec4(h,v,0.,1.);
}`;

const SHOW = `#version 300 es
precision highp float; in vec2 uv; out vec4 o;
uniform sampler2D surface,a,b; uniform vec2 texel,view; uniform float mixAmount,wide,ready;
vec3 film(sampler2D s,vec2 q){
  // q has its origin at the top left. Wide windows turn the portrait film on its side.
  float va=view.x/view.y, fa=wide>.5?16./9.:9./16.;
  vec2 k=va>fa?vec2(1.,fa/va):vec2(va/fa,1.);
  q=(q-.5)*k+.5;
  q=wide>.5?vec2(1.-q.y,q.x):q;
  return texture(s,q).rgb;
}
void main(){
  float l=texture(surface,uv-vec2(texel.x,0.)).r, r=texture(surface,uv+vec2(texel.x,0.)).r;
  float d=texture(surface,uv-vec2(0.,texel.y)).r, u=texture(surface,uv+vec2(0.,texel.y)).r;
  vec2 g=vec2(r-l,u-d);
  vec2 q=vec2(uv.x,1.-uv.y)+vec2(-g.x,g.y)*.3;
  q=clamp(q,.002,.998);
  vec3 c=mix(film(a,q),film(b,q),mixAmount);
  // Slopes facing the sky brighten, slopes facing away darken; steep ones glint.
  float tilt=dot(-g,vec2(-.6,.8));
  c+=vec3(.72,.86,.95)*(clamp(tilt*2.4,-.12,.3)+smoothstep(.03,.16,tilt)*.22);
  o=vec4(mix(vec3(.141,.22,.29),c,ready),1.);
}`;

const FADE = 1.1; // seconds of film shared by the end of one pass and the start of the next
const RATE = 0.55;

export function createRipples(canvas, { large, small, still: picture }, still) {
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false });
  if (!gl || !gl.getExtension('EXT_color_buffer_float')) return null;
  gl.getExtension('OES_texture_float_linear');

  const build = (fragment) => {
    const p = gl.createProgram();
    for (const [type, source] of [[gl.VERTEX_SHADER, QUAD], [gl.FRAGMENT_SHADER, fragment]]) {
      const s = gl.createShader(type);
      gl.shaderSource(s, source);
      gl.compileShader(s);
      gl.attachShader(p, s);
    }
    gl.bindAttribLocation(p, 0, 'p');
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
      if (!gl.isContextLost()) console.warn('Water shader:', gl.getProgramInfoLog(p));
      return null;
    }
    const names = {};
    for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) {
      const { name } = gl.getActiveUniform(p, i);
      names[name] = gl.getUniformLocation(p, name);
    }
    return { p, u: names };
  };
  const step = build(STEP);
  const show = build(SHOW);
  if (!step || !show) return null;

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  const texture = () => {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) {
      gl.texParameteri(gl.TEXTURE_2D, k, v);
    }
    return t;
  };

  const url = Math.min(window.innerWidth, window.innerHeight) < 700 ? small : large;
  let films = [];
  let surfaces = [];
  let sim = [1, 1];
  let size = [1, 1];
  let touches = [];
  let running = false;
  let frame = 0;
  let ready = 0;
  let current = 0;
  let clock = 0;
  let pictured = false;
  let shownAt = 0;
  let blobUrl = '';
  const leaving = new AbortController();

  function load() {
    films = [0, 1].map((i) => {
      const video = document.createElement('video');
      Object.assign(video, { crossOrigin: 'anonymous', muted: true, playsInline: true, preload: 'auto' });
      const tex = texture();
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([36, 56, 74, 255]));
      const film = { video, tex };
      video.addEventListener('loadeddata', () => {
        if (still) video.currentTime = 2.6;
        else if (i === current && running) play(film);
      });
      video.addEventListener('seeked', () => {
        if (!still || i !== 0) return;
        ready = 1;
        draw();
      });
      return film;
    });
    // One download feeds both copies, so the second is always ready for the crossfade.
    const use = (src) => films.forEach((f) => { f.video.src = src; });
    fetch(url, { signal: leaving.signal })
      .then((r) => (r.ok ? r.blob() : Promise.reject(new Error(`Film: ${r.status}`))))
      .then((blob) => {
        if (leaving.signal.aborted) return;
        blobUrl = URL.createObjectURL(blob);
        use(blobUrl);
      })
      .catch(() => {
        if (!leaving.signal.aborted) use(url);
      });
  }

  // A light photo of the same pond fills in until the film arrives.
  function preview() {
    const image = new Image();
    image.crossOrigin = 'anonymous';
    image.onload = () => {
      if (films[0].video.readyState >= 2 || gl.isContextLost()) return;
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, films[0].tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
      pictured = true;
      if (still) ready = 1;
      if (!running) draw();
    };
    image.src = picture;
  }

  const play = (film) => {
    film.video.playbackRate = RATE;
    film.video.play().catch(() => {}); // Low-power mode can refuse; the last frame stays.
  };

  function draw() {
    let mixAmount = 0;
    const now = films[current];
    const next = films[1 - current];
    const left = now.video.duration - now.video.currentTime;
    if (!still && left < FADE && next.video.readyState >= 2) {
      if (next.video.paused && running) {
        next.video.currentTime = 0;
        play(next);
      }
      mixAmount = Math.min(1, 1 - left / FADE);
      if (now.video.ended || left < 0.03) {
        now.video.pause();
        now.video.currentTime = 0;
        current = 1 - current;
        mixAmount = 0;
      }
    }
    if (!still && running && films[current].video.ended) {
      films[current].video.currentTime = 0;
      play(films[current]);
    }
    if (!still && (pictured || films[current].video.readyState >= 2)) {
      shownAt ||= performance.now();
      ready = Math.min(1, (performance.now() - shownAt) / 700);
    }

    // Surface
    gl.useProgram(step.p);
    gl.viewport(0, 0, ...sim);
    gl.uniform2f(step.u.texel, 1 / sim[0], 1 / sim[1]);
    gl.uniform1f(step.u.aspect, size[0] / size[1]);
    gl.activeTexture(gl.TEXTURE0);
    // 75 steps a second whatever the screen's refresh rate, so ripples always spread at one speed.
    const at = performance.now();
    const steps = Math.min(6, Math.floor((at - clock) * 0.075));
    clock = steps === 6 ? at : clock + steps / 0.075;
    for (let i = 0; i < steps; i++) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, surfaces[1].fb);
      gl.bindTexture(gl.TEXTURE_2D, surfaces[0].tex);
      gl.uniform4f(step.u.touch, ...(touches.shift() ?? [0, 0, 1, 0]));
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      surfaces.reverse();
    }

    // Picture
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.useProgram(show.p);
    gl.bindTexture(gl.TEXTURE_2D, surfaces[0].tex);
    [films[current], films[1 - current]].forEach((film, i) => {
      gl.activeTexture(gl.TEXTURE1 + i);
      gl.bindTexture(gl.TEXTURE_2D, film.tex);
      if (film.video.readyState >= 2 && (i === 0 || mixAmount > 0)) {
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, film.video);
      }
    });
    gl.uniform1i(show.u.surface, 0);
    gl.uniform1i(show.u.a, 1);
    gl.uniform1i(show.u.b, 2);
    gl.uniform2f(show.u.texel, 1 / sim[0], 1 / sim[1]);
    gl.uniform2f(show.u.view, ...size);
    gl.uniform1f(show.u.wide, size[0] > size[1] ? 1 : 0);
    gl.uniform1f(show.u.mixAmount, mixAmount);
    gl.uniform1f(show.u.ready, ready);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  const loop = () => {
    if (!running) return;
    draw();
    frame = requestAnimationFrame(loop);
  };

  return {
    load() {
      load();
      preview();
    },
    resize() {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (!w || !h || (w === size[0] && h === size[1])) return;
      size = [w, h];
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      const cell = 4;
      sim = [Math.ceil(w / cell), Math.ceil(h / cell)];
      for (const s of surfaces) {
        gl.deleteFramebuffer(s.fb);
        gl.deleteTexture(s.tex);
      }
      gl.activeTexture(gl.TEXTURE0);
      surfaces = [0, 1].map(() => {
        const tex = texture();
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, ...sim, 0, gl.RGBA, gl.HALF_FLOAT, null);
        const fb = gl.createFramebuffer();
        gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
        gl.clearColor(0, 0, 0, 1);
        gl.clear(gl.COLOR_BUFFER_BIT);
        return { tex, fb };
      });
      if (!running && films.length) draw();
    },
    /** x and y in CSS pixels from the canvas's top left; radius in pixels. */
    touch(x, y, radius, depth) {
      if (running && touches.length < 12) touches.push([x / size[0], 1 - y / size[1], radius / size[1], depth]);
    },
    start() {
      if (running || still) return;
      running = true;
      if (films[current].video.readyState >= 2) play(films[current]);
      loop();
    },
    stop() {
      running = false;
      cancelAnimationFrame(frame);
      for (const f of films) f.video.pause();
    },
    destroy() {
      this.stop();
      leaving.abort();
      if (blobUrl) URL.revokeObjectURL(blobUrl);
      for (const f of films) {
        f.video.removeAttribute('src');
        f.video.load();
      }
    },
  };
}
