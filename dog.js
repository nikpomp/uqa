// Kukur: an original Indian street dog, sculpted from smooth distance fields, with layered fur and soft studio light.
import * as T from 'three';
const V = (x, y, z = 0) => [x, y, z];
const cone = (p, a, b, r1, r2) => { const bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2], px = p[0] - a[0], py = p[1] - a[1], pz = p[2] - a[2]; const t = Math.min(1, Math.max(0, (px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz + 1e-9))); return Math.hypot(px - bx * t, py - by * t, pz - bz * t) - r1 - (r2 - r1) * t; };
const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25; };
const blob = (list, k) => p => { let d = 9; for (const c of list) d = smin(d, cone(p, ...c), k); return d; };

/* Naive surface nets: turns a distance field into one smooth mesh. */
const mesh = (...a) => a;
function* sculptMesh(f, lo, hi, h, paint, len) {
  const n = lo.map((l, i) => Math.ceil((hi[i] - l) / h) + 1), S = [1, n[0], n[0] * n[1]], val = new Float32Array(S[2] * n[2]), cell = new Int32Array(val.length).fill(-1), P = [], I = [];
  for (let k = 0, q = 0; k < n[2]; k++) { yield; for (let j = 0; j < n[1]; j++) for (let i = 0; i < n[0]; i++) { const v = val[q++] = f([lo[0] + i * h, lo[1] + j * h, lo[2] + k * h]); let far = Math.floor(Math.abs(v) * .6 / h - 2); while (far-- > 0 && i + 1 < n[0]) { val[q++] = v; i++; } } } // far from the skin, skip ahead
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
  for (let i = 0; i < P.length; i += 3) { if (i % 1536 === 0) yield; const p = [P[i], P[i + 1], P[i + 2]], g = [0, 1, 2].map(a => { const u = [...p], v = [...p]; u[a] += e; v[a] -= e; return f(u) - f(v); }), l = Math.hypot(...g) || 1, m = g.map(x => x / l); N.push(...m); const c = paint(p, m); C.push(c.r, c.g, c.b); L.push(len(p)); }
  const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(P, 3)); G.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); G.setAttribute('color', new T.Float32BufferAttribute(C, 3)); G.setAttribute('len', new T.Float32BufferAttribute(L, 1)); G.setIndex(I); return G;
}

/* Sculpting happens in short slices so the page stays responsive. */
const chan = new MessageChannel(), waits = []; chan.port1.onmessage = () => waits.shift()?.(); const pause = () => new Promise(r => { waits.push(r); chan.port2.postMessage(0); });
const bake = async o => { let t = performance.now(); for (const k in o) { const it = sculptMesh(...o[k]); let s; while (!(s = it.next()).done) if (performance.now() - t > 14) { await pause(); t = performance.now(); } o[k] = s.value; } return o; };
let mouthLine, geo, headGeo, sitGeo, dogP, sitP, headP;
const readyHead = () => headP ??= bake(headDef()).then(g => headGeo = g);
export const readyDog = () => dogP ??= readyHead().then(() => bake(dogDef())).then(g => geo = g);
export const readySit = () => sitP ??= readyHead().then(() => bake(sitDef())).then(g => sitGeo = g);

const RT = new T.Color('#f0913a'), RD = new T.Color('#c4621f'), RC = new T.Color('#f7e8d2'), RP = new T.Color('#9a6f60'), RL = new T.Color('#1c1412');
const TAN = new T.Color('#e0822f'), DARK = new T.Color('#8f4719'), CREAM = new T.Color('#fff1dc'), PINK = new T.Color('#e8a18f'), LID = new T.Color('#2a1a16');
const mix = (a, b, t) => a.clone().lerp(b, Math.min(1, Math.max(0, t))), ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const dogDef = () => {
  const torso = blob([[V(.34, .97), V(.05, .96), .32, .325], [V(.05, .96), V(-.38, 1.01), .32, .265], [V(.42, .9), V(.5, 1.12), .22, .2], [V(.46, 1.12), V(.74, 1.44), .2, .15], [V(.36, .95, .14), V(.34, .8, .16), .15, .1], [V(.36, .95, -.14), V(.34, .8, -.16), .15, .1], [V(-.42, 1, .1), V(-.4, .88, .13), .18, .13], [V(-.42, 1, -.1), V(-.4, .88, -.13), .18, .13]], .13);
  const toes = (x, y) => [-.036, 0, .036].map(z => [V(x, y, z), V(x + .035, y - .012, z * 1.15), .03, .026]);
  const fore = blob([[V(0, 0), V(-.05, -.34), .12, .072], [V(-.05, -.34), V(0, -.8), .066, .046], [V(0, -.8), V(.05, -.885), .05, .052], ...toes(.09, -.905)], .05);
  const hind = blob([[V(0, 0), V(.1, -.34), .175, .1], [V(.1, -.34), V(-.15, -.62), .092, .05], [V(-.15, -.62), V(-.11, -.88), .047, .045], [V(-.11, -.9), V(-.03, -.918), .05, .05], ...toes(0, -.935)], .06);
  const sk = [[V(-.06, .02), V(.07, .03), .19, .165], [V(.12, -.035), V(.43, -.075), .118, .064], [V(.02, -.07, .08), V(.12, -.08, .06), .1, .075], [V(.02, -.07, -.08), V(.12, -.08, -.06), .1, .075], [V(.13, .105, .07), V(.16, .11, .1), .048, .04], [V(.13, .105, -.07), V(.16, .11, -.1), .048, .04]], sb = blob(sk, .07);
  const head = p => { const z = Math.abs(p[2]); let d = sb(p); d = Math.max(d, .034 - Math.hypot(p[0] - .19, p[1] - .055, z - .115)); const q = [p[0] * 1.7, p[1], z]; let e = cone(q, V(-.1, .12, .1), V(-.12, .41, .16), .095, .014) / 1.35; e = Math.max(e, -(cone(q, V(.0, .19, .108), V(-.03, .37, .155), .072, .006) / 1.35)); return smin(d, e, .05); };
  const jaw = blob([[V(0, 0), V(.27, -.025), .062, .04]], .03), tail = blob([[V(.05, -.04), V(-.1, .12), .075, .07], [V(-.1, .12), V(-.1, .3), .07, .075], [V(-.1, .3), V(.04, .41), .075, .066], [V(.04, .41), V(.17, .34), .064, .03]], .08);
  const leg = off => p => mix(RC, RT, ss(off - .06, off + .08, p[1] + Math.sin(p[2] * 40) * .02));
  return {
    torso: mesh(torso, [-.75, .56, -.45], [1, 1.7, .45], .028, (p, n) => { let c = mix(RT, RD, ss(1.1, 1.24, p[1] - Math.max(0, p[0] - .3) * .75) * ss(.6, .3, p[0]) * .95); c = mix(c, RC, ss(.15, -.75, n[1]) * ss(.65, .2, p[0])); return mix(c, RC, ss(.3, .75, n[0]) * ss(1.5, 1.3, p[1])); }, p => .035 + .035 * ss(.3, .55, p[0]) + .01 * ss(1.05, 1.25, p[1])),
    fore: mesh(fore, [-.2, -1, -.17], [.22, .17, .17], .018, leg(-.52), p => .012 + .022 * ss(-.45, -.1, p[1])),
    hind: mesh(hind, [-.27, -1.02, -.22], [.27, .22, .22], .019, leg(-.7), p => .012 + .026 * ss(-.55, -.2, p[1])),
    tail: mesh(tail, [-.24, -.16, -.13], [.27, .54, .13], .021, (p, n) => mix(mix(RT, RD, .5), RC, Math.max(ss(.02, .12, p[0]) * ss(.25, .34, p[1]), 0)), () => .06)
  };
};

const LIGHT = new T.Vector3(-4, 9, 7).normalize(), SH = innerWidth < 760 ? 10 : 18, NAVY = '#16233f';
export const ink = (w = .012, fur = 0) => new T.ShaderMaterial({ side: T.BackSide, uniforms: { w: { value: w }, c: { value: new T.Color(NAVY) } }, vertexShader: `uniform float w; ${fur ? 'attribute float len;' : ''} void main(){ gl_Position=projectionMatrix*modelViewMatrix*vec4(position+normalize(normal)*(w${fur ? '+len*.55' : ''}),1.); }`, fragmentShader: `uniform vec3 c; void main(){ gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}` });
const grad = new T.DataTexture(new Uint8Array([95, 95, 205, 255]), 4, 1, T.RedFormat); grad.minFilter = grad.magFilter = T.NearestFilter; grad.needsUpdate = true;
export const toon = (color, o = {}) => new T.MeshToonMaterial({ color, gradientMap: grad, ...o });

const realEye = (a, b) => { const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const q = c.getContext('2d'), dot = (x, y, r, f) => { q.fillStyle = f; q.beginPath(); q.arc(x, y, r, 0, 7); q.fill(); }; q.fillStyle = '#fffaf4'; q.fillRect(0, 0, 1024, 512); const X = 512, Y = 256, R = 118; dot(X, Y, R + 5, '#1d100b'); const g = q.createRadialGradient(X, Y + 45, 20, X, Y, R); g.addColorStop(0, b); g.addColorStop(.7, a); g.addColorStop(1, '#1d100b'); dot(X, Y, R, g);
  q.lineWidth = 1.5; for (let i = 0; i < 110; i++) { const t = i / 110 * 6.283, l = 78 + (i * 37 % 32); q.strokeStyle = i % 2 ? '#ffffff2e' : '#00000026'; q.beginPath(); q.moveTo(X + Math.cos(t) * 62, Y + Math.sin(t) * 62); q.lineTo(X + Math.cos(t) * l, Y + Math.sin(t) * l); q.stroke(); } dot(X, Y, 68, '#0a0605'); const sh = q.createLinearGradient(0, 110, 0, 240); sh.addColorStop(0, '#3a1c1090'); sh.addColorStop(1, '#3a1c1000'); q.fillStyle = sh; q.fillRect(0, 0, 1024, 240); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };

const addTo = (p, geom, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(geom, m); o.position.set(x, y, z); o.castShadow = true; p.add(o); return o; };
export function kukur() {
  const G = geo, M = realMat(1, 190, SH), g = new T.Group(), id = new T.Matrix4();
  const fur = (p, geom, x = 0, y = 0, z = 0) => { const o = new T.Group(); o.position.set(x, y, z); const m = new T.InstancedMesh(geom, M, SH); for (let i = 0; i < SH; i++) m.setMatrixAt(i, id); m.frustumCulled = false; o.add(m); const sh = new T.Mesh(geom, new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false })); sh.castShadow = true; o.add(sh); p.add(o); return o; };
  const add = addTo;
  fur(g, G.torso); const legs = [fur(g, G.fore, .38, .965, .165), fur(g, G.fore, .38, .965, -.165), fur(g, G.hind, -.42, .985, .14), fur(g, G.hind, -.42, .985, -.14)], tail = fur(g, G.tail, -.56, 1.1);
  const head = new T.Group(); head.position.set(.8, 1.54, 0); head.scale.setScalar(1.22); g.add(head); fur(head, headGeo.head); const jaw = fur(head, headGeo.jaw, .09, -.125); realFace(head, jaw);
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
const realMat = (scale, dens = 210, layers = RS) => new T.ShaderMaterial({ vertexColors: true, alphaToCoverage: true, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.ZeroFactor, blendSrcAlpha: T.OneFactor, blendDstAlpha: T.OneFactor, uniforms: { N: { value: layers }, k: { value: scale }, D: { value: dens } },
  vertexShader: `attribute float len; uniform float N,k; varying vec3 vN,vB,vC,vW; varying float vS,vF;
  void main(){ float s=float(gl_InstanceID)/N; vS=s; vB=position; vC=color; vF=smoothstep(.012,.04,len); vec3 comb=vec3(-.2,-1.,0.); comb-=normal*dot(comb,normal); float l=len*k;
  vec3 curl=vec3(sin(position.y*46.+position.z*31.+s*4.),sin(position.x*43.+position.z*37.+s*3.5),sin(position.x*39.-position.y*41.+s*4.5)); vec3 p=position+normal*l*s*.86+comb*l*s*s*.42+curl*l*s*.2*vF;
  vN=normalize(mat3(modelMatrix)*normal); vec4 w=modelMatrix*vec4(p,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
  fragmentShader: `uniform float D; varying vec3 vN,vB,vC,vW; varying float vS,vF;
  float h(vec3 p){ p=fract(p*.3183+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
  float ns(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z); }
  void main(){ vec3 w=vB+vec3(sin(vB.y*58.+vS*3.),sin(vB.z*53.+vS*2.6),sin(vB.x*55.+vS*3.4))*.0045*vF;
  float tuft=ns(w*30.)*.65+ns(w*61.)*.35; tuft=smoothstep(.18,.82,tuft); float top=mix(1.,.45+.55*tuft,vF), a=1.;
  vec3 q=mat3(.36,.48,-.8,-.8,.6,0.,.48,.64,.6)*w*D; q+=sin(q.yzx*.37)*.6; vec3 c=floor(q); float r=h(c); top*=.72+.28*r;
  if(vS>0.){ if(top<vS) discard; vec3 j=vec3(h(c+3.1),h(c+7.7),h(c+5.3))*.4-.2; float d=length(fract(q)-.5-j), t=.8*(1.-.62*vS/top), aa=clamp(fwidth(d),.06,.7); a=1.-smoothstep(t-aa,t+aa,d); if(a<.06) discard; }
  vec3 n=normalize(vN), v=normalize(cameraPosition-vW), K=normalize(vec3(-.55,.7,.85)), R=normalize(vec3(.75,.45,-.55)), Q=normalize(vec3(-.8,.35,-.6));
  float key=clamp((dot(n,K)+.45)/1.45,0.,1.); key=key*key*(3.-2.*key)*.55+key*.45; float dep=vS/max(top,.2), ao=mix(1.,mix(.8,1.05,smoothstep(0.,1.,dep*.45+tuft*.6)),vF)*mix(mix(.88,.84,vF),1.,smoothstep(0.,.7,vS));
  vec3 alb=vC*(.97+.06*r); vec3 deep=alb*mix(alb,vec3(1.),.45)*vec3(1.,.9,.86); alb=mix(deep,alb,clamp(ao,0.,1.)); vec3 amb=mix(vec3(.3,.3,.4),vec3(.52,.55,.66),n.y*.5+.5);
  vec3 col=alb*ao*(amb+vec3(1.12,1.04,.94)*key); float e=1.-max(dot(n,v),0.), f=pow(e,2.6);
  col+=(alb*.55+.4)*vec3(1.,.9,.74)*f*(1.15*smoothstep(-.1,.75,dot(n,R))+.75*smoothstep(0.,.8,dot(n,Q)))*(.35+.65*vS); col+=alb*vec3(.55,.6,.8)*pow(e,2.)*.22;
  col=col*(1.+col*.1)/(1.+col*.22); gl_FragColor=vec4(col,a);
#include <colorspace_fragment>
  }` });
/* A true dog head: wedge skull, defined stop, lips, almond eye openings, medium ears. */
const mixN = (a, b, t) => a + (b - a) * Math.min(1, Math.max(0, t));
const wav = p => Math.sin(p[0] * 37 + p[1] * 21) * .5 + Math.sin(p[1] * 53 - p[2] * 41) * .5;
const EYE = [.17, .045, .098], eyeD = p => Math.hypot((p[0] - EYE[0]) * .9, (p[1] - EYE[1] - (Math.abs(p[2]) - EYE[2]) * .35) * 1.35, Math.abs(p[2]) - EYE[2]);
const headDef = () => {
  const two = f => [f(1), f(-1)].flat(1), sk = blob([[V(-.08, .03), V(.03, .055), .19, .175], [V(.05, .02), V(.13, .0), .155, .13], [V(.12, -.05), V(.235, -.066), .098, .074], [V(-.05, .19), V(.02, .205), .05, .045],
    ...two(s => [[V(-.02, -.06, .125 * s), V(.09, -.075, .105 * s), .115, .095], [V(.15, -.085, .045 * s), V(.24, -.09, .034 * s), .062, .05]])], .07);
  const head = p => { const z = Math.abs(p[2]); let d = sk(p); d = Math.max(d, .052 - eyeD(p)); const q = [p[0] * 1.7, p[1], z]; const e = smin(cone(q, V(-.13, .11, .125), V(-.12, .225, .175), .075, .082), cone(q, V(-.1, .225, .18), V(.05, .1, .262), .076, .03), .03) / 1.4; return smin(d, e, .03); };
  const isEar = p => { const z = Math.abs(p[2]); return ss(.02, -.035, sk(p) * -1 + .035) * ss(.13, .17, z) * ss(.05, .1, p[1]); };
  const paint = (p, n) => { const z = Math.abs(p[2]), ear = isEar(p); let c = mix(RT, RD, ss(.05, -.15, p[0]) * .18); const white = Math.max(ss(.16, .225, p[0] - Math.max(0, p[1] + .01) * .5), ss(-.035, -.095, p[1]), ss(.036, .012, z) * ss(-.02, .06, p[0])); c = mix(c, RC, white * (1 - ear)); c = mix(c, RD, ear * .6);
    c = mix(c, RC, ss(.024, .006, Math.hypot(p[1] - .142, (z - .072) * .8)) * ss(.05, .09, p[0]) * .6);
    return mix(c, mix(RD, RL, .55), ss(.064, .055, eyeD(p))); };
  const len = p => { const e = ss(.05, .1, eyeD(p)), z = Math.abs(p[2]), face = Math.max(ss(.06, .15, p[0]) * ss(.135, .1, z), 0), crown = ss(.14, .2, p[1]) * ss(.09, .05, z), cheek = ss(.12, .17, z) * ss(.05, -.03, p[1]); return Math.max(.0045, mixN(mixN(.026, .046, Math.max(crown, cheek)), .0075, face * (1 - crown)) * (.15 + .85 * e) * (1 - .55 * isEar(p))); };
  const front = (y, z) => { let x = .42; while (x > 0 && head([x, y, z]) > 0) x -= .002; return new T.Vector3(x + .0085, y, z); };
  mouthLine = [1, -1].map(s => new T.CatmullRomCurve3([0, .02, .045, .068, .086, .097].map((z, i) => front([-.104, -.113, -.114, -.105, -.09, -.076][i], z * s)))).concat(new T.CatmullRomCurve3([-.062, -.08, -.104].map(y => front(y, 0))));
  const jw = blob([[V(-.02, .005), V(.11, .0), .068, .046]], .03);
  return { head: mesh(head, [-.33, -.24, -.36], [.36, .36, .36], innerWidth < 760 ? .0135 : .0105, paint, len), jaw: mesh(jw, [-.11, -.1, -.1], [.2, .1, .1], .012, () => RC.clone().multiplyScalar(.93), () => .008) };
};
function realFace(head, jaw) {
  const tongue = addTo(jaw, new T.CapsuleGeometry(.032, .12, 6, 14), new T.MeshPhysicalMaterial({ color: '#d9626e', roughness: .38, clearcoat: .5 }), .13, .034); tongue.rotation.z = Math.PI / 2 - .05; tongue.scale.set(.32, 1, 1.05);
  const nm = new T.MeshPhysicalMaterial({ color: '#15110f', roughness: .48, clearcoat: .55, clearcoatRoughness: .35 }), ng = new T.SphereGeometry(.046, 48, 36), a = ng.attributes.position;
  for (let i = 0; i < a.count; i++) { let x = a.getX(i), y = a.getY(i), z = a.getZ(i); const up = ss(-.04, .03, y); z *= .72 + .42 * up; x *= .8 - .15 * (1 - up); const hole = Math.exp(-(((Math.abs(z) - .023) / .0095) ** 2 + ((y + .004) / .009) ** 2)); if (x > 0) x -= hole * .017; x -= (x > 0 ? 1 : 0) * Math.exp(-((z / .0035) ** 2)) * .005 * ss(.02, -.02, y); const b = Math.sin(y * 900) * Math.sin(z * 900) * .0005; a.setXYZ(i, x + b, y * .82, z); } ng.computeVertexNormals(); addTo(head, ng, nm, .302, -.03);
  const lm0 = new T.MeshStandardMaterial({ color: '#4a2a1c', roughness: .7 }); for (const c of mouthLine) addTo(head, new T.TubeGeometry(c, 40, .0032, 8), lm0).castShadow = false;
  const eyes = [], lids = [], X = .138, Y = .045, Z = .096, white = new T.MeshBasicMaterial({ color: '#fff' }); for (const s of [1, -1]) {
    const e = addTo(head, new T.SphereGeometry(.063, 48, 32), new T.MeshPhysicalMaterial({ map: s > 0 ? realEye('#2f7fb5', '#9fdcf5') : realEye('#5a2c12', '#c67a35'), roughness: .1, clearcoat: 1, clearcoatRoughness: .02, emissive: '#fff', emissiveIntensity: .5 }), X, Y, Z * s); e.material.emissiveMap = e.material.map; e.castShadow = false; e.rotation.y = -.25 * s; e.userData.base = -.36 * s; eyes.push(e);
    for (const [u, w, rr] of [[.32, .1, .012], [-.2, -.16, .0055]]) { const g = addTo(head, new T.SphereGeometry(rr, 14, 10), white); g.castShadow = false; const d = new T.Vector3(1, u, w).normalize().multiplyScalar(.0615); g.position.set(X + d.x, Y + d.y, Z * s + d.z); }
    const lm = new T.MeshStandardMaterial({ color: '#c96c28', roughness: .95 }), lash = new T.MeshStandardMaterial({ color: '#2a150c', roughness: .8 }), rim = (o, th, R, w) => { const t = new T.Mesh(new T.TorusGeometry(R * Math.sin(th), w, 8, 60), lash); t.rotation.x = Math.PI / 2; t.position.y = R * Math.cos(th); o.add(t); };
    const up = addTo(head, new T.SphereGeometry(.0662, 40, 16, 0, 7, 0, .7), lm, X, Y, Z * s), lo = addTo(head, new T.SphereGeometry(.0655, 40, 16, 0, 7, 0, .62), lm, X, Y, Z * s); rim(up, .7, .0665, .0034); rim(lo, .62, .0657, .0018); up.rotation.set(.15 * s, -.3 * s, 0, 'YXZ'); lo.rotation.set(Math.PI, -.3 * s, 0, 'YXZ'); lids.push(up);
  }
  return { eyes, lids };
}
const sitDef = () => {
    const pair = f => [f(1), f(-1)].flat(1), toes = (x, y, z, k = 1) => [-.038, 0, .038].map(o => [V(x, y, z + o * k), V(x + .04, y - .008, z + o * 1.15 * k), .036 * k, .031 * k]);
    const body = blob([[V(-.24, .33), V(-.09, .55), .315, .315], [V(-.09, .55), V(.07, .8), .315, .27], [V(.0, .42), V(.09, .5), .28, .27], [V(.07, .8), V(.16, 1), .27, .215], [V(.16, 1), V(.22, 1.14), .215, .2],
      ...pair(s => [[V(.09, .8, .11 * s), V(.16, .58, .15 * s), .165, .115]])], .14);
    const legs = blob(pair(s => [[V(.17, .64, .155 * s), V(.225, .34, .15 * s), .115, .088], [V(.225, .34, .15 * s), V(.25, .11, .15 * s), .084, .074], [V(.25, .085, .15 * s), V(.32, .072, .152 * s), .074, .07], ...toes(.365, .056, .152 * s, 1.3)]), .045);
    const hips = blob(pair(s => [[V(-.2, .33, .2 * s), V(.08, .3, .3 * s), .23, .155], [V(.07, .25, .31 * s), V(-.06, .1, .32 * s), .12, .08], [V(-.06, .08, .33 * s), V(.2, .072, .345 * s), .078, .076], ...toes(.24, .056, .35 * s, 1.3)]), .06);
    const f = p => smin(smin(body(p), hips(p), .07), legs(p), .05), sh = (c, k) => c.clone().multiplyScalar(k);
    const curve = blob([[V(0, 0, 0), V(-.06, -.03, .2), .075, .085], [V(-.06, -.03, .2), V(.06, -.04, .42), .085, .095], [V(.06, -.04, .42), V(.3, -.05, .54), .095, .085], [V(.3, -.05, .54), V(.5, -.06, .5), .085, .035]], .1);
    return { body: mesh(f, [-.72, -.05, -.6], [.56, 1.48, .6], innerWidth < 760 ? .026 : .021, (p, n) => { const z = Math.abs(p[2]), w = wav(p) * .02; let c = mix(RT, RD, ss(.02, -.24, p[0] - (p[1] - .6) * .5 + w) * ss(.5, .8, p[1]) * .7); c = mix(c, RC, ss(.35, .7, n[0] + w * 3) * ss(.21, .12, z + w) * ss(.32, .5, p[1])); c = mix(c, RC, ss(.36, .2, p[1] + w * 2) * ss(.0, .14, p[0])); return sh(c, (1 - .5 * ss(1.02, 1.2, p[1]) * ss(.1, .3, p[0])) * (.6 + .4 * ss(-.02, .16, p[1])) * (1 - .45 * ss(.12, .04, z) * ss(.62, .4, p[1]) * ss(0, .1, p[0]))); }, p => { const z = Math.abs(p[2]); return p[1] < .4 && p[0] > .12 ? .03 : .05 + .026 * ss(.0, .16, p[0]) * ss(.2, .08, z) * ss(.62, .85, p[1]) + .012 * ss(.6, .3, p[1]) * ss(.1, -.1, p[0]); }),
      tail: mesh(curve, [-.24, -.2, -.14], [.62, .12, .7], .022, p => mix(mix(RT, RD, .4), RC, ss(.36, .5, p[0] + wav(p) * .02)), () => .085) };
};
export function sitting() {
  const g = new T.Group(), id = new T.Matrix4(), M = realMat(1), MH = realMat(1, 300), part = (p, geom, m, x = 0, y = 0, z = 0) => { const o = new T.Group(); o.position.set(x, y, z); const f = new T.InstancedMesh(geom, m, RS); for (let i = 0; i < RS; i++) f.setMatrixAt(i, id); f.frustumCulled = false; const s = new T.Mesh(geom, new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false })); s.castShadow = true; o.add(f, s); p.add(o); return o; };
  part(g, sitGeo.body, M); const tail = part(g, sitGeo.tail, M, -.48, .16, 0), head = new T.Group(); head.rotation.order = 'YZX'; head.position.set(.22, 1.33, 0); head.scale.setScalar(1.72); g.add(head); const HG = headGeo; part(head, HG.head, MH); const jaw = part(head, HG.jaw, MH, .09, -.125), { eyes, lids } = realFace(head, jaw);
  const wm = new T.MeshBasicMaterial({ color: '#f5efe6', transparent: true, opacity: .5 }); for (const s of [1, -1]) for (let i = 0; i < 6; i++) { const y = -.06 - (i % 3) * .022, x = .2 + (i > 2 ? .035 : 0), l = .1 + (i * 7 % 4) * .016; head.add(new T.Mesh(new T.TubeGeometry(new T.QuadraticBezierCurve3(new T.Vector3(x, y, .06 * s), new T.Vector3(x + .03, y + .02, (.06 + l * .55) * s), new T.Vector3(x - .04, y - .035 - (i % 3) * .03, (.06 + l) * s)), 10, .0009, 4), wm)); }
  const col = addTo(g, new T.TorusGeometry(.27, .028, 16, 60), new T.MeshStandardMaterial({ color: '#d9a21c', roughness: .62 }), .19, .985); col.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), new T.Vector3(.3, .55, 0).normalize());
  const tag = addTo(g, new T.CylinderGeometry(.062, .062, .014, 40), new T.MeshStandardMaterial({ color: '#ffd75a', metalness: .3, roughness: .35 }), .505, .8); tag.rotation.z = Math.PI / 2 - .12; const paw = new T.MeshBasicMaterial({ color: '#16233f' }); for (const [x, y, r] of [[0, -.012, .02], [-.026, .016, .009], [0, .025, .009], [.026, .016, .009]]) { const c = new T.Mesh(new T.CircleGeometry(r, 20), paw); c.position.set(.5155 + y * .12, .8 + y, -x); c.rotation.y = Math.PI / 2; g.add(c); }
  const layers = n => { M.uniforms.N.value = MH.uniforms.N.value = n; g.traverse(o => { if (o.isInstancedMesh) o.count = n; }); };
  return { g, head, jaw, tail, eyes, lids, layers, max: RS };
}
