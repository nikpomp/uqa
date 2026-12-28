// Kukur: an original Indian street dog, sculpted from smooth distance fields, with shell fur and anime cel light.
import * as T from 'three';
const V = (x, y, z = 0) => [x, y, z];
const cone = (p, a, b, r1, r2) => { const bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2], px = p[0] - a[0], py = p[1] - a[1], pz = p[2] - a[2]; const t = Math.min(1, Math.max(0, (px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz + 1e-9))); return Math.hypot(px - bx * t, py - by * t, pz - bz * t) - r1 - (r2 - r1) * t; };
const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25; };
const blob = (list, k) => p => { let d = 9; for (const c of list) d = smin(d, cone(p, ...c), k); return d; };

/* Naive surface nets: turns a distance field into one smooth mesh. */
function mesh(f, lo, hi, h, paint, len) {
  const n = lo.map((l, i) => Math.ceil((hi[i] - l) / h) + 1), S = [1, n[0], n[0] * n[1]], val = new Float32Array(S[2] * n[2]), cell = new Int32Array(val.length).fill(-1), P = [], I = [];
  for (let k = 0, q = 0; k < n[2]; k++) for (let j = 0; j < n[1]; j++) for (let i = 0; i < n[0]; i++) val[q++] = f([lo[0] + i * h, lo[1] + j * h, lo[2] + k * h]);
  const at = c => c[0] + c[1] * S[1] + c[2] * S[2];
  for (let k = 0; k < n[2] - 1; k++) for (let j = 0; j < n[1] - 1; j++) for (let i = 0; i < n[0] - 1; i++) {
    const q = at([i, j, k]); let s = [0, 0, 0], m = 0;
    for (let a = 0; a < 3; a++) { const b = (a + 1) % 3, c = (a + 2) % 3; for (let e = 0; e < 4; e++) { const o = [0, 0, 0]; o[b] = e & 1; o[c] = e >> 1; const q0 = q + at(o), v0 = val[q0], v1 = val[q0 + S[a]]; if (v0 < 0 !== v1 < 0) { o[a] = v0 / (v0 - v1); s = s.map((x, d) => x + o[d]); m++; } } }
    if (m) { cell[q] = P.length / 3; P.push(lo[0] + (i + s[0] / m) * h, lo[1] + (j + s[1] / m) * h, lo[2] + (k + s[2] / m) * h); }
  }
  for (let k = 1; k < n[2] - 1; k++) for (let j = 1; j < n[1] - 1; j++) for (let i = 1; i < n[0] - 1; i++) {
    const q = at([i, j, k]); for (let a = 0; a < 3; a++) { const v0 = val[q], v1 = val[q + S[a]]; if (v0 < 0 === v1 < 0) continue; const b = S[(a + 1) % 3], c = S[(a + 2) % 3], w = [cell[q - b - c], cell[q - c], cell[q], cell[q - b]]; if (v0 >= 0) w.reverse(); I.push(w[0], w[1], w[2], w[0], w[2], w[3]); }
  }
  const N = [], C = [], L = [], e = .004;
  for (let i = 0; i < P.length; i += 3) { const p = [P[i], P[i + 1], P[i + 2]], g = [0, 1, 2].map(a => { const u = [...p], v = [...p]; u[a] += e; v[a] -= e; return f(u) - f(v); }), l = Math.hypot(...g) || 1, m = g.map(x => x / l); N.push(...m); const c = paint(p, m); C.push(c.r, c.g, c.b); L.push(len(p)); }
  const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(P, 3)); G.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); G.setAttribute('color', new T.Float32BufferAttribute(C, 3)); G.setAttribute('len', new T.Float32BufferAttribute(L, 1)); G.setIndex(I); return G;
}

const TAN = new T.Color('#d08a45'), DARK = new T.Color('#7d4520'), CREAM = new T.Color('#fff1dc'), PINK = new T.Color('#e8a18f'), LID = new T.Color('#2a1a16');
const mix = (a, b, t) => a.clone().lerp(b, Math.min(1, Math.max(0, t))), ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
let geo;
const sculpt = () => geo ??= (() => {
  const torso = blob([[V(.36, .98), V(.05, .99), .285, .265], [V(.05, .99), V(-.4, 1.03), .25, .205], [V(.42, .9), V(.5, 1.12), .22, .2], [V(.46, 1.12), V(.74, 1.44), .2, .15], [V(.36, .95, .14), V(.34, .8, .16), .15, .1], [V(.36, .95, -.14), V(.34, .8, -.16), .15, .1], [V(-.42, 1, .1), V(-.4, .88, .13), .18, .13], [V(-.42, 1, -.1), V(-.4, .88, -.13), .18, .13]], .13);
  const toes = (x, y) => [-.036, 0, .036].map(z => [V(x, y, z), V(x + .035, y - .012, z * 1.15), .03, .026]);
  const fore = blob([[V(0, 0), V(-.05, -.34), .12, .072], [V(-.05, -.34), V(0, -.8), .066, .046], [V(0, -.8), V(.05, -.885), .05, .052], ...toes(.09, -.905)], .05);
  const hind = blob([[V(0, 0), V(.1, -.34), .175, .1], [V(.1, -.34), V(-.15, -.62), .092, .05], [V(-.15, -.62), V(-.11, -.88), .047, .045], [V(-.11, -.9), V(-.03, -.918), .05, .05], ...toes(0, -.935)], .06);
  const sk = [[V(-.06, .02), V(.07, .03), .19, .165], [V(.12, -.035), V(.43, -.075), .118, .064], [V(.02, -.07, .08), V(.12, -.08, .06), .1, .075], [V(.02, -.07, -.08), V(.12, -.08, -.06), .1, .075], [V(.13, .105, .07), V(.16, .11, .1), .048, .04], [V(.13, .105, -.07), V(.16, .11, -.1), .048, .04]], sb = blob(sk, .07);
  const head = p => { const z = Math.abs(p[2]); let d = sb(p); d = Math.max(d, .034 - Math.hypot(p[0] - .19, p[1] - .055, z - .115)); const q = [p[0] * 1.7, p[1], z]; let e = cone(q, V(-.1, .12, .1), V(-.12, .41, .16), .095, .014) / 1.35; e = Math.max(e, -(cone(q, V(.0, .19, .108), V(-.03, .37, .155), .072, .006) / 1.35)); return smin(d, e, .05); };
  const jaw = blob([[V(0, 0), V(.27, -.025), .062, .04]], .03), tail = blob([[V(.05, -.04), V(-.1, .12), .075, .07], [V(-.1, .12), V(-.1, .3), .07, .075], [V(-.1, .3), V(.04, .41), .075, .066], [V(.04, .41), V(.17, .34), .064, .03]], .08);
  const leg = off => p => mix(CREAM, TAN, ss(off - .06, off + .08, p[1] + Math.sin(p[2] * 40) * .02));
  return {
    torso: mesh(torso, [-.75, .6, -.42], [1, 1.7, .42], .026, (p, n) => { let c = mix(TAN, DARK, ss(1.1, 1.24, p[1] - Math.max(0, p[0] - .3) * .75) * ss(.6, .3, p[0]) * .95); c = mix(c, CREAM, ss(.15, -.75, n[1]) * ss(.65, .2, p[0])); return mix(c, CREAM, ss(.3, .75, n[0]) * ss(1.5, 1.3, p[1])); }, p => .035 + .035 * ss(.3, .55, p[0]) + .01 * ss(1.05, 1.25, p[1])),
    fore: mesh(fore, [-.2, -1, -.17], [.22, .17, .17], .018, leg(-.52), p => .012 + .022 * ss(-.45, -.1, p[1])),
    hind: mesh(hind, [-.27, -1.02, -.22], [.27, .22, .22], .019, leg(-.7), p => .012 + .026 * ss(-.55, -.2, p[1])),
    head: mesh(head, [-.32, -.24, -.3], [.55, .48, .3], .0145, (p, n) => { const z = Math.abs(p[2]); let c = mix(TAN, DARK, p[2] > 0 ? ss(.17, .1, Math.hypot(p[0] - .17, p[1] - .08, (z - .12))) * .9 : 0); c = mix(c, DARK, ss(.17, .27, p[1]) * (p[2] > 0 ? 1 : .35)); if (p[1] > .17 && n[0] > .25) c = mix(c, PINK, .75); c = mix(c, CREAM, Math.max(ss(.2, .3, p[0]), ss(-.03, -.1, p[1]), ss(.045, .02, z) * ss(.02, .1, p[0]))); return mix(c, LID, ss(.064, .046, Math.hypot(p[0] - .19, p[1] - .055, z - .115))); }, p => p[0] > .13 ? .007 : p[1] > .17 ? .012 : .024),
    jaw: mesh(jaw, [-.1, -.1, -.1], [.36, .1, .1], .014, () => CREAM, () => .008),
    tail: mesh(tail, [-.24, -.16, -.13], [.27, .54, .13], .021, (p, n) => mix(mix(TAN, DARK, .5), CREAM, Math.max(ss(.02, .12, p[0]) * ss(.25, .34, p[1]), 0)), () => .06)
  };
})();

const LIGHT = new T.Vector3(-4, 9, 7).normalize(), SH = innerWidth < 760 ? 10 : 18, NAVY = '#16233f';
const furMat = new T.ShaderMaterial({ vertexColors: true, uniforms: { N: { value: SH }, L: { value: LIGHT } },
  vertexShader: `attribute float len; uniform float N; varying vec3 vN,vB,vC,vW; varying float vS;
  void main(){ float s=float(gl_InstanceID)/N; vS=s; vB=position; vC=color; vec3 comb=vec3(-.75,-.55,0.); comb-=normal*dot(comb,normal);
  vec3 p=position+normal*len*s*.8+comb*len*s*s*.95; vN=normalize(mat3(modelMatrix)*normal); vec4 w=modelMatrix*vec4(p,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
  fragmentShader: `uniform vec3 L; varying vec3 vN,vB,vC,vW; varying float vS;
  float h(vec3 p){ p=fract(p*.3183+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
  void main(){ vec3 q=vB*vec3(88.,108.,108.), c=floor(q); float r=h(c); if(vS>0.){ if(r<vS*.92) discard; vec3 j=vec3(h(c+3.1),h(c+7.7),h(c+5.3))*.4-.2; if(length(fract(q)-.5-j)>.82*(1.-vS*.7)) discard; }
  vec3 n=normalize(vN), v=normalize(cameraPosition-vW); float d=dot(n,L)+(r-.5)*.16, lit=smoothstep(-.02,.07,d), hi=smoothstep(.72,.8,d);
  vec3 col=vC*(.62+.38*vS)*(.88+.24*r); col=mix(col*vec3(.5,.5,.72),col*1.06,lit)+col*hi*.14; float rim=pow(1.-max(dot(n,v),0.),3.); col+=vec3(.55,.78,.95)*rim*.3*smoothstep(-.4,.3,n.y);
  gl_FragColor=vec4(col,1.); #include <colorspace_fragment>
  }`.replace('; #include', ';\n#include') });
export const ink = (w = .012, fur = 0) => new T.ShaderMaterial({ side: T.BackSide, uniforms: { w: { value: w }, c: { value: new T.Color(NAVY) } }, vertexShader: `uniform float w; ${fur ? 'attribute float len;' : ''} void main(){ gl_Position=projectionMatrix*modelViewMatrix*vec4(position+normalize(normal)*(w${fur ? '+len*.55' : ''}),1.); }`, fragmentShader: `uniform vec3 c; void main(){ gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}` });
const furInk = ink(.009, 1);
const grad = new T.DataTexture(new Uint8Array([95, 95, 205, 255]), 4, 1, T.RedFormat); grad.minFilter = grad.magFilter = T.NearestFilter; grad.needsUpdate = true;
export const toon = (color, o = {}) => new T.MeshToonMaterial({ color, gradientMap: grad, ...o });

const realEye = (a, b) => { const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const q = c.getContext('2d'), dot = (x, y, r, f) => { q.fillStyle = f; q.beginPath(); q.arc(x, y, r, 0, 7); q.fill(); }; q.fillStyle = '#3a2a26'; q.fillRect(0, 0, 1024, 512); dot(512, 256, 178, '#0d0908'); const g = q.createRadialGradient(512, 290, 50, 512, 256, 160); g.addColorStop(0, b); g.addColorStop(.75, a); g.addColorStop(1, '#0f0b0a'); dot(512, 256, 160, g); q.lineWidth = 1.6; for (let i = 0; i < 150; i++) { const t = i / 150 * 6.283, l = 95 + (i * 37 % 60); q.strokeStyle = i % 2 ? '#ffffff26' : '#00000038'; q.beginPath(); q.moveTo(512 + Math.cos(t) * 70, 256 + Math.sin(t) * 70); q.lineTo(512 + Math.cos(t) * l, 256 + Math.sin(t) * l); q.stroke(); } const p = q.createRadialGradient(512, 256, 66, 512, 256, 82); p.addColorStop(0, '#050404'); p.addColorStop(1, '#05040400'); dot(512, 256, 82, p); const sh = q.createLinearGradient(0, 80, 0, 260); sh.addColorStop(0, '#000000d0'); sh.addColorStop(1, '#00000000'); q.fillStyle = sh; q.fillRect(0, 0, 1024, 260); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
const eyeTex = (a, b) => { const c = document.createElement('canvas'); c.width = 512; c.height = 256; const q = c.getContext('2d'), dot = (x, y, r, f) => { q.fillStyle = f; q.beginPath(); q.arc(x, y, r, 0, 7); q.fill(); }; q.fillStyle = '#f4efe8'; q.fillRect(0, 0, 512, 256); dot(256, 128, 92, '#140c0a'); const g = q.createLinearGradient(0, 70, 0, 190); g.addColorStop(0, a); g.addColorStop(1, b); dot(256, 128, 80, g); dot(256, 126, 46, '#0b0808'); dot(280, 100, 15, '#fff'); dot(232, 156, 8, '#ffffffcc'); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; };

const addTo = (p, geom, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(geom, m); o.position.set(x, y, z); o.castShadow = true; p.add(o); return o; };
function features(head, jaw, real) {
  const add = addTo;
  const tongue = add(jaw, new T.CapsuleGeometry(.032, .17, 6, 14), toon('#e8566a'), .17, .03); tongue.rotation.z = Math.PI / 2 - .05; tongue.scale.set(.35, 1, 1.1);
  const nose = add(head, new T.SphereGeometry(.05, 28, 20), new T.MeshStandardMaterial({ color: '#17141a', roughness: .22 }), .49, -.045); nose.scale.set(.8, .82, 1.12); const shine = add(head, new T.SphereGeometry(.011, 12, 8), new T.MeshBasicMaterial({ color: '#fff' }), .515, -.014, .014); shine.castShadow = false;
  const eyes = []; for (const s of [1, -1]) { const e = add(head, new T.SphereGeometry(.05, 32, 24), real ? new T.MeshPhysicalMaterial({ map: s > 0 ? realEye('#3f7fa8', '#a9d3e6') : realEye('#4a2410', '#9c5a24'), roughness: .12, clearcoat: 1, clearcoatRoughness: .04, emissive: '#ffffff', emissiveIntensity: .55 }) : new T.MeshBasicMaterial({ map: s > 0 ? eyeTex('#4fb4ea', '#b9ecff') : eyeTex('#5a2a10', '#d98a3a') }), real ? .17 : .178, .056, (real ? .099 : .104) * s); if (real) { e.scale.setScalar(.94); e.material.emissiveMap = e.material.map; } e.rotation.y = -(real ? .3 : .62) * s; e.userData.base = e.rotation.y; eyes.push(e); }
  return eyes;
}

export function kukur() {
  const G = sculpt(), g = new T.Group(), id = new T.Matrix4();
  const fur = (p, geom, x = 0, y = 0, z = 0) => { const o = new T.Group(); o.position.set(x, y, z); const m = new T.InstancedMesh(geom, furMat, SH); for (let i = 0; i < SH; i++) m.setMatrixAt(i, id); m.frustumCulled = false; o.add(m); const sh = new T.Mesh(geom, new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false })); sh.castShadow = true; o.add(sh, new T.Mesh(geom, furInk)); p.add(o); return o; };
  const add = addTo;
  fur(g, G.torso); const legs = [fur(g, G.fore, .38, .965, .165), fur(g, G.fore, .38, .965, -.165), fur(g, G.hind, -.42, .985, .14), fur(g, G.hind, -.42, .985, -.14)], tail = fur(g, G.tail, -.56, 1.1);
  const head = new T.Group(); head.position.set(.8, 1.54, 0); g.add(head); fur(head, G.head); const jaw = fur(head, G.jaw, .1, -.115);
  features(head, jaw, false);
  const dir = new T.Vector3(.28, .32, 0).normalize(), col = add(g, new T.TorusGeometry(.248, .036, 14, 44), toon('#1f5fd0'), .58, 1.255); col.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), dir); col.add(new T.Mesh(col.geometry, ink(.008)));
  const sh = new T.Shape(); sh.moveTo(-.19, 0); sh.quadraticCurveTo(0, .05, .19, 0); sh.quadraticCurveTo(.1, -.17, 0, -.3); sh.quadraticCurveTo(-.1, -.17, -.19, 0); const bg = new T.ShapeGeometry(sh, 16), bp = bg.attributes.position; for (let i = 0; i < bp.count; i++) bp.setZ(i, -(bp.getX(i) ** 2) * 3.2); bg.computeVertexNormals();
  const ban = add(g, bg, toon('#1f5fd0', { side: T.DoubleSide }), .865, 1.15); ban.rotation.set(0, Math.PI / 2, 0); ban.rotateX(.12);
  const paw = new T.MeshBasicMaterial({ color: '#fff' }); for (const [x, y, r] of [[0, -.12, .034], [-.045, -.07, .015], [0, -.055, .016], [.045, -.07, .015]]) { const d = new T.Mesh(new T.CircleGeometry(r, 18), paw); d.position.set(x, y, .006 - x * x * 3.2); ban.add(d); }
  return { g, head, jaw, tail, legs };
}
const bk = { t: -9 }; addEventListener('kukur-bark', () => bk.t = performance.now() / 1000);
export const live = (k, t) => { const b = performance.now() / 1000 - bk.t, open = b < .7 ? Math.abs(Math.sin(b * 9)) : 0; k.jaw.rotation.z = -.5 * open - .1 - Math.sin(t * 5) * .03; k.tail.rotation.x = Math.sin(t * 9) * .35; return open; };

/* The dog that walks on the headings is this same model, drawn once into small pictures. */
export function sprites() {
  const W = 192, H = 184, r = new T.WebGLRenderer({ alpha: true, antialias: true }); r.setSize(W, H, false); const s = new T.Scene(), c = new T.OrthographicCamera(-1.02, 1.02, 1.955, 0, .1, 20), k = kukur(); c.position.set(.18, 0, 8); s.add(new T.HemisphereLight('#fff', '#9fb4d8', 1.6)); const d = new T.DirectionalLight('#fff', 2); d.position.copy(LIGHT); s.add(d, k.g); k.head.rotation.y = -.25;
  const shot = () => { r.render(s, c); const o = document.createElement('canvas'); o.width = W; o.height = H; o.getContext('2d').drawImage(r.domElement, 0, 0); return o; }, walk = [], bark = [];
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; k.legs.forEach((l, j) => l.rotation.z = Math.sin(a + [0, Math.PI, Math.PI * .85, -.15 * Math.PI][j]) * .42); k.g.position.y = Math.abs(Math.sin(a)) * .03; k.head.rotation.z = Math.sin(a * 2) * .04; k.tail.rotation.x = Math.sin(a) * .3; k.jaw.rotation.z = -.14; walk.push(shot()); }
  k.legs.forEach(l => l.rotation.z = 0); k.g.position.y = 0; for (const o of [0, 1]) { k.head.rotation.z = o * .25; k.jaw.rotation.z = -.1 - o * .5; bark.push(shot()); }
  r.dispose(); r.forceContextLoss(); return { walk, bark };
}

/* Studio Kukur: sitting, with longer fur and soft photographic light instead of ink and cel shading. */
const RS = innerWidth < 760 ? 16 : 34;
const realMat = scale => new T.ShaderMaterial({ vertexColors: true, uniforms: { N: { value: RS }, k: { value: scale } },
  vertexShader: `attribute float len; uniform float N,k; varying vec3 vN,vB,vC,vW,vT; varying float vS;
  void main(){ float s=float(gl_InstanceID)/N; vS=s; vB=position; vC=color; vec3 wob=vec3(sin(position.y*23.+position.z*17.),0.,sin(position.y*19.+position.x*21.))*.35;
  vec3 comb=vec3(-.35,-1.,0.)+wob; comb-=normal*dot(comb,normal); float l=len*k; vec3 p=position+normal*l*s*.72+comb*l*s*s*.8; vT=normalize(mat3(modelMatrix)*(normal*.72+comb*1.6*s)); vN=normalize(mat3(modelMatrix)*normal); vec4 w=modelMatrix*vec4(p,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
  fragmentShader: `varying vec3 vN,vB,vC,vW,vT; varying float vS;
  float h(vec3 p){ p=fract(p*.3183+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
  float ns(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z); }
  void main(){ vec3 q=vB*165., c=floor(q); float r=h(c); if(vS>0.){ if(r<vS*.9) discard; vec3 j=vec3(h(c+3.1),h(c+7.7),h(c+5.3))*.5-.25; if(length(fract(q)-.5-j)>.8*(1.-vS*.72)) discard; }
  vec3 n=normalize(vN), v=normalize(cameraPosition-vW), t=normalize(vT), K=normalize(vec3(-.55,.75,.75)), R=normalize(vec3(.75,.45,-.6));
  float clump=ns(vB*26.), key=clamp((dot(n,K)+.35)/1.35,0.,1.); key*=key; float tk=dot(t,normalize(K+v)), sp=pow(sqrt(max(1.-tk*tk,0.)),26.)*key;
  vec3 alb=vC*(.84+.28*clump)*(.94+.12*r); float ao=mix(.42,1.08,pow(vS,.7)); vec3 amb=mix(vec3(.2,.24,.4),vec3(.5,.56,.72),n.y*.5+.5);
  vec3 col=alb*ao*(amb*.72+vec3(1.12,1.02,.9)*key*1.05)+vec3(1.,.93,.8)*sp*.12*vS; float f=pow(1.-max(dot(n,v),0.),2.4); col+=(alb*.6+.25)*vec3(.55,.75,1.25)*f*(.25+1.3*smoothstep(-.1,.8,dot(n,R)))*vS*.75;
  gl_FragColor=vec4(col,1.);
#include <colorspace_fragment>
  }` });
let sitGeo;
export function sitting() {
  const S = sculpt(); sitGeo ??= (() => {
    const pair = f => [f(1), f(-1)].flat(1), toes = (x, y, z) => [-.038, 0, .038].map(o => [V(x, y, z + o), V(x + .04, y - .012, z + o * 1.15), .036, .031]);
    const body = blob([[V(-.3, .3), V(-.12, .62), .27, .25], [V(-.12, .62), V(.1, .93), .25, .235], [V(.1, .93), V(.19, 1.18), .235, .185], [V(.19, 1.18), V(.33, 1.45), .185, .15],
      ...pair(s => [[V(.1, .92, .11 * s), V(.17, .68, .145 * s), .15, .095]])], .15);
    const legs = blob(pair(s => [[V(.16, .74, .145 * s), V(.2, .4, .14 * s), .088, .066], [V(.2, .4, .14 * s), V(.23, .1, .14 * s), .06, .053], [V(.23, .085, .14 * s), V(.3, .062, .14 * s), .058, .058], ...toes(.335, .05, .14 * s)]), .045);
    const hips = blob(pair(s => [[V(-.24, .33, .17 * s), V(.07, .31, .275 * s), .2, .125], [V(.07, .27, .285 * s), V(-.1, .09, .285 * s), .1, .06], [V(-.1, .075, .29 * s), V(.17, .062, .3 * s), .062, .06], ...toes(.2, .05, .305 * s)]), .06);
    const f = p => smin(smin(body(p), hips(p), .07), legs(p), .05), sh = (c, k) => c.clone().multiplyScalar(k);
    const curve = blob([[V(0, 0, 0), V(-.06, -.03, .2), .075, .085], [V(-.06, -.03, .2), V(.06, -.04, .42), .085, .095], [V(.06, -.04, .42), V(.3, -.05, .54), .095, .085], [V(.3, -.05, .54), V(.5, -.06, .5), .085, .035]], .1);
    return { body: mesh(f, [-.68, -.03, -.5], [.52, 1.66, .5], innerWidth < 760 ? .026 : .021, (p, n) => { const z = Math.abs(p[2]); let c = mix(TAN, DARK, ss(-.02, -.22, p[0] - (p[1] - .6) * .5) * ss(.55, .8, p[1]) * .85); c = mix(c, CREAM, ss(.35, .75, n[0]) * ss(.2, .1, z) * ss(.45, .6, p[1])); c = mix(c, CREAM, ss(.33, .2, p[1] + Math.sin(p[2] * 40) * .015) * ss(.0, .14, p[0])); return sh(c, (1 - .42 * ss(1.24, 1.42, p[1]) * ss(.1, .3, p[0])) * (.62 + .38 * ss(-.02, .16, p[1])) * (1 - .4 * ss(.12, .05, z) * ss(.6, .4, p[1]) * ss(0, .1, p[0]))); }, p => { const z = Math.abs(p[2]); return p[1] < .3 && p[0] > .08 ? .016 : .038 + .055 * ss(.0, .16, p[0]) * ss(.24, .1, z) * ss(.6, .85, p[1]) + .014 * ss(.6, .3, p[1]) * ss(.1, -.1, p[0]); }),
      tail: mesh(curve, [-.24, -.2, -.14], [.62, .12, .7], .022, p => mix(mix(TAN, DARK, .35), CREAM, ss(.28, .42, p[0])), () => .085) };
  })();
  const g = new T.Group(), id = new T.Matrix4(), M = realMat(1), MH = realMat(1.25), part = (p, geom, m, x = 0, y = 0, z = 0) => { const o = new T.Group(); o.position.set(x, y, z); const f = new T.InstancedMesh(geom, m, RS); for (let i = 0; i < RS; i++) f.setMatrixAt(i, id); f.frustumCulled = false; const s = new T.Mesh(geom, new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false })); s.castShadow = true; o.add(f, s); p.add(o); return o; };
  part(g, sitGeo.body, M); const tail = part(g, sitGeo.tail, M, -.46, .15, 0), head = new T.Group(); head.rotation.order = 'YZX'; head.position.set(.37, 1.525, 0); head.scale.setScalar(1.2); g.add(head); part(head, S.head, MH); const jaw = part(head, S.jaw, MH, .1, -.115), eyes = features(head, jaw, true);
  const wm = new T.MeshBasicMaterial({ color: '#f5efe6', transparent: true, opacity: .75 }); for (const s of [1, -1]) for (let i = 0; i < 6; i++) { const y = -.06 - (i % 3) * .022, x = .37 + (i > 2 ? .05 : 0), l = .13 + (i * 7 % 4) * .018; head.add(new T.Mesh(new T.TubeGeometry(new T.QuadraticBezierCurve3(new T.Vector3(x, y, .06 * s), new T.Vector3(x + .03, y + .02, (.06 + l * .55) * s), new T.Vector3(x - .04, y - .035 - (i % 3) * .03, (.06 + l) * s)), 10, .0013, 4), wm)); }
  const col = addTo(g, new T.TorusGeometry(.225, .024, 16, 60), new T.MeshStandardMaterial({ color: '#ffc629', roughness: .55 }), .245, 1.27); col.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), new T.Vector3(.3, .55, 0).normalize());
  const tag = addTo(g, new T.CylinderGeometry(.062, .062, .014, 40), new T.MeshStandardMaterial({ color: '#ffd75a', metalness: .55, roughness: .28 }), .475, 1.09); tag.rotation.z = Math.PI / 2 - .12; const paw = new T.MeshBasicMaterial({ color: '#16233f' }); for (const [x, y, r] of [[0, -.012, .02], [-.026, .016, .009], [0, .025, .009], [.026, .016, .009]]) { const c = new T.Mesh(new T.CircleGeometry(r, 20), paw); c.position.set(.4855 + y * .12, 1.09 + y, -x); c.rotation.y = Math.PI / 2; g.add(c); }
  const layers = n => { M.uniforms.N.value = MH.uniforms.N.value = n; g.traverse(o => { if (o.isInstancedMesh) o.count = n; }); };
  return { g, head, jaw, tail, eyes, layers, max: RS };
}
