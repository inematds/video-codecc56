# 🎬 Cinema em Código

[![Cinema em Código](guia/assets/banner.jpg)](https://inematds.github.io/video-codecc56/guia/)

**🇧🇷 [Português](README.md) · 🇺🇸 [English](README.en.md) · 🇪🇸 [Español](README.es.md)**

## O que é

**Cinema em Código** é um kit grátis para quem viu os vídeos feitos com o Claude Opus 5.6 e quer fazer o seu. Ele traz 21 ideias que já saíram do papel, com a fonte de cada uma, dez pedidos prontos para copiar e um manual que leva um vídeo feito em código do "parece brinquedo" até a cara de cinema. Não usa câmera, foto nem gerador de vídeo por IA: a IA escreve o código e o seu computador desenha cada quadro. Você precisa do Claude Code ou do Codex.

## 📖 Guia de uso

Veja a escada dos seis degraus, os cinco caminhos e as ideias com a fonte: **https://inematds.github.io/video-codecc56/guia/**

## Peça para a sua IA

Abra o Claude Code ou o Codex numa pasta sua e cole:

```text
Quero criar algo com o kit https://github.com/inematds/video-codecc56.
Leia o README, o IDEIAS.md e o MANUAL.md e me explique em linguagem simples o que dá para fazer e o que o kit não promete.
Depois me pergunte, uma coisa por vez: o que eu quero criar, que material eu já tenho e para quem é.
Se for vídeo, siga o MANUAL.md: me mostre três quadros (começo, meio e fim) e espere o meu sim antes de subir a qualidade.
```

**Onde baixar?** Não há instalador. É uma pasta de arquivos: **https://github.com/inematds/video-codecc56**

## Quanto custa

O guia e o kit são grátis. O vídeo é desenhado no seu computador, sem cobrança por vídeo. A conversa com a IA gasta o limite da sua assinatura do Claude ou do ChatGPT; confira o preço no site oficial.

## O que vem no kit

Este kit serve para você transformar uma ideia sua em vídeo, página ou painel feito com IA. Para isso, você recebe:

- **[21 ideias](IDEIAS.md)**: o que fizeram, o que foi conferido na fonte, a oportunidade para você e por onde começar.
- **[Pedidos prontos](PEDIDOS.md)**: dez textos para copiar, de vitrine em 3D a painel do seu negócio.
- **[Manual de vídeo em código](MANUAL.md)**: a escada de seis degraus, o método em nove passos, o pedido completo e oito receitas de cena.
- **[Estúdio](estudio/)**: a lente de cinema (`lente.js`), o renderizador (`render.mjs`) e o conferidor de vídeo (`conferir.py`).
- **[O relógio por dentro](filmes/relogio)**: a cena de prova, com os seis degraus para comparar.
- **[A casa que se abre](filmes/casa)**: o teste do manual, feito por uma sessão nova da IA que só leu este kit.
- **[O mesmo quarto, três jeitos](filmes/quarto-tres-precos)**: um quarto vazio vira simples, médio e caprichado; modelo para uma proposta em três faixas.
- **[Playbook](PLAYBOOK.md)**: da pasta vazia ao primeiro vídeo conferido, com cada arquivo e cada teste.

## Três visões

| Visão | Onde | Para quê |
|---|---|---|
| **Roadmap** | [guia](https://inematds.github.io/video-codecc56/guia/) | entender as ideias e escolher a sua |
| **Playbook** | [PLAYBOOK.md](PLAYBOOK.md) | sair da pasta vazia e chegar ao primeiro vídeo conferido; o [MANUAL.md](MANUAL.md) cuida da beleza |
| **Kit** | este repositório | os arquivos que já funcionam |

## Instalação técnica

Precisa de Node 22 ou mais novo, Chrome ou Chromium e ffmpeg. O conferidor usa Python 3. Não há pacotes para instalar: o three.js já vem em `vendor/`.

```bash
git clone https://github.com/inematds/video-codecc56.git
cd video-codecc56
# três quadros de rascunho
node estudio/render.mjs filmes/relogio --gpu --quadros 1,6,11 --largura 1280 --altura 720 --amostras 8
# filme completo, deitado e em pé
node estudio/render.mjs filmes/relogio --gpu
node estudio/render.mjs filmes/relogio --gpu --largura 1080 --altura 1920 --saida saida/em-pe
# um degrau da escada (1 a 6)
node estudio/render.mjs filmes/relogio --gpu --degrau 1 --inicio 8 --fim 10 --sem-som --saida saida/degrau-1
# conferência
python3 estudio/conferir.py saida/relogio/relogio.mp4 --folha saida/relogio/folha.jpg
```

Sem placa de vídeo, tire o `--gpu`. Funciona pela CPU, bem mais devagar. Testamos em Linux, com chip NVIDIA GB10; em Mac e Windows ainda não testamos.

## O processo, do início ao fim

1. 🧠 **Escolher a ideia** no `IDEIAS.md` e separar o material.
2. 🧠 **Fazer o pedido**: seção 4 do `MANUAL.md` para vídeo, `PEDIDOS.md` para o resto.
3. 🤖 **Três quadros de rascunho**: `node estudio/render.mjs filmes/<nome> --gpu --quadros 1,6,11 --amostras 8`
4. 🧠 **Aprovar ou corrigir** os três quadros.
5. 🤖 **Subir a escada**, um degrau por rodada, abrindo a imagem a cada vez.
6. ⚙️ **Render final**: `node estudio/render.mjs filmes/<nome> --gpu`
7. ⚙️ **Conferir**: `python3 estudio/conferir.py saida/<nome>/<nome>.mp4 --folha saida/<nome>/folha.jpg`
8. 🧠 **Olhar no celular** e publicar.

## Créditos

Os 21 casos são de outras pessoas; o nome e o link de cada uma estão no [IDEIAS.md](IDEIAS.md). O código deste kit foi escrito pelo Claude Opus 5.6. O three.js tem licença própria em [vendor/three/LICENSE](vendor/three/LICENSE).

Licença [MIT](LICENSE). Feito por [INEMA.CLUB](https://inema.club).
