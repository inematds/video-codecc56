# Playbook: de la carpeta vacía al primer video hecho con código

**[Volver al README](README.es.md)** · Para que la escena se vea bonita, sigue después el [MANUAL](MANUAL.md): aquí construyes; allí diriges. Los documentos MANUAL.md y PEDIDOS.md están en portugués.

## 1. Lo que vas a construir

Una película de 4 segundos, con imagen y sonido hechos solo con código, ya revisada. Se ejecuta en tu computadora cuando tú lo ordenas. No hay ningún servicio encendido ni tareas programadas.

```text
historia.json ──► motor.js ──► render.mjs ──► MP4 ──► conferir.py ──► APROVADO
 (tiempo y luz)  (la escena)   (cada cuadro)         (negro, quieta,
                      ▲                              blanco, sonido)
                  lente.js (64 dibujos se vuelven 1 cuadro)
```

## 2. Antes de empezar

| Elemento | Qué usar |
|---|---|
| Programas | Node 22 o más reciente, Chrome o Chromium, ffmpeg, Python 3 y git |
| Costo | el kit es gratis; la conversación con la IA consume el límite de tu suscripción de Claude o de ChatGPT |
| Probado en | Linux, chip NVIDIA GB10, Node 24, el 30/12/2026. Mac y Windows: todavía no |

Si Chrome no está en el lugar habitual, indica dónde está: `export CHROME_PATH=/caminho/do/chrome`.

## 3. El árbol final

```text
video-codecc56/
├── estudio/lente.js          cámara de cine: desenfoque, estela, sombra y revelado
├── estudio/render.mjs        dibuja cuadro por cuadro y arma el MP4
├── estudio/conferir.py       aprueba o rechaza el video terminado
├── vendor/three/             biblioteca 3D, ya incluida
├── filmes/relogio, casa      los dos ejemplos del kit
└── filmes/anel/              lo que vas a crear aquí
    ├── index.html            la página que abre el renderizador
    ├── historia.json         duración, luz y notas
    └── motor.js              la escena, el movimiento y el sonido
```

## 4. Pasos

### Paso 1 · Conseguir el estudio

⚙️ Descarga el kit y revisa los programas.

```bash
git clone https://github.com/inematds/video-codecc56.git
cd video-codecc56
node --version && ffmpeg -version | head -1 && python3 --version
```

**Comprueba:** `node estudio/render.mjs --ajuda` → muestra la lista de opciones.

### Paso 2 · Probar que la máquina dibuja

⚙️ Tres cuadros pequeños del reloj del kit.

```bash
node estudio/render.mjs filmes/relogio --gpu --quadros 1,6,11 --largura 1280 --altura 720 --amostras 8 --saida saida/teste
```

Si no tienes tarjeta gráfica, quita el `--gpu`.

**Comprueba:** `ls saida/teste/quadros` → tres archivos PNG. Abre uno: tiene que aparecer el reloj.

### Paso 3 · Crear la carpeta de la película

🤖 Pídele a la IA:

```text
Crea la carpeta filmes/anel con los archivos index.html e historia.json exactamente como están en el Paso 3 de PLAYBOOK.es.md.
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

**Comprueba:** `python3 -m json.tool filmes/anel/historia.json` → repite el contenido, sin errores.

### Paso 4 · Escribir la escena

🤖 Pídele a la IA:

```text
Crea filmes/anel/motor.js como está en el Paso 4 de PLAYBOOK.es.md. Todo sale de desenhar(t). Después genera los tres cuadros del Paso 5, abre las imágenes y dime qué está mal.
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
r.toneMapping = THREE.NoToneMapping; r.outputColorSpace = THREE.LinearSRGBColorSpace; // quien revela es la lente
r.shadowMap.enabled = true;

// escena: un anillo de oro de pie sobre un piso oscuro
const cena = new THREE.Scene();
const ouro = new THREE.MeshPhysicalMaterial({ color: 0xffb640, metalness: 1, roughness: 0.22 });
const anel = new THREE.Mesh(new THREE.TorusGeometry(1.2, 0.2, 48, 160), ouro);
anel.position.y = 1.4; anel.castShadow = true;
const pedra = new THREE.Mesh(new THREE.OctahedronGeometry(0.34), new THREE.MeshPhysicalMaterial({ color: 0x2f7bff, roughness: 0.05, metalness: 0.2, clearcoat: 1 }));
pedra.position.y = 1.55; pedra.castShadow = true; anel.add(pedra);
const piso = new THREE.Mesh(new THREE.CircleGeometry(30, 64), new THREE.MeshStandardMaterial({ color: 0x2a2d38, roughness: 0.5 }));
piso.rotation.x = -Math.PI / 2; piso.receiveShadow = true; cena.add(anel, piso);

// luz: cuarto oscuro con cajas claras, para que el metal tenga qué reflejar
cena.environment = estudioDeLuz(r, [
  { cor: 0xffdfb0, forca: 7, pos: [-8, 7, 5], tam: [10, 6] },
  { cor: 0x7fb2ff, forca: 6, pos: [9, 4, -4], tam: [3, 9] },
  { cor: 0xffffff, forca: 5, pos: [0, 11, 0], tam: [14, 3] }]);
const chave = new THREE.SpotLight(0xffe2b8, 2.6, 40, 0.5, 0.8, 0); chave.castShadow = true;
chave.shadow.mapSize.set(2048, 2048); chave.shadow.bias = -0.0005; cena.add(chave, chave.target);

// movimiento: todo sale de t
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

// sonido: la nota sube y baja con la misma velocidad del giro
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

**Comprueba:** `node --check --input-type=module < filmes/anel/motor.js` → no escribe nada.

### Paso 5 · Aprobar tres cuadros

⚙️ Dibuja el comienzo, la mitad y el final en tamaño pequeño.

```bash
node estudio/render.mjs filmes/anel --gpu --quadros 0,2,3.9 --largura 1280 --altura 720 --amostras 8 --saida saida/anel-rascunho
```

Sin tarjeta de video, quita `--gpu` aquí también.

🧠 Abre los tres. ¿El anillo cabe entero? ¿Se ve la piedra? Si no, corrige la cámara antes de hablar de luz.

**Comprueba:** `ls saida/anel-rascunho/quadros` → tres archivos PNG.

### Paso 6 · Dibujar la película

⚙️ Ahora en tamaño completo y con sonido.

```bash
node estudio/render.mjs filmes/anel --gpu
```

Sin tarjeta de video, quita `--gpu` aquí también.

**Comprueba:** `ls saida/anel/anel.mp4` → el archivo existe.

### Paso 7 · Revisar

⚙️ El revisor busca cuadros negros, imagen detenida, blancos quemados y sonido fuera de volumen.

```bash
python3 estudio/conferir.py saida/anel/anel.mp4 --folha saida/anel/folha.jpg
```

**Comprueba:** la última línea → `APROVADO`. Un aviso no rechaza el video: léelo y decide. 🧠 Después abre la `folha.jpg` y mira el video en el celular.

### Paso 8 · Darle aspecto de cine

🤖 Cambia el anillo por tu tema con el pedido de la [sección 4 del MANUAL](MANUAL.md#4-o-pedido-completo-para-copiar) y sube los seis escalones, uno por ronda.

**Comprueba:** en cada escalón, ejecuta otra vez los pasos 5 a 7.

## 5. Programación de tareas

No hay. Nada queda ejecutándose después del render. Cada carpeta de `saida/` guarda un `medida.json` con el tiempo empleado. Para detenerlo a la mitad, usa Ctrl+C.

## 6. Cuando algo salga mal

| Señal | Causa | Qué hacer |
|---|---|---|
| no encuentra el navegador | Chrome fuera del lugar predeterminado | `export CHROME_PATH=/caminho/do/chrome` |
| va muy lento | sin tarjeta gráfica | quita el `--gpu`, usa `--amostras 8` en el borrador y deja el final para lo último |
| la estela parece un abanico de líneas | pocos dibujos por cuadro | sube `amostras` a 64 |
| una pieza pequeña desaparece | está enterrada dentro de otra | haz un cuadro de cerca de cada pieza |
| blanco quemado | luz fuerte sobre metal claro | baja la luz y sube la exposición |

La lista completa de los errores que ya cometimos está en la [sección 9 del MANUAL](MANUAL.md#9-erros-que-cometemos).

## 7. Próximos pasos

- **En vertical:** agrega `--largura 1080 --altura 1920 --saida saida/anel-em-pe` y revisa el encuadre desde el borrador.
- **Otro tema:** las ocho recetas de la [sección 7 del MANUAL](MANUAL.md#7-oito-receitas-de-cena).
- **Página, panel o escaparate:** usa los [pedidos listos](PEDIDOS.md).
