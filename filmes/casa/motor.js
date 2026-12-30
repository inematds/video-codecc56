// A casa que se abre — maquete de dois andares. Tudo é forma e conta: nenhuma foto, nenhum modelo pronto.
// ?degrau=1..6 mostra a MESMA cena em cada degrau da escada de qualidade (6 = completo).
// Medidas: 1 unidade = 60 cm. A casa é cortada na altura do peitoril: a metade de cima da parede sobe com a camada de cima.
import * as THREE from '../../vendor/three/three.module.js';
import { Lente, estudioDeLuz } from '../../estudio/lente.js';

const P = new URLSearchParams(location.search);
const H = await (await fetch(P.get('historia') || 'historia.json')).json();
const L = Number(P.get('l')) || H.largura, A = Number(P.get('a')) || H.altura, FPS = H.fps, DUR = H.duracao;
const DEGRAU = Number(P.get('degrau') || H.degrau || 6);
const AMOSTRAS = Number(P.get('amostras') || H.amostras);
const Q = A > L ? H.quadro.em_pe : H.quadro.deitado;
const tela = document.getElementById('tela'); tela.width = L; tela.height = A;
const renderer = new THREE.WebGLRenderer({ canvas: tela, antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(1); renderer.setSize(L, A, false); renderer.toneMapping = THREE.NoToneMapping;
renderer.outputColorSpace = THREE.LinearSRGBColorSpace; // a revelação é feita na lente
renderer.shadowMap.enabled = DEGRAU >= 3; renderer.shadowMap.type = THREE.PCFShadowMap;

// ---------- contas de apoio ----------
let _s = 7; const rnd = () => { _s = (_s * 1664525 + 1013904223) >>> 0; return _s / 4294967296; };
const mistura = (a, b, k) => a + (b - a) * k; const prende = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const suave = (x) => { x = prende(x); return x * x * x * (x * (6 * x - 15) + 10); };
const T2 = Math.PI * 2, g2r = Math.PI / 180;

// ---------- texturas feitas em código (as medidas uv são em unidades da cena) ----------
function textura(n, unidades, pinta, cor = false) {
  const c = document.createElement('canvas'); c.width = c.height = n; pinta(c.getContext('2d'), n);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1 / unidades, 1 / unidades); t.anisotropy = 16;
  if (cor) t.colorSpace = THREE.SRGBColorSpace; return t;
}
const cinza = (v, a = 1) => `rgba(${v | 0},${v | 0},${v | 0},${a})`;
function veio(g, x, y, w, h, tom, forca) { // veio de madeira correndo em x
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.fillStyle = cinza(tom); g.fillRect(x, y, w, h);
  const f = rnd() * 9, amp = h * 0.12;
  for (let i = 0; i < h * 0.9; i++) {
    const yy = y + rnd() * h, v = rnd() > 0.55 ? 255 : 0; g.strokeStyle = cinza(v, rnd() * forca); g.lineWidth = 0.5 + rnd() * 1.6; g.beginPath();
    for (let k = 0; k <= 12; k++) { const xx = x + w * k / 12, o = Math.sin(k * 0.6 + f + yy * 0.012) * amp; k ? g.lineTo(xx, yy + o) : g.moveTo(xx, yy + o); } g.stroke();
  }
  g.restore();
}
const TX = {
  tabuas: textura(2048, 8, (g, n) => { const q = 14, h = n / q; for (let i = 0; i < q; i++) { let x = -rnd() * n * 0.4; while (x < n) { const w = n * (0.3 + rnd() * 0.3); veio(g, x, i * h, w, h, 178 + rnd() * 66, 0.13); g.fillStyle = 'rgba(0,0,0,.75)'; g.fillRect(x, i * h, 3, h); x += w; } g.fillStyle = 'rgba(0,0,0,.75)'; g.fillRect(0, i * h, n, 3); } }, true),
  ripas: textura(1024, 4, (g, n) => { const q = 10, w = n / q; g.save(); g.translate(n, 0); g.rotate(Math.PI / 2); for (let i = 0; i < q; i++) { veio(g, 0, i * w, n, w, 185 + rnd() * 60, 0.14); g.fillStyle = 'rgba(0,0,0,.8)'; g.fillRect(0, i * w, n, w * 0.12); } g.restore(); }, true),
  veio: textura(1024, 5, (g, n) => veio(g, 0, 0, n, n, 200, 0.12), true),
  gesso: textura(1024, 5, (g, n) => { g.fillStyle = cinza(200); g.fillRect(0, 0, n, n); for (let i = 0; i < 26000; i++) { const r = rnd() * rnd() * 5; g.fillStyle = cinza(rnd() > 0.5 ? 255 : 90, 0.07); g.beginPath(); g.arc(rnd() * n, rnd() * n, r, 0, 7); g.fill(); } }),
  trama: textura(512, 1.2, (g, n) => { const q = 32, p = n / q; for (let y = 0; y < q; y++) for (let x = 0; x < q; x++) { const d = (x + y) % 2, c = d ? g.createLinearGradient(x * p, 0, (x + 1) * p, 0) : g.createLinearGradient(0, y * p, 0, (y + 1) * p); const v = 150 + rnd() * 60; c.addColorStop(0, cinza(v * 0.45)); c.addColorStop(0.5, cinza(v)); c.addColorStop(1, cinza(v * 0.45)); g.fillStyle = c; g.fillRect(x * p, y * p, p + 1, p + 1); } }),
  tijolo: textura(512, 1.6, (g, n) => { g.fillStyle = cinza(120); g.fillRect(0, 0, n, n); const h = n / 8, w = n / 4; for (let y = 0; y < 8; y++) for (let x = -1; x < 5; x++) { g.fillStyle = cinza(170 + rnd() * 80); g.fillRect((x + (y % 2) / 2) * w + 3, y * h + 3, w - 6, h - 6); } }, true),
  azulejo: textura(512, 2, (g, n) => { g.fillStyle = cinza(120); g.fillRect(0, 0, n, n); const h = n / 4; for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { g.fillStyle = cinza(222 + rnd() * 30); g.fillRect(x * h + 3, y * h + 3, h - 6, h - 6); } }, true),
};

// ---------- materiais ----------
const luzes = [ // o que o metal e o vidro refletem
  { cor: 0xffe6c8, forca: 3.2, pos: [-26, 26, 20], tam: [20, 10] }, { cor: 0x7fb0ff, forca: 9, pos: [28, 16, -22], tam: [8, 26] },
  { cor: 0xffffff, forca: 3, pos: [0, 40, 0], tam: [30, 4] }, { cor: 0x7fb0ff, forca: 5, pos: [-28, 10, -24], tam: [6, 24] }, { cor: 0xffffff, forca: 0.8, pos: [22, 10, 30], tam: [14, 14] }];
const amb = DEGRAU >= 2 ? estudioDeLuz(renderer, luzes, 0x04060a) : null;
const claros = [];
function mat(cor, o = {}) {
  const { env = 0.16, ...r } = o;
  if (DEGRAU === 1) return new THREE.MeshLambertMaterial({ color: cor, vertexColors: !!o.vertexColors, transparent: !!o.transparent, opacity: o.opacity ?? 1 });
  if (DEGRAU < 3) { delete r.map; delete r.bumpMap; delete r.roughnessMap; }
  const m = new THREE.MeshPhysicalMaterial({ color: cor, metalness: 0, roughness: 0.75, ...r, envMap: amb, envMapIntensity: env }); claros.push(m); return m;
}
const luminoso = (cor, f) => new THREE.MeshBasicMaterial({ color: new THREE.Color(cor).multiplyScalar(DEGRAU === 1 ? 1 : f) });
const M = {
  parede: mat(0xd9d4ca, { bumpMap: TX.gesso, bumpScale: 0.6, roughness: 0.9 }),
  ripa: mat(0xb98d5e, { map: TX.ripas, bumpMap: TX.ripas, bumpScale: 1.6, roughness: 0.7 }),
  piso: mat(0xc79c6a, { map: TX.tabuas, bumpMap: TX.tabuas, bumpScale: 0.7, roughness: 0.5, env: 0.25 }),
  laje: mat(0x8d8a84, { bumpMap: TX.gesso, bumpScale: 0.8, roughness: 0.9 }),
  nogueira: mat(0x5f3d26, { map: TX.veio, bumpMap: TX.veio, bumpScale: 0.3, roughness: 0.42, env: 0.4 }),
  carvalho: mat(0xcfa672, { map: TX.veio, bumpMap: TX.veio, bumpScale: 0.3, roughness: 0.55, env: 0.25 }),
  petroleo: mat(0x1f5a5c, { bumpMap: TX.trama, bumpScale: 1.2, roughness: 0.95, sheen: 0.6, sheenRoughness: 0.5, sheenColor: 0x4fa0a0 }),
  terracota: mat(0xa84a2c, { bumpMap: TX.trama, bumpScale: 1.2, roughness: 0.95 }),
  linho: mat(0xe6e0d4, { bumpMap: TX.trama, bumpScale: 0.8, roughness: 0.95 }),
  tapete: mat(0xb9ab95, { bumpMap: TX.trama, bumpScale: 2.4, roughness: 1 }),
  azulado: mat(0x3d4f6b, { bumpMap: TX.trama, bumpScale: 1.4, roughness: 0.95 }),
  preto: mat(0x17181b, { roughness: 0.38, env: 0.6 }),
  latao: mat(0xd2a04c, { metalness: 1, roughness: 0.25, env: 1.1 }),
  aco: mat(0xb8bec6, { metalness: 1, roughness: 0.28, env: 0.9 }),
  louca: mat(0xf1efe9, { roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.05, env: 0.6 }),
  azulejo: mat(0xaebfc4, { map: TX.azulejo, bumpMap: TX.azulejo, bumpScale: 0.6, roughness: 0.25, env: 0.4 }),
  vidro: mat(0x9fc0d8, { roughness: 0.03, transparent: true, opacity: 0.13, depthWrite: false, env: 1.3 }),
  telha: mat(0xffffff, { map: TX.veio, bumpMap: TX.veio, bumpScale: 0.6, roughness: 0.62, env: 0.45 }),
  tijolo: mat(0x9a5a40, { map: TX.tijolo, bumpMap: TX.tijolo, bumpScale: 1.6, roughness: 0.9 }),
  papel: mat(0x8d9bb0, { roughness: 0.8 }),
  porta: mat(0xfacc15, { roughness: 0.32, clearcoat: 0.7, clearcoatRoughness: 0.2, env: 0.5, emissive: 0xfacc15, emissiveIntensity: 0.07 }), // o único amarelo da cena
  pedra: mat(0x85847f, { bumpMap: TX.gesso, bumpScale: 1.6, roughness: 0.9 }),
  terra: mat(0x2c331f, { bumpMap: TX.gesso, bumpScale: 2.5, roughness: 1 }),
  folha: mat(0xffffff, { roughness: 0.9 }), pintado: mat(0xffffff, { roughness: 0.6, vertexColors: true }), folhagem: mat(0xffffff, { roughness: 0.55, vertexColors: true, side: THREE.DoubleSide, env: 0.3 }),
  mesa: mat(0x0d0e11, { roughness: 0.55, bumpMap: TX.gesso, bumpScale: 0.25, env: 0.35 }),
  lampada: luminoso(0xffb765, 7), cupula: luminoso(0xffa95a, 2.1), visor: luminoso(0x9cc6ff, 0.5), clara: luminoso(0xff9a45, 0.75),
};
M.vidro.side = THREE.DoubleSide;
const semSombra = new Set([M.vidro, M.lampada, M.cupula, M.clara]);

// ---------- formas ----------
// caixa de cantos redondos, com uv em unidades da cena
function cx(w, h, d, r = 0.05, s = 2) {
  r = Math.min(r, w / 2, h / 2, d / 2); if (DEGRAU < 3) { r = 0.001; s = 1; }
  const n = 2 * s + 1, g = new THREE.BoxGeometry(1, 1, 1, n, n, n), p = g.attributes.position, no = g.attributes.normal, u = g.attributes.uv, m = [w / 2 - r, h / 2 - r, d / 2 - r], v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    const eixo = [Math.abs(no.getX(i)), Math.abs(no.getY(i)), Math.abs(no.getZ(i))], c = [p.getX(i), p.getY(i), p.getZ(i)], dd = [], ct = [];
    for (let k = 0; k < 3; k++) { const j = Math.round((c[k] + 0.5) * n), esq = j <= s; dd[k] = Math.tan((esq ? -1 + j / s : (j - s - 1) / s) * Math.PI / 4); ct[k] = esq ? -m[k] : m[k]; }
    v.set(...dd).normalize(); const f = [ct[0] + v.x * r, ct[1] + v.y * r + h / 2, ct[2] + v.z * r];
    p.setXYZ(i, ...f); no.setXYZ(i, v.x, v.y, v.z);
    if (eixo[0] > 0.5) u.setXY(i, f[2], f[1]); else if (eixo[1] > 0.5) u.setXY(i, f[0], f[2]); else u.setXY(i, f[0], f[1]);
  }
  return g;
}
function almofada(w, h, d) { // miolo gordo, bordas finas
  const g = cx(w, h, d, h * 0.48, 5), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const k = (1 - 0.6 * Math.abs(p.getX(i) / w * 2) ** 3) * (1 - 0.6 * Math.abs(p.getZ(i) / d * 2) ** 3); p.setY(i, h / 2 + (p.getY(i) - h / 2) * k); }
  return g;
}
const cil = (r0, r1, h, n = 28) => { const g = new THREE.CylinderGeometry(r0, r1, h, n); g.translate(0, h / 2, 0); return g; };
const torno = (pts, n = 40) => new THREE.LatheGeometry(pts.map(([a, b]) => new THREE.Vector2(a, b)), n);
const pinta = (g, cor) => { g.userData.cor = new THREE.Color(cor); return g; };

// junta as formas por material: poucos desenhos por quadro, render rápido
class Peca {
  constructor(pai, x = 0, y = 0, z = 0, ry = 0) { this.g = new THREE.Group(); this.g.position.set(x, y, z); this.g.rotation.y = ry; pai.add(this.g); this.m = new Map(); this.base = null; }
  p(m, geo, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
    const t = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(1, 1, 1));
    if (this.base) t.premultiply(this.base);
    const cor = geo.userData.cor, g = geo.index ? geo.toNonIndexed() : geo; g.applyMatrix4(t); g.userData.cor = cor; if (!this.m.has(m)) this.m.set(m, []); this.m.get(m).push(g); return this;
  }
  fim() {
    for (const [m, gs] of this.m) {
      const n = gs.reduce((a, g) => a + g.attributes.position.count, 0), pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uv = new Float32Array(n * 2), cor = new Float32Array(n * 3); let o = 0;
      for (const g of gs) { const k = g.attributes.position.count; pos.set(g.attributes.position.array, o * 3); nor.set(g.attributes.normal.array, o * 3); uv.set(g.attributes.uv.array, o * 2); const c = g.userData.cor; for (let i = 0; i < k; i++) { cor[(o + i) * 3] = c ? c.r : 1; cor[(o + i) * 3 + 1] = c ? c.g : 1; cor[(o + i) * 3 + 2] = c ? c.b : 1; } o += k; }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); if (m.vertexColors) g.setAttribute('color', new THREE.BufferAttribute(cor, 3));
      const me = new THREE.Mesh(g, m); me.castShadow = !semSombra.has(m); me.receiveShadow = !semSombra.has(m); this.g.add(me);
    }
    this.m.clear(); return this;
  }
}

// ---------- a cena e as quatro camadas ----------
const cena = new THREE.Scene(); if (DEGRAU >= 2) cena.fog = new THREE.Fog(new THREE.Color().setRGB(0.0045, 0.006, 0.0095), 95, 185); const fundo = DEGRAU === 1 ? 0x30343a : 0x020306;
const prato = new THREE.Group(); cena.add(prato); // tudo que gira
const PE = 4.3, LAJE = 0.4, CORTE = 1.5, ESP = 0.3, LX = 7, LZ = 5, ALTO2 = 4, INC = 0.6; // pé-direito, laje, altura do corte, parede, meia largura, meia fundura
const terreo = new THREE.Group(), andar = new THREE.Group(), telhado = new THREE.Group(); prato.add(terreo, andar, telhado);
const Y_ANDAR = PE + LAJE, Y_TELHADO = Y_ANDAR + CORTE;

// aberturas de cada parede: c = centro, l = largura, y0..y1, n = folhas
const AB = {
  terreo: {
    frente: [{ c: -4, l: 3.4, y0: 1.8, y1: 3.6, n: 3 }, { c: 0.1, l: 1.7, y0: 0, y1: 3.6, porta: 1 }, { c: 4.1, l: 3.8, y0: 1.8, y1: 3.6, n: 3 }],
    direita: [{ c: 1.7, l: 3.6, y0: 0, y1: 3.6, n: 3, vidro: 1 }, { c: -2.8, l: 1.9, y0: 1.8, y1: 3.6, n: 2 }],
    fundo: [{ c: -4.6, l: 1.8, y0: 1.9, y1: 3.4, n: 2 }], esquerda: [{ c: 1.6, l: 3, y0: 1.8, y1: 3.6, n: 2 }] },
  andar: {
    frente: [{ c: -4, l: 3.4, y0: 1.75, y1: 3.2, n: 3 }, { c: 0.1, l: 1.5, y0: 1.75, y1: 3.2, n: 1 }, { c: 4.4, l: 2.2, y0: 1.75, y1: 3.2, n: 2 }],
    direita: [{ c: 2.5, l: 1.5, y0: 1.75, y1: 3.2, n: 1 }, { c: -2.3, l: 2.6, y0: 1.75, y1: 3.2, n: 2 }],
    fundo: [{ c: 4.6, l: 2, y0: 1.75, y1: 3.2, n: 2 }], esquerda: [{ c: 0, l: 2.6, y0: 1.75, y1: 3.2, n: 2 }] },
};
const LADO = { // onde cada parede fica: o x local corre ao longo dela, o z local aponta para fora
  frente: [new THREE.Matrix4().makeTranslation(0, 0, LZ - ESP), LX, 1], fundo: [new THREE.Matrix4().makeRotationY(Math.PI).setPosition(0, 0, -LZ + ESP), LX, 1],
  direita: [new THREE.Matrix4().makeRotationY(Math.PI / 2).setPosition(LX - ESP, 0, 0), LZ - ESP, -1], esquerda: [new THREE.Matrix4().makeRotationY(-Math.PI / 2).setPosition(-LX + ESP, 0, 0), LZ - ESP, 1],
};
const extruda = (f, d, b = 0.025) => { const e = DEGRAU >= 3; const g = new THREE.ExtrudeGeometry(f, { depth: d - (e ? 2 * b : 0), curveSegments: 24, bevelEnabled: e, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: 2 }); if (e) g.translate(0, 0, b); return g; };
const poli = (pts) => { const f = new THREE.Shape(); pts.forEach(([x, y], i) => i ? f.lineTo(x, y) : f.moveTo(x, y)); f.closePath(); return f; };
// faixa de parede entre b0 e b1 (alturas no andar), desenhada com y a partir de "zero"
function faixa(pc, lado, abs, b0, b1, zero, m, empena) {
  const [base, meia, sinal] = LADO[lado]; pc.base = base; const l = abs.map((a) => ({ ...a, c: a.c * sinal })).sort((a, b) => a.c - b.c);
  const y = (v) => v - zero;
  if (b0 === 0) { // parte de baixo: a abertura que toca o chão corta a parede em pedaços
    let x = -meia; for (const a of [...l.filter((q) => q.y0 < b1), null]) { const f = a ? a.c - a.l / 2 : meia; if (f - x > 0.02) pc.p(m, extruda(poli([[x, y(b0)], [f, y(b0)], [f, y(b1)], [x, y(b1)]]), ESP)); if (a) x = a.c + a.l / 2; }
  } else {
    const pts = [[-meia, y(b0)]]; for (const a of l.filter((q) => q.y0 < b0)) pts.push([a.c - a.l / 2, y(b0)], [a.c - a.l / 2, y(a.y1)], [a.c + a.l / 2, y(a.y1)], [a.c + a.l / 2, y(b0)]); pts.push([meia, y(b0)]);
    if (empena) { const e = ESP * INC; pts.push([meia, y(b1 + e)], [0, y(b1 + LZ * INC)], [-meia, y(b1 + e)]); } else pts.push([meia, y(b1)], [-meia, y(b1)]);
    const f = poli(pts); for (const a of l.filter((q) => q.y0 >= b0)) { const h = new THREE.Path(); const x0 = a.c - a.l / 2, x1 = a.c + a.l / 2; h.moveTo(x0, y(a.y0)); h.lineTo(x0, y(a.y1)); h.lineTo(x1, y(a.y1)); h.lineTo(x1, y(a.y0)); h.closePath(); f.holes.push(h); }
    if (empena) { const h = new THREE.Path(); h.absarc(0, y(b1 + 1.45), 0.62, 0, T2, true); f.holes.push(h); }
    pc.p(m, extruda(f, ESP));
    if (empena) { const t = new THREE.TorusGeometry(0.62, 0.08, 12, 40); pc.p(M.preto, t, 0, y(b1 + 1.45), ESP * 0.6); pc.p(M.vidro, new THREE.CircleGeometry(0.6, 32), 0, y(b1 + 1.45), ESP / 2); pc.p(M.preto, cx(0.06, 1.24, 0.08, 0.02, 1), 0, y(b1 + 0.83), ESP / 2); pc.p(M.preto, cx(1.24, 0.06, 0.08, 0.02, 1), 0, y(b1 + 1.42), ESP / 2); }
    for (const a of l.filter((q) => q.y0 >= b0)) janela(pc, a, y);
  }
  pc.base = null;
}
function janela(pc, a, y) {
  const h = a.y1 - a.y0, e = 0.1, z = ESP / 2, y0 = y(a.y0);
  pc.p(M.preto, cx(a.l, e, 0.4, 0.02, 1), a.c, y0, z).p(M.preto, cx(a.l, e, 0.4, 0.02, 1), a.c, y0 + h - e, z);
  for (let i = 0; i <= a.n; i++) { const x = a.c - a.l / 2 + e / 2 + (a.l - e) * i / a.n, borda = i === 0 || i === a.n; pc.p(M.preto, cx(e * (borda ? 1 : 0.7), h - e, borda ? 0.4 : 0.14, 0.02, 1), x, y0 + e / 2, z); }
  pc.p(M.vidro, new THREE.PlaneGeometry(a.l - e, h - e), a.c, y0 + h / 2, z);
  if (a.y0 > 0) pc.p(M.pedra, cx(a.l + 0.3, 0.09, 0.62, 0.03, 1), a.c, y0 - 0.09, z + 0.06);
}
{ // térreo: laje, parede baixa, porta amarela, porta de vidro
  const b = new Peca(terreo);
  b.p(M.laje, cx(2 * LX + 0.12, 0.42, 2 * LZ + 0.12, 0.05), 0, -0.5, 0).p(M.piso, cx(2 * LX - 0.36, 0.1, 2 * LZ - 0.36, 0.02), 0, -0.1, 0);
  for (const k in AB.terreo) faixa(b, k, AB.terreo[k], 0, CORTE, 0, M.parede);
  b.base = LADO.frente[0]; const p = AB.terreo.frente[1], z = ESP / 2;
  for (const s of [-1, 1]) b.p(M.preto, cx(0.1, 3.55, 0.42, 0.02, 1), p.c + s * (p.l / 2 - 0.05), 0, z);
  b.p(M.preto, cx(p.l, 0.1, 0.42, 0.02, 1), p.c, 3.47, z).p(M.porta, cx(p.l - 0.22, 3.42, 0.14, 0.03), p.c, 0.03, z + 0.05);
  for (let i = 0; i < 3; i++) b.p(M.porta, cx(p.l - 0.62, 0.82, 0.06, 0.03), p.c, 0.3 + i * 1.04, z + 0.12);
  b.p(M.latao, new THREE.SphereGeometry(0.09, 20, 14), p.c + 0.55, 1.62, z + 0.22).p(M.latao, cx(0.1, 0.3, 0.05, 0.02), p.c + 0.55, 1.47, z + 0.14);
  b.base = LADO.direita[0]; const v = AB.terreo.direita[0]; janela(b, { ...v, c: -v.c, y1: 3.56 }, (q) => q); b.base = null;
  // escada: degraus soltos em duas vigas, corrimão fino
  const q = 13, sub = Y_ANDAR / q, x0 = 2.9, pis = 0.4;
  for (let i = 0; i < q - 1; i++) { const x = x0 - i * pis, y = (i + 1) * sub; b.p(M.carvalho, cx(0.5, 0.11, 1.5, 0.03, 1), x, y - 0.11, -3.88); if (i % 2 === 0) b.p(M.preto, cil(0.028, 0.028, 1.45, 8), x, y, -3.16); }
  const cp = (q - 2) * pis, sb = (q - 2) * sub, an = Math.atan2(sb, cp), cl = Math.hypot(cp, sb);
  for (const zz of [-4.45, -3.3]) b.p(M.preto, cx(cl + 0.4, 0.22, 0.09, 0.02, 1), x0 - cp / 2, sub + sb / 2 - 0.33, zz, 0, 0, -an);
  b.p(M.nogueira, cx(cl + 0.3, 0.09, 0.1, 0.04, 1), x0 - cp / 2, sub + sb / 2 + 1.4, -3.16, 0, 0, -an);
  b.fim();
}
{ // andar de cima: metade alta da parede do térreo + laje + parede baixa
  const b = new Peca(andar), z0 = Y_ANDAR;
  for (const k in AB.terreo) faixa(b, k, AB.terreo[k], CORTE, PE, z0, M.parede);
  // laje com o vão da escada
  const vx0 = -2.1, vx1 = 2.6, vz0 = -4.7, vz1 = -3.05; const lj = (m, x0, x1, za, zb, y, h, f = 0) => b.p(m, cx(x1 - x0 + f, h, zb - za + f, 0.03, 1), (x0 + x1) / 2, y, (za + zb) / 2);
  const X = LX + 0.08, Z = LZ + 0.08;
  for (const [m, y, h, xx, zz] of [[M.laje, -LAJE, LAJE - 0.08, X, Z], [M.piso, -0.08, 0.08, LX - 0.18, LZ - 0.18]]) { lj(m, -xx, xx, vz1, zz, y, h); lj(m, -xx, vx0, -zz, vz1, y, h); lj(m, vx1, xx, -zz, vz1, y, h); lj(m, vx0, vx1, -zz, vz0, y, h); }
  b.p(M.azulejo, cx(4.05, 0.03, 4.1, 0.01, 1), 4.72, 0, 2.7);
  for (const k in AB.andar) faixa(b, k, AB.andar[k], 0, CORTE, 0, M.ripa);
  // divisórias baixas
  b.p(M.parede, cx(0.2, CORTE, 5.2, 0.03, 1), -1.4, 0, 2.1).p(M.parede, cx(0.2, CORTE, 2.7, 0.03, 1), 2.65, 0, 3.35).p(M.parede, cx(4.0, CORTE, 0.2, 0.03, 1), 4.75, 0, 0.6);
  // guarda-corpo do vão
  for (let i = 0; i <= 8; i++) b.p(M.preto, cil(0.028, 0.028, 1.35, 8), vx0 + (vx1 - vx0 - 0.6) * i / 8, 0, vz1 + 0.08); b.p(M.nogueira, cx(vx1 - vx0 - 0.5, 0.09, 0.12, 0.04, 1), (vx0 + vx1 - 0.6) / 2, 1.35, vz1 + 0.08);
  // marquise sobre a porta e jardineira
  b.p(M.laje, cx(3, 0.16, 1.5, 0.03), 0.1, 3.85 - z0, LZ + 0.7).p(M.latao, cx(3.02, 0.05, 0.03, 0.01, 1), 0.1, 3.9 - z0, LZ + 1.46);
  for (const s of [-1, 1]) b.p(M.preto, cil(0.03, 0.03, 1.7, 8), 0.1 + s * 1.35, 3.95 - z0, LZ + 1.3, -0.95 * 1.2, 0, 0);
  // pendentes da mesa de jantar e da sala: ficam presos na laje e sobem com ela
  for (const [x, z, c] of [[-4.5, 1.3, 1.45], [-3.3, 1.3, 1.45], [4.2, 1.5, 1.0]]) {
    b.p(M.preto, cil(0.018, 0.018, c, 6), x, -LAJE - c, z).p(M.latao, torno([[0.05, 0.34], [0.12, 0.33], [0.3, 0.16], [0.4, 0], [0.38, 0], [0.28, 0.15], [0.1, 0.3]]), x, -LAJE - c - 0.3, z).p(M.lampada, new THREE.SphereGeometry(0.15, 20, 14), x, -LAJE - c - 0.22, z);
  }
  b.fim();
}
const CORES_TELHA = [0x4a5059, 0x3f444d, 0x565c66, 0x4d4a4c, 0x5f646c];
{ // telhado: metade alta da parede de cima + duas águas de telha solta
  const b = new Peca(telhado), an = Math.atan(INC), topo = ALTO2 - CORTE, cum = topo + LZ * INC, comp = 5.65 / Math.cos(an);
  for (const k in AB.andar) faixa(b, k, AB.andar[k], CORTE, ALTO2, CORTE, M.ripa, k === 'direita' || k === 'esquerda');
  const larg = 15.5, m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), fil = Math.ceil(comp / 0.5), col = 26, tot = fil * (col + 1) * 2;
  const tl = new THREE.InstancedMesh(cx(larg / col * 0.965, 0.09, 0.66, 0.025, 1), M.telha, tot), cor = new THREE.Color(); let i = 0;
  for (const s of [0, 1]) {
    const giro = new THREE.Matrix4().makeRotationY(s * Math.PI); b.base = giro.clone();
    b.p(M.carvalho, cx(larg - 0.1, 0.16, comp, 0.03), 0, cum - comp / 2 * Math.sin(an) + 0.02, comp / 2 * Math.cos(an), an);
    b.p(M.preto, cx(larg + 0.05, 0.2, 0.2, 0.06), 0, cum - comp * Math.sin(an) - 0.03, comp * Math.cos(an) + 0.08);
    for (const x of [-1, 1]) b.p(M.nogueira, cx(0.14, 0.34, comp + 0.1, 0.03), x * larg / 2, cum - comp / 2 * Math.sin(an) - 0.05, comp / 2 * Math.cos(an), an);
    for (let f = 0; f < fil; f++) for (let c = 0; c <= col; c++) {
      const sl = f * 0.5 + 0.3; const w = larg / col, par = f % 2 === 0, ponta = par && (c === 0 || c === col); let x = (c - col / 2 + (par ? 0 : 0.5)) * w; if (ponta) x += (c ? -1 : 1) * w / 4; if (!par && c === col) x = 1e4;
      e.set(an - 0.09 + (rnd() - 0.5) * 0.03, 0, (rnd() - 0.5) * 0.02); q.setFromEuler(e);
      m4.compose(new THREE.Vector3(x, cum - sl * Math.sin(an) + 0.17 * Math.cos(an) + rnd() * 0.02, sl * Math.cos(an) + 0.17 * Math.sin(an)), q, new THREE.Vector3(ponta ? 0.5 : 1, 1, 1)).premultiply(giro);
      if (x > 1e3) m4.makeScale(0, 0, 0); tl.setMatrixAt(i, m4); tl.setColorAt(i, cor.set(CORES_TELHA[Math.floor(rnd() * 5)]).multiplyScalar(1.05 + rnd() * 0.55)); i++;
    }
  }
  b.base = null; tl.castShadow = tl.receiveShadow = true; telhado.add(tl);
  for (let k = 0; k < 20; k++) b.p(M.preto, cx(larg / 20 - 0.02, 0.12, 0.5, 0.06), (k + 0.5 - 10) * larg / 20, cum + 0.14, 0);
  for (const [x, z] of [[-3.2, 0.5], [0.5, 0.5]]) b.p(M.preto, cil(0.018, 0.018, 4.4, 6), x, 1.35, z).p(M.latao, new THREE.SphereGeometry(0.1, 12, 8), x, 1.36, z).p(M.lampada, new THREE.SphereGeometry(0.24, 24, 16), x, 1.12, z);
  // chaminé de tijolo
  b.p(M.tijolo, cx(1.3, 2.5, 1.1, 0.03), -4.2, cum - 1.7, -1.4).p(M.pedra, cx(1.6, 0.16, 1.4, 0.04), -4.2, cum + 0.8, -1.4); for (const s of [-0.3, 0.3]) b.p(M.terracota, cil(0.17, 0.2, 0.42), -4.2 + s, cum + 0.95, -1.4);
  // claraboia
  { const s = 3.1, y = cum - s * Math.sin(an) + 0.3 * Math.cos(an), z = s * Math.cos(an) + 0.3 * Math.sin(an); b.p(M.preto, cx(1.9, 0.18, 1.7, 0.05), 3.2, y - 0.08, z, an).p(M.clara, cx(1.6, 0.05, 1.4, 0.02, 1), 3.2, y + 0.08, z + 0.05, an); for (const o of [0]) b.p(M.preto, cx(0.07, 0.08, 1.5, 0.02, 1), 3.2 + o, y + 0.09, z + 0.05, an); }
  b.fim();
}

// ---------- móveis: cada um flutua sozinho ----------
const moveis = [];
function movel(camada, x, z, ry, alto, faz) { const p = new Peca(camada, x, 0, z, ry); faz(p); p.fim(); moveis.push({ g: p.g, x, z, ry, alto, i: moveis.length, a: rnd() * 6, inc: (rnd() - 0.5) * 0.1, inc2: (rnd() - 0.5) * 0.08 }); return p.g; }
const pes = (p, m, w, d, h, r = 0.05) => { for (const a of [-1, 1]) for (const c of [-1, 1]) p.p(m, cil(r, r * 0.7, h, 12), a * w, 0, c * d); };
const planta = (p, y, r, n = 60) => { // folhas compridas que sobem e caem em arco
  for (let i = 0; i < n * 0.55; i++) { const a = i * 2.4 + rnd() * 0.5, sobe = 0.25 + rnd() * 1.1, q = r * (0.75 + rnd() * 0.5), g = new THREE.PlaneGeometry(0.24, q, 2, 8), v = g.attributes.position; g.translate(0, q / 2, 0);
    for (let k = 0; k < v.count; k++) { const h = v.getY(k) / q, larg = Math.sin(Math.PI * Math.min(1, h * 0.92 + 0.08)) ** 0.7, an = sobe * h * 1.5; v.setXYZ(k, v.getX(k) * larg, Math.cos(an) * h * q, Math.sin(an) * h * q + Math.abs(v.getX(k)) * 0.35); }
    g.computeVertexNormals(); p.p(M.folhagem, pinta(g, [0x3f7a3f, 0x2f6238, 0x5c8f45][i % 3]), 0, y, 0, 0, a, 0); } };
const livros = (p, x0, x1, y, z) => { let x = x0; const c = [0xb4472e, 0x2e5a6b, 0xe2d8c3, 0x4a5a3a, 0x8a3b52, 0x2a2f3c, 0xc98f5a]; while (x < x1 - 0.12) { const w = 0.07 + rnd() * 0.09, h = 0.42 + rnd() * 0.24; if (rnd() > 0.13) p.p(M.pintado, pinta(cx(w, h, 0.38, 0.012, 1), c[Math.floor(rnd() * 7)]), x + w / 2, y, z, 0, 0, rnd() > 0.9 ? 0.12 : 0); x += w + 0.012; } };
function cadeira(p, m = M.carvalho) { pes(p, m, 0.3, 0.3, 0.8, 0.04); p.p(m, cx(0.76, 0.09, 0.74, 0.04), 0, 0.78, 0).p(M.linho, almofada(0.68, 0.14, 0.66), 0, 0.86, 0); for (const s of [-1, 1]) p.p(m, cil(0.035, 0.035, 0.95, 10), s * 0.32, 0.82, -0.33, -0.1); p.p(m, cx(0.76, 0.3, 0.07, 0.03), 0, 1.45, -0.41, -0.1); }
function abajur(p, x, y, z, h, r) { p.p(M.latao, cil(r * 0.55, r * 0.6, 0.05), x, y, z).p(M.latao, cil(0.025, 0.025, h, 8), x, y, z).p(M.cupula, cil(r * 0.7, r, r * 1.15), x, y + h - r * 0.4, z); }

// térreo — sala à direita, cozinha e jantar à esquerda
movel(terreo, 4.1, 1.7, 0, 0.22, (p) => { p.p(M.tapete, cx(4.6, 0.07, 3.3, 0.03), 0, 0, 0).p(M.terracota, cx(4.62, 0.05, 0.16, 0.02, 1), 0, 0.03, 1.35).p(M.terracota, cx(4.62, 0.05, 0.16, 0.02, 1), 0, 0.03, -1.35).p(M.azulado, cx(4.62, 0.05, 0.08, 0.02, 1), 0, 0.03, 1.12).p(M.azulado, cx(4.62, 0.05, 0.08, 0.02, 1), 0, 0.03, -1.12); });
movel(terreo, 4.2, -0.9, 0, 0.85, (p) => { // sofá
  pes(p, M.nogueira, 1.65, 0.6, 0.25); p.p(M.petroleo, cx(3.7, 0.45, 1.6, 0.12, 4), 0, 0.22, 0).p(M.petroleo, cx(3.7, 1.15, 0.42, 0.16, 4), 0, 0.42, -0.62); for (const s of [-1, 1]) p.p(M.petroleo, cx(0.42, 0.85, 1.6, 0.16, 4), s * 1.68, 0.3, 0);
  for (const s of [-1, 1]) p.p(M.petroleo, almofada(1.42, 0.42, 1.2), s * 0.73, 0.6, 0.14).p(M.petroleo, almofada(1.4, 0.4, 0.85), s * 0.73, 1.0, -0.24, 1.25);
  p.p(M.terracota, almofada(0.75, 0.3, 0.75), -1.1, 1.05, 0.0, 1.1, 0.25).p(M.linho, almofada(0.7, 0.28, 0.7), 1.15, 1.02, 0.02, 1.1, -0.3); });
movel(terreo, 4.1, 1.8, 0, 1.15, (p) => { p.p(M.nogueira, torno([[0, 0.62], [0.92, 0.62], [0.98, 0.66], [0.98, 0.7], [0.94, 0.74], [0, 0.74]], 48)); for (let i = 0; i < 3; i++) { const a = i * T2 / 3; p.p(M.latao, cil(0.035, 0.035, 0.68, 10), Math.cos(a) * 0.6, 0, Math.sin(a) * 0.6, Math.sin(a) * 0.16, 0, -Math.cos(a) * 0.16); } p.p(M.pintado, pinta(cx(0.62, 0.07, 0.44, 0.01, 1), 0x2e5a6b), 0.3, 0.74, 0.2, 0, 0.3).p(M.pintado, pinta(cx(0.52, 0.06, 0.38, 0.01, 1), 0xe2d8c3), 0.3, 0.81, 0.2, 0, 0.1).p(M.louca, torno([[0, 0], [0.12, 0], [0.2, 0.14], [0.13, 0.36], [0.16, 0.42], [0.13, 0.4]]), -0.35, 0.74, -0.2); });
movel(terreo, 1.75, 2.5, 1.15, 0.7, (p) => { pes(p, M.nogueira, 0.55, 0.5, 0.35); p.p(M.terracota, cx(1.45, 0.35, 1.3, 0.12, 4), 0, 0.32, 0).p(M.terracota, cx(1.45, 1.2, 0.34, 0.14, 4), 0, 0.5, -0.55, -0.16).p(M.terracota, almofada(1.0, 0.34, 1.05), 0, 0.6, 0.06); for (const s of [-1, 1]) p.p(M.terracota, cx(0.26, 0.7, 1.3, 0.11, 4), s * 0.66, 0.42, 0); });
movel(terreo, 5.2, -4.25, 0, 0.5, (p) => { // estante com livros
  for (const x of [-1.15, 0, 1.15]) p.p(M.carvalho, cx(0.08, 3.5, 0.55, 0.02, 1), x, 0, 0); for (let i = 0; i < 6; i++) p.p(M.carvalho, cx(2.38, 0.08, 0.55, 0.02, 1), 0, i * 0.684, 0); p.p(M.nogueira, cx(2.3, 3.45, 0.04, 0.01, 1), 0, 0, -0.26);
  for (let i = 0; i < 5; i++) { livros(p, -1.08, -0.08 - rnd() * 0.3, i * 0.684 + 0.08, 0.02); livros(p, 0.08 + rnd() * 0.3, 1.08, i * 0.684 + 0.08, 0.02); } });
const LUZ_SALA = [6.15, 2.6, -2.3];
movel(terreo, 6.15, -2.3, 0, 0.3, (p) => abajur(p, 0, 0, 0, 2.75, 0.44));
movel(terreo, 5.75, 3.7, 0, 0.6, (p) => { p.p(M.louca, torno([[0, 0], [0.26, 0], [0.38, 0.6], [0.34, 0.62], [0.3, 0.52], [0, 0.5]])); planta(p, 0.55, 0.72, 46); });
movel(terreo, -4.65, -4.2, 0, 0.3, (p) => { // bancada do fundo, com pia e fogão
  p.p(M.azulado, cx(3.3, 1.32, 0.95, 0.03), 0, 0.1, 0).p(M.preto, cx(3.2, 0.12, 0.8, 0.01, 1), 0, 0, -0.03).p(M.louca, cx(3.4, 0.1, 1.05, 0.03), 0, 1.42, 0.02); for (let i = 0; i < 4; i++) p.p(M.azulado, cx(0.76, 1.16, 0.05, 0.02), -1.23 + i * 0.82, 0.17, 0.49).p(M.latao, cx(0.3, 0.035, 0.05, 0.015, 1), -1.23 + i * 0.82, 1.16, 0.54);
  p.p(M.aco, cx(0.95, 0.02, 0.6, 0.01, 1), -0.9, 1.52, 0.02).p(M.preto, cx(0.8, 0.02, 0.46, 0.01, 1), -0.9, 1.53, 0.02).p(M.aco, cil(0.03, 0.03, 0.5, 10), -0.9, 1.52, -0.36).p(M.aco, cx(0.05, 0.05, 0.36, 0.02, 1), -0.9, 2.0, -0.2);
  p.p(M.preto, cx(1.0, 0.03, 0.8, 0.01, 1), 0.9, 1.52, 0.02); for (const a of [-1, 1]) for (const c of [-1, 1]) p.p(M.aco, new THREE.TorusGeometry(0.14, 0.022, 8, 24), 0.9 + a * 0.24, 1.56, 0.02 + c * 0.19, Math.PI / 2); p.p(M.terracota, cil(0.2, 0.18, 0.24), 0.66, 1.57, -0.17).p(M.latao, new THREE.SphereGeometry(0.04, 12, 8), 0.66, 1.84, -0.17); });
movel(terreo, -6.15, -2.35, Math.PI / 2, 0.4, (p) => { p.p(M.louca, cx(1.35, 3.2, 1.05, 0.08, 3), 0, 0.05, 0).p(M.preto, cx(1.3, 0.03, 0.02, 0.005, 1), 0, 2.1, 0.53).p(M.aco, cx(0.05, 0.6, 0.07, 0.02), -0.5, 2.25, 0.57).p(M.aco, cx(0.05, 0.9, 0.07, 0.02), -0.5, 1.1, 0.57); });
movel(terreo, -3.9, 1.3, 0, 0.8, (p) => { p.p(M.nogueira, cx(2.9, 0.12, 1.5, 0.05), 0, 1.16, 0); pes(p, M.nogueira, 1.25, 0.58, 1.18, 0.07); for (const [x, z] of [[-0.7, 0.42], [0.7, 0.42], [-0.7, -0.42], [0.7, -0.42]]) p.p(M.louca, torno([[0, 0.02], [0.14, 0], [0.27, 0.05], [0.25, 0.06], [0.13, 0.025], [0, 0.03]]), x, 1.28, z); p.p(M.latao, torno([[0, 0], [0.16, 0], [0.34, 0.2], [0.32, 0.2], [0.14, 0.04], [0, 0.04]]), 0, 1.28, 0); for (let i = 0; i < 5; i++) p.p(M.pintado, pinta(new THREE.SphereGeometry(0.1, 16, 12), [0xb4372a, 0x6f8f3a, 0xc25a2a][i % 3]), Math.cos(i * 1.26) * 0.13, 1.46 + (i % 2) * 0.04, Math.sin(i * 1.26) * 0.13); });
for (const [x, z, r] of [[-4.6, 2.55, Math.PI], [-3.2, 2.6, Math.PI + 0.15], [-4.6, 0.05, 0], [-3.2, 0, -0.12]]) movel(terreo, x, z, r, 0.5 + rnd() * 0.5, (p) => cadeira(p));

// andar de cima — quarto à esquerda, escritório no fundo à direita, banheiro na frente à direita
movel(andar, -4.3, 1.1, 0, 0.18, (p) => p.p(M.tapete, cx(4.4, 0.06, 3.9, 0.03), 0, 0.0, 0).p(M.azulado, cx(4.42, 0.04, 0.14, 0.02, 1), 0, 0.03, 1.75).p(M.azulado, cx(4.42, 0.04, 0.14, 0.02, 1), 0, 0.03, -1.75));
movel(andar, -4.75, 1.0, 0, 0.75, (p) => { // cama, cabeceira à esquerda
  p.p(M.carvalho, cx(3.6, 0.34, 2.8, 0.05), 0, 0.2, 0).p(M.carvalho, cx(0.16, 1.75, 3.0, 0.06), -1.8, 0, 0); pes(p, M.nogueira, 1.6, 1.2, 0.22, 0.07); p.p(M.linho, cx(3.4, 0.45, 2.66, 0.16, 5), 0.02, 0.5, 0).p(M.azulado, cx(2.2, 0.36, 2.86, 0.13, 5), 0.68, 0.66, 0).p(M.linho, cx(0.42, 0.38, 2.88, 0.13, 5), -0.5, 0.67, 0).p(M.terracota, cx(0.8, 0.38, 2.92, 0.13, 5), 1.25, 0.68, 0);
  for (const s of [-1, 1]) p.p(M.linho, almofada(0.8, 0.36, 1.15), -1.25, 0.95, s * 0.64, 0, 0, 0.3); });
const LUZ_QUARTO = [-6.2, 1.62, -1.05];
movel(andar, -6.2, -1.05, 0, 0.55, (p) => { p.p(M.nogueira, cx(0.8, 0.75, 0.75, 0.04), 0, 0.15, 0).p(M.nogueira, cx(0.03, 0.28, 0.62, 0.01, 1), 0.41, 0.52, 0).p(M.latao, new THREE.SphereGeometry(0.04, 10, 8), 0.45, 0.66, 0); pes(p, M.nogueira, 0.3, 0.28, 0.18, 0.04); abajur(p, 0, 0.9, 0, 0.85, 0.32); });
movel(andar, -4.5, -4.2, 0, 0.4, (p) => { p.p(M.carvalho, cx(3.1, 3.3, 0.95, 0.04), 0, 0.08, 0); for (let i = 0; i < 4; i++) p.p(M.carvalho, cx(0.73, 3.1, 0.06, 0.02), -1.14 + i * 0.76, 0.18, 0.49).p(M.latao, cx(0.035, 0.5, 0.05, 0.015, 1), -1.14 + i * 0.76 + (i % 2 ? -0.28 : 0.28), 1.5, 0.55); p.p(M.nogueira, cx(0.9, 0.3, 0.6, 0.05), 0.7, 3.38, 0); });
movel(andar, 5.0, -4.15, 0, 0.85, (p) => { // escrivaninha
  p.p(M.nogueira, cx(2.9, 0.1, 1.05, 0.04), 0, 1.16, 0).p(M.nogueira, cx(0.75, 0.9, 0.9, 0.03), 1.0, 0.25, 0); pes(p, M.preto, 1.32, 0.42, 1.17, 0.04); p.p(M.preto, cx(1.4, 0.82, 0.05, 0.03), -0.2, 1.52, -0.22).p(M.visor, cx(1.3, 0.72, 0.02, 0.01, 1), -0.2, 1.57, -0.19).p(M.preto, cil(0.05, 0.05, 0.3, 10), -0.2, 1.26, -0.25).p(M.preto, cil(0.24, 0.26, 0.03), -0.2, 1.26, -0.22).p(M.aco, cx(0.85, 0.03, 0.28, 0.01, 1), -0.2, 1.27, 0.22); livros(p, 0.75, 1.4, 1.26, -0.2); });
const LUZ_ESTUDO = [3.75, 2.3, -4.1];
movel(andar, 3.72, -4.2, 0, 0.85, (p) => abajur(p, 0, 1.26, 0.05, 0.95, 0.27));
movel(andar, 4.8, -2.75, Math.PI + 0.35, 1.2, (p) => { for (let i = 0; i < 5; i++) p.p(M.preto, cx(0.07, 0.06, 0.5, 0.02, 1), Math.sin(i * 1.257) * 0.25, 0.08, Math.cos(i * 1.257) * 0.25, 0, i * 1.257); p.p(M.aco, cil(0.05, 0.05, 0.7, 12), 0, 0.12, 0).p(M.petroleo, cx(0.95, 0.2, 0.9, 0.09, 4), 0, 0.78, 0).p(M.petroleo, cx(0.88, 1.05, 0.16, 0.08, 4), 0, 1.05, -0.45, -0.14); });
movel(andar, 5.0, -2.6, 0, 0.15, (p) => p.p(M.terracota, torno([[0, 0.05], [1.45, 0.05], [1.5, 0.02], [1.5, 0], [0, 0]], 56)));
movel(andar, 5.4, 3.9, 0, 0.6, (p) => { // banheira de pés
  const f = [[0, 0.32], [0.45, 0.32], [0.62, 0.5], [0.72, 1.05], [0.8, 1.12], [0.76, 1.16], [0.66, 1.1], [0.56, 0.6], [0.4, 0.44], [0, 0.44]], g = torno(f, 56); g.scale(1.9, 1, 0.92); g.computeVertexNormals(); p.p(M.louca, g); for (const a of [-1, 1]) for (const c of [-1, 1]) p.p(M.latao, new THREE.SphereGeometry(0.12, 14, 10), a * 0.72, 0.13, c * 0.34).p(M.latao, cil(0.05, 0.08, 0.25, 10), a * 0.68, 0.18, c * 0.32); p.p(M.latao, cil(0.035, 0.035, 1.6, 10), -1.62, 0, 0).p(M.latao, cx(0.5, 0.06, 0.06, 0.02, 1), -1.4, 1.56, 0); });
movel(andar, 6.15, 1.45, -Math.PI / 2, 0.75, (p) => { p.p(M.carvalho, cx(1.2, 0.85, 0.75, 0.04), 0, 0.3, 0).p(M.aco, cx(1.0, 1.25, 0.05, 0.03), 0, 1.35, -0.32).p(M.linho, cx(1.1, 1.35, 0.06, 0.03), 0, 1.3, -0.37).p(M.lampada, new THREE.SphereGeometry(0.13, 20, 14), 0, 2.75, -0.3).p(M.latao, cil(0.05, 0.08, 0.1, 12), 0, 2.58, -0.32).p(M.louca, torno([[0, 0.06], [0.24, 0.02], [0.4, 0.28], [0.37, 0.28], [0.22, 0.08], [0, 0.1]]), 0, 1.15, 0).p(M.latao, cil(0.03, 0.03, 0.42, 10), 0, 1.15, -0.3).p(M.latao, cx(0.04, 0.04, 0.26, 0.015, 1), 0, 1.55, -0.18); });
movel(andar, 3.6, 1.35, 0, 0.9, (p) => { const g = torno([[0, 0], [0.2, 0], [0.24, 0.35], [0.36, 0.62], [0.38, 0.7], [0.3, 0.7], [0.2, 0.5], [0, 0.45]]); g.scale(0.95, 1, 1.2); g.computeVertexNormals(); p.p(M.louca, g, 0, 0, 0.12).p(M.louca, cx(0.4, 0.72, 0.55, 0.08, 3), 0, 0, -0.2).p(M.louca, cx(0.75, 0.62, 0.3, 0.07, 3), 0, 0.68, -0.36); });
movel(andar, 0.6, 3.5, 0, 0.7, (p) => { p.p(M.terracota, torno([[0, 0], [0.24, 0], [0.34, 0.55], [0.3, 0.57], [0.26, 0.48], [0, 0.46]])); planta(p, 0.5, 0.95, 50); });
movel(andar, 0.5, 0.6, 0, 0.35, (p) => p.p(M.petroleo, cx(1.5, 0.05, 4.2, 0.02), 0, 0, 0).p(M.linho, cx(1.52, 0.04, 0.12, 0.02, 1), 0, 0.02, 1.9).p(M.linho, cx(1.52, 0.04, 0.12, 0.02, 1), 0, 0.02, -1.9));

// ---------- a base redonda: jardim, caminho, árvores de maquete ----------
const RB = 11.2, CHAO = -0.42;
{
  const b = new Peca(prato);
  b.p(M.nogueira, torno([[0, -1.7], [RB - 0.1, -1.7], [RB, -1.6], [RB, CHAO - 0.12], [RB - 0.1, CHAO - 0.02], [RB - 0.35, CHAO - 0.02]], 128)).p(M.latao, torno([[RB + 0.01, -1.15], [RB + 0.05, -1.13], [RB + 0.05, -1.03], [RB + 0.01, -1.01]], 128)).p(M.terra, torno([[RB - 0.3, CHAO - 0.03], [RB - 0.36, CHAO + 0.02], [0, CHAO + 0.02]], 96));
  b.p(M.preto, torno([[0, -2.3], [RB - 2, -2.3], [RB - 2, -1.7]], 96));
  for (let i = 0; i < 5; i++) b.p(M.pedra, cx(1.9 + rnd() * 0.15, 0.14, 0.92, 0.05), 0.1 + (rnd() - 0.5) * 0.12, CHAO, LZ + 0.95 + i * 1.08, 0, (rnd() - 0.5) * 0.06); b.p(M.pedra, cx(2.6, 0.3, 0.9, 0.04), 0.1, CHAO, LZ + 0.5);
  for (let i = 0; i < 9; i++) b.p(M.carvalho, cx(0.31, 0.14, 4.4, 0.02, 1), LX + 0.36 + i * 0.33, CHAO + 0.16, 1.7); for (const z of [0, 3.4]) b.p(M.nogueira, cx(3, 0.16, 0.16, 0.02, 1), LX + 1.65, CHAO, z);
  b.fim();
  const p = new Peca(prato); // cadeira de varanda
  for (const [x, z, r] of [[8.6, 0.8, 1.2], [8.7, 2.5, 1.9]]) { p.base = new THREE.Matrix4().makeRotationY(r).setPosition(x, CHAO + 0.3, z); p.p(M.nogueira, cx(0.95, 0.08, 0.9, 0.03), 0, 0.45, 0, 0.12).p(M.nogueira, cx(0.95, 1.05, 0.08, 0.03), 0, 0.42, -0.42, -0.35).p(M.linho, almofada(0.85, 0.18, 0.8), 0, 0.52, 0.02, 0.12); pes(p, M.nogueira, 0.4, 0.36, 0.46, 0.04); } p.base = null; p.fim();
  // grama: fiapos com semente fixa, fora da casa, do caminho e do deque
  const n = 15000, gr = new THREE.InstancedMesh(new THREE.ConeGeometry(0.035, 0.26, 4), M.folha, n), m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), c = new THREE.Color(); let i = 0;
  while (i < n) { const a = rnd() * T2, r = Math.sqrt(rnd()) * (RB - 0.45), x = Math.cos(a) * r, z = Math.sin(a) * r; if (Math.abs(x) < LX + 0.2 && Math.abs(z) < LZ + 0.2) continue; if (Math.abs(x - 0.1) < 1.05 && z > 0) continue; if (x > LX && x < LX + 3.2 && z > -0.5 && z < 3.9) continue;
    e.set((rnd() - 0.5) * 0.9, 0, (rnd() - 0.5) * 0.9); m.compose(new THREE.Vector3(x, CHAO + 0.1, z), q.setFromEuler(e), new THREE.Vector3(1, 0.6 + rnd() * 0.8, 1)); gr.setMatrixAt(i, m); gr.setColorAt(i, c.setHSL(0.25 + rnd() * 0.05, 0.26 + rnd() * 0.1, 0.13 + rnd() * 0.1)); i++; }
  gr.receiveShadow = true; prato.add(gr);
  // árvores e arbustos de esponja
  const bolas = [], t = new Peca(prato);
  const arv = (x, z, h, r) => { t.p(M.nogueira, cil(0.07, 0.14, h, 10), x, CHAO, z); for (let k = 0; k < 6; k++) t.p(M.nogueira, cil(0.02, 0.05, r * 1.1, 6), x, CHAO + h * (0.62 + k * 0.06), z, 0.8, k * 2.4, 0); for (let k = 0; k < 1300; k++) { const u = rnd() * 2 - 1, a = rnd() * T2, d = r * Math.cbrt(0.35 + rnd() * 0.65), s = Math.sqrt(1 - u * u); bolas.push([x + Math.cos(a) * s * d, CHAO + h + u * d * 1.05 + r * 0.3, z + Math.sin(a) * s * d, 0.055 + rnd() * 0.1]); } };
  const arb = (x, z, r) => { for (let k = 0; k < 420; k++) { const u = rnd(), a = rnd() * T2, d = r * Math.cbrt(0.3 + rnd() * 0.7), s = Math.sqrt(1 - u * u); bolas.push([x + Math.cos(a) * s * d, CHAO + u * d, z + Math.sin(a) * s * d, 0.045 + rnd() * 0.08]); } };
  arv(-9, -2.6, 4.6, 1.6); arv(8.3, -5.6, 3.6, 1.35); arv(-6.6, 7.4, 2.4, 0.95); arb(-3.4, 5.75, 0.55); arb(-4.6, 5.8, 0.62); arb(3.1, 5.8, 0.55); arb(4.3, 5.85, 0.66); arb(5.5, 5.75, 0.5); arb(7.8, -2.2, 0.62); arb(7.7, -3.3, 0.5); arb(6.6, 7.2, 0.7);
  t.fim(); const f = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), M.folha, bolas.length); bolas.forEach(([x, y, z, s], k) => { e.set(rnd() * 6, rnd() * 6, 0); m.compose(new THREE.Vector3(x, y, z), q.setFromEuler(e), new THREE.Vector3(s, s * (0.6 + rnd() * 0.5), s)); f.setMatrixAt(k, m); f.setColorAt(k, c.setHSL(0.24 + rnd() * 0.06, 0.24 + rnd() * 0.12, 0.17 + rnd() * 0.13)); }); f.castShadow = f.receiveShadow = true; prato.add(f);
}
// mesa do estúdio e fundo: não giram
{
  const m = new THREE.Mesh(new THREE.CircleGeometry(160, 96), M.mesa); m.rotation.x = -Math.PI / 2; m.position.y = -2.3; m.receiveShadow = true; cena.add(m);
  const u = m.geometry.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * 320, u.getY(i) * 320);
  const pl = textura(2048, 1, (g, n) => { // planta da casa em papel azul, sem letra nenhuma
    g.fillStyle = '#1b2b41'; g.fillRect(0, 0, n, n); for (let i = 0; i < 9000; i++) { g.fillStyle = cinza(rnd() > 0.5 ? 255 : 0, 0.03); g.fillRect(rnd() * n, rnd() * n, 2 + rnd() * 5, 2); }
    g.strokeStyle = 'rgba(190,215,255,.10)'; g.lineWidth = 1.5; for (let i = 0; i <= 40; i++) { g.beginPath(); g.moveTo(i * n / 40, 0); g.lineTo(i * n / 40, n); g.moveTo(0, i * n / 40); g.lineTo(n, i * n / 40); g.stroke(); }
    const ln = (a, w, ...p) => { g.strokeStyle = `rgba(205,225,255,${a})`; g.lineWidth = w; g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); };
    g.strokeStyle = 'rgba(205,225,255,.8)'; g.lineWidth = 5; g.strokeRect(60, 60, n - 120, n - 120);
    for (const [ox, oy, k] of [[120, 130, 1], [1130, 130, 1], [120, 1180, 1], [1130, 1180, 1]]) { const w = 760, h = 560; g.lineWidth = 9; g.strokeStyle = 'rgba(215,232,255,.85)'; g.strokeRect(ox + 60, oy + 60, w, h); g.lineWidth = 3; g.strokeRect(ox + 78, oy + 78, w - 36, h - 36); ln(0.8, 7, [ox + 340, oy + 60], [ox + 340, oy + 400]); ln(0.8, 7, [ox + 560, oy + 300], [ox + 820, oy + 300]); g.lineWidth = 3; g.beginPath(); g.arc(ox + 340, oy + 480, 80, -Math.PI / 2, 0); g.stroke(); for (let i = 0; i < 9; i++) ln(0.6, 3, [ox + 380 + i * 20, oy + 80], [ox + 380 + i * 20, oy + 160]); ln(0.5, 3, [ox + 60, oy + 10], [ox + 820, oy + 10]); ln(0.5, 3, [ox + 10, oy + 60], [ox + 10, oy + 620]); for (const q of [60, 340, 560, 820]) ln(0.6, 4, [ox + q - 12, oy + 22], [ox + q + 12, oy - 2]); }
  }, true);
  const papel = new THREE.Mesh(new THREE.BoxGeometry(66, 0.08, 46), mat(0xb8c4dc, { map: pl, roughness: 0.85, env: 0.12 })); papel.position.set(1, -2.25, 2); papel.rotation.y = 0.16; papel.receiveShadow = true; cena.add(papel);
  const b = new Peca(cena), Y = -2.2; // lápis, régua de aço, rolos de planta e blocos: dão a escala de maquete
  b.base = new THREE.Matrix4().makeRotationY(-0.55).setPosition(23, Y, 2); b.p(M.preto, cil(0.36, 0.36, 12, 6), 0, 0.36, 0, 0, 0, Math.PI / 2).p(M.carvalho, cil(0.36, 0.07, 1.2, 12), -13.2, 0.36, 0, 0, 0, -Math.PI / 2).p(M.aco, cil(0.38, 0.38, 0.9, 24), 0.8, 0.36, 0, 0, 0, Math.PI / 2);
  b.base = new THREE.Matrix4().makeRotationY(0.95).setPosition(-20, Y, 3); b.p(M.aco, cx(25, 0.1, 2.4, 0.04)); for (let i = 0; i < 60; i++) b.p(M.preto, cx(0.05, 0.02, i % 5 ? 0.5 : 0.95, 0.005, 1), -12 + i * 0.4, 0.095, 1.1 - (i % 5 ? 0.25 : 0.48));
  b.base = new THREE.Matrix4().makeRotationY(0.35).setPosition(-27, Y, -13); for (const [y, z, q] of [[1.3, 0, 1.3], [1.1, 2.6, 1.1], [3.2, 1.2, 1.1]]) b.p(M.papel, cil(q, q, 27, 40), 13, y, z, 0, 0, Math.PI / 2).p(M.preto, cil(q * 0.8, q * 0.8, 0.02, 40), 13.03, y, z, 0, 0, Math.PI / 2);
  b.base = new THREE.Matrix4().makeRotationY(-0.3).setPosition(25, Y, -13); b.p(M.parede, cx(4.4, 4.4, 4.4, 0.12)).p(M.laje, cx(4.4, 2.2, 4.4, 0.12), 5.4, 0, 0.6, 0, 0.3).p(M.laje, cx(3.2, 3.2, 3.2, 0.12), 0.3, 4.4, 0, 0, 0.5); b.base = null; b.fim();
  const g = new THREE.Mesh(new THREE.SphereGeometry(170, 48, 32), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, vertexShader: 'varying vec3 p; void main(){ p = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }', fragmentShader: 'varying vec3 p; void main(){ float h = smoothstep(-0.02,0.25,p.y)*(1.0-smoothstep(0.25,0.8,p.y)); float c = exp(-pow(p.x/0.4,2.0)); gl_FragColor = vec4(vec3(0.0045,0.006,0.0095) + vec3(0.006,0.009,0.015)*h*c, 1.0); }' })); if (DEGRAU >= 2) cena.add(g);
}

// ---------- luz ----------
const chave = new THREE.SpotLight(0xf2ebe2, 1.05, 160, 0.42, 0.9, 0), P_CHAVE = [-34, 40, 34];
const frio = new THREE.SpotLight(0x6fa4ff, 4.2, 160, 0.27, 0.9, 0), P_FRIO = [50, 26, -17];
const frio2 = new THREE.SpotLight(0x86b4ff, 3.0, 160, 0.27, 0.9, 0), P_FRIO2 = [-44, 24, -30];
const ceu = new THREE.DirectionalLight(0xb9ccea, 0.55); // luz do quarto: uma direção sorteada por amostra vira penumbra de verdade nos cantos
const quente = 0xff9d4a, internas = [];
const interna = (pai, x, y, z, f, sobe = 0, alcance = 34) => { const l = new THREE.PointLight(quente, f, alcance, 2); l.userData = { p: [x, y, z], f, sobe }; l.position.set(x, y, z); pai.add(l); internas.push(l); };
if (DEGRAU === 1) { cena.add(new THREE.AmbientLight(0xffffff, 1.4)); const d = new THREE.DirectionalLight(0xffffff, 2); d.position.set(-14, 20, 16); cena.add(d); }
else {
  cena.add(chave, chave.target, frio, frio.target, frio2, frio2.target, ceu, ceu.target); for (const l of [chave, frio, frio2, ceu]) l.target.position.set(0, l === frio || l === frio2 ? 11 : 7, 0);
  interna(andar, -3.9, -LAJE - 1.75, 1.3, 24, 2.2); interna(terreo, ...LUZ_SALA, 20); interna(andar, 4.2, -LAJE - 1.4, 1.5, 18, 2.4); interna(andar, ...LUZ_QUARTO, 20); interna(andar, ...LUZ_ESTUDO, 16); interna(andar, 6.0, 2.75, 1.45, 11);
  for (const x of [-3.2, 0.5]) interna(telhado, x, 1.1, 0.5, 11, 1.6, 10); // pendentes do telhado, sem sombra
  if (DEGRAU >= 3) {
    for (const [l, n] of [[chave, 2048], [frio, 2048], [frio2, 1024]]) { l.castShadow = true; l.shadow.mapSize.set(n, n); l.shadow.camera.near = 20; l.shadow.camera.far = 120; l.shadow.bias = -0.0004; l.shadow.normalBias = 0.04; }
    ceu.castShadow = true; ceu.shadow.mapSize.set(2048, 2048); Object.assign(ceu.shadow.camera, { left: -18, right: 18, top: 18, bottom: -18, near: 5, far: 110 }); ceu.shadow.bias = -0.0005; ceu.shadow.normalBias = 0.05;
    for (const l of internas.slice(0, 6)) { l.castShadow = true; l.shadow.mapSize.set(512, 512); l.shadow.camera.near = 0.35; l.shadow.camera.far = 34; l.shadow.bias = -0.003; l.shadow.normalBias = 0.04; }
  }
}

// ---------- movimento: tudo sai de t ----------
const quique = (x, k = 1) => x > 0 ? 0.07 * k * Math.abs(Math.sin(Math.PI * x / 0.13)) * Math.exp(-x / 0.075) : 0;
const descida = (u) => { u = prende(u); return 1 - (0.84 * suave(u) + 0.16 * u * u * u); }; // chega com um resto de velocidade: há um toque
function sobeDesce(t, a, b, c, d) { return t < c ? (DEGRAU >= 5 ? suave((t - a) / (b - a)) : prende((t - a) / (b - a))) : descida((t - c) / (d - c)); }
const camadaEm = (t, n) => { const { sobe, desce } = H.camadas[n]; return sobeDesce(t, ...sobe, ...desce); };
const V = H.moveis, tempoMovel = (i) => ({ a: V.sobe + i * V.passo_sobe, b: V.sobe + i * V.passo_sobe + V.dura_sobe, c: V.desce + i * V.passo_desce, d: V.desce + i * V.passo_desce + V.dura_desce });
const cam = new THREE.PerspectiveCamera(25, L / A, 5, 400), alvo = new THREE.Vector3(); let foco = 50, aberta = 0;
function poe(t) {
  t = Math.max(0, t);
  const a = camadaEm(t, 'andar'), r = camadaEm(t, 'telhado'), ar = 0.09 * Math.sin(t * 1.7), ar2 = 0.09 * Math.sin(t * 1.7 - 0.9);
  andar.position.y = Y_ANDAR + a * (Q.andar + ar) + quique(t - H.camadas.andar.desce[1]);
  telhado.position.y = andar.position.y + CORTE + r * (Q.telhado + ar2) + quique(t - H.camadas.telhado.desce[1]);
  andar.rotation.z = a * 0.006 * Math.sin(t * 1.3); telhado.rotation.z = r * 0.012 * Math.sin(t * 1.2 + 1); telhado.rotation.x = r * 0.01 * Math.sin(t * 1.5);
  for (const m of moveis) { const T = tempoMovel(m.i), k = sobeDesce(t, T.a, T.b, T.c, T.d); m.g.position.set(m.x, k * (m.alto * V.altura + 0.07 * Math.sin(t * 2.1 + m.a)) + quique(t - T.d, 0.5), m.z); m.g.rotation.set(k * m.inc, m.ry + k * 0.05 * Math.sin(t * 0.9 + m.a), k * m.inc2); }
  for (const l of internas) l.intensity = l.userData.f * (1 + l.userData.sobe * (l.parent === telhado ? r : a));
  prato.rotation.y = mistura(H.giro.de, H.giro.para, mistura(t / DUR, suave(t / DUR), 0.35)) * g2r;
  aberta = suave((t - H.camera_abre[0]) / (H.camera_abre[1] - H.camera_abre[0])) * (1 - suave((t - H.camera_fecha[0]) / (H.camera_fecha[1] - H.camera_fecha[0])));
  const F = Q.fechada, B = Q.aberta, dist = mistura(F.dist, B.dist, aberta), el = mistura(F.elev, B.elev, aberta) * g2r; alvo.set(...F.mira.map((x, j) => mistura(x, B.mira[j], aberta)));
  cam.position.set(alvo.x, alvo.y + Math.sin(el) * dist, alvo.z + Math.cos(el) * dist); cam.fov = mistura(F.fov, B.fov, aberta);
  if (DEGRAU >= 5) { cam.position.x += Math.sin(t * 1.1) * 0.05; cam.position.y += Math.sin(t * 1.6 + 1) * 0.04; }
  cam.up.set(0, 1, 0); cam.lookAt(alvo); cam.updateProjectionMatrix(); foco = dist - mistura(5.5, 3, aberta); // foco na quina da frente da casa
}
const lente = new Lente(renderer, L, A);
let nAm = 0;
const frac = (x) => x - Math.floor(x), corA = new THREE.Color(0x86a9e6), corB = new THREE.Color(0xe9e4dc);
function luz(x, y) {
  if (DEGRAU === 1) return; const m = DEGRAU >= 3 ? 1 : 0, i = nAm++;
  chave.position.set(P_CHAVE[0] + x * 5 * m, P_CHAVE[1] + y * 5 * m, P_CHAVE[2]); frio.position.set(P_FRIO[0] + y * 3 * m, P_FRIO[1] + x * 4 * m, P_FRIO[2]); frio2.position.set(...P_FRIO2);
  const u = frac(0.5 + i * 0.7548776662), v = frac(0.5 + i * 0.5698402910), up = 0.12 + 0.88 * u, s = Math.sqrt(1 - up * up), a = v * T2; ceu.position.set(Math.cos(a) * s * 50, 7 + up * 50, Math.sin(a) * s * 50); ceu.color.copy(corA).lerp(corB, 0.5 + 0.5 * Math.sin(a) * s);
  internas.forEach((l, k) => { const p = l.userData.p, r = 0.16 * m; l.position.set(p[0] + r * (2 * frac(u + k * 0.31) - 1), p[1] + r * (2 * frac(v + k * 0.17) - 1), p[2] + r * (2 * frac(u * 3 + v + k * 0.23) - 1)); });
}
async function desenhar(t) {
  nAm = 0;
  lente.quadro(cena, cam, { t, fps: FPS, poe, foco: () => foco, amostras: DEGRAU >= 2 ? AMOSTRAS : 1, abertura: DEGRAU >= 4 ? Q.abertura : 0, obturador: DEGRAU >= 5 ? 0.5 : 0, luz,
    fundo, exposicao: DEGRAU >= 6 ? H.exposicao : 1, cinema: DEGRAU >= 6, brilho: 0.2, vinheta: 0.45, grao: 0.02 });
}

// ---------- som: cada toque nasce no instante em que a camada encosta ----------
// <som>
function som() {
  const taxa = 44100, n = Math.round(DUR * taxa), e = new Float32Array(n), d = new Float32Array(n); let s = 11; const rr = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 2147483648 - 1; };
  const toca = (t0, dur, f, g, pan) => { const a = Math.floor(t0 * taxa); for (let i = 0; i < dur * taxa && a + i < n; i++) { if (a + i < 0) continue; const v = f(i / taxa) * g; e[a + i] += v * (1 - pan); d[a + i] += v * (1 + pan); } };
  // toque de madeira com feltro: corpo grave, nó de madeira e um sopro abafado
  const toque = (t0, hz, g, pan = 0, cauda = 1) => { let y = 0; toca(t0, 0.9 * cauda, (x) => { y += (rr() - y) * 0.09; const at = Math.min(1, x / 0.003); return at * (Math.sin(T2 * hz * x * (1 + 0.25 * Math.exp(-x * 40))) * Math.exp(-x * 13 / cauda) + 0.45 * Math.sin(T2 * hz * 2.71 * x) * Math.exp(-x * 34) + 0.22 * Math.sin(T2 * hz * 5.2 * x) * Math.exp(-x * 60) + 1.5 * y * Math.exp(-x * 45)); }, g, pan); };
  const C = H.camadas;
  toque(C.andar.desce[1], 98, 0.5, -0.08, 1.2); toque(C.andar.desce[1] + 0.13, 98, 0.1, 0.1);
  toque(C.telhado.desce[1], 73.4, 0.62, 0.05, 1.6); toque(C.telhado.desce[1] + 0.13, 73.4, 0.12, -0.05);
  toque(C.telhado.sobe[0] + 0.25, 196, 0.1, 0.1, 0.5); toque(C.andar.sobe[0] + 0.25, 164.8, 0.1, -0.1, 0.5); // o encaixe soltando
  const esc = [261.6, 293.7, 329.6, 392, 440]; for (const m of moveis) toque(tempoMovel(m.i).d, esc[(m.i * 3) % 5] * (m.i % 2 ? 1 : 0.5), 0.045 + 0.03 * Math.min(1, m.alto), prende(m.x / 9, -0.6, 0.6), 0.45);
  // ar deslocado: o volume segue a velocidade de cada camada
  for (const [k, pan] of [['telhado', 0.25], ['andar', -0.25]]) { let y = 0, z = 0; toca(0, DUR, (x) => { const v = Math.abs(camadaEm(x + 0.01, k) - camadaEm(x - 0.01, k)) / 0.02; y += (rr() - y) * (0.02 + 0.03 * v); z += (y - z) * 0.2; return z * v; }, 0.32, pan); }
  for (const [t0, hz, dur, g] of H.notas) toca(t0, dur, (x) => { const env = Math.min(1, x / 1.1) * Math.min(1, (dur - x) / 1.4), v = 1 + 0.12 * Math.sin(x * 2.2 + hz); return env * v * (Math.sin(x * T2 * hz) + 0.5 * Math.sin(x * T2 * hz * 1.004) + 0.3 * Math.sin(x * T2 * hz * 2.002) + 0.08 * Math.sin(x * T2 * hz * 3)); }, g * H.fundo_volume, 0);
  let pico = 0; for (let i = 0; i < n; i++) { e[i] = Math.tanh(e[i] * 1.3); d[i] = Math.tanh(d[i] * 1.3); pico = Math.max(pico, Math.abs(e[i]), Math.abs(d[i])); }
  const g = 0.8 / pico, fim = 0.7 * taxa; for (let i = 0; i < n; i++) { const c = Math.min(1, (n - i) / fim) * Math.min(1, i / 2000); e[i] *= g * c; d[i] *= g * c; } return { esq: e, dir: d, taxa };
}
// </som>
window.FILME = { largura: L, altura: A, fps: FPS, duracao: DUR, tela, pronto: Promise.resolve(true), desenhar, som };
if (!P.get('render')) { const t0 = performance.now(); const anda = () => { desenhar(((performance.now() - t0) / 1000) % DUR); requestAnimationFrame(anda); }; anda(); }
