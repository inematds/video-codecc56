# 🎬 Cine en Código

**🇧🇷 [Português](README.md) · 🇺🇸 [English](README.en.md) · 🇪🇸 [Español](README.es.md)**

## Qué es

**Cine en Código** es un kit gratis para quienes vieron los videos hechos con Claude Opus 5.6 y quieren hacer el suyo. Trae 21 ideas que ya se hicieron realidad, con la fuente de cada una, diez pedidos listos para copiar y un manual que lleva un video hecho con código desde el "parece un juguete" hasta un aspecto de cine. No usa cámara, fotos ni generadores de video con IA: la IA escribe el código y tu computadora dibuja cada fotograma. Necesitas Claude Code o Codex.

## Pídeselo a tu IA

Abre Claude Code o Codex en una carpeta tuya y pega:

```text
Quiero crear algo con el kit https://github.com/inematds/video-codecc56.
Lee el README, el IDEIAS.md y el MANUAL.md y explícame en lenguaje sencillo qué se puede hacer y qué no promete el kit.
Después pregúntame, una cosa a la vez: qué quiero crear, qué material tengo ya y para quién es.
Si es un video, sigue el MANUAL.md: muéstrame tres fotogramas (principio, medio y final) y espera mi sí antes de subir la calidad.
```

**¿Dónde se descarga?** No hay instalador. Es una carpeta de archivos: **https://github.com/inematds/video-codecc56**

## Cuánto cuesta

La guía y el kit son gratis. El video se dibuja en tu computadora, sin cobro por video. La conversación con la IA consume el límite de tu suscripción de Claude o ChatGPT; consulta el precio en el sitio oficial.

## Qué incluye el kit

Este kit sirve para que conviertas una idea tuya en un video, una página o un panel hecho con IA. Para eso, recibes:

- **[21 ideas](IDEIAS.md)**: qué hicieron, qué se verificó en la fuente, la oportunidad para ti y por dónde empezar.
- **[Pedidos listos](PEDIDOS.md)**: diez textos para copiar, desde un escaparate en 3D hasta un panel para tu negocio.
- **[Manual de video con código](MANUAL.md)**: la escalera de seis peldaños, el método en nueve pasos, el pedido completo y ocho recetas de escena.
- **[Estudio](estudio/)**: la lente de cine (`lente.js`), el renderizador (`render.mjs`) y el verificador de video (`conferir.py`).
- **[El reloj por dentro](filmes/relogio)**: la escena de prueba, con los seis peldaños para comparar.
- **[La casa que se abre](filmes/casa)**: la prueba del manual, hecha por una sesión nueva de la IA que solo leyó este kit.

## Tres vistas

| Vista | Dónde | Para qué |
|---|---|---|
| **Roadmap** | la guía | entender las ideas y elegir la tuya |
| **Playbook** | [MANUAL.md](MANUAL.md) | hacer el video desde cero hasta el acabado |
| **Kit** | este repositorio | los archivos que ya funcionan |

## Instalación técnica

Necesitas Node 22 o más reciente, Chrome o Chromium y ffmpeg. El verificador usa Python 3. No hay paquetes que instalar: three.js ya viene en `vendor/`.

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

Si no tienes tarjeta gráfica, quita el `--gpu`. Funciona con la CPU, mucho más lento. Lo probamos en Linux, con un chip NVIDIA GB10; en Mac y Windows todavía no lo hemos probado.

## El proceso, de principio a fin

1. 🧠 **Elegir la idea** en `IDEIAS.md` y reunir el material.
2. 🧠 **Hacer el pedido**: sección 4 de `MANUAL.md` para video, `PEDIDOS.md` para lo demás.
3. 🤖 **Tres fotogramas de borrador**: `node estudio/render.mjs filmes/<nome> --gpu --quadros 1,6,11 --amostras 8`
4. 🧠 **Aprobar o corregir** los tres fotogramas.
5. 🤖 **Subir la escalera**, un peldaño por ronda, abriendo la imagen cada vez.
6. ⚙️ **Render final**: `node estudio/render.mjs filmes/<nome> --gpu`
7. ⚙️ **Verificar**: `python3 estudio/conferir.py saida/<nome>/<nome>.mp4 --folha saida/<nome>/folha.jpg`
8. 🧠 **Mirarlo en el celular** y publicarlo.

## Créditos

Los 21 casos son de otras personas; el nombre y el enlace de cada una están en [IDEIAS.md](IDEIAS.md). El código de este kit lo escribió Claude Opus 5.6. three.js tiene su propia licencia en [vendor/three/LICENSE](vendor/three/LICENSE).

Licencia [MIT](LICENSE). Hecho por [INEMA.CLUB](https://inema.club).
