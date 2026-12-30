# The same bedroom, three ways

One empty room becomes three: basic, mid-range, and high-end. The walls, window, and floor are always the same. The furniture drops into place, then leaves and makes way for the next set. At the end, all three rooms appear together. It runs 12 seconds, in both landscape (wide) and portrait (tall).

The level shows only on the small yellow sign: 1, 2, and 3. There are no prices on screen, and the furniture is made up, just as an example.

**Inspired by:** the same room on three budgets, by @mika_systems (case 12 in IDEIAS.md): https://www.evalcases.com/cases/opus-5-6-same-room-three-budgets. The scene is our own, made from scratch. We did not see or copy the author's code.

## How to run it

```bash
node estudio/render.mjs filmes/quarto-tres-precos --gpu --quadros 3.2,6.1,8.7,11.8 --amostras 8      # draft
node estudio/render.mjs filmes/quarto-tres-precos --gpu --amostras 64                                # landscape
node estudio/render.mjs filmes/quarto-tres-precos --gpu --amostras 64 --largura 1080 --altura 1920 --saida saida/quarto-tres-precos-em-pe
node estudio/render.mjs filmes/quarto-tres-precos --so-som                                           # sound only
```

**Black picture?** The studio already takes care of this on Linux with an NVIDIA graphics card. If it still happens, run the commands without `--gpu`: it takes much longer. If the picture shows up that way, the problem is the graphics card, not the scene.

## What to change to make your own

The timing settings are in `historia.json`:

| I want to change | Edit |
|---|---|
| when each room comes in and goes out | `quartos` (rooms): `entra` (comes in), `sai` (goes out), and `passo` (seconds between one piece of furniture and the next) |
| speed of the drop and the exit | `dura_cai` (how long the fall lasts) and `dura_sai` (how long the exit lasts) |
| how far the room turns, in degrees | `giro` (turn) |
| when the small sign flips | `plaquinha` (little sign) |
| when the three rooms come together | `abre` (opens) and `chega` (arrives) |
| camera distance, landscape and portrait | `quadro` (frame): `altura` (height; smaller = closer) and `elev` (elevation; higher = seen more from above) |
| light or dark | `exposicao` (exposure) |

The furniture is in `motor.js`:

- Look for `JEITO 1`, `JEITO 2`, and `JEITO 3` (`JEITO` means "way" or "style"). Each `movel(...)` (piece of furniture) is one item, listed in the order it drops.
- The numbers after the sound are the position in meters: right, height, and front. The next number is the turn.
- The sound comes from the word `'madeira'` (wood), `'tecido'` (fabric), `'metal'`, or `'papel'` (paper), and plays when the piece touches down.
- The colors are in the list called `M`. Wall colors: `parede` (wall) and `salvia` (sage green). Woods: `pinho` (pine), `carvalho` (oak), and `nogueira` (walnut).
- The room size is on the line that starts with `const X = 2.1, Z = 1.8`.
