# Cinema em Código

[![Cinema em Código](guia/assets/banner-en.jpg)](https://inematds.github.io/video-codecc56/guia/en/)

**🇧🇷 [Português](README.md) · 🇺🇸 [English](README.en.md) · 🇪🇸 [Español](README.es.md)**

## What it is

**Cinema em Código** is a free kit for people who've seen the videos made with Claude Opus 5.6 and want to make their own. It includes 21 ideas that have already been built, with the source for each one, ten ready-to-copy prompts, and a manual that takes a code-made video from "looks like a toy" to a cinematic look. It doesn't use a camera, photos, or an AI video generator: the AI writes the code and your computer draws each frame. You need Claude Code or Codex.

> `MANUAL.md`, `IDEIAS.md` and `PEDIDOS.md` are in Portuguese. Your AI can read them and answer in English.

## 📖 User guide

See the six-step ladder, the five paths and the ideas with their sources: **https://inematds.github.io/video-codecc56/guia/en/**

## Ask your AI

Open Claude Code or Codex in one of your folders and paste:

```text
I want to create something with the kit https://github.com/inematds/video-codecc56.
Read the README, IDEIAS.md and MANUAL.md and explain to me in plain language what I can do with it and what the kit doesn't promise.
Then ask me, one thing at a time: what I want to create, what material I already have, and who it's for.
If it's a video, follow MANUAL.md: show me three frames (beginning, middle and end) and wait for my OK before raising the quality.
```

**Where to download it?** There's no installer. It's a folder of files: **https://github.com/inematds/video-codecc56**

## How much it costs

The guide and the kit are free. The video is drawn on your computer, with no charge per video. Chatting with the AI uses up your Claude or ChatGPT subscription limit; check the price on the official website.

## What's in the kit

This kit helps you turn an idea of yours into a video, page, or dashboard made with AI. For that, you get:

- **[21 ideas](IDEIAS.md)**: what people made, what was checked at the source, the opportunity for you, and where to start.
- **[Ready-made prompts](PEDIDOS.md)**: ten texts to copy, from a 3D showcase to a dashboard for your business.
- **[Code video manual](MANUAL.md)**: the six-step ladder, the nine-step method, the full prompt, and eight scene recipes.
- **[Studio](estudio/)**: the cinema lens (`lente.js`), the renderer (`render.mjs`), and the video checker (`conferir.py`).
- **[Inside the clock](filmes/relogio)**: the proof scene, with all six steps to compare.
- **[The House That Opens](filmes/casa)**: the manual's test, run by a fresh AI session that had only read this kit.
- **[The same bedroom, three ways](filmes/quarto-tres-precos)**: an empty bedroom becomes basic, mid-range, and high-end; a template for a three-tier proposal.
- **[Playbook](PLAYBOOK.en.md)**: from an empty folder to your first checked video, with every file and every test.

## Three views

| View | Where | What it's for |
|---|---|---|
| **Roadmap** | [guide](https://inematds.github.io/video-codecc56/guia/en/) | understanding the ideas and choosing yours |
| **Playbook** | [PLAYBOOK.en.md](PLAYBOOK.en.md) | going from an empty folder to your first checked video; [MANUAL.md](MANUAL.md) takes care of the look |
| **Kit** | this repository | the files that already work |

## Technical setup

You need Node 22 or newer, Chrome or Chromium, and ffmpeg. The checker uses Python 3. There are no packages to install: three.js is already included in `vendor/`.

```bash
git clone https://github.com/inematds/video-codecc56.git
cd video-codecc56
# three draft frames
node estudio/render.mjs filmes/relogio --gpu --quadros 1,6,11 --largura 1280 --altura 720 --amostras 8
# full film, horizontal and vertical
node estudio/render.mjs filmes/relogio --gpu
node estudio/render.mjs filmes/relogio --gpu --largura 1080 --altura 1920 --saida saida/em-pe
# one step of the ladder (1 to 6)
node estudio/render.mjs filmes/relogio --gpu --degrau 1 --inicio 8 --fim 10 --sem-som --saida saida/degrau-1
# check
python3 estudio/conferir.py saida/relogio/relogio.mp4 --folha saida/relogio/folha.jpg
```

If you don't have a graphics card, remove `--gpu`. It runs on the CPU, much more slowly. We tested it on Linux, with an NVIDIA GB10 chip; we haven't tested it on Mac or Windows yet.

## The process, from start to finish

1. 🧠 **Choose the idea** in `IDEIAS.md` and gather your material.
2. 🧠 **Write the prompt**: section 4 of `MANUAL.md` for video, `PEDIDOS.md` for everything else.
3. 🤖 **Three draft frames**: `node estudio/render.mjs filmes/<nome> --gpu --quadros 1,6,11 --amostras 8`
4. 🧠 **Approve or correct** the three frames.
5. 🤖 **Climb the ladder**, one step per round, opening the image each time.
6. ⚙️ **Final render**: `node estudio/render.mjs filmes/<nome> --gpu`
7. ⚙️ **Check it**: `python3 estudio/conferir.py saida/<nome>/<nome>.mp4 --folha saida/<nome>/folha.jpg`
8. 🧠 **Look at it on your phone** and publish.

## Credits

The 21 examples are by other people; each person's name and link are in [IDEIAS.md](IDEIAS.md). The code in this kit was written by Claude Opus 5.6. three.js has its own license in [vendor/three/LICENSE](vendor/three/LICENSE).

[MIT](LICENSE) license. Made by [INEMA.CLUB](https://inema.club).
