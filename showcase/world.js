// Cartel de letras gigantes. frame() recibe la lista de piezas de ese instante,
// así la página y el vídeo dibujan con el mismo código.
import {
  ACESFilmicToneMapping, AmbientLight, BoxGeometry, CanvasTexture, CylinderGeometry, DirectionalLight, DynamicDrawUsage, Fog,
  Group, HemisphereLight, InstancedMesh, LatheGeometry, Mesh, MeshBasicMaterial, MeshStandardMaterial, Object3D, PCFShadowMap,
  PerspectiveCamera, PlaneGeometry, RepeatWrapping, Scene, SphereGeometry, Sprite, SpriteMaterial, SRGBColorSpace, TorusGeometry,
  Vector2, Vector3, WebGLRenderer, Color,
} from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { Font } from 'three/addons/loaders/FontLoader.js';
import { TextGeometry } from 'three/addons/geometries/TextGeometry.js';

const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ez = x => { x = cl(x); return x * x * (3 - 2 * x); };
const lerp = (a, b, k) => a + (b - a) * k;
const rnd = i => { const s = Math.sin(i * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
const back = x => { x = cl(x); return 1 + 3.2 * (x - 1) ** 3 + 2.2 * (x - 1) ** 2; };
const COLORS = { ink: '#17130f', red: '#e5311d', gold: '#f5a800', cream: '#f8ecd2', coffee: '#6b3418', blue: '#1747c9' };

export function world(canvas, glyphs, { w, h, dpr = 1, shadow = 2048 } = {}) {
  const gl = new WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
  gl.toneMapping = ACESFilmicToneMapping; gl.toneMappingExposure = 1.12; gl.shadowMap.enabled = true; gl.shadowMap.type = PCFShadowMap; gl.setClearColor('#e5311d');
  const scene = new Scene(), cam = new PerspectiveCamera(36, 1, .1, 400); scene.fog = new Fog('#e8391f', 60, 150);
  const mat = (color, o = {}) => new MeshStandardMaterial({ color, roughness: .5, ...o });
  const mesh = (g, m, x = 0, y = 0, z = 0, p = scene) => { const o = new Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
  scene.add(new HemisphereLight('#fff4e0', '#d8644a', 1.5), new AmbientLight('#fff', .35));
  const sun = new DirectionalLight('#fff3dc', 2.7); sun.castShadow = true; sun.shadow.mapSize.set(shadow, shadow); sun.shadow.bias = -.0005; sun.shadow.normalBias = .03;
  Object.assign(sun.shadow.camera, { left: -17, right: 17, top: 17, bottom: -17, near: 1, far: 90 }); scene.add(sun, sun.target);

  // Suelo rojo con trama de puntos y franjas
  const tex = (n, f, rx = 1, ry = 1) => { const c = document.createElement('canvas'); c.width = c.height = n; f(c.getContext('2d'), n); const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.wrapS = t.wrapT = RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8; return t; };
  const floor = mesh(new PlaneGeometry(400, 400), mat('#fff', { roughness: .9, map: tex(64, (g, n) => { g.fillStyle = '#e5311d'; g.fillRect(0, 0, n, n); g.fillStyle = '#cf2613'; for (const [x, y] of [[16, 16], [48, 48]]) { g.beginPath(); g.arc(x, y, 9, 0, 7); g.fill(); } }, 260, 260) }), 0, -.62, 0); floor.rotation.x = -Math.PI / 2; floor.castShadow = false;
  for (const [x, z, l, wd, c] of [[-17, 4, 70, 3.2, COLORS.ink], [-21.5, 4, 70, 1.1, COLORS.cream], [19, -6, 80, 5, COLORS.gold], [24, -6, 80, 1.2, COLORS.ink]]) { const b = mesh(new BoxGeometry(wd, .25, l), mat(c, { roughness: .8 }), x, -.5, z); b.rotation.y = -.5; }
  const sheet = new Group(); scene.add(sheet);
  let paper = null, ring = null; const paperMap = tex(256, (g, n) => { g.fillStyle = '#f8ecd2'; g.fillRect(0, 0, n, n); for (let i = 0; i < 2600; i++) { g.fillStyle = rnd(i) < .5 ? '#0000000b' : '#ffffff30'; g.fillRect(rnd(i + .1) * n, rnd(i + .2) * n, 1 + rnd(i + .3) * 2, 1); } }, 3, 3);

  // Letras
  const font = new Font(glyphs), U = 1.55, D = .5, geo = {}, M = {}; const mats = c => M[c] ||= mat(COLORS[c] ?? c, { roughness: c === 'gold' ? .34 : c === 'ink' ? .8 : .5 });
  const shape = ch => geo[ch] ||= (() => { const g = new TextGeometry(ch, { font, size: U, depth: D, curveSegments: 5, bevelEnabled: true, bevelThickness: .07, bevelSize: .035, bevelSegments: 2 }); g.rotateX(-Math.PI / 2); g.translate(-adv(ch) / 2, 0, U * .36); return g; })();
  const has = ch => ch === ' ' || !!glyphs.glyphs[ch];
  const adv = ch => ch === ' ' ? U * .34 : (glyphs.glyphs[ch] ?? glyphs.glyphs['?']).ha / glyphs.resolution * U * 1.02;
  const pool = []; let used = 0;
  const put = it => { let m = pool[used]; if (!m) { m = new Mesh(); m.castShadow = m.receiveShadow = true; pool.push(m); scene.add(m); } used++; m.geometry = shape(has(it.ch) ? it.ch : '?'); m.material = mats(it.c ?? 'ink'); m.position.set(...it.p); m.rotation.set(it.rx ?? 0, it.ry ?? 0, it.rz ?? 0); const s = it.s ?? 1, q = it.sq ?? 1; m.scale.set(s * (1 + (1 - q) * .35), s * q, s * (1 + (1 - q) * .35)); m.visible = s > .002; };

  // Huecos: caja hundida con borde
  const slots = [...Array(3)].map(() => { const g = new Group(), edge = mesh(new RoundedBoxGeometry(1, .16, 1, 3, .07), mats('red'), 0, .06, 0, g), c = document.createElement('canvas'); c.width = 1024; c.height = 256; const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 8; const hole = mesh(new PlaneGeometry(1, 1), new MeshBasicMaterial({ map: t }), 0, .15, 0, g); hole.rotation.x = -Math.PI / 2; hole.castShadow = false; scene.add(g); return { g, edge, hole, t, c, key: '' }; });
  const slot = (s, o) => { s.g.visible = !!o && o.k !== 0; if (!s.g.visible) return; const { x, z, w, h = 2.15, label = '', k = 1, hot = 0 } = o; s.g.position.set(x, 0, z); s.g.scale.setScalar(k); s.edge.scale.set(w + .34, 1, h + .34); s.edge.material = mats(o.c ?? 'red'); s.hole.scale.set(w, h, 1); s.hole.material.color.set(hot ? new Color(1, 1, 1).lerp(new Color(2.2, 1.7, 1.2), hot) : '#fff');
    const key = label + w.toFixed(2) + h; if (key !== s.key) { s.key = key; const g = s.c.getContext('2d'), W = 1024, H = 256, sx = W / w, sy = H / h; g.fillStyle = '#2a1410'; g.fillRect(0, 0, W, H); let q = g.createLinearGradient(0, 0, 0, H * .4); q.addColorStop(0, '#000c'); q.addColorStop(1, '#0000'); g.fillStyle = q; g.fillRect(0, 0, W, H); q = g.createLinearGradient(0, 0, W * .06, 0); q.addColorStop(0, '#000a'); q.addColorStop(1, '#0000'); g.fillStyle = q; g.fillRect(0, 0, W, H); g.save(); g.scale(sx, sy); let f = 1.05; g.font = `${f}px Bowlby`; g.textAlign = 'center'; const tw = g.measureText(label).width; if (tw > w * .86) { f *= w * .86 / tw; g.font = `${f}px Bowlby`; } g.fillStyle = '#ff9d86'; g.fillText(label, w / 2, h / 2 + f * .36); g.restore(); s.t.needsUpdate = true; } };

  const plate = mesh(new RoundedBoxGeometry(1, .3, 2.3, 3, .12), mat(COLORS.blue, { roughness: .45 }));
  // Salpicaduras de tinta
  const ND = 720, dummy = new Object3D(), drops = new InstancedMesh(new SphereGeometry(1, 8, 6), new MeshStandardMaterial({ roughness: .4 }), ND); drops.instanceMatrix.setUsage(DynamicDrawUsage); drops.castShadow = true; drops.frustumCulled = false; scene.add(drops); for (let i = 0; i < ND; i++) drops.setColorAt(i, new Color(COLORS.ink));
  // Taza de café
  const cup = new Group(); scene.add(cup);
  mesh(new LatheGeometry([[0, 0], [1, 0], [1.25, .2], [1.55, 1.2], [1.62, 2.1], [1.5, 2.1], [1.42, 1.3], [1.1, .35], [0, .3]].map(p => new Vector2(...p)), 40), mat('#fff8e8', { roughness: .25, side: 2 }), 0, 0, 0, cup);
  mesh(new CylinderGeometry(1.47, 1.47, .05, 40), mat('#3b1a0a', { roughness: .15 }), 0, 1.72, 0, cup); const ear = mesh(new TorusGeometry(.6, .17, 12, 28), mat('#fff8e8', { roughness: .25 }), 1.75, 1.15, 0, cup); ear.scale.y = 1.1;
  mesh(new CylinderGeometry(2.4, 2, .2, 40), mat(COLORS.blue, { roughness: .3 }), 0, -.02, 0, cup);
  const soft = tex(64, (g, n) => { g.clearRect(0, 0, n, n); const q = g.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, '#ffffffff'); q.addColorStop(.4, '#ffffff77'); q.addColorStop(1, '#ffffff00'); g.fillStyle = q; g.fillRect(0, 0, n, n); });
  const steam = [...Array(16)].map(() => { const s = new Sprite(new SpriteMaterial({ map: soft, color: '#fff', transparent: true, depthWrite: false, opacity: 0 })); scene.add(s); return s; });
  ring = mesh(new TorusGeometry(1.75, .1, 4, 60), new MeshBasicMaterial({ color: '#8a4a22', transparent: true, opacity: .75 }), 0, .02, 0); ring.rotation.x = -Math.PI / 2; ring.scale.z = .15; ring.castShadow = false;

  const W = {
    cam, has, adv, ROW: 2.55,
    size(a, b, d = dpr) { gl.setPixelRatio(d); gl.setSize(a, b, false); cam.aspect = a / b; W.w = a; W.h = b; cam.updateProjectionMatrix(); },
    /** Coloca las filas [[texto,tipo],…] y devuelve letras y huecos centrados. */
    layout(rows) {
      const L = [], S = [], wide = rows.map(r => r.reduce((a, [s]) => a + [...s].reduce((b, c) => b + adv(c), 0), 0)); const width = Math.max(...wide), n = rows.length;
      rows.forEach((r, j) => { let x = -width / 2; const z = (j - (n - 1) / 2) * W.ROW; r.forEach(([s, kind]) => { const x0 = x; [...s].forEach((ch, i) => { const a = adv(ch); L.push({ ch, kind, row: j, i, x: x + a / 2, z, order: L.length }); x += a; }); if (kind) S.push({ kind, row: j, x: (x0 + x) / 2, w: x - x0 + .1, z }); if (kind) x += .3; }); });
      return { L, S, width, height: n * W.ROW };
    },
    paper(w, h, x = 0, z = 0) { if (paper) { sheet.remove(paper); paper.geometry.dispose(); } paper = mesh(new RoundedBoxGeometry(w, .5, h, 2, .06), new MeshStandardMaterial({ map: paperMap, roughness: .9 }), x, -.25, z, sheet); paper.receiveShadow = true; },
    /** Caída con golpe: u=0 aparece arriba, u=1 toca el papel. */
    drop(t, H = 15) { if (t < 0) return null; const u = cl(t / .3), y = H * (1 - u * u), a = t - .3; return { y, sq: a > 0 ? 1 - .42 * Math.exp(-a / .07) * Math.cos(a * 34) : 1.12, rx: (1 - u) * .7, land: a }; },
    proj(p) { const v = new Vector3(...p).project(cam); return [v.x * .5 + .5, .5 - v.y * .5]; },
    frame(items, { cam: c, slots: ss = [], hits = [], time = 0, cup: k = null, stain = 0, look = null, plate: pl = null } = {}) {
      plate.visible = !!pl; if (pl) { plate.position.set(...pl.p); plate.rotation.set(.25, 0, pl.rz ?? 0); plate.scale.set(pl.w, 1, 1); }
      used = 0; for (const it of items) if (it && it.ch !== ' ') put(it); for (let i = used; i < pool.length; i++) pool[i].visible = false;
      slots.forEach((s, i) => slot(s, ss[i]));
      let d = 0; for (const [age, x, z, col, pow = 1, seed = 0] of hits) { if (age < 0 || age > .9) continue; const n = Math.round(12 * pow); for (let i = 0; i < n && d < ND; i++) { const a = rnd(seed + i * 1.7) * 6.283, v = (2.5 + rnd(seed + i * 2.3) * 6) * Math.sqrt(pow), r = .55 + v * age, y = .15 + (3 + 6 * rnd(seed + i * 3.1)) * age * Math.sqrt(pow) - 17 * age * age; dummy.position.set(x + Math.cos(a) * r, Math.max(.03, y), z + Math.sin(a) * r); const q = (.05 + .1 * rnd(seed + i * 4.7)) * (1 - age / .9) ** .5; dummy.scale.set(q, y < .05 ? q * .3 : q, q); dummy.updateMatrix(); drops.setMatrixAt(d, dummy.matrix); drops.setColorAt(d, new Color(COLORS[col] ?? col)); d++; } }
      drops.count = d; drops.instanceMatrix.needsUpdate = true; if (drops.instanceColor) drops.instanceColor.needsUpdate = true;
      cup.visible = !!k; if (k) { cup.position.set(...k.p); cup.rotation.set(k.rx ?? 0, k.ry ?? -.6, 0); }
      steam.forEach((s, i) => { const q = ((time * .5 + i / 16) % 1), o = k?.steam ?? 0; s.visible = o > 0; if (o) { s.position.set(k.p[0] + Math.sin(i * 3 + time * 1.3 + q * 4) * .5 * (q + .3), k.p[1] + 2 + q * 5, k.p[2] - q * 2); s.scale.setScalar(.9 + q * 2.4); s.material.opacity = .42 * o * Math.sin(q * Math.PI); } });
      ring.visible = !!stain; if (stain) { ring.position.set(stain[0], .02, stain[1]); }
      const f = look ?? c.to; sun.target.position.set(f[0], 0, f[2]); sun.position.set(f[0] - 13, 30, f[2] - 12); sun.target.updateMatrixWorld();
      cam.fov = c.fov ?? 36; cam.position.set(...c.eye); cam.up.set(Math.sin(c.roll ?? 0), Math.cos(c.roll ?? 0), 0); cam.lookAt(...c.to); if (c.shift) cam.setViewOffset(W.w, W.h, 0, c.shift * W.h, W.w, W.h); else cam.clearViewOffset(); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); gl.render(scene, cam);
    },
    /** Cámara que encuadra un rectángulo del papel. */
    fit(w, h, { tilt = .5, x = 0, z = 0, yaw = 0, fov = 36, shift = 0, pad = 1.08 } = {}) { const k = Math.tan(fov * Math.PI / 360), d = Math.max(w * pad / 2 / k / cam.aspect + h * Math.sin(tilt) * .45, h * pad / 2 / k); return { eye: [x + Math.sin(tilt) * Math.sin(yaw) * d, Math.cos(tilt) * d, z + Math.sin(tilt) * Math.cos(yaw) * d], to: [x, 0, z], fov, shift }; },
  };
  W.size(w, h, dpr); return W;
}

/** Resto de cada paso y cifra que sale: justo lo que hace el bucle de ft_printf. */
export function digits(n, base = 10, upper = false) {
  const steps = []; let v = base === 10 ? Math.abs(n) : n >>> 0; const f = x => `${x}`;
  if (v === 0) return { sign: '', steps: [{ left: '', digit: '0', from: '0' }] };
  while (v > 0) { const d = (v % base).toString(16), q = Math.floor(v / base); steps.push({ from: f(v), left: q ? f(q) : '', digit: upper ? d.toUpperCase() : d }); v = q; }
  return { sign: base === 10 && n < 0 ? '-' : '', steps };
}

/** Piezas del número en el instante t. at: {hover, take:[…], swap:[…]} en segundos. */
export function number(W, B, n, base, upper, t, at) {
  const d = digits(n, base, upper), N = d.steps.length, row = B.L.filter(l => l.kind === 'd'), items = [], hits = [], sg = d.sign ? 1 : 0, z = row[0].z, left = row[0].x - W.adv(row[0].ch) / 2;
  const line = str => { let x = left; return [...str].map(ch => { const a = W.adv(ch), o = { ch, x: x + a / 2 }; x += a; return o; }); };
  const signW = sg ? W.adv('-') : 0, over = { y: 4.6, z: z - 2.9 }, stage = at.take.filter(q => t >= q).length;
  const src = stage < N ? line(d.steps[stage].from) : [], fly = ez((t - at.hover) / .5), jog = stage ? Math.exp(-(t - at.take[stage - 1]) / .09) : 0;
  if (t >= at.hover && src.length) src.forEach((o, i) => items.push({ ch: o.ch, c: 'gold', p: [o.x + signW + (1 - fly) * 16, over.y + Math.sin(t * 3 + i * .5) * .12 + jog * .5, over.z], rz: (1 - fly) * -1.2, rx: .25 }));
  if (sg && t >= at.hover + .5) { const q = W.drop(t - at.hover - .5, 9); items.push({ ch: '-', c: 'gold', p: [row[0].x, q.y + .1, z], rx: q.rx, sq: q.sq }); hits.push([q.land, row[0].x, z, 'gold', 1, 5]); }
  const rev = line(d.steps.map(o => o.digit).join('')), end = line(d.steps.map(o => o.digit).reverse().join(''));
  d.steps.forEach((o, i) => {
    const u = (t - at.take[i]) / .42; if (u < 0) return; const from = line(o.from).at(-1).x + signW, k = ez(u), j = N - 1 - i, a = rev[i].x + signW, b = end[j].x + signW;
    let x = lerp(from, a, k), y = lerp(over.y, .1, k) + Math.sin(k * Math.PI) * 2.2, zz = lerp(over.z, z, k), rx = k < 1 ? k * 6.283 : 0, sq = u > 1 ? 1 - .35 * Math.exp(-(u - 1) * 6) * Math.cos((u - 1) * 14) : 1;
    hits.push([t - at.take[i] - .42, a, z, 'gold', .7, 20 + i]);
    const pair = Math.min(i, j), w = (t - (at.swap[pair] ?? at.swap.at(-1) ?? 1e9)) / .45; if (w > 0) { const q = ez(w), s = i < j ? 1 : -1; x = lerp(a, b, q); if (i !== j) { y += Math.sin(q * Math.PI) * (s > 0 ? 3.1 : 1.6); zz += Math.sin(q * Math.PI) * -s * 1.1; rx = 0; if (w < 1) sq = 1; } if (w > 1 && i !== j) hits.push([t - at.swap[pair] - .45, b, z, 'gold', .7, 40 + i]); }
    items.push({ ch: o.digit, c: 'gold', p: [x, y, zz], rx, sq });
  });
  const full = line(d.steps[0].from).reduce((a, o) => a + W.adv(o.ch), 0) + .8, gone = ez((t - at.take.at(-1) - .1) / .3);
  const plate = t >= at.hover && gone < 1 ? { p: [left + signW + full / 2 - .4 + (1 - fly) * 16 - gone * 18, over.y - .24 + Math.sin(t * 3) * .1, over.z + .02], w: full, rz: (1 - fly) * -1.2 } : null;
  return { items, hits, N, stage, digits: d, plate };
}
export { cl, ez, lerp, rnd, back };
