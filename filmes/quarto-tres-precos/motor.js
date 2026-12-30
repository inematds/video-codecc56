// O mesmo quarto, três jeitos — a casca do quarto é uma só; só os móveis trocam. Nenhuma foto, nenhum modelo pronto.
// ?degrau=1..6 mostra a MESMA cena em cada degrau da escada de qualidade (6 = completo).
// Medidas: 1 unidade = 1 metro. x vai para a direita, z vem para a frente; a cama encosta na parede do fundo.
// Para fazer a sua: troque as listas "JEITO 1", "JEITO 2" e "JEITO 3" lá embaixo e os tempos em historia.json.
import * as THREE from '../../vendor/three/three.module.js';
import { Lente, estudioDeLuz } from '../../estudio/lente.js';

const P = new URLSearchParams(location.search);
const H = await (await fetch(P.get('historia') || 'historia.json')).json();
const L = Number(P.get('l')) || H.largura, A = Number(P.get('a')) || H.altura, FPS = H.fps, DUR = H.duracao;
const DEGRAU = Number(P.get('degrau') || H.degrau || 6);
const AMOSTRAS = Number(P.get('amostras') || H.amostras);
const EM_PE = A > L, Q = EM_PE ? H.quadro.em_pe : H.quadro.deitado;
const tela = document.getElementById('tela'); tela.width = L; tela.height = A;
export const renderer = new THREE.WebGLRenderer({ canvas: tela, antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(1); renderer.setSize(L, A, false); renderer.toneMapping = THREE.NoToneMapping;
renderer.outputColorSpace = THREE.LinearSRGBColorSpace; // a revelação é feita na lente
renderer.shadowMap.enabled = DEGRAU >= 3; renderer.shadowMap.type = THREE.PCFShadowMap;

// ---------- contas de apoio ----------
let _s = 7; const rnd = () => { _s = (_s * 1664525 + 1013904223) >>> 0; return _s / 4294967296; };
const mistura = (a, b, k) => a + (b - a) * k; const prende = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const suave = (x) => { x = prende(x); return x * x * x * (x * (6 * x - 15) + 10); };
const frac = (x) => x - Math.floor(x), T2 = Math.PI * 2, g2r = Math.PI / 180;
const sorte = (i, j) => frac(Math.sin(i * 127.1 + j * 311.7) * 43758.5453);
function ruido(x, y) { const i = Math.floor(x), j = Math.floor(y), u = suave(x - i), v = suave(y - j); return mistura(mistura(sorte(i, j), sorte(i + 1, j), u), mistura(sorte(i, j + 1), sorte(i + 1, j + 1), u), v) * 2 - 1; }

// ---------- texturas feitas em código (as medidas uv são em metros) ----------
function textura(n, metros, pinta, cor = false) {
  const c = document.createElement('canvas'); c.width = c.height = n; pinta(c.getContext('2d'), n);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1 / metros, 1 / metros); t.anisotropy = 16;
  if (cor) t.colorSpace = THREE.SRGBColorSpace; return t;
}
const cinza = (v, a = 1) => `rgba(${v | 0},${v | 0},${v | 0},${a})`;
function veio(g, x, y, w, h, tom, forca) { // veio de madeira correndo em x
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.fillStyle = cinza(tom); g.fillRect(x, y, w, h);
  const f = rnd() * 9, amp = Math.min(h * 0.1, 34); // onda maior que isso faz as linhas do veio se cruzarem e riscarem a madeira
  for (let i = 0; i < h * 0.8; i++) {
    const yy = y + rnd() * h, v = rnd() > 0.5 ? 255 : 0; g.strokeStyle = cinza(v, rnd() * forca); g.lineWidth = 0.5 + rnd() * 1.6; g.beginPath();
    for (let k = 0; k <= 12; k++) { const xx = x + w * k / 12, o = Math.sin(k * 0.6 + f + yy * 0.012) * amp; k ? g.lineTo(xx, yy + o) : g.moveTo(xx, yy + o); } g.stroke();
  }
  g.restore();
}
const TX = {
  tabuas: textura(2048, 2.8, (g, n) => { const q = 20, h = n / q; for (let i = 0; i < q; i++) { let x = -rnd() * n * 0.4; while (x < n) { const w = n * (0.35 + rnd() * 0.35); veio(g, x, i * h, w, h, 196 + rnd() * 46, 0.11); g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(x, i * h, 2, h); x += w; } g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(0, i * h, n, 2); } }, true),
  veio: textura(1024, 1.1, (g, n) => veio(g, 0, 0, n, n, 208, 0.12), true),
  gesso: textura(1024, 1.6, (g, n) => { g.fillStyle = cinza(200); g.fillRect(0, 0, n, n); for (let i = 0; i < 26000; i++) { const r = rnd() * rnd() * 5; g.fillStyle = cinza(rnd() > 0.5 ? 255 : 90, 0.06); g.beginPath(); g.arc(rnd() * n, rnd() * n, r, 0, 7); g.fill(); } }),
  trama: textura(512, 0.2, (g, n) => { const q = 32, p = n / q; for (let y = 0; y < q; y++) for (let x = 0; x < q; x++) { const d = (x + y) % 2, c = d ? g.createLinearGradient(x * p, 0, (x + 1) * p, 0) : g.createLinearGradient(0, y * p, 0, (y + 1) * p); const v = 150 + rnd() * 60; c.addColorStop(0, cinza(v * 0.45)); c.addColorStop(0.5, cinza(v)); c.addColorStop(1, cinza(v * 0.45)); g.fillStyle = c; g.fillRect(x * p, y * p, p + 1, p + 1); } }),
  croche: textura(512, 0.36, (g, n) => { g.fillStyle = '#333'; g.fillRect(0, 0, n, n); for (let i = 0; i < 1500; i++) { const x = rnd() * n, y = rnd() * n, r = 7 + rnd() * 10; for (const ox of [-n, 0, n]) for (const oy of [-n, 0, n]) { const X = x + ox, Y = y + oy; if (X < -20 || X > n + 20 || Y < -20 || Y > n + 20) continue; const d = g.createRadialGradient(X, Y, 0, X, Y, r); d.addColorStop(0, 'rgba(240,240,240,.9)'); d.addColorStop(1, 'rgba(60,60,60,0)'); g.fillStyle = d; g.beginPath(); g.arc(X, Y, r, 0, 7); g.fill(); } } }),
};
TX.veio.wrapS = THREE.MirroredRepeatWrapping; // o veio espelha em vez de recomeçar: some o risco da emenda

// ---------- materiais ----------
const luzes = [ // o que o metal e o verniz refletem
  { cor: 0xffe6c8, forca: 4, pos: [-10, 14, 12], tam: [10, 5] }, { cor: 0x9fc4ff, forca: 7, pos: [14, 8, -8], tam: [4, 12] },
  { cor: 0xffffff, forca: 3, pos: [0, 18, 0], tam: [14, 3] }, { cor: 0xffffff, forca: 1.2, pos: [10, 5, 14], tam: [7, 7] }];
const amb = DEGRAU >= 2 ? estudioDeLuz(renderer, luzes, 0x0b0d12) : null;
function mat(cor, o = {}) {
  const { env = 0.22, ...r } = o;
  if (DEGRAU === 1) return new THREE.MeshLambertMaterial({ color: cor, vertexColors: !!o.vertexColors, side: o.side ?? THREE.FrontSide, map: o.quadro ? o.map : null });
  delete r.quadro; if (DEGRAU < 3) { if (!o.quadro) delete r.map; delete r.bumpMap; }
  return new THREE.MeshPhysicalMaterial({ color: cor, metalness: 0, roughness: 0.75, ...r, envMap: amb, envMapIntensity: env });
}
const luminoso = (cor, f) => new THREE.MeshBasicMaterial({ color: new THREE.Color(cor).multiplyScalar(DEGRAU === 1 ? 1 : f) });
const pano = (cor, o = {}) => mat(cor, { bumpMap: TX.trama, bumpScale: 0.5, roughness: 0.95, side: THREE.DoubleSide, sheen: 0.35, sheenRoughness: 0.6, sheenColor: new THREE.Color(cor).lerp(new THREE.Color(0xffffff), 0.4), ...o });
const lenho = (cor, o = {}) => mat(cor, { map: TX.veio, bumpMap: TX.veio, bumpScale: 0.25, roughness: 0.5, env: 0.35, ...o });
const M = {
  parede: mat(0xd8d2c6, { bumpMap: TX.gesso, bumpScale: 0.5, roughness: 0.92 }), rodape: mat(0xe6e2da, { roughness: 0.5 }),
  piso: mat(0xbd9d78, { map: TX.tabuas, bumpMap: TX.tabuas, bumpScale: 0.5, roughness: 0.48, env: 0.3 }), base: lenho(0x4a3f36, { roughness: 0.42, env: 0.5 }),
  pinho: lenho(0xd9b27c), carvalho: lenho(0xb48f68), nogueira: lenho(0x5b4433, { roughness: 0.36, env: 0.55 }),
  ferro: mat(0x23262b, { roughness: 0.4, metalness: 0.5, env: 0.8 }), latao: mat(0xc99a4a, { metalness: 1, roughness: 0.24, env: 1.2 }),
  algodao: pano(0xe4e0d6), cinzaAzul: pano(0x7189a0), listra: pano(0x5b7591),
  linho: pano(0xd9cdb6), telha: pano(0xb0522f), salvia: mat(0x7f927b, { bumpMap: TX.gesso, bumpScale: 0.5, roughness: 0.92 }),
  veludo: pano(0x14503f, { bumpScale: 0.12, roughness: 0.75, sheen: 1, sheenRoughness: 0.35, sheenColor: 0x5fb596 }),
  creme: pano(0xe3d8c4, { bumpMap: TX.croche, bumpScale: 1.6 }), cetim: pano(0xe9e2d4, { bumpScale: 0.15, roughness: 0.6 }), felpa: mat(0xe0d6c4, { roughness: 1, side: THREE.DoubleSide }),
  louca: mat(0xe9e5dc, { roughness: 0.2, clearcoat: 0.8, clearcoatRoughness: 0.1, env: 0.5 }), barro: mat(0xa5583a, { bumpMap: TX.gesso, bumpScale: 0.8, roughness: 0.9 }),
  terra: mat(0x2a2018, { roughness: 1 }), pintado: mat(0xffffff, { roughness: 0.6, vertexColors: true }), folhagem: mat(0xffffff, { roughness: 0.5, vertexColors: true, side: THREE.DoubleSide, env: 0.35 }),
  amarelo: mat(0xf5bd0c, { roughness: 0.45, env: 0.35, emissive: 0xf5bd0c, emissiveIntensity: 0.05 }), // só a plaquinha é amarela
  mesa: mat(0x3a4a57, { bumpMap: TX.gesso, bumpScale: 0.15, roughness: 0.8, env: 0.18 }),
  bulbo: luminoso(0xffc27a, 6), cupula: luminoso(0xffbf82, 1.15), globo: luminoso(0xffd3a0, 2.3), fita: luminoso(0xffa95a, 3.2), ceu: luminoso(0xcfe2f6, 1.25),
};
const semSombra = new Set([M.bulbo, M.cupula, M.globo, M.fita, M.ceu]);

// ---------- formas ----------
function cx(w, h, d, r = 0.012, s = 2) { // caixa de cantos redondos, com a base em y = 0 e uv em metros
  r = Math.min(r, w / 2, h / 2, d / 2); if (DEGRAU < 3) { r = 0.001; s = 1; }
  const n = 2 * s + 1, g = new THREE.BoxGeometry(1, 1, 1, n, n, n), p = g.attributes.position, no = g.attributes.normal, u = g.attributes.uv, m = [w / 2 - r, h / 2 - r, d / 2 - r], v = new THREE.Vector3();
  const deita = h > w * 1.6 && h > d * 1.6; // peça em pé: o veio sobe
  for (let i = 0; i < p.count; i++) {
    const eixo = [Math.abs(no.getX(i)), Math.abs(no.getY(i))], c = [p.getX(i), p.getY(i), p.getZ(i)], dd = [], ct = [];
    for (let k = 0; k < 3; k++) { const j = Math.round((c[k] + 0.5) * n), esq = j <= s; dd[k] = Math.tan((esq ? -1 + j / s : (j - s - 1) / s) * Math.PI / 4); ct[k] = esq ? -m[k] : m[k]; }
    v.set(...dd).normalize(); const f = [ct[0] + v.x * r, ct[1] + v.y * r + h / 2, ct[2] + v.z * r];
    p.setXYZ(i, ...f); no.setXYZ(i, v.x, v.y, v.z);
    const par = eixo[0] > 0.5 ? [f[2], f[1]] : eixo[1] > 0.5 ? [f[0], f[2]] : [f[0], f[1]]; deita ? u.setXY(i, par[1], par[0]) : u.setXY(i, par[0], par[1]);
  }
  return g;
}
function almofada(w, h, d, sem = 1) { // miolo gordo, bordas finas, tecido um pouco amassado
  const g = cx(w, h, d, h * 0.48, 9), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const a = p.getX(i) / w * 2, b = p.getZ(i) / d * 2, k = (1 - 0.72 * Math.abs(a) ** 3) * (1 - 0.72 * Math.abs(b) ** 3), am = 0.05 * h * ruido(a * 3 + sem * 9, b * 3); p.setY(i, h / 2 + (p.getY(i) - h / 2) * k * 1.12 + am); }
  g.computeVertexNormals(); return g;
}
const cil = (r0, r1, h, n = 24) => { const g = new THREE.CylinderGeometry(r0, r1, h, n); g.translate(0, h / 2, 0); return g; };
const barra = (a, b, r, n = 12) => { const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b), g = new THREE.CylinderGeometry(r, r, va.distanceTo(vb), n); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), vb.clone().sub(va).normalize())); g.translate(...va.add(vb).multiplyScalar(0.5).toArray()); return g; };
const torno = (pts, n = 40) => new THREE.LatheGeometry(pts.map(([a, b]) => new THREE.Vector2(a, b)), n);
const bola = (r) => new THREE.SphereGeometry(r, 28, 18);
const pinta = (g, cor) => { g.userData.cor = new THREE.Color(cor); return g; };
// malha de pano: f(a, b) → ponto; ganha espessura e bainha
function malha(na, nb, f, esp = 0.012) {
  const pos = [], uv = [], idx = [], q = (i, j) => i * (nb + 1) + j;
  for (let i = 0; i <= na; i++) for (let j = 0; j <= nb; j++) { const r = f(i / na, j / nb); pos.push(r[0], r[1], r[2]); uv.push(r[3], r[4]); }
  for (let i = 0; i < na; i++) for (let j = 0; j < nb; j++) idx.push(q(i, j), q(i, j + 1), q(i + 1, j), q(i, j + 1), q(i + 1, j + 1), q(i + 1, j));
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  if (!esp || DEGRAU < 3) return g;
  const n0 = pos.length / 3, no = g.attributes.normal.array, P2 = pos.slice(), N2 = [...no], U2 = uv.slice(), I2 = idx.slice();
  for (let i = 0; i < n0; i++) { P2.push(pos[i * 3] - no[i * 3] * esp, pos[i * 3 + 1] - no[i * 3 + 1] * esp, pos[i * 3 + 2] - no[i * 3 + 2] * esp); N2.push(-no[i * 3], -no[i * 3 + 1], -no[i * 3 + 2]); U2.push(uv[i * 2], uv[i * 2 + 1]); }
  for (let k = 0; k < idx.length; k += 3) I2.push(idx[k] + n0, idx[k + 2] + n0, idx[k + 1] + n0);
  const lado = (a, b) => I2.push(a, b, a + n0, b, b + n0, a + n0); for (let i = 0; i < na; i++) { lado(q(i, 0), q(i + 1, 0)); lado(q(i + 1, nb), q(i, nb)); } for (let j = 0; j < nb; j++) { lado(q(0, j + 1), q(0, j)); lado(q(na, j), q(na, j + 1)); }
  const r = new THREE.BufferGeometry(); r.setAttribute('position', new THREE.Float32BufferAttribute(P2, 3)); r.setAttribute('normal', new THREE.Float32BufferAttribute(N2, 3)); r.setAttribute('uv', new THREE.Float32BufferAttribute(U2, 2)); r.setIndex(I2); return r;
}
// colcha que cobre a cama (W × D) e cai dos lados com dobras; b vai do travesseiro (−D/2) aos pés
function colcha(W, D, cai, { pes = cai, fofo = 0.03, dobra = 0.03, ruga = 0.012, esp = 0.02, sem = 1, r = 0.06 } = {}) {
  const desce = (d) => d <= 0 ? [0, 0] : d < r * Math.PI / 2 ? [r * Math.sin(d / r), r * (1 - Math.cos(d / r))] : [r, r + d - r * Math.PI / 2];
  return malha(110, 90, (u, v) => {
    const a = (u - 0.5) * (W + 2 * cai), b = -D / 2 + v * (D + pes), sx = Math.sign(a), [ox, yx] = desce(Math.abs(a) - W / 2), [oz, yz] = desce(b - D / 2);
    const y = -Math.max(yx, yz) - 0.12 * Math.min(yx, yz), px = prende(yx / 0.22), pz = prende(yz / 0.22);
    const on = (s) => Math.sin(s * 17 + sem * 5 + ruido(s * 3, sem) * 3) + 0.5 * ruido(s * 9, sem + 4);
    const ia = prende(Math.abs(a) / (W / 2)), ib = prende(Math.abs(b) / (D / 2)), topo = (1 - ia ** 6) * (1 - ib ** 6);
    const am = ruga * (ruido(a * 4 + b * 2.2 + sem, b * 5 - a) + 0.6 * ruido(a * 9 - b * 3, b * 8 + sem * 3)) * (0.35 + 0.65 * topo);
    return [sx * (Math.min(Math.abs(a), W / 2) + ox + dobra * px * (0.6 + on(b))), y + fofo * topo + am, Math.min(b, D / 2) + oz + dobra * pz * (0.6 + on(a)), a, b];
  }, esp);
}
// cortina: cai de y = 0 para baixo, corre em x
const cortina = (w, h, ondas, amp, sem = 0) => malha(ondas * 12, 24, (u, v) => { const k = 0.55 + 0.45 * v, ab = 1 + 0.12 * v * v; return [(u - 0.5) * w * ab + 0.01 * ruido(v * 3 + sem, u * 4), -v * h, amp * k * (Math.sin(u * ondas * T2 + sem) + 0.35 * ruido(u * ondas * 1.3 + sem, v * 2)), u * w * 2.2, v * h]; }, 0.006);

// junta as formas por material: poucos desenhos por quadro, render rápido
class Peca {
  constructor() { this.g = new THREE.Group(); this.m = new Map(); this.base = null; }
  p(m, geo, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
    const t = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(1, 1, 1)); if (this.base) t.premultiply(this.base);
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

// ---------- a casca do quarto: igual nos três ----------
const cena = new THREE.Scene(), fundo = DEGRAU === 1 ? 0x59636c : 0x0a0d10;
const X = 2.1, Z = 1.8, ALT = 2.6, ESP = 0.14, JAN = { z: -0.1, l: 1.5, y0: 0.86, y1: 2.12 }, VIGA_X = -0.35; // meia largura, meia fundura, pé-direito, parede, janela
const PLACA_Y = 0.37, PLACA = 0.5;
function algarismo(n) { // número desenhado com traço e arco, sem fonte
  const t = textura(512, 1, (g, s) => {
    g.fillStyle = '#f5bd0c'; g.fillRect(0, 0, s, s); if (!n) return; g.strokeStyle = '#101014'; g.lineWidth = s * 0.125; g.lineCap = 'butt'; g.lineJoin = 'miter'; const k = (v) => v * s; g.beginPath();
    if (n === 1) { g.moveTo(k(0.35), k(0.33)); g.lineTo(k(0.53), k(0.225)); g.lineTo(k(0.53), k(0.82)); }
    if (n === 2) { g.arc(k(0.5), k(0.37), k(0.155), Math.PI * 1.02, Math.PI * 2.2); g.lineTo(k(0.345), k(0.75)); g.lineTo(k(0.69), k(0.75)); }
    if (n === 3) { g.arc(k(0.49), k(0.355), k(0.13), Math.PI * 1.12, Math.PI * 2.5); g.stroke(); g.beginPath(); g.arc(k(0.49), k(0.63), k(0.15), Math.PI * 1.5, Math.PI * 2.86); }
    g.stroke();
  }, true); t.repeat.set(1, 1); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  return mat(0xffffff, { map: t, quadro: true, roughness: 0.45, env: 0.3, emissive: 0xffffff, emissiveMap: DEGRAU > 1 ? t : null, emissiveIntensity: 0.05 });
}
const ALG = [0, 1, 2, 3].map(algarismo);
const parLocal = new THREE.Vector3();
function casca() {
  const g = new THREE.Group(), b = new Peca(); cena.add(g);
  b.p(M.base, cx(2 * X + 0.42, 0.3, 2 * Z + 0.86, 0.03, 3), 0, -0.32, 0.26).p(M.piso, cx(2 * X + 0.04, 0.03, 2 * Z + 0.04, 0.004, 1), 0, -0.03, 0);
  b.p(M.parede, cx(2 * X + ESP, ALT, ESP, 0.01), -ESP / 2, 0, -Z - ESP / 2); // fundo
  const za = JAN.z - JAN.l / 2, zb = JAN.z + JAN.l / 2, xp = -X - ESP / 2; // lateral com janela
  const ret = (f, z0, y0, z1, y1) => f.moveTo(-z0, y0).lineTo(-z1, y0).lineTo(-z1, y1).lineTo(-z0, y1).lineTo(-z0, y0), pf = ret(new THREE.Shape(), Z, 0, -Z, ALT); pf.holes.push(ret(new THREE.Path(), zb, JAN.y0, za, JAN.y1)); // uma chapa só com o vão: sem emenda
  const q = DEGRAU >= 3 ? 0.008 : 0; b.p(M.parede, new THREE.ExtrudeGeometry(pf, { depth: ESP - 2 * q, bevelEnabled: q > 0, bevelThickness: q, bevelSize: q, bevelOffset: -q, bevelSegments: 2 }), -X - ESP + q, 0, 0, 0, Math.PI / 2);
  b.p(M.rodape, cx(2 * X, 0.1, 0.02, 0.006), 0, 0, -Z + 0.01).p(M.rodape, cx(0.02, 0.1, 2 * Z, 0.006), -X + 0.01, 0, 0);
  const m = (h, d, y, z) => b.p(M.rodape, cx(0.09, h, d, 0.008), xp + 0.02, y, z); m(0.06, JAN.l, JAN.y0, JAN.z); m(0.06, JAN.l, JAN.y1 - 0.06, JAN.z); for (const z of [za + 0.03, JAN.z, zb - 0.03]) m(JAN.y1 - JAN.y0, 0.05, JAN.y0, z); m(0.035, JAN.l, 1.62, JAN.z);
  b.p(M.rodape, cx(0.24, 0.035, JAN.l + 0.16, 0.01), -X + 0.03, JAN.y0 - 0.03, JAN.z);
  b.p(M.ceu, new THREE.PlaneGeometry(JAN.l + 0.02, JAN.y1 - JAN.y0 + 0.02), -X - ESP - 0.02, (JAN.y0 + JAN.y1) / 2, JAN.z, 0, Math.PI / 2);
  b.p(M.carvalho, cx(0.1, 0.12, 2.75, 0.01), VIGA_X, ALT - 0.1, -Z + 1.33); // viga que segura o pendente
  b.fim(); g.add(b.g);
  if (EM_PE) { const c = new Peca(); for (const x of [-X - 0.16, X + 0.16]) for (const z of [-Z - 0.12, Z + 0.62]) c.p(M.latao, cil(0.007, 0.007, 14, 8), x, 0, z).p(M.latao, cil(0.03, 0.03, 0.04, 16), x, -0.02, z); c.fim(); g.add(c.g); g.userData.cabos = c.g; }
  // plaquinha de virar, num pé de latão
  const pl = new THREE.Group(); pl.position.set(-1.5, 0, Z + 0.42); g.add(pl); const pe = new Peca(); for (const s of [-1, 1]) pe.p(M.latao, cil(0.012, 0.012, PLACA_Y + 0.02, 12), s * (PLACA / 2 + 0.03), 0, 0).p(M.latao, bola(0.02), s * (PLACA / 2 + 0.03), PLACA_Y + 0.02, 0); pe.p(M.latao, cx(PLACA + 0.16, 0.025, 0.16, 0.01), 0, -0.02, 0).fim(); pl.add(pe.g);
  const ca = new THREE.Group(); ca.position.y = PLACA_Y; pl.add(ca); const cp = new Peca(); cp.p(M.amarelo, cx(PLACA, PLACA, 0.03, 0.012, 3), 0, -PLACA / 2, 0).p(M.latao, barra([-PLACA / 2 - 0.03, 0, 0], [PLACA / 2 + 0.03, 0, 0], 0.008)).fim(); ca.add(cp.g);
  const face = (s) => { const f = new THREE.Mesh(new THREE.PlaneGeometry(PLACA - 0.03, PLACA - 0.03), ALG[0]); f.position.z = s * 0.0162; f.rotation.x = s > 0 ? 0 : Math.PI; f.receiveShadow = true; ca.add(f); return f; };
  g.userData.placa = pl; g.userData.cartao = ca; g.userData.frente = face(1); g.userData.verso = face(-1); return g;
}
const quartos = [casca(), casca(), casca()]; // 0 = simples, 1 = médio, 2 = caprichado (é também o quarto onde tudo troca)

// ---------- móveis: cada um cai no lugar, um depois do outro ----------
const pecas = [], conta = [0, 0, 0];
// som: 'madeira' | 'tecido' | 'metal'; modo: 'cai' | 'tapete' | 'pendente'; luz: [x, y, z, força, alcance, sombra?]
function movel(jeito, som, x, y, z, ry, faz, o = {}) { const p = new Peca(); faz(p); p.fim(); cena.add(p.g); const q = { g: p.g, jeito, som, x, y, z, ry, i: conta[jeito]++, a: rnd() * 6, inc: (rnd() - 0.5) * 0.35, inc2: (rnd() - 0.5) * 0.3, modo: 'cai', peso: 1, luzes: [], ...o }; pecas.push(q); return q; }
function tapete(jeito, x, z, w, d, m, faz) { // vem enrolado, pousa e se desenrola; x é a borda esquerda
  const q = movel(jeito, 'tecido', x, 0, z, 0, () => { }, { modo: 'tapete', w, d }); const p = new Peca(); faz(p); p.fim(); q.pano = p.g; q.g.add(p.g);
  const r = new Peca(), v = []; for (let i = 0; i <= 60; i++) { const a = i / 60 * T2 * 3.4, k = 0.25 + 0.75 * i / 60; v.push([Math.cos(a) * k, Math.sin(a) * k]); } // espiral do rolo
  r.p(m, malha(60, 1, (u, k) => { const [a, b] = v[Math.round(u * 60)]; return [a, b, (k - 0.5) * d, u * 2, k * d]; }, 0)).fim(); q.rolo = r.g; q.g.add(r.g); return q;
}
const pes = (p, m, w, d, h, r = 0.02, abre = 0) => { for (const a of [-1, 1]) for (const c of [-1, 1]) p.p(m, barra([a * w, h, c * d], [a * (w + abre), 0, c * (d + abre)], r)); };
const planta = (p, y, r, n = 36, larg = 0.09) => { // folhas compridas que sobem e caem em arco
  for (let i = 0; i < n; i++) { const a = i * 2.4 + rnd() * 0.5, sobe = 0.2 + rnd() * 1.0, q = r * (0.7 + rnd() * 0.5), g = new THREE.PlaneGeometry(larg, q, 2, 9), v = g.attributes.position; g.translate(0, q / 2, 0);
    for (let k = 0; k < v.count; k++) { const h = v.getY(k) / q, lg = Math.sin(Math.PI * Math.min(1, h * 0.92 + 0.08)) ** 0.7, an = sobe * h * 1.5; v.setXYZ(k, v.getX(k) * lg, Math.cos(an) * h * q, Math.sin(an) * h * q + Math.abs(v.getX(k)) * 0.35); }
    g.computeVertexNormals(); p.p(M.folhagem, pinta(g, [0x3f7a3f, 0x2f6238, 0x5c8f45][i % 3]), 0, y, 0, 0, a, 0); } };
const livros = (p, x0, x1, y, z, cores = [0xa8462f, 0x3c6070, 0xddd3bf, 0x55684a, 0x2a2f3c, 0xc08a58]) => { let x = x0; while (x < x1 - 0.045) { const w = 0.022 + rnd() * 0.026, h = 0.17 + rnd() * 0.08; p.p(M.pintado, pinta(cx(w, h, 0.15, 0.003, 1), cores[Math.floor(rnd() * cores.length)]), x + w / 2, y, z); x += w + 0.003; } };
const pilha = (p, x, y, z, cores) => cores.forEach((c, i) => p.p(M.pintado, pinta(cx(0.24 - i * 0.02, 0.03, 0.17 - i * 0.01, 0.004, 1), c), x, y + i * 0.031, z, 0, i * 0.25 - 0.1));
const quadroTex = (faz, prop) => { const t = textura(1024, 1, (g, n) => { g.save(); g.scale(n, n); faz(g); g.restore(); }, true); t.repeat.set(1, 1); return mat(0xffffff, { map: t, quadro: true, roughness: 0.85, env: 0.1 }); };
const moldura = (p, m, arte, x, y, w, h, e = 0.03) => { p.p(m, cx(w, h, 0.03, 0.004), x, y, 0.015).p(M.rodape, cx(w - 2 * e, h - 2 * e, 0.008, 0.001, 1), x, y + e, 0.029).p(arte, new THREE.PlaneGeometry(w - 2 * e - 0.04, h - 2 * e - 0.04), x, y + h / 2, 0.0345); };
const FUNDO_Z = -Z + 0.002, CAMA_X = 0.45;

// ===== JEITO 1: simples — ferro, pinho e algodão =====
tapete(0, -1.18, 0.05, 0.85, 1.5, M.listra, (p) => { for (let i = 0; i < 9; i++) p.p(i % 2 ? M.algodao : M.listra, cx(0.85 / 9 + 0.001, 0.012, 1.5, 0.004, 1), 0.85 * (i + 0.5) / 9, 0, 0); });
movel(0, 'metal', CAMA_X, 0, -0.77, 0, (p) => { // cama de solteiro de ferro
  for (const [z, h] of [[-0.98, 1.0], [0.98, 0.66]]) { for (const s of [-1, 1]) p.p(M.ferro, cil(0.018, 0.018, h, 14), s * 0.47, 0, z).p(M.ferro, bola(0.028), s * 0.47, h + 0.01, z); p.p(M.ferro, barra([-0.47, h - 0.06, z], [0.47, h - 0.06, z], 0.014)).p(M.ferro, barra([-0.47, 0.34, z], [0.47, 0.34, z], 0.014)); for (let i = 1; i < 7; i++) p.p(M.ferro, barra([-0.47 + i * 0.134, 0.34, z], [-0.47 + i * 0.134, h - 0.06, z], 0.007, 8)); }
  for (const s of [-1, 1]) p.p(M.ferro, cx(0.03, 0.05, 1.96, 0.006, 1), s * 0.47, 0.27, 0); p.p(M.algodao, cx(0.92, 0.17, 1.92, 0.05, 4), 0, 0.31, 0); }, { peso: 1.1 });
movel(0, 'madeira', -0.42, 0, -1.4, 0.12, (p) => { // cadeira que faz papel de criado-mudo
  pes(p, M.pinho, 0.17, 0.17, 0.44, 0.016, 0.02); p.p(M.pinho, cx(0.42, 0.03, 0.42, 0.01), 0, 0.44, 0); for (const s of [-1, 1]) p.p(M.pinho, barra([s * 0.17, 0.45, -0.18], [s * 0.18, 0.88, -0.24], 0.015)); for (const y of [0.62, 0.79]) p.p(M.pinho, cx(0.38, 0.08, 0.018, 0.006), 0, y, -0.215 - (y - 0.62) * 0.12, -0.12);
  pilha(p, -0.05, 0.47, 0.02, [0x3c6070, 0xa8462f]); p.p(M.louca, torno([[0, 0], [0.032, 0], [0.036, 0.085], [0.031, 0.085], [0.028, 0.01], [0, 0.01]]), 0.12, 0.47, 0.08); });
movel(0, 'tecido', CAMA_X, 0.49, -0.77, 0, (p) => { // lençol, cobertor e um travesseiro
  p.p(M.algodao, colcha(0.94, 1.9, 0.16, { pes: 0.02, fofo: 0.005, dobra: 0.006, esp: 0.008, sem: 2, r: 0.03 })).p(M.cinzaAzul, colcha(0.97, 1.1, 0.27, { pes: 0.05, fofo: 0.01, esp: 0.012, sem: 3, ruga: 0.01 }), 0, 0.022, 0.4).p(M.algodao, cx(0.99, 0.02, 0.2, 0.01, 3), 0, 0.03, -0.18).p(M.algodao, almofada(0.6, 0.15, 0.4, 3), 0.02, 0.025, -0.68, 0.12); });
movel(0, 'madeira', -1.86, 0, -0.1, Math.PI / 2, (p) => { // caixotes de feira viram estante
  for (const [x, y] of [[-0.31, 0], [0.31, 0], [-0.31, 0.36]]) { for (const s of [-1, 1]) p.p(M.pinho, cx(0.018, 0.35, 0.32, 0.004, 1), x + s * 0.29, y, 0); for (const h of [0, 0.332]) p.p(M.pinho, cx(0.6, 0.018, 0.32, 0.004, 1), x, y + h, 0); for (let i = 0; i < 3; i++) p.p(M.pinho, cx(0.58, 0.09, 0.012, 0.004, 1), x, y + 0.02 + i * 0.11, -0.15); }
  livros(p, -0.58, -0.2, 0.02, 0.02); livros(p, 0.05, 0.3, 0.02, 0.02); livros(p, -0.56, -0.3, 0.38, 0.02); p.p(M.barro, torno([[0, 0], [0.055, 0], [0.075, 0.12], [0.068, 0.12], [0.06, 0.1], [0, 0.1]]), 0.3, 0.352, 0); p.base = new THREE.Matrix4().makeTranslation(0.3, 0.45, 0); planta(p, 0, 0.24, 18, 0.045); p.base = null; });
movel(0, 'tecido', -1.95, 2.02, -0.74, Math.PI / 2, (p) => p.p(M.ferro, barra([-0.92, 0.03, 0], [0.24, 0.03, 0], 0.008)).p(M.algodao, cortina(0.36, 1.12, 5, 0.022, 1)));
movel(0, 'papel', 0.45, 1.36, FUNDO_Z, 0, (p) => p.p(quadroTex((g) => { g.fillStyle = '#e8e2d3'; g.fillRect(0, 0, 1, 1); g.fillStyle = '#5b7591'; g.fillRect(0.1, 0.55, 0.8, 0.35); g.fillStyle = '#c2654a'; g.beginPath(); g.arc(0.5, 0.42, 0.2, 0, 7); g.fill(); g.fillStyle = '#7f96ab'; g.beginPath(); g.moveTo(0.1, 0.9); g.lineTo(0.1, 0.68); g.quadraticCurveTo(0.4, 0.52, 0.9, 0.74); g.lineTo(0.9, 0.9); g.fill(); }), new THREE.PlaneGeometry(0.46, 0.62, 6, 6), 0, 0.31, 0.012, 0, 0, 0.015), { peso: 0.3 });
movel(0, 'metal', VIGA_X, ALT - 0.1, 0.2, 0, (p) => p.p(M.ferro, cil(0.004, 0.004, 0.55, 6), 0, -0.55, 0).p(M.ferro, cil(0.022, 0.026, 0.07, 16), 0, -0.6, 0).p(M.bulbo, bola(0.052), 0, -0.65, 0), { modo: 'pendente', peso: 0.4, luzes: [[0, -0.68, 0, 2.6, 7, 1]] });

// ===== JEITO 2: médio — carvalho, linho e telha =====
movel(1, 'madeira', 0, 0.1, FUNDO_Z, 0, (p) => p.p(M.salvia, cx(2 * X - 0.01, ALT - 0.105, 0.012, 0.003, 1), 0, 0, 0.006), { peso: 0.8, vaga: 4 }); // parede pintada
tapete(1, -1.22, 0.42, 3.05, 1.95, M.linho, (p) => { p.p(M.linho, cx(3.05, 0.016, 1.95, 0.005, 1), 1.525, 0, 0); for (const s of [-1, 1]) { p.p(M.telha, cx(3.05, 0.006, 0.1, 0.003, 1), 1.525, 0.013, s * 0.82).p(M.salvia, cx(3.05, 0.006, 0.03, 0.003, 1), 1.525, 0.013, s * 0.72); for (let i = 0; i < 11; i++) p.p(M.telha, cx(0.1, 0.005, 0.1, 0.002, 1), 0.16 + i * 0.273, 0.013, s * 0.5, 0, Math.PI / 4); } for (let i = 0; i < 11; i++) p.p(M.salvia, cx(0.13, 0.005, 0.13, 0.002, 1), 0.16 + i * 0.273, 0.013, 0, 0, Math.PI / 4); for (let i = 0; i < 90; i++) p.p(M.linho, cx(0.05, 0.005, 0.008, 0.002, 1), 3.07, 0.003, -0.96 + i * 0.0216, 0, (rnd() - 0.5) * 0.5); });
movel(1, 'madeira', CAMA_X, 0, -0.77, 0, (p) => { // cama de casal de carvalho
  p.p(M.carvalho, cx(1.56, 0.62, 0.05, 0.015), 0, 0.5, -0.99); for (const s of [-1, 1]) p.p(M.carvalho, cx(0.07, 1.14, 0.07, 0.015), s * 0.76, 0, -0.99).p(M.carvalho, cx(0.035, 0.18, 2.0, 0.01), s * 0.76, 0.2, 0).p(M.carvalho, cx(0.07, 0.4, 0.07, 0.015), s * 0.76, 0, 1.0); p.p(M.carvalho, cx(1.5, 0.18, 0.035, 0.01), 0, 0.2, 1.0).p(M.algodao, cx(1.46, 0.24, 1.94, 0.06, 4), 0, 0.3, 0.0); }, { peso: 1.4 });
movel(1, 'madeira', -0.72, 0, -1.5, 0, (p) => { // criado-mudo com abajur
  p.p(M.carvalho, cx(0.46, 0.32, 0.4, 0.012), 0, 0.2, 0).p(M.carvalho, cx(0.4, 0.125, 0.02, 0.006), 0, 0.225, 0.2).p(M.carvalho, cx(0.4, 0.125, 0.02, 0.006), 0, 0.365, 0.2).p(M.latao, bola(0.013), 0, 0.29, 0.218).p(M.latao, bola(0.013), 0, 0.43, 0.218); pes(p, M.carvalho, 0.18, 0.15, 0.2, 0.016, 0.02);
  p.p(M.louca, torno([[0, 0], [0.06, 0], [0.085, 0.07], [0.05, 0.16], [0.012, 0.19], [0.01, 0.24], [0, 0.24]]), -0.03, 0.52, -0.02).p(M.cupula, new THREE.CylinderGeometry(0.1, 0.145, 0.19, 36, 1, true), -0.03, 0.84, -0.02); pilha(p, 0.14, 0.52, 0.1, [0xddd3bf]); }, { luzes: [[-0.03, 0.82, 0.0, 1.5, 5, 1]] });
movel(1, 'tecido', CAMA_X, 0.545, -0.77, 0, (p) => { p.p(M.algodao, colcha(1.48, 1.9, 0.18, { pes: 0.02, fofo: 0.005, dobra: 0.01, esp: 0.01, sem: 4, r: 0.04 })).p(M.telha, colcha(1.53, 1.12, 0.3, { pes: 0.24, fofo: 0.045, dobra: 0.028, esp: 0.03, sem: 5, ruga: 0.018 }), 0, 0.03, 0.42).p(M.linho, cx(1.6, 0.045, 0.24, 0.022, 4), 0, 0.045, -0.2); for (const s of [-1, 1]) p.p(M.algodao, almofada(0.66, 0.19, 0.44, s + 3), s * 0.36, 0.1, -0.7, 0.98).p(M.linho, almofada(0.5, 0.17, 0.42, s + 6), s * 0.33, 0.1, -0.44, 0.85, s * 0.08); });
movel(1, 'madeira', -1.83, 0, -0.1, Math.PI / 2, (p) => { // cômoda sob a janela
  p.p(M.carvalho, cx(1.2, 0.6, 0.44, 0.012), 0, 0.17, 0); pes(p, M.carvalho, 0.5, 0.16, 0.17, 0.02, 0.03); for (const y of [0.2, 0.39, 0.575]) for (const s of [-1, 1]) p.p(M.carvalho, cx(0.57, 0.17, 0.02, 0.006), s * 0.295, y, 0.222).p(M.latao, cx(0.12, 0.012, 0.02, 0.005, 1), s * 0.295, y + 0.08, 0.24);
  p.p(M.louca, torno([[0, 0], [0.05, 0], [0.09, 0.09], [0.045, 0.2], [0.055, 0.24], [0.045, 0.24], [0.035, 0.2], [0, 0.19]]), 0.36, 0.77, 0); p.base = new THREE.Matrix4().makeTranslation(0.36, 0.97, 0); planta(p, 0, 0.32, 14, 0.04); p.base = null; pilha(p, -0.3, 0.77, 0.02, [0x3c6070, 0xddd3bf, 0xa8462f]); }, { peso: 1.2 });
movel(1, 'tecido', -1.97, 2.32, -0.1, Math.PI / 2, (p) => { p.p(M.carvalho, barra([-1.12, 0.03, 0], [1.12, 0.03, 0], 0.014)); for (const s of [-1, 1]) p.p(M.carvalho, bola(0.03), s * 1.14, 0.03, 0).p(M.linho, cortina(0.42, 2.26, 6, 0.03, s + 2), s * 0.87); });
const gravura = (f) => quadroTex((g) => { g.fillStyle = '#eee7d8'; g.fillRect(0, 0, 1, 1); g.lineCap = 'round'; f(g); });
movel(1, 'madeira', CAMA_X, 1.36, FUNDO_Z + 0.013, 0, (p) => { const a = [gravura((g) => { g.fillStyle = '#b0522f'; g.beginPath(); g.arc(0.5, 0.36, 0.2, 0, 7); g.fill(); g.fillStyle = '#5f7560'; g.fillRect(0.2, 0.62, 0.6, 0.12); g.fillStyle = '#c79a6b'; g.fillRect(0.2, 0.78, 0.6, 0.06); }), gravura((g) => { g.strokeStyle = '#4c6150'; g.lineWidth = 0.02; g.beginPath(); g.moveTo(0.5, 0.92); g.quadraticCurveTo(0.46, 0.5, 0.52, 0.12); g.stroke(); g.fillStyle = '#6b8468'; for (let i = 0; i < 9; i++) for (const s of [-1, 1]) { g.save(); g.translate(0.5, 0.82 - i * 0.075); g.rotate(s * 0.9); g.beginPath(); g.ellipse(0, -0.13, 0.035, 0.12, 0, 0, 7); g.fill(); g.restore(); } }), gravura((g) => { g.fillStyle = '#5f7560'; g.beginPath(); g.arc(0.42, 0.6, 0.24, Math.PI, 0); g.fill(); g.fillStyle = '#d9a37c'; g.beginPath(); g.arc(0.6, 0.6, 0.2, 0, Math.PI); g.fill(); })]; a.forEach((m, i) => moldura(p, M.carvalho, m, (i - 1) * 0.54, i === 1 ? 0 : 0.03, 0.46, i === 1 ? 0.66 : 0.6, 0.022)); }, { peso: 0.5 });
movel(1, 'tecido', 1.52, 0, 1.18, 0.4, (p) => { const g = torno([[0, 0], [0.24, 0.01], [0.3, 0.07], [0.31, 0.2], [0.29, 0.32], [0.2, 0.37], [0, 0.375]], 60), v = g.attributes.position; for (let i = 0; i < v.count; i++) { const a = Math.atan2(v.getZ(i), v.getX(i)), k = 1 + 0.03 * Math.cos(a * 14); v.setX(i, v.getX(i) * k); v.setZ(i, v.getZ(i) * k); } g.computeVertexNormals(); p.p(M.telha, g); }, { peso: 0.8 });
movel(1, 'madeira', 1.72, 0, -1.42, 0, (p) => { p.p(M.linho, torno([[0, 0], [0.17, 0], [0.2, 0.3], [0.175, 0.3], [0.17, 0.26], [0, 0.26]])).p(M.terra, cil(0.17, 0.17, 0.01), 0, 0.26, 0); planta(p, 0.26, 0.72, 26, 0.1); }, { peso: 0.7 });
movel(1, 'tecido', VIGA_X, ALT - 0.1, 0.2, 0, (p) => p.p(M.ferro, cil(0.004, 0.004, 0.36, 6), 0, -0.36, 0).p(M.cupula, new THREE.CylinderGeometry(0.2, 0.25, 0.24, 44, 1, true), 0, -0.46, 0).p(M.cupula, new THREE.TorusGeometry(0.25, 0.007, 8, 44), 0, -0.58, 0, Math.PI / 2).p(M.bulbo, bola(0.045), 0, -0.47, 0), { modo: 'pendente', peso: 0.5, luzes: [[0, -0.5, 0, 2.6, 7, 1]] });

// ===== JEITO 3: caprichado — nogueira ripada, veludo verde e latão =====
movel(2, 'madeira', 0, 0.0, FUNDO_Z, 0, (p) => { p.p(M.nogueira, cx(2 * X - 0.01, ALT - 0.005, 0.02, 0.003, 1), 0, 0, 0.012); for (let i = 0; i < 54; i++) p.p(M.nogueira, cx(0.042, ALT - 0.005, 0.032, 0.006, 1), -X + 0.045 + i * 0.0775, 0, 0.036); p.p(M.latao, cx(2 * X - 0.01, 0.018, 0.058, 0.003, 1), 0, ALT - 0.02, 0.03); }, { peso: 1.2 });
const FIO = 5200;
tapete(2, -1.5, 0.42, 3.45, 2.5, M.felpa, (p) => { p.p(M.felpa, cx(3.45, 0.02, 2.5, 0.008, 1), 1.725, 0, 0); if (DEGRAU < 3) return; const g = new THREE.ConeGeometry(0.014, 0.05, 3); g.attributes.normal.array.fill(0); for (let i = 1; i < g.attributes.normal.array.length; i += 3) g.attributes.normal.array[i] = 1; /* todo fio olha para cima: tapete sem salpico */ const im = new THREE.InstancedMesh(g, M.felpa, FIO), m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), c = new THREE.Color(); for (let i = 0; i < FIO; i++) { e.set((rnd() - 0.5) * 1.5, rnd() * 6, (rnd() - 0.5) * 1.5); m.compose(new THREE.Vector3(0.01 + rnd() * 3.43, 0.028, (rnd() - 0.5) * 2.48), q.setFromEuler(e), new THREE.Vector3(1, 0.7 + rnd() * 0.6, 1)); im.setMatrixAt(i, m); im.setColorAt(i, c.setScalar(0.9 + rnd() * 0.1)); } im.receiveShadow = true; p.g.add(im); });
movel(2, 'madeira', CAMA_X, 0, -0.75, 0, (p) => { // cama estofada com cabeceira em gomos
  p.p(M.nogueira, cx(1.8, 0.1, 1.9, 0.01), 0, 0, 0).p(M.veludo, cx(1.94, 0.24, 2.08, 0.05, 4), 0, 0.09, 0).p(M.algodao, cx(1.84, 0.28, 1.98, 0.08, 5), 0, 0.32, 0); for (let i = 0; i < 15; i++) p.p(M.veludo, cx(0.165, 1.28, 0.13, 0.062, 5), (i - 7) * 0.158, 0.06, -0.94); p.p(M.latao, cx(2.42, 0.02, 0.05, 0.005), 0, 1.345, -0.99); }, { peso: 1.8, luzes: [[-0.75, 1.5, -0.92, 0.55, 2.6, 0], [0.75, 1.5, -0.92, 0.55, 2.6, 0]] });
const criado = (p) => { p.p(M.nogueira, cx(0.46, 0.4, 0.4, 0.012), 0, 0.12, 0).p(M.latao, cx(0.44, 0.012, 0.012, 0.003, 1), 0, 0.31, 0.202).p(M.nogueira, cx(0.42, 0.16, 0.02, 0.005), 0, 0.14, 0.2).p(M.nogueira, cx(0.42, 0.16, 0.02, 0.005), 0, 0.335, 0.2).p(M.latao, cx(0.38, 0.12, 0.32, 0.005, 1)); p.p(M.latao, cil(0.07, 0.075, 0.02), 0, 0.52, 0).p(M.latao, cil(0.009, 0.009, 0.16, 12), 0, 0.53, 0).p(M.globo, bola(0.1), 0, 0.77, 0).p(M.latao, new THREE.TorusGeometry(0.055, 0.007, 8, 32), 0, 0.685, 0, Math.PI / 2); };
movel(2, 'madeira', -0.98, 0, -1.48, 0, (p) => { criado(p); }, { peso: 0.8, luzes: [[0, 0.79, 0.03, 1.5, 5, 1]] });
movel(2, 'madeira', 1.86, 0, -1.48, 0, (p) => { criado(p); }, { peso: 0.8, luzes: [[0, 0.79, 0.06, 0.8, 2.4, 0]] });
movel(2, 'tecido', CAMA_X, 0.6, -0.75, 0, (p) => { p.p(M.cetim, colcha(1.86, 1.95, 0.24, { pes: 0.05, fofo: 0.01, esp: 0.012, sem: 7, r: 0.06 })).p(M.cetim, colcha(1.92, 1.25, 0.34, { pes: 0.27, fofo: 0.075, dobra: 0.03, esp: 0.05, sem: 8, ruga: 0.022, r: 0.09 }), 0, 0.035, 0.36).p(M.veludo, colcha(2.03, 0.5, 0.33, { pes: 0, fofo: 0.012, dobra: 0.03, esp: 0.016, sem: 9, ruga: 0.014, r: 0.09 }), 0, 0.15, 0.5); for (const s of [-1, 1]) p.p(M.cetim, almofada(0.78, 0.22, 0.52, s + 11), s * 0.45, 0.14, -0.72, 1.12).p(M.creme, almofada(0.6, 0.2, 0.52, s + 14), s * 0.4, 0.13, -0.5, 1.02, s * 0.06).p(M.veludo, almofada(0.46, 0.18, 0.44, s + 17), s * 0.27, 0.13, -0.27, 0.92, -s * 0.12); p.p(M.creme, almofada(0.56, 0.16, 0.24, 21), 0.02, 0.13, -0.04, 0.8); }, { peso: 1.2 });
movel(2, 'madeira', CAMA_X, 0, 0.76, 0, (p) => { pes(p, M.latao, 0.62, 0.15, 0.3, 0.013, 0.03); p.p(M.nogueira, cx(1.42, 0.04, 0.44, 0.01), 0, 0.29, 0).p(M.creme, cx(1.44, 0.15, 0.46, 0.07, 6), 0, 0.325, 0); });
movel(2, 'tecido', -1.96, 2.42, -0.1, Math.PI / 2, (p) => { p.p(M.latao, barra([-1.2, 0.03, 0], [1.2, 0.03, 0], 0.014)); for (const s of [-1, 1]) p.p(M.latao, bola(0.034), s * 1.22, 0.03, 0).p(M.veludo, cortina(0.52, 2.4, 7, 0.042, s + 5), s * 0.93); }, { peso: 1 });
movel(2, 'tecido', -1.18, 0, 0.98, 1.05, (p) => { // poltrona redonda
  pes(p, M.latao, 0.24, 0.24, 0.16, 0.014, 0.02); p.p(M.creme, torno([[0, 0.14], [0.33, 0.14], [0.37, 0.18], [0.37, 0.28], [0.33, 0.33], [0, 0.34]], 48)).p(M.creme, torno([[0, 0.33], [0.24, 0.33], [0.29, 0.37], [0.28, 0.43], [0.2, 0.46], [0, 0.465]], 48), 0, 0, 0.04); const n = 11; for (let i = 0; i < n; i++) { const a = Math.PI * (1.0 + (i / (n - 1) - 0.5) * 1.25), h = 0.44 + 0.13 * Math.cos((i / (n - 1) - 0.5) * Math.PI); p.p(M.creme, cx(0.15, h, 0.15, 0.07, 5), Math.sin(a) * 0.33, 0.16, Math.cos(a) * 0.33, 0, a); } p.p(M.veludo, almofada(0.34, 0.14, 0.32, 25), 0, 0.5, -0.1, 1.1); }, { peso: 1 });
movel(2, 'metal', -1.78, 0, 1.5, 0, (p) => p.p(M.latao, cil(0.13, 0.14, 0.02, 40)).p(M.latao, cil(0.01, 0.01, 1.42, 12)).p(M.globo, bola(0.12), 0, 1.52, 0).p(M.latao, new THREE.TorusGeometry(0.06, 0.008, 8, 32), 0, 1.415, 0, Math.PI / 2), { peso: 0.6, luzes: [[0, 1.52, 0, 1.5, 5, 1]] });
movel(2, 'madeira', -1.66, 0, -1.34, 0, (p) => { p.p(M.latao, torno([[0, 0], [0.18, 0], [0.22, 0.36], [0.2, 0.36], [0.19, 0.32], [0, 0.32]], 56)).p(M.terra, cil(0.19, 0.19, 0.01), 0, 0.32, 0); planta(p, 0.32, 1.12, 40, 0.15); }, { peso: 0.9 });
movel(2, 'madeira', CAMA_X, 1.55, FUNDO_Z + 0.055, 0, (p) => moldura(p, M.latao, quadroTex((g) => { g.fillStyle = '#e9e0cd'; g.fillRect(0, 0, 1, 1); g.fillStyle = '#1d5443'; g.beginPath(); g.moveTo(0, 1); g.lineTo(0, 0.52); g.bezierCurveTo(0.2, 0.3, 0.36, 0.72, 0.58, 0.55); g.bezierCurveTo(0.76, 0.4, 0.86, 0.5, 1, 0.42); g.lineTo(1, 1); g.fill(); g.fillStyle = '#c08a4a'; g.beginPath(); g.ellipse(0.66, 0.34, 0.09, 0.15, 0, 0, 7); g.fill(); g.fillStyle = '#0f2f27'; g.beginPath(); g.moveTo(0, 1); g.lineTo(0, 0.78); g.bezierCurveTo(0.3, 0.6, 0.55, 0.96, 1, 0.7); g.lineTo(1, 1); g.fill(); g.strokeStyle = '#d9b070'; g.lineWidth = 0.006; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(0, 0.62 + i * 0.07); g.bezierCurveTo(0.3, 0.46 + i * 0.07, 0.5, 0.86 + i * 0.02, 1, 0.55 + i * 0.07); g.stroke(); } }), 0, 0, 1.45, 0.8, 0.022), { peso: 0.7 });
movel(2, 'metal', VIGA_X, ALT - 0.1, 0.2, 0, (p) => { p.p(M.latao, cil(0.006, 0.006, 0.34, 8), 0, -0.34, 0).p(M.latao, new THREE.TorusGeometry(0.33, 0.011, 10, 72), 0, -0.42, 0, Math.PI / 2).p(M.latao, cil(0.05, 0.05, 0.02, 24), 0, -0.02, 0); for (let i = 0; i < 6; i++) { const a = i * T2 / 6; p.p(M.latao, barra([0, -0.33, 0], [Math.cos(a) * 0.33, -0.42, Math.sin(a) * 0.33], 0.005, 8)).p(M.globo, bola(0.062), Math.cos(a) * 0.33, -0.5, Math.sin(a) * 0.33); } }, { modo: 'pendente', peso: 0.8, luzes: [[0, -0.55, 0, 3.0, 7, 1]] }).g.children.forEach((m) => { m.castShadow = false; }); // a sombra do aro no chão parecia um risco

// a mesa do estúdio
{ const m = new THREE.Mesh(new THREE.CircleGeometry(700, 96), M.mesa); m.rotation.x = -Math.PI / 2; m.position.y = -0.32; m.receiveShadow = true; cena.add(m); const u = m.geometry.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * 1400, u.getY(i) * 1400); }

// ---------- luz ----------
const sol = new THREE.DirectionalLight(0xffd6a3, 5.2), SOL_AZ = 210 * g2r, SOL_EL = 33 * g2r; // entra pela janela
const ceu = new THREE.DirectionalLight(0xc3d4ea, 1.5); // uma direção sorteada por amostra vira penumbra de verdade nos cantos
const chave = new THREE.SpotLight(0xfff0dc, 1.5, 0, 0.3, 1, 0), P_CHAVE = [-9, 15, 20];
const contra = new THREE.SpotLight(0xb4cbe6, 1.0, 0, 0.35, 1, 0), P_CONTRA = [16, 11, -12];
const lampadas = [];
if (DEGRAU === 1) { cena.add(new THREE.AmbientLight(0xffffff, 1.5)); const d = new THREE.DirectionalLight(0xffffff, 2); d.position.set(-6, 9, 10); cena.add(d); }
else {
  cena.add(sol, sol.target, ceu, ceu.target, chave, chave.target, contra, contra.target, new THREE.HemisphereLight(0xdfe6ee, 0x6b5440, 0.28));
  for (const q of pecas) for (const [x, y, z, f, alcance, sombra] of q.luzes) { const l = new THREE.PointLight(0xffa860, f, alcance, 2); l.userData = { q, p: new THREE.Vector3(x, y, z), f }; cena.add(l); lampadas.push(l); if (sombra && DEGRAU >= 3) { l.castShadow = true; l.shadow.mapSize.set(512, 512); l.shadow.camera.near = 0.13; l.shadow.camera.far = alcance; l.shadow.bias = -0.004; l.shadow.normalBias = 0.02; } }
  if (DEGRAU >= 3) {
    for (const l of [sol, ceu]) { l.castShadow = true; l.shadow.mapSize.set(4096, 4096); l.shadow.bias = -0.0004; l.shadow.normalBias = 0.012; l.shadow.camera.near = 1; l.shadow.camera.far = 90; }
    chave.castShadow = true; chave.shadow.mapSize.set(2048, 2048); chave.shadow.camera.near = 8; chave.shadow.camera.far = 60; chave.shadow.bias = -0.0004; chave.shadow.normalBias = 0.015;
  }
}

// ---------- movimento: tudo sai de t ----------
const descida = (u) => { u = prende(u); return 1 - (0.8 * suave(u) + 0.2 * u * u * u); }; // chega com um resto de velocidade: há um toque
const quique = (x, k) => x > 0 ? 0.035 * k * Math.abs(Math.sin(Math.PI * x / 0.12)) * Math.exp(-x / 0.07) : 0;
const chegada = (q) => { const J = H.quartos[q.jeito]; return J.entra + q.i * J.passo; }, pouso = (q) => chegada(q) + H.dura_cai, saida = (q) => (H.quartos[q.jeito].sai ?? 1e9) + (q.vaga ?? conta[q.jeito] - 1 - q.i) * H.passo_sai /* sai de cima para baixo: a colcha antes da cama */;
const DESENROLA = 0.42, ligada = (x) => x < 0.1 ? 0 : x < 0.16 ? 0.7 : x < 0.2 ? 0.25 : prende(0.25 + (x - 0.2) / 0.25);
const abre = (t) => suave((t - H.abre[0]) / (H.abre[1] - H.abre[0]));
const cam = new THREE.PerspectiveCamera(20, L / A, 4, 900), alvo = new THREE.Vector3(); let foco = 20, k3 = 0;
function lugarDoQuarto(i, t) { // onde cada quarto está: o do meio anda, os outros chegam de fora
  const n = i - 2, m = Q.passo, a = abre(t); if (i === 2) return EM_PE ? [0, 0] : [m[0] * a, 0];
  const k = 1 - suave((t - H.abre[0]) / (H.chega[i] - H.abre[0])), fim = EM_PE ? [0, m[1] * n] : [m[0] * (i - 1), 0]; return [fim[0] + Q.longe[0] * k, fim[1] + Q.longe[1] * k];
}
function poe(t) {
  t = Math.max(0, t); k3 = abre(t); const F = Q.perto, B = Q.longe_cam, final = t >= H.abre[0];
  // câmera
  const alt = mistura(F.altura, B.altura, k3) * (final ? 1 : 1 - 0.02 * t / H.abre[0]) , fov = mistura(F.fov, B.fov, k3), dist = alt / 2 / Math.tan(fov / 2 * g2r), el = mistura(F.elev, B.elev, k3) * g2r;
  alvo.set(...F.mira.map((x, j) => mistura(x, B.mira[j], k3))); cam.fov = fov; cam.position.set(alvo.x, alvo.y + Math.sin(el) * dist, alvo.z + Math.cos(el) * dist);
  if (DEGRAU >= 5) { cam.position.x += Math.sin(t * 1.1) * 0.03; cam.position.y += Math.sin(t * 1.6 + 1) * 0.025; } cam.up.set(0, 1, 0); cam.lookAt(alvo); cam.updateProjectionMatrix(); foco = dist - 0.9;
  // os três quartos
  const giro = mistura(H.giro.de, H.giro.para, t / DUR) * g2r;
  quartos.forEach((g, i) => {
    const [x, y] = lugarDoQuarto(i, t); g.visible = i === 2 || final; g.position.set(x, y, 0); g.rotation.y = giro - Math.atan2(x, dist) * 0.85; if (g.userData.cabos) g.userData.cabos.visible = i < 2;
    const U = g.userData; let n = i + 1, ang = 0; if (i === 2) { n = 0; H.plaquinha.forEach((t0, k) => { if (t >= t0) { n = k; ang = suave((t - t0) / H.dura_vira); if (ang >= 1) { n = k + 1; ang = 0; } } }); }
    U.frente.material = ALG[n]; U.verso.material = ALG[Math.min(3, n + 1)]; U.cartao.rotation.x = ang * Math.PI; const x1 = t - H.conta[i]; U.placa.position.y = x1 > 0 && x1 < 0.26 ? 0.16 * Math.sin(Math.PI * x1 / 0.26) : 0; U.placa.rotation.y = -g.rotation.y * 0.8; g.updateMatrixWorld();
  });
  // os móveis
  for (const q of pecas) {
    const g = q.g, casa = final ? quartos[q.jeito] : quartos[2], x0 = t - chegada(q), x1 = t - pouso(q), x2 = final ? -1 : t - saida(q); if (g.parent !== casa) casa.add(g);
    q.no = x1; q.fora = x2; g.visible = x0 > 0 && x2 < H.dura_sai + (q.modo === 'tapete' ? 0.2 : 0); if (!g.visible) continue;
    let dy = descida(x0 / H.dura_cai), dz = 0, sy = 1; const linear = DEGRAU < 5; if (linear) dy = 1 - prende(x0 / H.dura_cai);
    let s = q.modo === 'tapete' ? prende((x2 - 0.2) / H.dura_sai) : prende(x2 / H.dura_sai); s = linear ? s : s ** 2.3; if (s > 0) { dy = s; dz = 1.2 * s * s; }
    const pulo = quique(x1, q.som === 'tecido' ? 0.25 : 1 / (0.6 + q.peso * 0.4)); g.position.set(q.x, q.y + dy * Q.queda + pulo, q.z + dz);
    g.rotation.set(dy * q.inc * (q.y > 1 ? 0.2 : 1), q.ry, dy * q.inc2 * (q.y > 1 ? 0.2 : 1));
    if (q.som === 'tecido' && q.modo === 'cai') { sy = 1 + 0.22 * dy; if (x1 > 0) sy *= 1 - 0.13 * Math.exp(-x1 / 0.11) * Math.cos(x1 * 22) * prende(x1 / 0.03); } g.scale.set(1, sy, 1);
    if (q.modo === 'pendente') { const b = x1 > 0 ? Math.exp(-x1 / 0.9) * Math.sin(x1 * 6.5) * 0.12 : 0; g.rotation.set(b * 0.5, 0, b); }
    if (q.modo === 'tapete') { const des = DEGRAU >= 5 ? (u) => { u = prende(u); return 1 - (1 - u) ** 2.2; } : prende, u = prende(des(x1 / DESENROLA) * (1 - prende(x2 / 0.2))); g.rotation.set(0, 0, 0); q.pano.visible = u > 0.002; q.pano.scale.set(Math.max(u, 0.002), 1, 1); const R = 0.022 + 0.1 * Math.sqrt(1 - u); q.rolo.visible = u < 0.995; q.rolo.position.set(u * q.w, R, 0); q.rolo.scale.set(R, R, 1); q.rolo.rotation.z = -u * q.w / 0.09; }
    g.updateMatrixWorld();
  }
}
const lente = new Lente(renderer, L, A); let nAm = 0; const v3 = new THREE.Vector3(), corA = new THREE.Color(0x9dbbe8), corB = new THREE.Color(0xf0e6da);
function luz(x, y) {
  if (DEGRAU === 1) return; const m = DEGRAU >= 3 ? 1 : 0, i = nAm++, u = frac(0.5 + i * 0.7548776662), v = frac(0.5 + i * 0.5698402910), c = [0, EM_PE ? mistura(1.2, 5, k3) : 1, 0], meia = mistura(EM_PE ? 6.5 : 6, EM_PE ? 9.5 : 11.5, k3);
  for (const l of [sol, ceu, chave, contra]) l.target.position.set(...c);
  const az = SOL_AZ + x * 0.02 * m, el = SOL_EL + y * 0.016 * m; sol.position.set(c[0] + Math.cos(az) * Math.cos(el) * 40, c[1] + Math.sin(el) * 40, c[2] + Math.sin(az) * Math.cos(el) * 40);
  const up = 0.1 + 0.9 * u, s = Math.sqrt(1 - up * up), a = v * T2; ceu.position.set(c[0] + Math.cos(a) * s * 40, c[1] + up * 40, c[2] + Math.sin(a) * s * 40); ceu.color.copy(corA).lerp(corB, 0.5 + 0.5 * Math.sin(a) * s);
  if (m) for (const l of [sol, ceu]) { const k = l.shadow.camera; if (k.right !== meia) { k.left = k.bottom = -meia; k.right = k.top = meia; k.updateProjectionMatrix(); } }
  chave.position.set(c[0] + P_CHAVE[0] + x * 2.2 * m, c[1] + P_CHAVE[1] + y * 2.2 * m, P_CHAVE[2]); contra.position.set(c[0] + P_CONTRA[0], c[1] + P_CONTRA[1], P_CONTRA[2]);
  lampadas.forEach((l, k) => { const { q, p, f } = l.userData, r = 0.035 * m; l.intensity = q.g.visible ? f * ligada(q.no) * (1 - prende(q.fora / 0.1)) : 0; if (!q.g.visible) { l.position.set(0, -50, 0); return; } v3.copy(p).applyMatrix4(q.g.matrixWorld); l.position.set(v3.x + r * (2 * frac(u + k * 0.31) - 1), v3.y + r * (2 * frac(v + k * 0.17) - 1), v3.z + r * (2 * frac(u * 3 + v + k * 0.23) - 1)); });
}
async function desenhar(t) {
  if (renderer.getContext().isContextLost()) throw new Error('a placa de vídeo reiniciou no meio: rode de novo'); // melhor parar do que entregar quadro preto
  nAm = 0;
  lente.quadro(cena, cam, { t, fps: FPS, poe, foco: () => foco, amostras: DEGRAU >= 2 ? AMOSTRAS : 1, abertura: DEGRAU >= 4 ? Q.abertura : 0, obturador: DEGRAU >= 5 ? 0.5 : 0, luz,
    fundo, exposicao: DEGRAU >= 6 ? H.exposicao : 0.5, cinema: DEGRAU >= 6, brilho: 0.16, vinheta: 0.4, grao: 0.018 });
}

// ---------- som: cada toque nasce no instante em que a peça encosta ----------
function som() {
  const taxa = 44100, n = Math.round(DUR * taxa), e = new Float32Array(n), d = new Float32Array(n); let s = 11; const rr = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 2147483648 - 1; };
  const toca = (t0, dur, f, g, pan = 0) => { const a = Math.floor(t0 * taxa); for (let i = 0; i < dur * taxa && a + i < n; i++) { if (a + i < 0) continue; const v = f(i / taxa) * g; e[a + i] += v * (1 - pan); d[a + i] += v * (1 + pan); } };
  const madeira = (t0, hz, g, pan, cauda = 1) => { let y = 0; toca(t0, 0.6 * cauda, (x) => { y += (rr() - y) * 0.16; const at = Math.min(1, x / 0.0015); return at * (Math.sin(T2 * hz * x * (1 + 0.2 * Math.exp(-x * 50))) * Math.exp(-x * 17 / cauda) + 0.55 * Math.sin(T2 * hz * 2.76 * x) * Math.exp(-x * 38) + 0.3 * Math.sin(T2 * hz * 5.4 * x) * Math.exp(-x * 70) + 1.6 * y * Math.exp(-x * 60)); }, g, pan); };
  const tecido = (t0, dur, g, pan, claro = 0.3) => { let y = 0, z = 0; toca(t0 - 0.05, dur + 0.05, (x) => { const r = rr(); y += (r - y) * claro; z += (y - z) * 0.03; const env = Math.min(1, x / 0.05) * Math.exp(-Math.max(0, x - 0.05) * 5.5 / dur); return (y - z) * env * (0.75 + 0.25 * Math.sin(x * 55 + 3 * Math.sin(x * 23))); }, g, pan); toca(t0, 0.22, (x) => Math.sin(T2 * 74 * x * (1 + 0.3 * Math.exp(-x * 40))) * Math.exp(-x * 26) * Math.min(1, x / 0.004), g * 0.75, pan); };
  const metal = (t0, hz, g, pan) => { toca(t0, 0.7, (x) => (Math.sin(T2 * hz * x) * Math.exp(-x * 9) + 0.6 * Math.sin(T2 * hz * 2.32 * x) * Math.exp(-x * 13) + 0.35 * Math.sin(T2 * hz * 4.25 * x) * Math.exp(-x * 24)) * Math.min(1, x / 0.001), g * 0.4, pan); madeira(t0, hz * 0.22, g * 0.6, pan, 0.6); };
  const ar = (t0, dur, g, pan) => { let y = 0, z = 0; toca(t0, dur, (x) => { const u = x / dur; y += (rr() - y) * (0.03 + 0.1 * u); z += (y - z) * 0.4; return z * Math.sin(Math.PI * Math.min(1, u)) ** 1.5; }, g, pan); };
  const clique = (t0, g, pan) => toca(t0, 0.07, (x) => (Math.sin(T2 * 1650 * x) * Math.exp(-x * 110) + 0.7 * Math.sin(T2 * 2900 * x) * Math.exp(-x * 170) + rr() * Math.exp(-x * 420)), g, pan);
  const esc = [146.8, 164.8, 196, 220, 246.9];
  for (const q of pecas) { const t0 = pouso(q), pan = prende(q.x / 3, -0.55, 0.55), hz = esc[(q.i * 3) % 5] / (0.55 + 0.45 * q.peso);
    if (q.modo === 'tapete') { madeira(t0, 98, 0.12, pan, 0.6); tecido(t0 + 0.06, 0.6, 0.42, pan, 0.22); } else if (q.som === 'tecido') tecido(t0, 0.42, 0.5 * Math.min(1.1, 0.5 + q.peso * 0.5), pan); else if (q.som === 'papel') tecido(t0, 0.16, 0.22, pan, 0.6); else if (q.som === 'metal') metal(t0, hz * 3, 0.2, pan); else madeira(t0, hz, 0.24 + 0.1 * q.peso, pan, 0.8 + q.peso * 0.3);
    if (H.quartos[q.jeito].sai) ar(saida(q), H.dura_sai * 1.1, 0.12, pan); }
  for (const t0 of H.plaquinha) { clique(t0 + 0.03, 0.09, -0.3); clique(t0 + H.dura_vira, 0.17, -0.3); }
  // os quartos correm sobre a mesa: o volume segue a velocidade
  for (const i of [0, 1]) { let y = 0, z = 0; const J = EM_PE ? 1 : 0; toca(H.abre[0], H.chega[i] - H.abre[0], (x) => { const t = H.abre[0] + x, v = Math.abs(lugarDoQuarto(i, t + 0.01)[J] - lugarDoQuarto(i, t - 0.01)[J]) / 0.02; y += (rr() - y) * 0.05; z += (y - z) * 0.25; return z * v / 16; }, 0.8, i ? -0.1 : -0.4); madeira(H.chega[i] - 0.1, i ? 82 : 73, 0.42, i ? 0 : -0.35, 1.5); }
  H.conta.forEach((t0, i) => { const hz = [293.7, 370, 440][i]; clique(t0 + 0.26, 0.12, (i - 1) * 0.4); toca(t0 + 0.26, 0.42, (x) => (Math.sin(T2 * hz * x) + 0.4 * Math.sin(T2 * hz * 3.9 * x) * Math.exp(-x * 20)) * Math.exp(-x * 9) * Math.min(1, x / 0.002), 0.13, (i - 1) * 0.4); });
  for (const [t0, hz, dur, g] of H.notas) toca(t0, dur, (x) => { const env = Math.min(1, x / 0.9) * Math.min(1, (dur - x) / 1.1); return env * (1 + 0.1 * Math.sin(x * 2.2 + hz)) * (Math.sin(x * T2 * hz) + 0.5 * Math.sin(x * T2 * hz * 1.004) + 0.3 * Math.sin(x * T2 * hz * 2.002) + 0.08 * Math.sin(x * T2 * hz * 3)); }, g * H.fundo_volume, 0);
  let pico = 0; for (let i = 0; i < n; i++) { e[i] = Math.tanh(e[i] * 1.8); d[i] = Math.tanh(d[i] * 1.8); pico = Math.max(pico, Math.abs(e[i]), Math.abs(d[i])); }
  const g = 0.82 / pico, fim = 0.35 * taxa; for (let i = 0; i < n; i++) { const c = Math.min(1, (n - i) / fim) * Math.min(1, i / 2000); e[i] *= g * c; d[i] *= g * c; } return { esq: e, dir: d, taxa };
}
export const FILME = { largura: L, altura: A, fps: FPS, duracao: DUR, tela, desenhar, som };
if (!P.get('render')) FILME.anda = () => { const t0 = performance.now(), passo = () => { desenhar(((performance.now() - t0) / 1000) % DUR); requestAnimationFrame(passo); }; passo(); };
