# Playbook: da pasta vazia ao primeiro vídeo em código

**[Voltar ao README](README.md)** · Para deixar a cena bonita, siga depois o [MANUAL](MANUAL.md): aqui você constrói; lá você dirige.

## 1. O que você vai construir

Um filme de 4 segundos, com imagem e som feitos só com código, já conferido. Ele roda no seu computador quando você manda. Não há serviço ligado nem agendamento.

```text
historia.json ──► motor.js ──► render.mjs ──► MP4 ──► conferir.py ──► APROVADO
 (tempo e luz)    (a cena)    (cada quadro)         (preto, parada,
                      ▲                              branco, som)
                  lente.js (64 desenhos viram 1 quadro)
```

## 2. Antes de começar

| Item | O que usar |
|---|---|
| Programas | Node 22 ou mais novo, Chrome ou Chromium, ffmpeg, Python 3 e git |
| Custo | o kit é grátis; a conversa com a IA gasta o limite da sua assinatura do Claude ou do ChatGPT |
| Testado em | Linux, chip NVIDIA GB10, Node 24, em 30/12/2026. Mac e Windows: ainda não |

Se o Chrome não estiver no lugar de sempre, informe onde ele está: `export CHROME_PATH=/caminho/do/chrome`.

## 3. A árvore final

```text
video-codecc56/
├── estudio/lente.js          câmera de cinema: desfoque, rastro, sombra e revelação
├── estudio/render.mjs        desenha quadro por quadro e monta o MP4
├── estudio/conferir.py       aprova ou reprova o vídeo pronto
├── vendor/three/             biblioteca 3D, já incluída
├── filmes/relogio, casa      os dois exemplos do kit
└── filmes/anel/              o que você vai criar aqui
    ├── index.html            a página que o renderizador abre
    ├── historia.json         duração, luz e notas
    └── motor.js              a cena, o movimento e o som
```

## 4. Passos

### Passo 1 · Pegar o estúdio

⚙️ Baixe o kit e confira os programas.

```bash
git clone https://github.com/inematds/video-codecc56.git
cd video-codecc56
node --version && ffmpeg -version | head -1 && python3 --version
```

**Confira:** `node estudio/render.mjs --ajuda` → mostra a lista de opções.

### Passo 2 · Provar que a máquina desenha

⚙️ Três quadros pequenos do relógio do kit.

```bash
node estudio/render.mjs filmes/relogio --gpu --quadros 1,6,11 --largura 1280 --altura 720 --amostras 8 --saida saida/teste
```

Sem placa de vídeo, tire o `--gpu`.

**Confira:** `ls saida/teste/quadros` → três arquivos PNG. Abra um: tem de aparecer o relógio.

### Passo 3 · Criar a pasta do filme

🤖 Peça à IA:

```text
Crie a pasta filmes/anel com os arquivos index.html e historia.json exatamente como estão no Passo 3 do PLAYBOOK.md.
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

**Confira:** `python3 -m json.tool filmes/anel/historia.json` → repete o conteúdo, sem erro.

### Passo 4 · Escrever a cena

🤖 Peça à IA:

```text
Crie filmes/anel/motor.js como está no Passo 4 do PLAYBOOK.md. Tudo sai de desenhar(t). Depois rode os três quadros do Passo 5, abra as imagens e me diga o que está errado.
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
r.toneMapping = THREE.NoToneMapping; r.outputColorSpace = THREE.LinearSRGBColorSpace; // quem revela é a lente
r.shadowMap.enabled = true;

// cena: um anel de ouro em pé sobre um piso escuro
const cena = new THREE.Scene();
const ouro = new THREE.MeshPhysicalMaterial({ color: 0xffb640, metalness: 1, roughness: 0.22 });
const anel = new THREE.Mesh(new THREE.TorusGeometry(1.2, 0.2, 48, 160), ouro);
anel.position.y = 1.4; anel.castShadow = true;
const pedra = new THREE.Mesh(new THREE.OctahedronGeometry(0.34), new THREE.MeshPhysicalMaterial({ color: 0x2f7bff, roughness: 0.05, metalness: 0.2, clearcoat: 1 }));
pedra.position.y = 1.55; pedra.castShadow = true; anel.add(pedra);
const piso = new THREE.Mesh(new THREE.CircleGeometry(30, 64), new THREE.MeshStandardMaterial({ color: 0x2a2d38, roughness: 0.5 }));
piso.rotation.x = -Math.PI / 2; piso.receiveShadow = true; cena.add(anel, piso);

// luz: quarto escuro com caixas claras, para o metal ter o que refletir
cena.environment = estudioDeLuz(r, [
  { cor: 0xffdfb0, forca: 7, pos: [-8, 7, 5], tam: [10, 6] },
  { cor: 0x7fb2ff, forca: 6, pos: [9, 4, -4], tam: [3, 9] },
  { cor: 0xffffff, forca: 5, pos: [0, 11, 0], tam: [14, 3] }]);
const chave = new THREE.SpotLight(0xffe2b8, 2.6, 40, 0.5, 0.8, 0); chave.castShadow = true;
chave.shadow.mapSize.set(2048, 2048); chave.shadow.bias = -0.0005; cena.add(chave, chave.target);

// movimento: tudo sai de t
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

// som: a nota sobe e desce com a mesma velocidade do giro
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

**Confira:** `node --check --input-type=module < filmes/anel/motor.js` → não escreve nada.

### Passo 5 · Aprovar três quadros

⚙️ Desenhe começo, meio e fim em tamanho pequeno.

```bash
node estudio/render.mjs filmes/anel --gpu --quadros 0,2,3.9 --largura 1280 --altura 720 --amostras 8 --saida saida/anel-rascunho
```

Sem placa de vídeo, tire o `--gpu` aqui também.

🧠 Abra os três. O anel cabe inteiro? A pedra aparece? Se não, corrija a câmera antes de falar de luz.

**Confira:** `ls saida/anel-rascunho/quadros` → três arquivos PNG.

### Passo 6 · Desenhar o filme

⚙️ Agora em tamanho cheio e com som.

```bash
node estudio/render.mjs filmes/anel --gpu
```

Sem placa de vídeo, tire o `--gpu` aqui também.

**Confira:** `ls saida/anel/anel.mp4` → o arquivo existe.

### Passo 7 · Conferir

⚙️ O conferidor procura quadro preto, imagem parada, branco estourado e som fora do volume.

```bash
python3 estudio/conferir.py saida/anel/anel.mp4 --folha saida/anel/folha.jpg
```

**Confira:** a última linha → `APROVADO`. Aviso não reprova: leia e decida. 🧠 Depois abra a `folha.jpg` e assista no celular.

### Passo 8 · Dar cara de cinema

🤖 Troque o anel pelo seu assunto com o pedido da [seção 4 do MANUAL](MANUAL.md#4-o-pedido-completo-para-copiar) e suba os seis degraus, um por rodada.

**Confira:** a cada degrau, rode os passos 5 a 7 outra vez.

## 5. Agendamento

Não há. Nada fica rodando depois do render. Cada pasta de `saida/` guarda um `medida.json` com o tempo gasto. Para parar no meio, use Ctrl+C.

## 6. Quando der errado

| Sinal | Causa | O que fazer |
|---|---|---|
| não acha o navegador | Chrome fora do lugar padrão | `export CHROME_PATH=/caminho/do/chrome` |
| fica muito lento | sem placa de vídeo | tire o `--gpu`, use `--amostras 8` no rascunho e deixe o final por último |
| rastro parece leque de linhas | poucos desenhos por quadro | suba `amostras` para 64 |
| peça pequena some | está enterrada em outra | faça um quadro de perto de cada peça |
| branco estourado | luz forte em metal claro | baixe a luz e suba a exposição |

A lista completa do que já erramos está na [seção 9 do MANUAL](MANUAL.md#9-erros-que-cometemos).

## 7. Próximos passos

- **Em pé:** acrescente `--largura 1080 --altura 1920 --saida saida/anel-em-pe` e confira o enquadramento desde o rascunho.
- **Outro assunto:** as oito receitas da [seção 7 do MANUAL](MANUAL.md#7-oito-receitas-de-cena).
- **Página, painel ou vitrine:** use os [pedidos prontos](PEDIDOS.md).
