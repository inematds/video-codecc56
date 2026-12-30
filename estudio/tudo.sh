#!/usr/bin/env bash
# Renderiza a cena de prova: deitado, em pé e a escada (o mesmo plano nos 6 degraus).
# Uso: estudio/tudo.sh [deitado|em-pe|degraus|casa]   (sem nada: tudo)
set -euo pipefail
cd "$(dirname "$0")/.."
R="node estudio/render.mjs filmes/relogio --gpu --trabalhadores 2 --apagar-quadros"
q="${1:-tudo}"
if [ "$q" = tudo ] || [ "$q" = deitado ]; then $R --saida saida/deitado --medida filmes/relogio/medida.json; fi
if [ "$q" = tudo ] || [ "$q" = em-pe ]; then $R --saida saida/em-pe --largura 1080 --altura 1920; fi
if [ "$q" = tudo ] || [ "$q" = degraus ]; then for d in 1 2 3 4 5 6; do
  $R --saida saida/degrau-$d --degrau $d --inicio 8 --fim 11 --sem-som
  $R --saida saida/degrau-em-pe-$d --degrau $d --inicio 8 --fim 11 --sem-som --largura 1080 --altura 1920
done; fi
C="node estudio/render.mjs filmes/casa --gpu --trabalhadores 2 --apagar-quadros"
if [ "$q" = tudo ] || [ "$q" = casa ]; then $C --saida saida/casa; $C --saida saida/casa-em-pe --largura 1080 --altura 1920; fi
