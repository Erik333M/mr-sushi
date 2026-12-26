// The prize wheel as a real 3D object: lacquered rim, brass trims, lamps, glossy slices and food on top.
// Loaded only when somebody opens the wheel.
import {
  AdditiveBlending, BackSide, BoxGeometry, CanvasTexture, CapsuleGeometry, Color, CylinderGeometry, DirectionalLight, ExtrudeGeometry, Group,
  InstancedMesh, LatheGeometry, Matrix4, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial, NeutralToneMapping, PCFShadowMap,
  PerspectiveCamera, PlaneGeometry, PMREMGenerator, Scene, RepeatWrapping, ShadowMaterial, Shape, SphereGeometry, SRGBColorSpace, TextureLoader, TorusGeometry, Vector2, WebGLRenderer,
} from 'three';
import { MARK } from './Logo';

const TAU = Math.PI * 2;
const LAMPS = 24;
const FONT = "'Montserrat Variable', 'Noto Sans Armenian Variable', sans-serif";
const INNER = 0.42;
const OUTER = 2.02;

// A photo studio around the wheel: soft boxes that the lacquer and the brass reflect.
function studio(renderer) {
  const room = new Scene();
  const wall = new Mesh(new BoxGeometry(20, 20, 20), new MeshBasicMaterial({ color: new Color(0.4, 0.35, 0.34), side: BackSide }));
  room.add(wall);
  const panel = (w, h, x, y, z, power, tint = [1, 1, 1]) => {
    const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ color: new Color(...tint).multiplyScalar(power) }));
    m.position.set(x, y, z);
    m.lookAt(0, 0, 0);
    room.add(m);
  };
  panel(9, 3, -2, 8, 4, 9);
  panel(2.4, 9, -8.5, 1, 4, 5, [1, 0.96, 0.9]);
  panel(2, 7, 8.5, 0, 3, 3.4, [0.86, 0.95, 1]);
  panel(7, 1.6, 1, -8, 5, 1.6, [1, 0.8, 0.74]);
  panel(16, 5, 0, -1, -9, 0.25, [0.5, 0.2, 0.2]);
  const maker = new PMREMGenerator(renderer);
  const { texture } = maker.fromScene(room, 0.035);
  maker.dispose();
  room.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); });
  return texture;
}

function drawing(size, paint) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d');
  g.translate(size / 2, size / 2);
  paint(g, size);
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

const place = (mesh, radius, angle, z) => {
  mesh.position.set(Math.sin(angle) * radius, Math.cos(angle) * radius, z);
  mesh.rotation.z = -angle;
  return mesh;
};

export async function createWheel(holder, { slices, fills, calm }) {
  const renderer = new WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' });
  renderer.toneMapping = NeutralToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  holder.append(renderer.domElement);
  const scene = new Scene();
  scene.environment = studio(renderer);
  const camera = new PerspectiveCamera(26, 1, 9, 22);
  camera.position.set(0, 0.05, 14.4);

  const sun = new DirectionalLight(0xfff3e4, 1.75);
  sun.position.set(-3.6, 6, 8);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1536, 1536);
  Object.assign(sun.shadow.camera, { left: -3.6, right: 3.6, top: 3.6, bottom: -3.6, near: 2, far: 18 });
  sun.shadow.radius = 5;
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.02;
  scene.add(sun);

  const lacquer = (color, more) => new MeshPhysicalMaterial({ color, roughness: 0.34, clearcoat: 1, clearcoatRoughness: 0.09, envMapIntensity: 0.62, ...more });
  const brass = new MeshStandardMaterial({ color: '#f1c48e', metalness: 1, roughness: 0.2, envMapIntensity: 1.15 });
  const steel = new MeshStandardMaterial({ color: '#fbe3cd', metalness: 1, roughness: 0.13, envMapIntensity: 1.15 });
  const solid = (geometry, material, parent, shadow = true) => {
    const m = new Mesh(geometry, material);
    m.castShadow = shadow;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  };

  const stand = new Group();
  scene.add(stand);
  const wheel = new Group();
  stand.add(wheel);

  // The fixed rim.
  const lathe = (points, material, parent) => {
    const m = solid(new LatheGeometry(points.map(([x, y]) => new Vector2(x, y)), 144), material, parent);
    m.rotation.x = Math.PI / 2;
    return m;
  };
  const bow = Array.from({ length: 15 }, (_, i) => { const a = (i / 14) * Math.PI; return [2.36 - Math.cos(a) * 0.25, 0.1 + Math.sin(a) * 0.2]; });
  lathe([[2.08, -0.34], [2.11, 0.1], ...bow, [2.61, 0.1], [2.64, -0.34], [2.08, -0.34]].reverse(), lacquer('#e4002d', { roughness: 0.28 }), stand);
  const ring = (radius, tube, z, material) => { const m = solid(new TorusGeometry(radius, tube, 20, 160), material, stand); m.position.z = z; };
  ring(2.09, 0.052, 0.14, brass);
  ring(2.63, 0.062, 0.08, brass);
  ring(2.65, 0.045, -0.16, steel);
  const back = solid(new CylinderGeometry(2.5, 2.5, 0.1, 96), new MeshStandardMaterial({ color: '#5c0716', roughness: 0.6 }), stand);
  back.rotation.x = Math.PI / 2;
  back.position.z = -0.33;

  // Lamps around the rim, each in a brass cup.
  const lamps = [];
  const shine = drawing(64, (g) => {
    const glow = g.createRadialGradient(0, 0, 0, 0, 0, 32);
    glow.addColorStop(0, '#ffd590b0');
    glow.addColorStop(0.35, '#ffb04a48');
    glow.addColorStop(1, '#ff900000');
    g.fillStyle = glow;
    g.fillRect(-32, -32, 64, 64);
  });
  const cup = new TorusGeometry(0.078, 0.02, 10, 28);
  const bulb = new SphereGeometry(0.072, 20, 14);
  for (let i = 0; i < LAMPS; i++) {
    const a = ((i + 0.5) / LAMPS) * TAU;
    place(solid(cup, brass, stand), 2.36, a, 0.3);
    const lamp = place(solid(bulb, new MeshPhysicalMaterial({ color: '#fff4e2', emissive: '#ffc169', emissiveIntensity: 0.6, roughness: 0.12, clearcoat: 1 }), stand, false), 2.36, a, 0.315);
    const glow = place(new Mesh(new PlaneGeometry(0.5, 0.5), new MeshBasicMaterial({ map: shine, transparent: true, depthWrite: false, blending: AdditiveBlending, toneMapped: false })), 2.36, a, 0.4);
    glow.renderOrder = 5;
    stand.add(glow);
    lamps.push([lamp.material, glow.material]);
  }

  // Slices: rounded glossy tiles with brass fins between them.
  // Their surface is embossed with the Japanese wave pattern.
  const waves = drawing(128, (g) => {
    g.fillStyle = '#808080';
    g.fillRect(-64, -64, 128, 128);
    for (let row = -2; row <= 6; row++) {
      for (let k = -2; k <= 2; k++) {
        const x = k * 64 + (row % 2 ? 32 : 0);
        const y = -64 + row * 16 + 16;
        [32, 23, 14, 5].forEach((r, i) => {
          g.beginPath();
          g.arc(x, y, r, 0, TAU);
          g.fillStyle = i % 2 ? '#b4b4b4' : '#6c6c6c';
          g.fill();
        });
      }
    }
  });
  waves.wrapS = waves.wrapT = RepeatWrapping;
  waves.repeat.set(1.9, 1.9);
  waves.colorSpace = '';
  const step = TAU / slices.length;
  const tile = new Shape();
  const lead = 0.035;
  const at = (r, side) => { const a = Math.PI / 2 + side * (step / 2 - lead / r); return [Math.cos(a) * r, Math.sin(a) * r, a]; };
  const [ax, ay] = at(INNER, 1);
  tile.moveTo(ax, ay);
  tile.lineTo(...at(OUTER, 1).slice(0, 2));
  tile.absarc(0, 0, OUTER, at(OUTER, 1)[2], at(OUTER, -1)[2], true);
  tile.lineTo(...at(INNER, -1).slice(0, 2));
  tile.absarc(0, 0, INNER, at(INNER, -1)[2], ax ? at(INNER, 1)[2] : 0, false);
  const tileShape = new ExtrudeGeometry(tile, { depth: 0.08, bevelEnabled: true, bevelSize: 0.034, bevelThickness: 0.045, bevelSegments: 5, curveSegments: 40 });
  const base = solid(new CylinderGeometry(2.07, 2.07, 0.08, 96), brass, wheel);
  base.rotation.x = Math.PI / 2;
  base.position.z = -0.09;
  const fin = new CapsuleGeometry(0.024, OUTER - INNER - 0.02, 6, 14);
  const peg = new CapsuleGeometry(0.038, 0.15, 6, 16);
  const pegs = new InstancedMesh(peg, steel, slices.length);
  pegs.castShadow = true;
  wheel.add(pegs);
  const label = new Group();
  wheel.add(label);
  const loader = new TextureLoader();
  const dropShadow = drawing(128, (g) => {
    const glow = g.createRadialGradient(0, 0, 4, 0, 0, 60);
    glow.addColorStop(0, '#2a0b14aa');
    glow.addColorStop(1, '#2a0b1400');
    g.fillStyle = glow;
    g.fillRect(-64, -64, 128, 128);
  });
  const decal = (map, w, h = w) => {
    const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ map, transparent: true, depthWrite: false, toneMapped: false }));
    m.renderOrder = 2;
    return m;
  };
  const photos = {};
  const waiting = [];
  slices.forEach((s, i) => {
    const a = i * step;
    const t = solid(tileShape, lacquer(fills[i % fills.length], { bumpMap: waves, bumpScale: 1.6, roughness: 0.38, emissive: fills[i % fills.length], emissiveIntensity: i % fills.length ? 0.16 : 0.05 }), wheel);
    t.rotation.z = -a;
    place(solid(fin, brass, wheel), (INNER + OUTER) / 2, a + step / 2, 0.135);
    const m = new Matrix4().makeRotationX(Math.PI / 2);
    const b = a + step / 2;
    pegs.setMatrixAt(i, m.setPosition(Math.sin(b) * 1.95, Math.cos(b) * 1.95, 0.2));
    if (s.photo) {
      photos[s.photo] ??= loader.loadAsync(s.photo).then((p) => { p.colorSpace = SRGBColorSpace; p.anisotropy = 8; return p; });
      waiting.push(photos[s.photo].then((p) => {
        const under = place(decal(dropShadow, 0.98, 0.76), 1.06, a, 0.165);
        under.position.x += 0.06;
        under.position.y -= 0.1;
        wheel.add(under);
        const food = place(decal(p, s.wide ? 0.86 : 0.76), s.wide ? 1.12 : 1.08, a, 0.24);
        food.renderOrder = 3;
        wheel.add(food);
      }).catch(() => {}));
    }
  });

  // Soft shade where the slices meet the rim and the hub.
  const shade = decal(drawing(512, (g) => {
    const ringShade = g.createRadialGradient(0, 0, 50, 0, 0, 256);
    ringShade.addColorStop(0, '#2a0b1460');
    ringShade.addColorStop(0.16, '#2a0b1410');
    ringShade.addColorStop(0.45, '#ffffff20');
    ringShade.addColorStop(0.78, '#2a0b1404');
    ringShade.addColorStop(0.97, '#2a0b1450');
    ringShade.addColorStop(1, '#2a0b1400');
    g.fillStyle = ringShade;
    g.beginPath();
    g.arc(0, 0, 255, 0, TAU);
    g.fill();
  }), 4.14);
  shade.position.z = 0.15;
  shade.renderOrder = 1;
  wheel.add(shade);

  // The hub, with the brand mark set into lacquer.
  lathe([[0.4, 0.2], [0.43, 0.2], [0.5, 0.17], [0.54, 0.1], [0.52, 0.02], [0, 0.02]], brass, wheel);
  const cap = Array.from({ length: 13 }, (_, i) => { const a = (i / 12) * (Math.PI / 2); return [Math.sin(a) * 0.4, 0.17 + Math.cos(a) * 0.15]; });
  lathe(cap.reverse(), lacquer('#e4002d', { roughness: 0.22 }), wheel);
  const mark = decal(drawing(256, (g) => {
    g.scale(7.4, 7.4);
    g.translate(-621.94, 308.965);
    g.fillStyle = '#fff';
    g.fill(new Path2D(MARK));
  }), 0.44);
  mark.position.z = 0.335;
  mark.renderOrder = 4;
  wheel.add(mark);

  // The pointer hangs from the rim and is flicked by every peg.
  const drop = (r, tip) => {
    const s = new Shape();
    s.moveTo(0, -tip);
    s.bezierCurveTo(r * 0.45, -tip * 0.52, r, -r * 0.75, r, 0);
    s.absarc(0, 0, r, 0, Math.PI, false);
    s.bezierCurveTo(-r, -r * 0.75, -r * 0.45, -tip * 0.52, 0, -tip);
    return s;
  };
  const pointer = new Group();
  pointer.position.set(0, 2.5, 0.42);
  stand.add(pointer);
  const bevel = { bevelEnabled: true, bevelSegments: 8, curveSegments: 40 };
  solid(new ExtrudeGeometry(drop(0.25, 0.74), { ...bevel, depth: 0.05, bevelSize: 0.045, bevelThickness: 0.05 }), brass, pointer);
  const inlay = solid(new ExtrudeGeometry(drop(0.18, 0.55), { ...bevel, depth: 0.04, bevelSize: 0.03, bevelThickness: 0.05 }), lacquer('#fffaf6', { roughness: 0.2 }), pointer);
  inlay.position.z = 0.09;
  const pin = solid(new SphereGeometry(0.095, 28, 20), steel, pointer);
  pin.position.z = 0.2;

  const wall = new Mesh(new PlaneGeometry(14, 14), new ShadowMaterial({ opacity: 0.17, color: '#3a0a14' }));
  wall.position.z = -0.42;
  wall.receiveShadow = true;
  scene.add(wall);

  let angle = 0, frame = 0, gone = false, spin = null, flick = 0, lastPeg = 0, party = 0, tiltX = 0, tiltY = 0, aimX = 0, aimY = 0, last = 0;
  const paint = () => renderer.render(scene, camera);
  const turnTo = (degrees) => { angle = degrees; wheel.rotation.z = (-angle * Math.PI) / 180; };
  const size = new ResizeObserver(() => {
    const side = holder.clientWidth;
    if (!side) return;
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
    renderer.setSize(side, side, false);
    paint();
  });

  const tick = (now) => {
    if (gone) return;
    frame = requestAnimationFrame(tick);
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
    last = now;
    let speed = 0;
    if (spin) {
      spin.start ??= now;
      const p = Math.min(1, (now - spin.start) / spin.time);
      // A short wind-up, then a long, heavy slowdown.
      const back = 0.06;
      const eased = p < back ? -0.004 * Math.sin((p / back) * Math.PI) : 1 - (1 - (p - back) / (1 - back)) ** 3.6;
      const before = angle;
      turnTo(spin.from + (spin.to - spin.from) * eased);
      speed = (angle - before) / dt;
      if (p === 1) {
        const { done } = spin;
        spin = null;
        party = 3.2;
        done();
      }
    }
    const pegNow = Math.floor((angle - 180 / slices.length) / (360 / slices.length));
    if (pegNow !== lastPeg && spin) flick = Math.min(0.5, 0.26 + speed / 2600);
    lastPeg = pegNow;
    flick *= Math.exp(-dt * 13);
    pointer.rotation.z = -flick;
    party = Math.max(0, party - dt);
    lamps.forEach(([m, glow], i) => {
      const chase = spin ? (Math.sin(now / 70 - i * 0.8) + 1) / 2 : party ? (Math.floor(now / 160) + i) % 2 : (Math.sin(now / 620 + i * Math.PI) + 1) / 2 * 0.55 + 0.2;
      m.emissiveIntensity = 0.25 + chase * 1.7;
      glow.opacity = chase;
    });
    tiltX += (aimX - tiltX) * Math.min(1, dt * 5);
    tiltY += (aimY - tiltY) * Math.min(1, dt * 5);
    stand.rotation.set(-0.26 + tiltY + Math.sin(now / 1900) * 0.015, 0.2 + tiltX + Math.sin(now / 2500) * 0.03, 0);
    paint();
  };
  const look = (e) => {
    const r = holder.getBoundingClientRect();
    aimX = Math.max(-1, Math.min(1, (e.clientX - r.left) / r.width * 2 - 1)) * 0.2;
    aimY = Math.max(-1, Math.min(1, (e.clientY - r.top) / r.height * 2 - 1)) * 0.14;
  };
  stand.rotation.set(-0.26, 0.2, 0);

  const api = {
    turnTo: (degrees) => { turnTo(degrees); if (calm) paint(); },
    spinTo: (degrees, time) => new Promise((done) => { spin = { from: angle, to: degrees, time, done }; }),
    // Words are drawn again when the language changes.
    async write(texts) {
      await Promise.all(texts.map((t) => Promise.all([document.fonts.load(`800 60px ${FONT}`, t), document.fonts.load(`900 60px ${FONT}`, t)]))).catch(() => {});
      if (gone) return;
      label.children.slice().forEach((m) => { m.material.map.dispose(); m.material.dispose(); m.geometry.dispose(); label.remove(m); });
      texts.forEach((text, i) => {
        const big = !slices[i].photo;
        const light = i % fills.length === 0;
        const m = decal(drawing(512, (g, s) => {
          let px = big ? 190 : 74;
          g.textAlign = 'center';
          g.textBaseline = 'middle';
          const font = () => { g.font = `${big ? 900 : 800} ${px}px ${FONT}`; };
          for (font(); g.measureText(text).width > s * (big ? 0.96 : 0.94); font()) px -= 4;
          // Raised lettering: a light edge above, a dark one below.
          g.fillStyle = light ? '#7a001966' : '#2a0b1444';
          g.fillText(text, 0, big ? 7 : 4);
          g.fillStyle = light ? '#fff' : '#2a0b14';
          g.fillText(text, 0, 0);
        }), big ? 1.02 : 1.12);
        label.add(place(m, big ? 1.38 : 1.76, i * step, 0.18));
      });
      paint();
    },
    destroy() {
      gone = true;
      cancelAnimationFrame(frame);
      size.disconnect();
      removeEventListener('pointermove', look);
      scene.traverse((o) => { o.geometry?.dispose(); o.material?.map?.dispose(); o.material?.dispose(); });
      scene.environment.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    },
    // Only for making the small pictures of the wheel.
    parts: { scene, stand, wheel, camera, renderer, wall, pointer, sun, paint },
  };
  await Promise.all(waiting);
  if (!gone) {
    size.observe(holder);
    if (!calm) {
      addEventListener('pointermove', look, { passive: true });
      frame = requestAnimationFrame(tick);
    }
  }
  return api;
}
