import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const mat = (c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: .65, ...o });
const F = mat('#c4702f'), FD = mat('#7a3d17'), CR = mat('#ffe6c2'), INK = mat('#0c3b2e'), RED = mat('#e2352b'), YEL = mat('#ffc414'), WH = mat('#ffffff'), GOLD = mat('#ffcf3a', { metalness: .5, roughness: .3 });
const add = (p, g, m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
const box = (w, h, d, r = .08) => new RoundedBoxGeometry(w, h, d, 4, r), cyl = (a, b, h, s = 28) => new T.CylinderGeometry(a, b, h, s), ball = r => new T.SphereGeometry(r, 32, 24), cap = (r, l) => new T.CapsuleGeometry(r, l, 8, 20);

/* Kukur faces +x. Feet sit at y = 0. */
function kukur() {
  const g = new T.Group(), head = new T.Group(), tail = new T.Group(), legs = [];
  add(g, cap(.31, .62), F, 0, .78, 0, 0, 0, Math.PI / 2); add(g, cap(.25, .5), CR, .03, .69, 0, 0, 0, Math.PI / 2);
  for (const [x, z] of [[.36, .19], [.36, -.19], [-.36, .19], [-.36, -.19]]) { add(g, cap(.085, .42), F, x, .34, z); add(g, ball(.115), CR, x + .04, .09, z).scale.y = .7; }
  add(g, cyl(.19, .25, .4), F, .47, 1.06, 0, 0, 0, -.45); add(g, new T.TorusGeometry(.215, .055, 12, 32), RED, .52, 1.13, 0, Math.PI / 2, -.45, 0); add(g, cyl(.08, .08, .03), GOLD, .72, 1.02, 0, 0, 0, Math.PI / 2 - .3);
  head.position.set(.62, 1.42, 0); g.add(head);
  add(head, ball(.36), F).scale.set(1, .95, .98); add(head, cap(.15, .2), CR, .34, -.07, 0, 0, 0, Math.PI / 2); add(head, ball(.085), INK, .6, .0, 0);
  const jaw = new T.Group(); jaw.position.set(.24, -.17, 0); head.add(jaw); add(jaw, cap(.09, .18), CR, .14, -.02, 0, 0, 0, Math.PI / 2); add(jaw, box(.24, .03, .13, .012), RED, .2, .065, 0);
  for (const s of [1, -1]) { add(head, ball(.08), WH, .27, .1, .16 * s); add(head, ball(.052), INK, .33, .1, .175 * s); add(head, ball(.016), WH, .375, .125, .175 * s); const e = add(head, ball(.17), FD, -.07, .16, .33 * s, .35 * s); e.scale.set(.85, 1.55, .38); }
  tail.position.set(-.55, .95, 0); g.add(tail); add(tail, new T.TorusGeometry(.2, .075, 14, 28, 4), F, 0, .2, 0, 0, 0, -1.9);
  return { g, head, jaw, tail };
}
const bk = { t: -9 }; addEventListener('kukur-bark', () => bk.t = performance.now() / 1000);
const live = (k, t) => { const b = performance.now() / 1000 - bk.t, open = b < .7 ? Math.abs(Math.sin(b * 9)) : 0; k.jaw.rotation.z = -.55 * open - .06; k.tail.rotation.x = Math.sin(t * 11) * .4; return open; };

function auto() {
  const g = new T.Group(), GR = mat('#0f6b46'), GL = new T.MeshStandardMaterial({ color: '#d8f3f7', transparent: true, opacity: .45, roughness: .1 }), BK = mat('#18211e');
  add(g, box(2.7, .62, 1.42, .14), GR, -.2, .78, 0); add(g, box(.62, 1.0, 1.0, .2), GR, 1.2, .88, 0); add(g, box(2.5, .1, 1.46, .04), YEL, -.2, 1.02, 0);
  add(g, box(1.05, 1.15, 1.42, .12), YEL, -1.02, 1.6, 0); add(g, box(2.75, .2, 1.52, .09), YEL, -.17, 2.24, 0);
  for (const z of [.62, -.62]) add(g, cyl(.035, .035, 1.15), BK, 1.08, 1.68, z, 0, 0, .14);
  add(g, box(.04, .95, 1.18, .015), GL, 1.12, 1.7, 0, 0, 0, .14); add(g, box(.7, .16, 1.15, .06), BK, -.15, 1.16, 0); add(g, box(.42, .16, .7, .06), BK, .52, 1.16, 0);
  add(g, cyl(.03, .03, .8), BK, .93, 1.4, 0, Math.PI / 2); add(g, ball(.13), WH, 1.5, 1.06, 0).scale.x = .5;
  const wheels = [[1.22, 0], [-.95, .62], [-.95, -.62]].map(([x, z]) => { const w = new T.Group(); w.position.set(x, .32, z); add(w, cyl(.32, .32, .17), BK, 0, 0, 0, Math.PI / 2); add(w, cyl(.17, .17, .19), WH, 0, 0, 0, Math.PI / 2); add(w, box(.26, .05, .2, .01), RED); g.add(w); return w; });
  const c = document.createElement('canvas'); c.width = 512; c.height = 512; const q = c.getContext('2d'), tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 8;
  const draw = () => { q.fillStyle = '#fff'; q.fillRect(0, 0, 512, 512); q.fillStyle = '#e2352b'; q.fillRect(0, 350, 512, 162); q.fillStyle = '#fff'; q.font = '800 78px "Baloo 2",sans-serif'; q.textAlign = 'center'; q.fillText('Your ad', 256, 455);
    q.strokeStyle = '#0c3b2e'; q.lineWidth = 34; q.lineCap = q.lineJoin = 'round'; q.beginPath(); q.moveTo(50, 100); q.lineTo(50, 185); q.arc(100, 185, 50, Math.PI, 0, true); q.lineTo(150, 100); q.moveTo(368, 236); q.lineTo(415, 100); q.lineTo(462, 236); q.moveTo(385, 195); q.lineTo(445, 195); q.stroke();
    q.fillStyle = '#9a4f1f'; q.beginPath(); q.ellipse(196, 118, 24, 50, .4, 0, 7); q.ellipse(324, 118, 24, 50, -.4, 0, 7); q.fill(); q.beginPath(); q.arc(260, 168, 62, 0, 7); q.fillStyle = '#fff'; q.fill(); q.lineWidth = 28; q.stroke(); q.fillStyle = '#0c3b2e'; for (const [x, y, r] of [[240, 160, 9], [280, 160, 9], [260, 182, 13]]) { q.beginPath(); q.arc(x, y, r, 0, 7); q.fill(); }
    q.fillStyle = '#e2352b'; q.beginPath(); q.ellipse(306, 238, 16, 34, -.5, 0, 7); q.fill(); tx.needsUpdate = true; };
  draw(); document.fonts?.load('800 78px "Baloo 2"').then(draw, () => {});
  add(g, new T.PlaneGeometry(.88, .88), new T.MeshStandardMaterial({ map: tx, roughness: .7 }), -1.02, 1.6, .716);
  return { g, wheels };
}
function stage(el, fov) {
  const r = new T.WebGLRenderer({ antialias: true, alpha: true }); r.setPixelRatio(Math.min(devicePixelRatio, 1.75)); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap; el.append(r.domElement);
  const s = new T.Scene(), c = new T.PerspectiveCamera(fov, 1, .1, 80); s.add(new T.HemisphereLight('#ffffff', '#e0a040', 2.1));
  const d = new T.DirectionalLight('#fff3d6', 2.6); d.position.set(-4, 9, 7); d.castShadow = true; d.shadow.mapSize.set(1024, 1024); Object.assign(d.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6 }); d.shadow.bias = -.0005; d.shadow.normalBias = .03; s.add(d);
  return { r, s, c };
}
const run = (el, S, size, tick) => {
  let on = true, t = 0, p = 0;
  const fit = () => { const w = el.clientWidth, h = el.clientHeight; if (!w || !h) return; S.r.setSize(w, h, false); S.c.aspect = w / h; size(w, h); S.c.updateProjectionMatrix(); };
  const ro = new ResizeObserver(fit); ro.observe(el); fit();
  const io = new IntersectionObserver(e => on = e[0].isIntersecting); io.observe(el);
  S.r.setAnimationLoop(n => { const dt = Math.min(.05, (n - p) / 1000); p = n; if (!on) return; if (!still) t += dt; tick(t, still ? 0 : dt); S.r.render(S.s, S.c); });
};

try { /* Hero street */
  const el = document.getElementById('stage'), S = stage(el, 32), A = auto(), K = kukur(), ride = new T.Group(); ride.add(A.g, K.g); K.g.position.set(-.1, 2.33, 0); K.g.scale.setScalar(1.05); S.s.add(ride); ride.rotation.y = -.42;
  add(S.s, new T.PlaneGeometry(90, 7), mat('#0c3b2e', { roughness: .95 }), 0, 0, .4, -Math.PI / 2); add(S.s, new T.PlaneGeometry(90, 30), mat('#e9a90a'), 0, -.02, -14, -Math.PI / 2);
  const dash = [], city = [], cols = ['#f6b106', '#f0a30a', '#ffd24a', '#e2352b', '#1b7a55', '#ffe39a'];
  for (let i = 0; i < 16; i++) dash.push(add(S.s, new T.PlaneGeometry(1.3, .1), WH, i * 3 - 24, .01, 1.9, -Math.PI / 2));
  for (let i = 0; i < 18; i++) { const b = new T.Group(), h = 1.6 + (i * 37 % 7) * .42, w = 2.2; b.position.set(i * 2.7 - 24, 0, -5.5 - (i % 3) * .7); add(b, box(w, h, 1.6, .05), mat(cols[i % 6]), 0, h / 2, 0); add(b, box(w + .15, .14, 1.9, .03), WH, 0, h, 0);
    for (let y = 1.25; y < h - .4; y += .7) for (const x of [-.6, 0, .6]) add(b, box(.34, .4, .05, .02), mat('#fff3cf'), x, y, .81);
    add(b, box(w * .8, .7, .06, .02), INK, 0, .4, .81); add(b, box(w * .95, .12, .6, .03), i % 2 ? RED : WH, 0, .88, 1.05, .25);
    if (i % 3 === 1) { add(b, cyl(.07, .1, 1.3), FD, 1.35, .65, 1.6); add(b, ball(.62), mat('#1b7a55'), 1.35, 1.7, 1.6).scale.y = .85; } S.s.add(b); city.push(b); }
  let mx = 0, my = 0, edge = -99; // buildings fold away before they reach the headline
  addEventListener('pointermove', e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; });
  run(el, S, (w, h) => { const wide = w > 760, a = w / h; edge = wide ? -2.4 * a + 1.3 : -99; S.c.position.set(0, 2.9, wide ? 11.5 : Math.max(11, 9.5 / a)); S.c.lookAt(0, 2.05, 0); wide ? S.c.setViewOffset(w, h, -w * .22, 0, w, h) : S.c.clearViewOffset(); }, (t, dt) => {
    for (const w of A.wheels) w.rotation.z -= dt * 7; for (const d of dash) { d.position.x -= dt * 2.4; if (d.position.x < -24) d.position.x += 48; } for (const b of city) { b.position.x -= dt * 1.1; if (b.position.x < -24) b.position.x += 48.6; const k = Math.min(1, Math.max(0, (b.position.x - edge) / 1.3)); b.visible = k > 0; b.scale.y = Math.max(.001, k * k * (3 - 2 * k)); }
    ride.position.y = Math.abs(Math.sin(t * 6)) * .035; const o = live(K, t); K.g.position.y = 2.33 + o * .07; K.head.rotation.y = -.5 - mx * .9; K.head.rotation.z = -my * .4 + o * .22; });
} catch (e) { console.warn('3D street unavailable', e); }

try { /* Outfit studio */
  const el = document.getElementById('studio'), S = stage(el, 30), K = kukur(), P = new T.Group(); P.add(K.g); S.s.add(P); P.rotation.y = -.7; add(S.s, cyl(1.35, 1.5, .2, 60), INK, 0, -.1, 0); add(S.s, cyl(1.37, 1.37, .05, 60), WH, 0, -.02, 0);
  const H = K.head, G = K.g, sets = [];
  const set = f => { const h = new T.Group(), b = new T.Group(); f(h, b); H.add(h); G.add(b); sets.push([h, b]); };
  set((h, b) => { const c = new T.PlaneGeometry(1.35, 1.15, 14, 10), v = c.attributes.position; for (let i = 0; i < v.count; i++) { const x = v.getX(i), y = v.getY(i); v.setZ(i, .05 * Math.sin(x * 5) - y * y * .3); } c.computeVertexNormals(); add(b, c, mat('#e2352b', { side: T.DoubleSide }), -.3, 1.24, 0, -Math.PI / 2, .1, 0); add(h, new T.TorusGeometry(.345, .055, 10, 40), INK, 0, .1, 0, Math.PI / 2); for (const s of [1, -1]) { add(h, ball(.115), INK, .245, .1, .16 * s); add(h, ball(.07), WH, .315, .1, .18 * s); add(h, ball(.042), INK, .365, .1, .19 * s); } });
  set((h, b) => { add(h, cyl(.27, .25, .24), WH, -.02, .4, 0); for (let i = 0; i < 6; i++) add(h, ball(.17), WH, -.02 + Math.cos(i * 1.047) * .17, .6, Math.sin(i * 1.047) * .17); add(h, ball(.2), WH, -.02, .68, 0); add(b, box(.06, .5, .5, .02), WH, .58, .78, 0); });
  set((h, b) => { for (const s of [1, -1]) { add(h, new T.TorusGeometry(.12, .02, 10, 28), INK, .37, .1, .16 * s, 0, Math.PI / 2 + .1 * s); add(h, cyl(.014, .014, .34), INK, .2, .12, .29 * s, 0, 0, Math.PI / 2); } add(h, box(.02, .025, .09, .005), INK, .39, .11, 0); add(b, box(.03, .3, .22, .01), WH, .75, .8, 0); add(b, box(.035, .1, .22, .01), RED, .752, .9, 0); });
  set((h, b) => { const d = add(h, new T.SphereGeometry(.375, 32, 16, 0, 7, 0, 1.35), mat('#1f6fb2'), -.02, .06, 0); d.scale.set(1.02, 1.05, 1.02); add(h, box(.36, .035, .46, .015), mat('#1f6fb2'), .4, .2, 0, 0, 0, -.1); const k = new T.Group(); k.position.set(.35, 0, .72); k.rotation.z = -.12; add(k, box(.1, .85, .24, .04), mat('#e8c48a'), 0, .45, 0); add(k, cyl(.035, .035, .42), RED, 0, 1.06, 0); b.add(k); add(b, ball(.1), RED, .75, .1, .72); });
  set((h, b) => { const k = new T.Group(); k.position.set(-.35, 2.15, -.35); k.rotation.set(.1, .5, .15); add(k, box(.62, .62, .03, .01), RED, 0, 0, 0, 0, 0, Math.PI / 4); add(k, box(.44, .44, .04, .01), YEL, 0, 0, 0, 0, 0, Math.PI / 4); add(k, box(.03, .86, .06, .01), INK); for (let i = 0; i < 3; i++) add(k, box(.16, .08, .02, .01), WH, .05 * (i % 2), -.53 - i * .13, 0, 0, 0, i % 2 ? .4 : -.4); b.add(k); b.userData.kite = k; const a = new T.Vector3(-.35, 2.1, -.35), z = new T.Vector3(.52, 1.13, 0); b.add(new T.Line(new T.BufferGeometry().setFromPoints([a, z]), new T.LineBasicMaterial({ color: '#0c3b2e' }))); });
  const wear = () => sets.forEach(([h, b], i) => h.visible = b.visible = i === (window.kukurOutfit || 0)); addEventListener('kukur-outfit', wear); wear();
  let drag = null, ry = -.7; el.addEventListener('pointerdown', e => { drag = e.clientX; el.setPointerCapture(e.pointerId); }); el.addEventListener('pointermove', e => { if (drag !== null) { ry += (e.clientX - drag) * .01; drag = e.clientX; } }); for (const n of ['pointerup', 'pointercancel']) el.addEventListener(n, () => drag = null);
  run(el, S, (w, h) => { S.c.position.set(0, 1.9, Math.max(6.1, 5.6 * h / w)); S.c.lookAt(0, 1.18, 0); }, (t, dt) => { if (drag === null) ry += dt * .12; P.rotation.y = ry; const o = live(K, t); H.rotation.z = o * .22 + Math.sin(t * 1.3) * .04; });
} catch (e) { console.warn('3D studio unavailable', e); }
