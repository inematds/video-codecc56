# El mismo cuarto, de tres maneras

Un cuarto vacío se convierte en tres: sencillo, intermedio y esmerado. Las paredes, la ventana y el piso son siempre los mismos. Los muebles caen en su lugar, se van y dan paso a los siguientes. Al final, los tres cuartos aparecen juntos. Dura 12 segundos, en formato horizontal y vertical.

El nivel aparece solo en la plaquita amarilla: 1, 2 y 3. No hay precios en la pantalla, y los muebles son inventados, solo como ejemplo.

**Inspirado en:** el mismo cuarto con tres presupuestos, de @mika_systems (caso 12 de IDEIAS.md): https://www.evalcases.com/cases/opus-5-6-same-room-three-budgets. La escena es nuestra, hecha desde cero. No vimos ni copiamos el código del autor.

## Cómo ejecutarlo

```bash
node estudio/render.mjs filmes/quarto-tres-precos --gpu --quadros 3.2,6.1,8.7,11.8 --amostras 8      # borrador
node estudio/render.mjs filmes/quarto-tres-precos --gpu --amostras 64                                # horizontal
node estudio/render.mjs filmes/quarto-tres-precos --gpu --amostras 64 --largura 1080 --altura 1920 --saida saida/quarto-tres-precos-em-pe
node estudio/render.mjs filmes/quarto-tres-precos --so-som                                           # solo el sonido
```

**¿La imagen sale en negro?** El estudio ya se encarga de esto en Linux con tarjeta NVIDIA. Si aun así pasa, ejecuta los comandos sin `--gpu`: tarda mucho más. Si así aparece la imagen, el problema es la tarjeta y no la escena.

## Qué cambiar para hacer tu propia versión

Los tiempos están en `historia.json`:

| Quiero cambiar | Modifica |
|---|---|
| cuándo entra y sale cada cuarto | `quartos` (cuartos): `entra`, `sai` (sale) y `passo` (segundos entre un mueble y otro) |
| la velocidad de la caída y de la salida | `dura_cai` (cuánto dura la caída) y `dura_sai` (cuánto dura la salida) |
| el giro del cuarto, en grados | `giro` |
| cuándo se voltea la plaquita | `plaquinha` (plaquita) |
| cuándo se juntan los tres | `abre` y `chega` (llega) |
| la distancia de la cámara, en horizontal y en vertical | `quadro` (encuadre): `altura` (menor = más cerca) y `elev` (elevación: más alto = vista más desde arriba) |
| claro u oscuro | `exposicao` (exposición de la luz) |

Los muebles están en `motor.js`:

- Busca `JEITO 1`, `JEITO 2` y `JEITO 3` (`JEITO` significa "forma"). Cada `movel(...)` (mueble) es una pieza, en el orden en que cae.
- Los números que van después del sonido son la posición en metros: derecha, altura y frente. El que sigue es el giro.
- El sonido sale de la palabra `'madeira'` (madera), `'tecido'` (tela), `'metal'` o `'papel'` y suena cuando la pieza toca su lugar.
- Los colores están en la lista `M`. Colores de pared: `parede` (pared) y `salvia` (verde salvia). Maderas: `pinho` (pino), `carvalho` (roble) y `nogueira` (nogal).
- El tamaño del cuarto está en la línea que empieza con `const X = 2.1, Z = 1.8`.
