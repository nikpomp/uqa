import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { kukur, live, sitting, sprites, toon, ink, readyDog, readySit } from './dog.js?v=17';
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const INK = toon('#16233f'), RED = toon('#e0364c'), YEL = toon('#ffc629'), WH = toon('#ffffff'), LINE = ink(.016), THIN = ink(.007);
const add = (p, g, m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, line = null) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.castShadow = o.receiveShadow = true; if (line) o.add(new T.Mesh(g, line)); p.add(o); return o; };
const box = (w, h, d, r = .08) => new RoundedBoxGeometry(w, h, d, 4, r), cyl = (a, b, h, s = 36) => new T.CylinderGeometry(a, b, h, s), ball = r => new T.SphereGeometry(r, 32, 24);

function auto() {
  const g = new T.Group(), GR = toon('#128a5c'), BK = toon('#26314d'), GL = new T.MeshBasicMaterial({ color: '#d5f2fb', transparent: true, opacity: .5 }), L = LINE;
  add(g, box(2.7, .62, 1.42, .14), GR, -.2, .78, 0, 0, 0, 0, L); add(g, box(.62, 1, 1, .2), GR, 1.2, .88, 0, 0, 0, 0, L); add(g, box(2.5, .1, 1.46, .04), YEL, -.2, 1.02, 0, 0, 0, 0, THIN);
  add(g, box(1.05, 1.15, 1.42, .12), YEL, -1.02, 1.6, 0, 0, 0, 0, L); add(g, box(2.75, .2, 1.52, .09), YEL, -.17, 2.24, 0, 0, 0, 0, L);
  for (const z of [.62, -.62]) add(g, cyl(.035, .035, 1.15), BK, 1.08, 1.68, z, 0, 0, .14); add(g, box(.04, .95, 1.18, .015), GL, 1.12, 1.7, 0, 0, 0, .14);
  const st = new T.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: .75 }); for (const z of [.1, .28]) add(g, box(.045, .8, z === .1 ? .1 : .04, .01), st, 1.13, 1.7, z, .35, 0, .14).castShadow = false;
  add(g, box(.7, .16, 1.15, .06), BK, -.15, 1.16, 0, 0, 0, 0, THIN); add(g, box(.42, .16, .7, .06), BK, .52, 1.16, 0, 0, 0, 0, THIN); add(g, cyl(.03, .03, .8), BK, .93, 1.4, 0, Math.PI / 2); add(g, ball(.13), WH, 1.5, 1.06, 0, 0, 0, 0, L).scale.x = .5;
  const wheels = [[1.22, 0], [-.95, .62], [-.95, -.62]].map(([x, z]) => { const w = new T.Group(); w.position.set(x, .32, z); add(w, cyl(.32, .32, .17), BK, 0, 0, 0, Math.PI / 2, 0, 0, THIN); add(w, cyl(.17, .17, .19), WH, 0, 0, 0, Math.PI / 2, 0, 0, THIN); add(w, box(.26, .05, .2, .01), RED); g.add(w); return w; });
  const c = document.createElement('canvas'); c.width = c.height = 512; const q = c.getContext('2d'), tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 8;
  const draw = () => { q.fillStyle = '#fff'; q.fillRect(0, 0, 512, 512); q.fillStyle = '#1f5fd0'; q.fillRect(0, 350, 512, 162); q.fillStyle = '#fff'; q.font = '66px "Dela Gothic One",sans-serif'; q.textAlign = 'center'; q.fillText('Your ad', 256, 453);
    q.strokeStyle = '#16233f'; q.lineWidth = 34; q.lineCap = q.lineJoin = 'round'; q.beginPath(); q.moveTo(50, 100); q.lineTo(50, 185); q.arc(100, 185, 50, Math.PI, 0, true); q.lineTo(150, 100); q.moveTo(368, 236); q.lineTo(415, 100); q.lineTo(462, 236); q.moveTo(385, 195); q.lineTo(445, 195); q.stroke();
    q.fillStyle = '#d08a45'; for (const s of [-1, 1]) { q.beginPath(); q.moveTo(260 + s * 70, 150); q.lineTo(260 + s * 62, 52); q.lineTo(260 + s * 8, 104); q.fill(); } q.beginPath(); q.arc(260, 168, 62, 0, 7); q.fillStyle = '#fff'; q.fill(); q.lineWidth = 28; q.stroke(); q.fillStyle = '#16233f'; for (const [x, y, r] of [[240, 160, 9], [280, 160, 9], [260, 182, 13]]) { q.beginPath(); q.arc(x, y, r, 0, 7); q.fill(); } q.fillStyle = '#e0364c'; q.beginPath(); q.ellipse(306, 238, 16, 34, -.5, 0, 7); q.fill(); tx.needsUpdate = true; };
  draw(); document.fonts?.load('66px "Dela Gothic One"').then(draw, () => {}); add(g, new T.PlaneGeometry(.88, .88), new T.MeshBasicMaterial({ map: tx }), -1.02, 1.6, .716); return { g, wheels };
}
function stage(el, fov) {
  const r = new T.WebGLRenderer({ antialias: true, alpha: true }); r.setPixelRatio(Math.min(devicePixelRatio, innerWidth < 760 ? 1.5 : 1.75)); r.shadowMap.enabled = true; el.append(r.domElement);
  const s = new T.Scene(), c = new T.PerspectiveCamera(fov, 1, .1, 90); s.add(new T.HemisphereLight('#ffffff', '#9db8e0', 1.7)); const d = new T.DirectionalLight('#fffaf0', 2); d.position.set(-4, 9, 7); d.castShadow = true; d.shadow.mapSize.set(2048, 2048); Object.assign(d.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6 }); d.shadow.bias = -.0006; d.shadow.normalBias = .035; s.add(d); return { r, s, c };
}
const run = (el, S, size, tick) => {
  let on = true, t = 0, p = 0; const fit = () => { const w = el.clientWidth, h = el.clientHeight; if (!w || !h) return; S.r.setSize(w, h, false); S.c.aspect = w / h; size(w, h); S.c.updateProjectionMatrix(); };
  const ro = new ResizeObserver(fit); ro.observe(el); fit(); const io = new IntersectionObserver(e => on = e[0].isIntersecting); io.observe(el);
  S.r.setAnimationLoop(n => { const dt = Math.min(.05, (n - p) / 1000); p = n; if (!on) return; if (!still) t += dt; tick(t, still ? 0 : dt); S.r.render(S.s, S.c); });
};

/* The lower scenes are built only when the visitor gets close to them. */
const near = (id, make) => { const o = new IntersectionObserver(e => { if (!e.some(x => x.isIntersecting)) return; o.disconnect(); readyDog().then(make).catch(e => console.warn('3D scene unavailable: ' + id, e)); }, { rootMargin: '900px' }); o.observe(document.getElementById(id)); };

readySit().then(() => { /* Studio hero: Kukur follows the offer */
  const el = document.getElementById('hero3d'), hero = document.getElementById('top'), offer = document.getElementById('offer'), S = stage(el, 26), K = sitting(), TH = -1.27; S.s.add(K.g); K.g.rotation.y = TH; K.g.position.x = -.05; S.r.shadowMap.type = T.PCFSoftShadowMap;
  const fl = new T.Mesh(new T.PlaneGeometry(14, 10), new T.ShadowMaterial({ color: '#040c26', opacity: .42 })); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; S.s.add(fl);
  const c = document.createElement('canvas'); c.width = c.height = 256; const q = c.getContext('2d'), gr = q.createRadialGradient(128, 128, 10, 128, 128, 126); gr.addColorStop(0, 'rgba(3,9,30,.8)'); gr.addColorStop(.55, 'rgba(3,9,30,.42)'); gr.addColorStop(1, 'rgba(3,9,30,0)'); q.fillStyle = gr; q.fillRect(0, 0, 256, 256); const bl = new T.Mesh(new T.PlaneGeometry(2.1, 1.7), new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), transparent: true, depthWrite: false })); bl.rotation.x = -Math.PI / 2; bl.position.set(0, .004, 0); S.s.add(bl);
  const $ = i => document.getElementById(i), nose = new T.Vector3(), P = { x: 0, y: 0 }; let last = -9, yaw = 0, pitch = 0, W = 1, H = 1, cool = 0, lap = 0, paused = still, speed = 0, shown = '', frames = 0, since = 0, level = 0, before = 0, settled = false;
  // Lighter fur when the device is slow; undone if it does not make things smoother (a capped screen, for example)
  const quality = n => { level = n; K.layers(Math.round(K.max * [1, .72, .55, .42][n])); S.r.setPixelRatio(Math.min(devicePixelRatio, [1.75, 1.4, 1.15, 1][n])); S.r.setSize(W, H, false); };
  const move = e => { if (paused) return; const b = el.getBoundingClientRect(); speed += Math.hypot(e.movementX || 0, e.movementY || 0); P.x = e.clientX - b.left; P.y = e.clientY - b.top; last = performance.now(); }; hero.addEventListener('pointermove', move); hero.addEventListener('pointerdown', move);
  $('chase').onclick = e => { paused = !paused; hero.classList.toggle('paused', paused); $('chase').textContent = paused ? 'Start the chase' : 'Pause the chase'; $('chase').setAttribute('aria-pressed', paused); }; if (still) { hero.classList.add('paused'); $('chase').textContent = 'Start the chase'; }
  run(el, S, (w, h) => { W = w; H = h; P.x ||= w * .3; P.y ||= h * .35; const wide = w > 760; S.c.position.set(0, 1.28, wide ? Math.max(6.05, 8.2 * h / w) : Math.max(5.4, 4.5 * h / w)); S.c.lookAt(0, wide ? 1.1 : 1, 0); wide ? S.c.setViewOffset(w, h, -w * (w < 1000 ? .13 : .035), 0, w, h) : S.c.clearViewOffset(); }, (t, dt) => {
    const now = performance.now(); if (now - since > 4000 || document.hidden) { frames = 0; since = now; } else if (++frames && now - since > 1500) { const fps = frames / (now - since) * 1000; if (!settled) { if (level && fps < before * 1.12) { quality(level - 1); settled = true; } else if (fps < 45 && level < 3) { before = fps; quality(level + 1); } else settled = true; } frames = 0; since = now; }
    if (!paused && now - last > 2600) { lap += dt * .75; const tx = W * (.52 + .3 * Math.cos(lap)), ty = H * (.36 + .24 * Math.sin(lap * 1.7)); P.x += (tx - P.x) * .05; P.y += (ty - P.y) * .05; }
    nose.set(.33, -.03, 0); K.head.localToWorld(nose); nose.project(S.c); const nx = (nose.x * .5 + .5) * W, ny = (-nose.y * .5 + .5) * H, dx = P.x - nx, dy = P.y - ny, dist = Math.hypot(dx, dy);
    const yt = Math.max(-.95, Math.min(.95, (P.x - W * (W < 760 ? .5 : W < 1000 ? .63 : .535)) / (H * .62))), pt = Math.max(-.42, Math.min(.5, -(P.y - H * .3) / (H * .85))); const e = 1 - Math.pow(.0025, dt || .016); yaw += (yt - yaw) * e; pitch += (pt - pitch) * e; const o = live(K, t); K.jaw.rotation.z -= .06;
    K.tail.rotation.set(0, Math.sin(t * (speed > 20 ? 9 : 4)) * .1, 0); K.head.rotation.y = -Math.PI / 2 + yaw - TH; K.head.rotation.z = pitch + o * .14; K.head.rotation.x = yaw * -.12 + Math.sin(t * .8) * .02; for (const y of K.eyes) { y.rotation.y = y.userData.base * .55 + (yt - yaw) * .5 + yaw * .22; y.rotation.z = (pt - pitch) * .5 + pitch * .2; } K.g.scale.y = 1 + Math.sin(t * 2) * .004; const bt = (t + Math.sin(t * .37) * 1.3) % 4.2, blink = bt < .2 ? Math.sin(bt / .2 * Math.PI) : 0; for (const l of K.lids) l.rotation.z = -.08 - blink * .95 + pitch * .15;
    offer.style.transform = `translate(${P.x + el.offsetLeft}px,${P.y + el.offsetTop}px)`; speed *= .94; if (dist < 38 && now - cool > 2500 && !paused) { cool = now; dispatchEvent(new Event('kukur-caught')); }
    const v = Math.abs(dy) < 60 ? '' : dy < 0 ? 'Up' : 'Down', u = Math.abs(dx) < 60 ? '' : dx < 0 ? 'left' : 'right', say = now - cool < 1500 ? 'Got it!' : v && u ? `${v} ${u}` : v || (u ? u[0].toUpperCase() + u.slice(1) : 'Right here'), mood = now - cool < 1500 ? 'Very proud' : paused ? 'Resting' : dist < 130 ? 'So close' : speed > 60 ? 'Excited' : 'Curious';
    if (say + mood !== shown) { shown = say + mood; $('wDir').textContent = say; $('wMood').textContent = mood; } const m = Math.max(Math.hypot(dx / W, dy / H) * 2, 1); $('wDot').setAttribute('transform', `translate(${dx / W * 2 / m * 38} ${dy / H * 2 / m * 38})`); });
  hero.classList.add('ready'); performance.mark('kukur-ready');
}).catch(e => console.warn('3D studio hero unavailable', e)).then(() => setTimeout(() => {
  readyDog().then(() => { window.kukurSprites = sprites(); }).catch(e => console.warn('Walking sprite unavailable', e));
  startScenes();
}, 300));
function startScenes() {

near('stage', () => { /* Street */
  const el = document.getElementById('stage'), S = stage(el, 32), A = auto(), K = kukur(), ride = new T.Group(); ride.add(A.g, K.g); K.g.position.set(-.2, 2.34, 0); K.g.scale.setScalar(1.12); S.s.add(ride); ride.rotation.y = -.42;
  add(S.s, new T.PlaneGeometry(90, 7), toon('#5d6f99'), 0, 0, .4, -Math.PI / 2); add(S.s, new T.PlaneGeometry(90, .5), WH, 0, .02, -3.3, -Math.PI / 2); add(S.s, new T.PlaneGeometry(90, 30), toon('#c9dcec'), 0, -.02, -14, -Math.PI / 2);
  const dash = [], city = [], sky = [], cols = ['#f7f3ea', '#bfe6ee', '#f6c08e', '#8fb8ea', '#f2f6f8', '#f4a3a6'].map(c => toon(c)), win = toon('#4a78b8'), lit = new T.MeshBasicMaterial({ color: '#e6f7fc' }), leaf = toon('#3fae7a');
  for (let i = 0; i < 16; i++) dash.push(add(S.s, new T.PlaneGeometry(1.3, .1), WH, i * 3 - 24, .01, 1.9, -Math.PI / 2));
  for (let i = 0; i < 18; i++) { const b = new T.Group(), h = 1.6 + (i * 37 % 7) * .42, w = 2.2; b.position.set(i * 2.7 - 24, 0, -5.5 - (i % 3) * .7); add(b, box(w, h, 1.6, .04), cols[i % 6], 0, h / 2, 0, 0, 0, 0, LINE); add(b, box(w + .15, .14, 1.9, .03), WH, 0, h, 0, 0, 0, 0, LINE);
    for (let y = 1.25; y < h - .4; y += .7) for (const x of [-.6, 0, .6]) { add(b, box(.34, .4, .05, .02), win, x, y, .81, 0, 0, 0, THIN); add(b, new T.PlaneGeometry(.07, .3), lit, x - .06, y, .84, 0, 0, -.3); }
    add(b, box(w * .8, .7, .06, .02), INK, 0, .4, .81); add(b, box(w * .95, .12, .6, .03), i % 2 ? RED : toon('#1f5fd0'), 0, .88, 1.05, .25, 0, 0, THIN); if (i % 3 === 1) { add(b, cyl(.07, .1, 1.3), toon('#8a5a3c'), 1.35, .65, 1.6, 0, 0, 0, THIN); add(b, new T.IcosahedronGeometry(.62, 3), leaf, 1.35, 1.7, 1.6, 0, 0, 0, LINE).scale.y = .85; } S.s.add(b); city.push(b); }
  const puff = new T.MeshToonMaterial({ color: '#ffffff', emissive: '#bcd9ee', emissiveIntensity: .35, gradientMap: WH.gradientMap }); for (let i = 0; i < 7; i++) { const c = new T.Group(); [[0, 0, 1], [1, -.15, .75], [-1.05, -.2, .7], [.45, .5, .7], [1.8, -.35, .45], [-1.8, -.38, .42]].forEach(([x, y, r]) => { const o = add(c, ball(r), puff, x, y, 0); o.castShadow = o.receiveShadow = false; }); c.scale.set(1.3, .75, .5); c.position.set(i * 8 - 26, 7.4 + (i * 5 % 4) * .9, -22); S.s.add(c); sky.push(c); }
  let mx = 0, my = 0, edge = -99; addEventListener('pointermove', e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; });
  run(el, S, (w, h) => { const wide = w > 760, a = w / h; edge = wide ? -2.4 * a + 1.3 : -99; S.c.position.set(0, 2.9, wide ? 11 : Math.max(11, 9.8 / a)); S.c.lookAt(0, 2.15, 0); wide ? S.c.setViewOffset(w, h, -w * .22, 0, w, h) : S.c.clearViewOffset(); }, (t, dt) => {
    for (const w of A.wheels) w.rotation.z -= dt * 7; for (const d of dash) { d.position.x -= dt * 2.4; if (d.position.x < -24) d.position.x += 48; } for (const c of sky) { c.position.x -= dt * .25; if (c.position.x < -28) c.position.x += 56; }
    for (const b of city) { b.position.x -= dt * 1.1; if (b.position.x < -24) b.position.x += 48.6; const k = Math.min(1, Math.max(0, (b.position.x - edge) / 1.3)); b.visible = k > 0; b.scale.y = Math.max(.001, k * k * (3 - 2 * k)); }
    ride.position.y = Math.abs(Math.sin(t * 6)) * .03; const o = live(K, t); K.g.position.y = 2.34 + o * .06; K.head.rotation.y = -.55 - mx * .8; K.head.rotation.z = -my * .35 + o * .2; K.g.rotation.z = Math.sin(t * 3) * .012; });
});

near('studio', () => { /* Outfit studio */
  const el = document.getElementById('studio'), S = stage(el, 30), K = kukur(), P = new T.Group(), inner = K.g; inner.position.x = -.1; P.add(inner); S.s.add(P); add(S.s, cyl(1.35, 1.5, .2, 60), toon('#1f5fd0'), 0, -.1, 0, 0, 0, 0, LINE); add(S.s, cyl(1.37, 1.37, .05, 60), WH, 0, -.026, 0, 0, 0, 0, LINE);
  const H = K.head, sets = [], set = f => { const h = new T.Group(), b = new T.Group(); f(h, b); H.add(h); inner.add(b); sets.push([h, b]); }, BLUE = toon('#1f5fd0');
  set((h, b) => { const c = new T.PlaneGeometry(.86, .95, 20, 14), v = c.attributes.position; for (let i = 0; i < v.count; i++) { const x = v.getX(i), y = v.getY(i), f = .5 - x / .86; v.setY(i, y * (.42 + .58 * f)); v.setZ(i, .035 * Math.sin(y * 16) * f - y * y * .75 + f * f * .1); } c.computeVertexNormals(); add(b, c, toon('#e0364c', { side: T.DoubleSide }), .1, 1.36, 0, -Math.PI / 2, .04, 0);
    add(h, new T.TorusGeometry(.198, .026, 10, 44), INK, -.005, .06, 0, Math.PI / 2); for (const s of [1, -1]) add(h, new T.TorusGeometry(.07, .018, 12, 36), INK, .185, .047, .112 * s, 0, Math.PI / 2 - .62 * s, 0); });
  set((h, b) => { add(h, cyl(.15, .135, .15), WH, .0, .26, 0, 0, 0, 0, THIN); for (let i = 0; i < 6; i++) add(h, ball(.095), WH, Math.cos(i * 1.047) * .1, .375, Math.sin(i * 1.047) * .1); add(h, ball(.12), WH, 0, .42, 0); const s = toon('#ffc629'); add(b, new T.TorusGeometry(.085, .014, 10, 28), INK, .52, .16, .62, 0, .6, 0); add(b, cyl(.17, .13, .12), INK, .52, .14, .62, 0, 0, 0, THIN); add(b, ball(.13), s, .52, .17, .62).scale.y = .5; });
  set((h, b) => { for (const s of [1, -1]) { add(h, new T.TorusGeometry(.074, .01, 10, 36), INK, .205, .047, .115 * s, 0, Math.PI / 2 - .5 * s, 0); add(h, cyl(.008, .008, .25), INK, .09, .075, .188 * s, 0, 0, Math.PI / 2); } add(h, cyl(.009, .009, .13), INK, .262, .075, 0, Math.PI / 2); add(b, box(.025, .24, .18, .01), WH, .84, .82, 0, 0, 0, -.05, THIN); add(b, box(.03, .07, .18, .008), BLUE, .843, .9, 0, 0, 0, -.05); add(b, box(.03, .09, .08, .01), YEL, .845, .8, .035, 0, 0, -.05); });
  set((h, b) => { const d = add(h, new T.SphereGeometry(.285, 40, 20, 0, 7, 0, 1.15), BLUE, -.05, .055, 0, 0, 0, 0, THIN); d.scale.set(1, 1, .96); add(h, ball(.022), YEL, -.05, .345, 0); add(h, box(.2, .02, .3, .01), BLUE, .27, .172, 0, 0, 0, -.1, THIN); const k = new T.Group(); k.position.set(.3, 0, .75); k.rotation.z = -.12; add(k, box(.08, .72, .2, .035), toon('#f1cf98'), 0, .38, 0, 0, 0, 0, THIN); add(k, cyl(.03, .03, .36), RED, 0, .9, 0, 0, 0, 0, THIN); b.add(k); add(b, ball(.085), RED, .72, .085, .72, 0, 0, 0, THIN); });
  set((h, b) => { const k = new T.Group(); k.position.set(-.3, 2.28, -.35); k.rotation.set(.1, .5, .15); add(k, box(.56, .56, .03, .01), RED, 0, 0, 0, 0, 0, Math.PI / 4, THIN); add(k, box(.36, .36, .04, .01), YEL, 0, 0, 0, 0, 0, Math.PI / 4); add(k, box(.025, .78, .06, .01), INK); for (let i = 0; i < 3; i++) add(k, box(.15, .07, .02, .01), BLUE, .05 * (i % 2), -.48 - i * .12, 0, 0, 0, i % 2 ? .4 : -.4); b.add(k); b.add(new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(-.3, 2.25, -.35), new T.Vector3(.5, 1.28, -.18)]), new T.LineBasicMaterial({ color: '#16233f' }))); });
  const wear = () => sets.forEach(([h, b], i) => h.visible = b.visible = i === (window.kukurOutfit || 0)); addEventListener('kukur-outfit', wear); wear();
  let drag = null, ry = -.75; el.addEventListener('pointerdown', e => { drag = e.clientX; el.setPointerCapture(e.pointerId); }); el.addEventListener('pointermove', e => { if (drag !== null) { ry += (e.clientX - drag) * .01; drag = e.clientX; } }); for (const n of ['pointerup', 'pointercancel']) el.addEventListener(n, () => drag = null);
  run(el, S, (w, h) => { S.c.position.set(0, 1.9, Math.max(5.7, 5.4 * h / w)); S.c.lookAt(0, 1.14, 0); }, (t, dt) => { if (drag === null) ry += dt * .12; P.rotation.y = ry; const o = live(K, t); H.rotation.z = o * .2 + Math.sin(t * 1.3) * .035; H.rotation.y = Math.sin(t * .7) * .16; });
});
}


