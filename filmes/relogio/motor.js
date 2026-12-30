// O relógio por dentro — cena de prova do manual. Tudo é forma e conta: nenhuma foto, nenhum modelo pronto.
// ?degrau=1..6 mostra a MESMA cena em cada degrau da escada de qualidade (6 = completo).
import * as THREE from '../../vendor/three/three.module.js';
import { Lente, estudioDeLuz } from '../../estudio/lente.js';

const P = new URLSearchParams(location.search);
const H = await (await fetch(P.get('historia') || 'historia.json')).json();
const L = Number(P.get('l')) || H.largura, A = Number(P.get('a')) || H.altura, FPS = H.fps, DUR = H.duracao;
const DEGRAU = Number(P.get('degrau') || H.degrau || 6);
const AMOSTRAS = Number(P.get('amostras') || H.amostras);
const em = A > L; // em pé
const tela = document.getElementById('tela'); tela.width = L; tela.height = A;
const renderer = new THREE.WebGLRenderer({ canvas: tela, antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(1); renderer.setSize(L, A, false); renderer.toneMapping = THREE.NoToneMapping;
renderer.outputColorSpace = THREE.LinearSRGBColorSpace; // a revelação é feita na lente
renderer.shadowMap.enabled = DEGRAU >= 3; renderer.shadowMap.type = THREE.PCFShadowMap;

// ---------- sorteio com semente ----------
let _s = 7; const rnd = () => { _s = (_s * 1664525 + 1013904223) >>> 0; return _s / 4294967296; };
const mistura = (a, b, k) => a + (b - a) * k; const prende = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const suave = (x) => { x = prende(x); return x * x * x * (x * (6 * x - 15) + 10); };

// ---------- texturas feitas em código ----------
function textura(n, pinta, cor = false) {
  const c = document.createElement('canvas'); c.width = c.height = n; pinta(c.getContext('2d'), n);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 16; if (cor) t.colorSpace = THREE.SRGBColorSpace; return t;
}
const riscos = (forca, qtd) => textura(1024, (g, n) => {
  g.fillStyle = '#808080'; g.fillRect(0, 0, n, n);
  for (let i = 0; i < qtd; i++) { const v = 128 + (rnd() - 0.5) * forca; g.fillStyle = `rgba(${v},${v},${v},.5)`; const y = rnd() * n, h = 0.5 + rnd() * 1.6; g.fillRect(rnd() * n - n / 2, y, n * (0.3 + rnd()), h); }
});
const giro = textura(1024, (g, n) => { // escovado em círculo (roda)
  g.fillStyle = '#808080'; g.fillRect(0, 0, n, n); g.translate(n / 2, n / 2);
  for (let i = 0; i < 2600; i++) { const v = 128 + (rnd() - 0.5) * 120, r = rnd() * n * 0.72, a = rnd() * 7; g.strokeStyle = `rgba(${v},${v},${v},.45)`; g.lineWidth = 0.6 + rnd(); g.beginPath(); g.arc(0, 0, r, a, a + 0.5 + rnd() * 2.4); g.stroke(); }
});
const perlage = textura(1024, (g, n) => { // círculos sobrepostos da platina
  g.fillStyle = '#777'; g.fillRect(0, 0, n, n); const p = n / 8;
  for (let y = -1; y < 10; y++) for (let x = -1; x < 10; x++) {
    const cx = (x + (y % 2 ? 0.5 : 0)) * p, cy = y * p; const d = g.createRadialGradient(cx, cy, 0, cx, cy, p * 0.72);
    d.addColorStop(0, '#5a5a5a'); d.addColorStop(0.85, '#a4a4a4'); d.addColorStop(1, '#6a6a6a'); g.fillStyle = d; g.beginPath(); g.arc(cx, cy, p * 0.72, 0, 7); g.fill();
    for (let k = 0; k < 16; k++) { g.strokeStyle = `rgba(${rnd() > 0.5 ? 255 : 0},${rnd() > 0.5 ? 255 : 0},128,.05)`; g.beginPath(); g.arc(cx, cy, rnd() * p * 0.7, 0, 7); g.stroke(); }
  }
});
const listras = textura(1024, (g, n) => { // listras de Genebra (ponte)
  const p = n / 8; for (let i = 0; i < 8; i++) { const d = g.createLinearGradient(i * p, 0, (i + 1) * p, 0); d.addColorStop(0, '#404040'); d.addColorStop(0.5, '#a0a0a0'); d.addColorStop(1, '#d8d8d8'); g.fillStyle = d; g.fillRect(i * p, 0, p + 1, n); }
  for (let i = 0; i < 1500; i++) { g.fillStyle = `rgba(${rnd() > 0.5 ? 255 : 0},128,128,.05)`; g.fillRect(rnd() * n, rnd() * n, 1, 30 + rnd() * 120); }
});
const R1 = riscos(110, 2600);

// ---------- materiais ----------
const CORES = { latao: 0xd9a441, aco: 0xc9ced6, platina: 0xa9adb3, ponte: 0xc8c4bc, azul: 0x1d3f9e, rubi: 0xc8102e, preto: 0x15161a };
function material(nome, extra = {}) {
  const cor = CORES[nome];
  if (DEGRAU === 1) return new THREE.MeshLambertMaterial({ color: cor });
  const base = { color: cor, metalness: 1, roughness: 0.28, envMapIntensity: 1 };
  if (nome === 'rubi') Object.assign(base, { metalness: 0, roughness: 0.04, clearcoat: 1, clearcoatRoughness: 0.02, emissive: 0x4a0010, emissiveIntensity: 0.7, ior: 1.76 });
  if (nome === 'azul') Object.assign(base, { roughness: 0.16 });
  if (nome === 'preto') Object.assign(base, { metalness: 0.2, roughness: 0.6 });
  if (nome === 'aco') Object.assign(base, { roughness: 0.17 });
  if (DEGRAU < 3) { extra = {}; }
  return new THREE.MeshPhysicalMaterial({ ...base, ...extra });
}
const M = {
  latao: material('latao', { roughnessMap: giro, roughness: 0.62, bumpMap: giro, bumpScale: 0.35 }),
  aco: material('aco', { roughnessMap: R1, roughness: 0.42, bumpMap: R1, bumpScale: 0.2 }),
  platina: material('platina', { roughnessMap: perlage, roughness: 0.75, bumpMap: perlage, bumpScale: 1.4 }),
  ponte: material('ponte', { roughnessMap: listras, roughness: 0.55, bumpMap: listras, bumpScale: 1.6 }),
  azul: material('azul'), rubi: material('rubi'), preto: material('preto'),
};
const cena = new THREE.Scene(); const fundo = DEGRAU === 1 ? 0x9aa0a8 : 0x020203;

// ---------- peças ----------
const chanfro = (b) => DEGRAU >= 3 ? { bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: 3 } : { bevelEnabled: false };
function uvPlano(geo, raio) { const p = geo.attributes.position, u = geo.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / raio * 0.5 + 0.5, p.getY(i) / raio * 0.5 + 0.5); return geo; }
function solido(forma, esp, mat, y, escalaUV, b = 0.05) {
  const g = uvPlano(new THREE.ExtrudeGeometry(forma, { depth: esp - (DEGRAU >= 3 ? 2 * b : 0), curveSegments: 40, ...chanfro(b) }), escalaUV);
  g.rotateX(-Math.PI / 2); const m = new THREE.Mesh(g, mat); m.position.y = y; m.castShadow = m.receiveShadow = true; return m;
}
function perfilDentes(z, r, alt, tipo) {
  const f = new THREE.Shape(), passo = Math.PI * 2 / z; const pt = (a, ra) => [Math.cos(a) * ra, Math.sin(a) * ra];
  for (let i = 0; i < z; i++) {
    const c = i * passo, ri = r - alt * 0.55, re = r + alt * 0.45;
    const lista = tipo === 'escape'
      ? [[c - passo * 0.42, ri - alt * 0.4], [c - passo * 0.1, ri], [c + passo * 0.02, re], [c + passo * 0.12, re * 0.985], [c + passo * 0.1, ri]]
      : [[c - passo * 0.5, ri], [c - passo * 0.27, ri], [c - passo * 0.2, r], [c - passo * 0.07, re], [c + passo * 0.07, re], [c + passo * 0.2, r], [c + passo * 0.27, ri]];
    for (const [a, ra] of lista) { const [x, y] = pt(a, ra); (i === 0 && a === lista[0][0]) ? f.moveTo(x, y) : f.lineTo(x, y); }
  }
  f.closePath(); return f;
}
function furosRaios(f, r, raios, cubo, aro) {
  for (let i = 0; i < raios; i++) {
    const a0 = i * Math.PI * 2 / raios + 0.14, a1 = (i + 1) * Math.PI * 2 / raios - 0.14, h = new THREE.Path(); const k = 0.14 * (cubo / r) * -1;
    h.absarc(0, 0, r - aro, a0, a1, false); h.absarc(0, 0, cubo, a1 - 0.18 - k, a0 + 0.18 + k, true); h.closePath(); f.holes.push(h);
  }
}
const eixo = (r, h, mat, y) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 32), mat); m.position.y = y + h / 2; m.castShadow = m.receiveShadow = true; return m; };
function roda({ z, r, raios = 5, mat = M.latao, esp = 0.32, tipo }) {
  const f = perfilDentes(z, r, r * 2 / z * 2.1, tipo); if (raios) furosRaios(f, r, raios, r * 0.24, r * (tipo ? 0.24 : 0.2)); return solido(f, esp, mat, 0, r, 0.045);
}
const pinhao = (z, r, h) => solido(perfilDentes(z, r, r * 2 / z * 1.9), h, M.aco, 0, r, 0.03);
function parafuso(x, y, z, r = 0.42) {
  const g = new THREE.Group(), pontos = [[0, 0.2], [r * 0.82, 0.2], [r, 0.13], [r, 0]].map(([a, b]) => new THREE.Vector2(a, b));
  const c = new THREE.Mesh(new THREE.LatheGeometry(pontos, 40), M.azul); c.castShadow = c.receiveShadow = true; g.add(c);
  const s = new THREE.Mesh(new THREE.BoxGeometry(r * 2.02, 0.06, r * 0.2), M.preto); s.position.y = 0.18; g.add(s); g.rotation.y = rnd() * 3; g.position.set(x, y, z); return g;
}
function joia(x, y, z, r = 0.5) {
  const g = new THREE.Group();
  const j = new THREE.Mesh(new THREE.LatheGeometry([[r, 0], [r, 0.12], [r * 0.9, 0.2], [r * 0.6, 0.24], [r * 0.34, 0.2], [r * 0.2, 0.1], [0, 0.08]].map(([a, b]) => new THREE.Vector2(a, b)), 64), M.rubi); g.add(j);
  const aro = new THREE.Mesh(new THREE.TorusGeometry(r * 1.12, 0.09, 16, 60), M.latao); aro.rotation.x = Math.PI / 2; aro.position.y = 0.03; aro.castShadow = true; g.add(aro);
  g.add(eixo(0.1 * r * 2, 0.2, M.aco, 0)); g.position.set(x, y, z); return g;
}

// ---------- o trem de engrenagens (x, y do desenho → x, -z no mundo) ----------
const T2 = Math.PI * 2, g2r = Math.PI / 180;
const trem = [
  { x: -8, y: -5, r: 7.2, z: 72, h: 1.2, raios: 0 },
  { d: 8.2, a: 35, r: 5.6, z: 56, h: 2.5, pr: 1.0, pz: 10 },
  { d: 6.5, a: -20, r: 4.4, z: 44, h: 1.2, pr: 0.9, pz: 9 },
  { d: 5.2, a: 60, r: 3.6, z: 36, h: 3.3, pr: 0.8, pz: 8 },
  { d: 4.3, a: 140, r: 2.6, z: 15, h: 4.4, pr: 0.7, pz: 7, tipo: 'escape', mat: M.aco, raios: 4, esp: 0.24 },
];
trem.forEach((n, i) => { if (i) { const p = trem[i - 1]; n.x = p.x + n.d * Math.cos(n.a * g2r); n.y = p.y + n.d * Math.sin(n.a * g2r); } });
// velocidade de cada eixo em relação ao escape (o último)
trem[4].k = -1; for (let i = 3; i >= 0; i--) trem[i].k = -trem[i + 1].k * trem[i + 1].pz / trem[i].z;
trem.forEach((n, i) => {
  const g = new THREE.Group(); g.position.set(n.x, 0, -n.y); cena.add(g); n.g = g;
  const w = roda(n); w.position.y = n.h; g.add(w); n.w = w;
  if (i === 0) { const t = solido(new THREE.Shape().absarc(0, 0, 6.2, 0, T2), 0.9, M.latao, n.h + 0.3, 6.2, 0.12); g.add(t); }
  if (i) { const p = trem[i - 1], a = n.a * g2r; const alto = Math.max(0.75, n.h - p.h + 0.1), pi = pinhao(n.pz, n.pr, alto); pi.position.y = p.h - 0.15; g.add(pi); { const alt = n.h + (i === 2 ? 3.4 : 0.95), q = new THREE.Mesh(new THREE.LatheGeometry([[0.2, 0], [0.2, alt - 0.45], [0.36, alt - 0.45], [0.36, alt - 0.3], [0.1, alt - 0.2], [0.09, alt], [0.05, alt + 0.05], [0, alt + 0.06]].map(([a, b]) => new THREE.Vector2(a, b)), 40), M.aco); q.position.y = 0.4; q.castShadow = q.receiveShadow = true; g.add(q); }
    // acerta as fases: dente da roda no vão do pinhão
    n.fp = (a + Math.PI) - Math.PI / n.pz; if (p.fw === undefined) p.fw = 0; n.fp += (a - p.fw) * p.z / n.pz * 1; n.pi = pi; }
  n.fw = 0;
});

// platina (base), pontes, balanço
const base = solido(new THREE.Shape().absarc(0, 0, 17, 0, T2), 1, M.platina, -0.3, 9, 0.15); cena.add(base);
const aroCaixa = new THREE.Mesh(new THREE.LatheGeometry([[17.1, -0.5], [17.1, 5.2], [17.5, 5.6], [19.2, 5.6], [19.8, 5], [19.8, -0.5]].map(([a, b]) => new THREE.Vector2(a, b)), 160), M.aco); aroCaixa.castShadow = aroCaixa.receiveShadow = true; cena.add(aroCaixa);
function ponte(pontos, y, esp = 0.8) { const f = new THREE.Shape(); const c = new THREE.CatmullRomCurve3(pontos.map(([a, b]) => new THREE.Vector3(a, b, 0)), true, 'centripetal').getPoints(160); c.forEach((p, i) => i ? f.lineTo(p.x, p.y) : f.moveTo(p.x, p.y)); const m = solido(f, esp, M.ponte, y, 7, 0.14); cena.add(m); return m; }
ponte([[-15.5, 1], [-15.9, -4], [-12.5, -10.5], [-6, -15], [-1.2, -15], [-1.5, -10], [-3.6, -5.4], [-3.4, -1.8], [-6, 0.4], [-10, 2.6]], 3.6, 0.95);
ponte([[2, -15.2], [8, -13.6], [12.4, -9.6], [10.4, -6.2], [6.6, -4.4], [5.6, -1.4], [3.6, -1.6], [3.4, -4.6], [1, -9]], 3.9, 0.85);
for (const [x, y, h] of [[-13.6, -1.2, 4.55], [-3.2, -13.2, 4.55], [-8.6, 0.4, 4.55], [3.6, -13.6, 4.75], [10.6, -8.6, 4.75]]) cena.add(parafuso(x, h, -y, 0.62));
cena.add(joia(-8, 4.5, 5, 0.85)); cena.add(joia(trem[2].x, 4.7, -trem[2].y, 0.62));
// balanço: roda com pesos, espiral e braço
const B = { x: -2.6, y: 7.2, h: 5.3 };
const bal = new THREE.Group(); bal.position.set(B.x, B.h, -B.y); cena.add(bal);
{ const f = new THREE.Shape().absarc(0, 0, 4.3, 0, T2); furosRaios(f, 4.3, 3, 0.75, 0.55); bal.add(solido(f, 0.42, M.latao, 0, 4.3, 0.08));
  for (let i = 0; i < 12; i++) { const a = i * T2 / 12 + 0.26, p = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.5, 20), M.aco); p.rotation.z = Math.PI / 2; const s = new THREE.Group(); s.add(p); p.position.x = 4.5; p.castShadow = true; s.position.y = 0.2; s.rotation.y = a; bal.add(s); }
  bal.add(eixo(0.2, 1.9, M.aco, -0.7)); }
const espiral = []; for (let k = 0; k <= 520; k++) espiral.push([0.55 + 2.05 * k / 520, k / 520 * T2 * 8]);
const matMola = M.azul; const mola = new THREE.Mesh(new THREE.BufferGeometry(), matMola); mola.position.set(B.x, B.h + 0.78, -B.y); mola.castShadow = true; cena.add(mola);
function fazMola(torcao) { // fita fina que abre e fecha com o balanço
  const n = espiral.length, pos = new Float32Array(n * 12), idx = []; const e = 0.022, h = 0.17;
  for (let i = 0; i < n; i++) { const [r, a] = espiral[i], f = 1 - i / (n - 1), an = a + torcao * f, rr = r * (1 + 0.05 * torcao * Math.sin(f * Math.PI)); const c = Math.cos(an), s = Math.sin(an); const pts = [[rr - e, 0], [rr + e, 0], [rr + e, h], [rr - e, h]]; pts.forEach(([q, y], j) => { pos[i * 12 + j * 3] = c * q; pos[i * 12 + j * 3 + 1] = y; pos[i * 12 + j * 3 + 2] = -s * q; }); if (i < n - 1) for (let j = 0; j < 4; j++) { const a0 = i * 4 + j, b0 = i * 4 + (j + 1) % 4; idx.push(a0, b0, a0 + 4, b0, b0 + 4, a0 + 4); } }
  const g = mola.geometry; if (!g.index) { g.setIndex(idx); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); } else { g.attributes.position.array.set(pos); g.attributes.position.needsUpdate = true; }
  g.computeVertexNormals(); g.computeBoundingSphere(); }
matMola.side = THREE.DoubleSide;
ponte([[-5.6, 15.4], [-1, 16], [0.8, 14.6], [-0.6, 11.6], [-1.5, 7.6], [-2.4, 6.1], [-3.7, 6.6], [-3.8, 9], [-4.6, 12]], 6.9, 0.75);
cena.add(parafuso(-2.4, 7.62, -13.9, 0.7)); cena.add(joia(B.x, 7.6, -B.y, 0.72));
for (let i = 0; i < 6; i++) { const a = 0.5 + i * 1.05; cena.add(parafuso(Math.cos(a) * 15.6, 0.7, -Math.sin(a) * 15.6, 0.55)); }
if (DEGRAU >= 3) { // poeira: o detalhe que o olho não nota, mas sente falta
  const n = 900, p = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.018, 0), new THREE.MeshStandardMaterial({ color: 0xb9b2a6, roughness: 1 }), n), m = new THREE.Matrix4();
  for (let i = 0; i < n; i++) { const a = rnd() * T2, r = Math.sqrt(rnd()) * 16.4, s = 0.4 + rnd() * 1.3; m.makeScale(s, s, s).setPosition(Math.cos(a) * r, 0.71, Math.sin(a) * r); p.setMatrixAt(i, m); } cena.add(p); }

// ---------- luz ----------
const chave = new THREE.SpotLight(0xffe2b8, 0, 90, 0.72, 0.9, 0); const chaveP = new THREE.Vector3(-14, 24, -16); cena.add(chave, chave.target);
if (DEGRAU === 1) { cena.add(new THREE.AmbientLight(0xffffff, 1.6)); const d = new THREE.DirectionalLight(0xffffff, 1.8); d.position.set(4, 10, 6); cena.add(d); }
else {
  cena.environment = estudioDeLuz(renderer, [
    { cor: 0xffd9a0, forca: 9, pos: [-16, 14, -14], tam: [16, 7] }, { cor: 0x9cc4ff, forca: 4.5, pos: [20, 9, -10], tam: [5, 18] },
    { cor: 0xffffff, forca: 5, pos: [2, 24, 4], tam: [20, 2.4] }, { cor: 0xfacc15, forca: 3, pos: [-22, 3, 12], tam: [3, 10] }, { cor: 0xffffff, forca: 1.1, pos: [10, 12, 22], tam: [18, 8] }]);
  cena.environmentIntensity = 0.95; chave.intensity = 1.5; chave.castShadow = DEGRAU >= 3; chave.shadow.mapSize.set(2048, 2048); chave.shadow.camera.near = 8; chave.shadow.camera.far = 60; chave.shadow.bias = -0.0006; chave.shadow.normalBias = 0.03;
}

// ---------- movimento: tudo sai de t ----------
const BAT = H.batidas; // tique-taques por segundo
function passoEscape(t) { const n = Math.floor(t * BAT), f = t * BAT - n; if (DEGRAU < 5) return t * BAT; const s = prende(f / 0.2); return n + (s < 1 ? 1 - Math.pow(1 - s, 3) * Math.cos(s * 7) : 1); }
const cam = new THREE.PerspectiveCamera(30, L / A, 0.5, 200); const alvo = new THREE.Vector3(); let foco = 10;
const planos = em ? H.planos_em_pe : H.planos;
function poe(t) {
  t = Math.max(0, t); const e = passoEscape(t) * T2 / 30;
  trem.forEach((n) => { n.w.rotation.y = n.fw + n.k * e; if (n.pi) n.pi.rotation.y = n.fp + n.k * e; });
  const osc = Math.sin(Math.PI * (t * BAT)) * (H.amplitude * g2r); bal.rotation.y = osc; fazMola(osc * 0.32);
  const pl = planos.find((p) => t < p.ate) || planos[planos.length - 1]; const i = planos.indexOf(pl), ini = i ? planos[i - 1].ate : 0;
  const bruto = prende((t - ini) / (pl.ate - ini)), k = DEGRAU >= 5 ? mistura(bruto, suave(bruto), 0.55) : bruto;
  const v = (c) => pl.de[c].map((x, j) => mistura(x, pl.para[c][j], k));
  cam.position.set(...v('camera')); alvo.set(...v('mira')); cam.fov = mistura(pl.de.fov, pl.para.fov, k); cam.up.set(0, 1, 0); cam.lookAt(alvo);
  if (DEGRAU >= 5) { cam.position.x += Math.sin(t * 1.7) * 0.012; cam.position.y += Math.sin(t * 2.3 + 1) * 0.01; } // mão humana, quase nada
  cam.updateProjectionMatrix(); const f = v('foco'); foco = new THREE.Vector3(...f).sub(cam.position).dot(cam.getWorldDirection(new THREE.Vector3()));
  chaveP.set(mistura(-16, 10, t / DUR), 24, -15);
}
const lente = new Lente(renderer, L, A);
async function desenhar(t) {
  const pl = planos.find((p) => t < p.ate) || planos[planos.length - 1];
  lente.quadro(cena, cam, { t, fps: FPS, poe, foco: () => foco, amostras: DEGRAU >= 4 ? AMOSTRAS : DEGRAU >= 2 ? 8 : 1, abertura: DEGRAU >= 4 ? pl.abertura : 0, obturador: DEGRAU >= 5 ? 0.5 : 0,
    luz: (x, y) => { chave.position.copy(chaveP); if (DEGRAU >= 3) { chave.position.x += x * 2.2; chave.position.z += y * 2.2; } chave.target.position.set(0, 0, 0); chave.updateMatrixWorld(); chave.target.updateMatrixWorld(); },
    fundo, exposicao: DEGRAU >= 6 ? H.exposicao : 1, cinema: DEGRAU >= 6, brilho: 0.22, vinheta: 0.55, grao: 0.022 });
}

// ---------- som: cada tique nasce da mesma conta que move o ponteiro ----------
function som() {
  const taxa = 44100, n = Math.round(DUR * taxa), e = new Float32Array(n), d = new Float32Array(n); let s = 11; const rr = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 2147483648 - 1; };
  const toca = (t0, dur, f, g, pan) => { const a = Math.floor(t0 * taxa); for (let i = 0; i < dur * taxa && a + i < n; i++) { if (a + i < 0) continue; const v = f(i / taxa) * g; e[a + i] += v * (1 - pan) ; d[a + i] += v * (1 + pan); } };
  for (let k = 0; k < DUR * BAT; k++) { const t0 = k / BAT, agudo = k % 2 ? 1 : 1.18, longe = 1;
    toca(t0, 0.09, (x) => (Math.sin(x * T2 * 3900 * agudo) * Math.exp(-x * 160) + Math.sin(x * T2 * 6100 * agudo) * Math.exp(-x * 230) * 0.6 + rr() * Math.exp(-x * 520) * 0.8), 0.17 * longe, k % 2 ? 0.25 : -0.25);
    toca(t0 + 0.012, 0.16, (x) => Math.sin(x * T2 * 420 * agudo) * Math.exp(-x * 45), 0.09 * longe, 0); }
  const notas = H.notas; for (const [t0, hz, dur, g] of notas) toca(t0, dur, (x) => { const env = Math.min(1, x / 0.9) * Math.min(1, (dur - x) / 1.6); return env * (Math.sin(x * T2 * hz) + 0.5 * Math.sin(x * T2 * hz * 1.003) + 0.28 * Math.sin(x * T2 * hz * 2.001) + 0.1 * Math.sin(x * T2 * hz * 3)); }, g, 0);
  let pico = 0; for (let i = 0; i < n; i++) { e[i] = Math.tanh(e[i]); d[i] = Math.tanh(d[i]); pico = Math.max(pico, Math.abs(e[i]), Math.abs(d[i])); }
  const g = 0.78 / pico, fim = 0.8 * taxa; for (let i = 0; i < n; i++) { const c = Math.min(1, (n - i) / fim); e[i] *= g * c; d[i] *= g * c; } return { esq: e, dir: d, taxa };
}
window.FILME = { largura: L, altura: A, fps: FPS, duracao: DUR, tela, pronto: Promise.resolve(true), desenhar, som };
if (!P.get('render')) { const t0 = performance.now(); const anda = () => { desenhar(((performance.now() - t0) / 1000) % DUR); requestAnimationFrame(anda); }; anda(); }
