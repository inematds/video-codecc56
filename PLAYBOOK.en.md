# Playbook: from an empty folder to your first video made with code

> **Note:** [MANUAL.md](MANUAL.md) and [PEDIDOS.md](PEDIDOS.md) are in Portuguese.

**[Back to the README](README.en.md)** · To make the scene look beautiful, follow the [MANUAL](MANUAL.md) afterwards: here you build; there you direct.

## 1. What you will build

A 4-second film, with picture and sound made entirely with code, already checked. It runs on your computer when you tell it to. There is no service running and no scheduling.

```text
historia.json ──► motor.js ──► render.mjs ──► MP4 ──► conferir.py ──► APROVADO
 (time and light) (the scene) (every frame)         (black, frozen,
                      ▲                              white, sound)
                  lente.js (64 drawings become 1 frame)
```

## 2. Before you start

| Item | What to use |
|---|---|
| Programs | Node 22 or newer, Chrome or Chromium, ffmpeg, Python 3 and git |
| Cost | the kit is free; chatting with the AI uses up your Claude or ChatGPT subscription limit |
| Tested on | Linux, NVIDIA GB10 chip, Node 24, on December 30, 2026. Mac and Windows: not yet |

If Chrome is not in its usual place, say where it is: `export CHROME_PATH=/caminho/do/chrome`.

## 3. The final tree

```text
video-codecc56/
├── estudio/lente.js          cinema camera: blur, motion trail, shadow and color development
├── estudio/render.mjs        draws frame by frame and assembles the MP4
├── estudio/conferir.py       passes or fails the finished video
├── vendor/three/             3D library, already included
├── filmes/relogio, casa      the kit's two examples
└── filmes/anel/              what you will create here
    ├── index.html            the page the renderer opens
    ├── historia.json         duration, light and notes
    └── motor.js              the scene, the motion and the sound
```

## 4. Steps

### Step 1 · Get the studio

⚙️ Download the kit and check the programs.

```bash
git clone https://github.com/inematds/video-codecc56.git
cd video-codecc56
node --version && ffmpeg -version | head -1 && python3 --version
```

**Check:** `node estudio/render.mjs --ajuda` → shows the list of options.

### Step 2 · Prove that the machine can draw

⚙️ Three small frames of the kit's clock.

```bash
node estudio/render.mjs filmes/relogio --gpu --quadros 1,6,11 --largura 1280 --altura 720 --amostras 8 --saida saida/teste
```

Without a graphics card, remove `--gpu`.

**Check:** `ls saida/teste/quadros` → three PNG files. Open one: the clock must appear.

### Step 3 · Create the film folder

🤖 Ask the AI:

```text
Create the folder filmes/anel with the files index.html and historia.json exactly as they are in Step 3 of PLAYBOOK.en.md.
```

`filmes/anel/index.html`

```html
<!doctype html><html lang="pt-br"><meta charset="utf-8"><title>O anel</title>
<style>html,body{margin:0;background:#0c0c10}canvas{display:block;margin:auto}</style>
<canvas id="tela"></canvas>
<script type="module">
window.FILME={pronto:null,tela:document.getElementById('tela')};
window.FILME.pronto=import('./motor.js').then(()=>window.FILME.pronto);
</script></html>
```

`filmes/anel/historia.json`

```json
{ "largura": 1920, "altura": 1080, "fps": 30, "duracao": 4, "amostras": 48, "exposicao": 2.6, "voltas": 1.5, "nota": 220 }
```

**Check:** `python3 -m json.tool filmes/anel/historia.json` → prints the content back, with no error.

### Step 4 · Write the scene

🤖 Ask the AI:

```text
Create filmes/anel/motor.js as it is in Step 4 of PLAYBOOK.en.md. Everything comes from desenhar(t). Then run the three frames from Step 5, open the images and tell me what is wrong.
```

`filmes/anel/motor.js`

```js
import * as THREE from '../../vendor/three/three.module.js';
import { Lente, estudioDeLuz } from '../../estudio/lente.js';

const P = new URLSearchParams(location.search);
const H = await (await fetch(P.get('historia') || 'historia.json')).json();
const L = Number(P.get('l')) || H.largura, A = Number(P.get('a')) || H.altura;
const amostras = Number(P.get('amostras')) || H.amostras;
const tela = document.getElementById('tela'); tela.width = L; tela.height = A;
const r = new THREE.WebGLRenderer({ canvas: tela, preserveDrawingBuffer: true });
r.setPixelRatio(1); r.setSize(L, A, false);
r.toneMapping = THREE.NoToneMapping; r.outputColorSpace = THREE.LinearSRGBColorSpace; // the lens does the color development
r.shadowMap.enabled = true;

// scene: a gold ring standing on a dark floor
const cena = new THREE.Scene();
const ouro = new THREE.MeshPhysicalMaterial({ color: 0xffb640, metalness: 1, roughness: 0.22 });
const anel = new THREE.Mesh(new THREE.TorusGeometry(1.2, 0.2, 48, 160), ouro);
anel.position.y = 1.4; anel.castShadow = true;
const pedra = new THREE.Mesh(new THREE.OctahedronGeometry(0.34), new THREE.MeshPhysicalMaterial({ color: 0x2f7bff, roughness: 0.05, metalness: 0.2, clearcoat: 1 }));
pedra.position.y = 1.55; pedra.castShadow = true; anel.add(pedra);
const piso = new THREE.Mesh(new THREE.CircleGeometry(30, 64), new THREE.MeshStandardMaterial({ color: 0x2a2d38, roughness: 0.5 }));
piso.rotation.x = -Math.PI / 2; piso.receiveShadow = true; cena.add(anel, piso);

// light: dark room with bright boxes, so the metal has something to reflect
cena.environment = estudioDeLuz(r, [
  { cor: 0xffdfb0, forca: 7, pos: [-8, 7, 5], tam: [10, 6] },
  { cor: 0x7fb2ff, forca: 6, pos: [9, 4, -4], tam: [3, 9] },
  { cor: 0xffffff, forca: 5, pos: [0, 11, 0], tam: [14, 3] }]);
const chave = new THREE.SpotLight(0xffe2b8, 2.6, 40, 0.5, 0.8, 0); chave.castShadow = true;
chave.shadow.mapSize.set(2048, 2048); chave.shadow.bias = -0.0005; cena.add(chave, chave.target);

// motion: everything comes from t
const cam = new THREE.PerspectiveCamera(A > L ? 46 : 30, L / A, 0.1, 100);
const suave = (x) => x * x * (3 - 2 * x), alvo = new THREE.Vector3(0, 1.65, 0);
function poe(t) {
  const k = suave(Math.min(1, Math.max(0, t / H.duracao)));
  anel.rotation.y = k * H.voltas * Math.PI * 2;
  cam.position.set(4.6 - 3.4 * k, 2.6 + 0.9 * k, 8.4 - 0.9 * k); cam.up.set(0, 1, 0); cam.lookAt(alvo);
}
const lente = new Lente(r, L, A);
async function desenhar(t) {
  lente.quadro(cena, cam, { t, fps: H.fps, poe, amostras, abertura: 0.09, obturador: 0.5,
    foco: () => cam.position.distanceTo(alvo) - 0.8, fundo: 0x05060a,
    luz: (x, y) => { chave.position.set(-4 + x * 0.6, 8, 4 + y * 0.6); chave.updateMatrixWorld(); chave.target.updateMatrixWorld(); },
    exposicao: H.exposicao, cinema: true, brilho: 0.2, vinheta: 0.5, grao: 0.02 });
}

// sound: the note rises and falls with the same speed as the spin
function som() {
  const taxa = 44100, n = Math.round(H.duracao * taxa), esq = new Float32Array(n), dir = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / taxa, x = t / H.duracao, giro = 4 * x * (1 - x), env = Math.min(1, t / 0.3, (H.duracao - t) / 0.8);
    const v = env * 0.6 * (0.32 * Math.sin(6.2832 * H.nota * t) + giro * 0.25 * Math.sin(6.2832 * H.nota * 1.5 * t) + giro * 0.12 * Math.sin(6.2832 * H.nota * 3 * t));
    const lado = 0.3 * Math.sin(6.2832 * H.voltas * suave(x)); esq[i] = v * (1 - lado); dir[i] = v * (1 + lado);
  }
  return { taxa, esq, dir };
}
window.FILME = { largura: L, altura: A, fps: H.fps, duracao: H.duracao, tela, pronto: Promise.resolve(true), desenhar, som };
```

**Check:** `node --check --input-type=module < filmes/anel/motor.js` → prints nothing.

### Step 5 · Approve three frames

⚙️ Draw the beginning, middle and end at a small size.

```bash
node estudio/render.mjs filmes/anel --gpu --quadros 0,2,3.9 --largura 1280 --altura 720 --amostras 8 --saida saida/anel-rascunho
```

Without a graphics card, remove `--gpu` here too.

🧠 Open all three. Does the whole ring fit? Does the gem show? If not, fix the camera before talking about light.

**Check:** `ls saida/anel-rascunho/quadros` → three PNG files.

### Step 6 · Draw the film

⚙️ Now at full size and with sound.

```bash
node estudio/render.mjs filmes/anel --gpu
```

Without a graphics card, remove `--gpu` here too.

**Check:** `ls saida/anel/anel.mp4` → the file exists.

### Step 7 · Verify

⚙️ The checker looks for black frames, frozen image, blown-out whites and sound at the wrong volume.

```bash
python3 estudio/conferir.py saida/anel/anel.mp4 --folha saida/anel/folha.jpg
```

**Check:** the last line → `APROVADO`. A warning does not fail the video: read it and decide. 🧠 Then open `folha.jpg` and watch the video on your phone.

### Step 8 · Give it a cinematic look

🤖 Replace the ring with your own subject using the request in [section 4 of the MANUAL](MANUAL.md#4-o-pedido-completo-para-copiar) and climb the six levels, one per round.

**Check:** at each level, run steps 5 to 7 again.

## 5. Scheduling

There is none. Nothing keeps running after the render. Each `saida/` folder keeps a `medida.json` with the time spent. To stop partway through, use Ctrl+C.

## 6. When something goes wrong

| Symptom | Cause | What to do |
|---|---|---|
| it can't find the browser | Chrome is not in the default location | `export CHROME_PATH=/caminho/do/chrome` |
| it is very slow | no graphics card | remove `--gpu`, use `--amostras 8` for drafts and leave the final render for last |
| the motion trail looks like a fan of lines | too few drawings per frame | raise `amostras` to 64 |
| a small piece disappears | it is buried inside another one | render a close-up frame of each piece |
| blown-out whites | strong light on light-colored metal | lower the light and raise the exposure |

The full list of mistakes we have made is in [section 9 of the MANUAL](MANUAL.md#9-erros-que-cometemos).

## 7. Next steps

- **Vertical:** add `--largura 1080 --altura 1920 --saida saida/anel-em-pe` and check the framing from the draft stage.
- **Another subject:** the eight recipes in [section 7 of the MANUAL](MANUAL.md#7-oito-receitas-de-cena).
- **Web page, dashboard or showcase:** use the [ready-made requests](PEDIDOS.md).
