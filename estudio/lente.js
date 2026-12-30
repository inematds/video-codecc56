// lente.js — a "câmera de cinema" do kit.
// Um quadro bonito não é UM desenho: é a média de muitos desenhos quase iguais.
// Cada amostra muda um pouquinho de quatro coisas ao mesmo tempo:
//   1. o lugar do pixel   → serrilhado some
//   2. o lugar da lente   → fundo desfocado de verdade (profundidade de campo)
//   3. o instante         → rastro de movimento (obturador)
//   4. o lugar da luz     → sombra com borda macia
// Tudo é calculado a partir de t: o mesmo segundo dá sempre a mesma amostra.
import * as THREE from '../vendor/three/three.module.js';

const halton = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };

const VERT = 'varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
const tela2d = (frag, uniforms, extra = {}) => new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: frag, uniforms, depthTest: false, depthWrite: false, ...extra });

export class Lente {
  constructor(renderer, largura, altura) {
    this.r = renderer; this.l = largura; this.a = altura;
    const op = { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter };
    this.amostra = new THREE.WebGLRenderTarget(largura, altura, { ...op, samples: 0 });
    this.soma = new THREE.WebGLRenderTarget(largura, altura, { ...op, type: THREE.FloatType, depthBuffer: false });
    this.b1 = new THREE.WebGLRenderTarget(largura >> 2, altura >> 2, { ...op, depthBuffer: false });
    this.b2 = new THREE.WebGLRenderTarget(largura >> 2, altura >> 2, { ...op, depthBuffer: false });
    this.cena = new THREE.Scene();
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.quad.frustumCulled = false; this.cena.add(this.quad);
    this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.mSoma = tela2d('uniform sampler2D m; uniform float p; varying vec2 u; void main(){ gl_FragColor = vec4(min(texture2D(m,u).rgb, vec3(40.0)) * p, p); }',
      { m: { value: null }, p: { value: 1 } }, { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendEquation: THREE.AddEquation, transparent: true });
    this.mClaro = tela2d('uniform sampler2D m; varying vec2 u; void main(){ vec3 c = texture2D(m,u).rgb; float l = max(c.r,max(c.g,c.b)); gl_FragColor = vec4(c * smoothstep(1.0, 3.0, l), 1.0); }', { m: { value: null } });
    this.mBorra = tela2d(`uniform sampler2D m; uniform vec2 d; varying vec2 u;
      void main(){ vec3 s = vec3(0.0); float w = 0.0; for(int i=-12;i<=12;i++){ float k = exp(-float(i*i)/50.0); s += texture2D(m, u + d*float(i)).rgb*k; w += k; } gl_FragColor = vec4(s/w,1.0); }`,
      { m: { value: null }, d: { value: new THREE.Vector2() } });
    // revelação: brilho, cor de cinema (AgX simplificado), vinheta, grão
    this.mFinal = tela2d(`
      uniform sampler2D m, b; uniform float exposicao, brilho, vinheta, grao, semente, cinema; varying vec2 u;
      float h(vec2 p){ vec3 q = fract(vec3(gl_FragCoord.xyx + semente*vec3(17.13,31.71,17.13))*0.1031); q += dot(q, q.yzx+33.33); return fract((q.x+q.y)*q.z); }  // sorteio por pixel, sem trama em fundo liso
      vec3 agx(vec3 v){
        mat3 a = mat3(0.842479062253094,0.0423282422610123,0.0423756549057051, 0.0784335999999992,0.878468636469772,0.0784336, 0.0792237451477643,0.0791661274605434,0.879142973793104);
        v = a*v; v = clamp(log2(max(v,1e-10)), -12.47393, 4.026069); v = (v + 12.47393)/16.5;
        vec3 x2=v*v, x4=x2*x2;
        v = 15.5*x4*x2 - 40.14*x4*v + 31.96*x4 - 6.868*x2*v + 0.4298*x2 + 0.1191*v - 0.00232;
        float l = dot(v, vec3(0.2126,0.7152,0.0722)); v = pow(max(v,0.0), vec3(1.38)); v = l + 1.5*(v-l);  // contraste e saturação
        mat3 o = mat3(1.19687900512017,-0.0528968517574562,-0.0529716355144438, -0.0980208811401368,1.15190312990417,-0.0980434501171241, -0.0990297440797205,-0.0989611768448433,1.15107367264116);
        return clamp(o*v, 0.0, 1.0);
      }
      void main(){
        vec3 c = texture2D(m,u).rgb * exposicao;
        if (cinema < 0.5) { c = clamp(c,0.0,1.0); gl_FragColor = vec4(pow(c, vec3(1.0/2.2)),1.0); return; }
        c += texture2D(b,u).rgb * brilho * exposicao;
        vec2 q = u-0.5; c *= 1.0 - vinheta*smoothstep(0.15,0.75,length(q));
        c = agx(c);
        c = mix(c, c*vec3(0.94,0.99,1.08), (1.0-smoothstep(0.0,0.35,dot(c,vec3(0.333))))*0.8);  // sombra fria, luz quente
        c += (h(u*vec2(1920.0,1080.0)+semente)-0.5)*grao;
        gl_FragColor = vec4(c,1.0);
      }`, { m: { value: null }, b: { value: null }, exposicao: { value: 1 }, brilho: { value: 0 }, vinheta: { value: 0 }, grao: { value: 0 }, semente: { value: 0 }, cinema: { value: 1 } });
  }

  passa(mat, alvo) { this.quad.material = mat; this.r.setRenderTarget(alvo); this.r.render(this.cena, this.cam); }

  // o: { t, fps, amostras, abertura, foco(t)→distância, obturador (0 a 1), poe(t) move a cena, luz(dx,dy), exposicao, brilho, vinheta, grao, cinema }
  quadro(cena, camera, o) {
    const { r } = this; const N = o.amostras; r.autoClear = false;
    r.setRenderTarget(this.soma); r.setClearColor(0x000000, 0); r.clear();
    const dir = new THREE.Vector3(), lado = new THREE.Vector3(), cima = new THREE.Vector3(), alvo = new THREE.Vector3();
    for (let i = 0; i < N; i++) {
      const j = i + 1;
      const dt = o.obturador ? ((i + 0.5) / N - 0.5) * o.obturador / o.fps : 0;
      o.poe(o.t + dt);
      camera.updateMatrixWorld();
      // pixel
      camera.setViewOffset(this.l, this.a, N > 1 ? halton(j, 2) - 0.5 : 0, N > 1 ? halton(j, 3) - 0.5 : 0, this.l, this.a);
      // lente: anda num disco e continua mirando o ponto de foco
      if (o.abertura) {
        const ra = Math.sqrt(halton(j, 5)) * o.abertura, an = halton(j, 7) * Math.PI * 2;
        const f = o.foco(o.t + dt);
        camera.getWorldDirection(dir); lado.setFromMatrixColumn(camera.matrixWorld, 0); cima.setFromMatrixColumn(camera.matrixWorld, 1);
        alvo.copy(camera.position).addScaledVector(dir, f);
        camera.position.addScaledVector(lado, Math.cos(an) * ra).addScaledVector(cima, Math.sin(an) * ra);
        camera.up.copy(cima); camera.lookAt(alvo); camera.up.set(0, 1, 0);
        camera.updateMatrixWorld();
      }
      if (o.luz) o.luz(N > 1 ? halton(j, 11) * 2 - 1 : 0, N > 1 ? halton(j, 13) * 2 - 1 : 0);
      r.setRenderTarget(this.amostra); r.setClearColor(o.fundo ?? 0x000000, 1); r.clear();
      r.render(cena, camera);
      this.mSoma.uniforms.m.value = this.amostra.texture; this.mSoma.uniforms.p.value = 1 / N;
      this.passa(this.mSoma, this.soma);
    }
    camera.clearViewOffset();
    if (o.cinema && o.brilho) {
      this.mClaro.uniforms.m.value = this.soma.texture; this.passa(this.mClaro, this.b1);
      for (let k = 1; k <= 3; k++) {
        this.mBorra.uniforms.m.value = this.b1.texture; this.mBorra.uniforms.d.value.set(k * 1.3 / this.b1.width, 0); this.passa(this.mBorra, this.b2);
        this.mBorra.uniforms.m.value = this.b2.texture; this.mBorra.uniforms.d.value.set(0, k * 1.3 / this.b1.height); this.passa(this.mBorra, this.b1);
      }
    }
    const f = this.mFinal.uniforms;
    f.m.value = this.soma.texture; f.b.value = this.b1.texture; f.exposicao.value = o.exposicao ?? 1; f.brilho.value = o.brilho ?? 0;
    f.vinheta.value = o.vinheta ?? 0; f.grao.value = o.grao ?? 0; f.semente.value = Math.round(o.t * o.fps) % 97; f.cinema.value = o.cinema ? 1 : 0;
    this.passa(this.mFinal, null);
  }
}

// Luz de estúdio: caixas de luz claras num quarto escuro. É o que faz metal parecer metal.
// caixas: [{ cor, forca, pos:[x,y,z], tam:[l,a] }]
export function estudioDeLuz(renderer, caixas, ambiente = 0x050608) {
  const c = new THREE.Scene(); c.background = new THREE.Color(ambiente);
  for (const k of caixas) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(k.tam[0], k.tam[1]), new THREE.MeshBasicMaterial({ color: new THREE.Color(k.cor).multiplyScalar(k.forca), side: THREE.DoubleSide }));
    m.position.set(...k.pos); m.lookAt(0, 0, 0); c.add(m);
  }
  const g = new THREE.PMREMGenerator(renderer); const e = g.fromScene(c, 0.012, 0.1, 200); g.dispose();
  return e.texture;
}
