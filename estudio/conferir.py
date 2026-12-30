#!/usr/bin/env python3
"""conferir.py — olha um MP4 e aponta o que costuma estragar vídeo feito com código.
Uso: python3 estudio/conferir.py video.mp4 [--folha folha.jpg] [--mudo]
Procura: quadro preto, imagem parada, branco estourado, imagem escura demais, volume e pico fora do padrão.
Sai com 0 se passou e 1 se algo foi reprovado. Só precisa do ffmpeg."""
import argparse, json, re, subprocess, sys
from concurrent.futures import ThreadPoolExecutor

def ff(*a):
    r = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", *a], capture_output=True, text=True, stdin=subprocess.DEVNULL)
    if r.returncode: sys.exit("ffmpeg falhou:\n" + "\n".join(r.stderr.splitlines()[-6:]))
    return r.stderr + r.stdout

def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("video"); p.add_argument("--folha", help="grava uma folha com 12 quadros"); p.add_argument("--mudo", action="store_true", help="o vídeo não tem som de propósito")
    o = p.parse_args()
    info = json.loads(subprocess.run(["ffprobe", "-v", "error", "-show_streams", "-show_format", "-of", "json", o.video], capture_output=True, text=True, check=True).stdout)
    v = next(s for s in info["streams"] if s["codec_type"] == "video"); som = any(s["codec_type"] == "audio" for s in info["streams"]); dur = float(info["format"]["duration"])
    def imagem(): return ff("-i", o.video, "-an", "-vf", "scale=480:-2,blackdetect=d=0.1:pix_th=0.06,freezedetect=n=-58dB:d=1.2", "-f", "null", "-")
    def luz(): return ff("-i", o.video, "-an", "-vf", "fps=4,scale=320:-2,format=gray,signalstats,metadata=print:file=-", "-f", "null", "-")
    # branco: parte da tela acima de 250, medida pela média de uma máscara
    def branco(): return ff("-i", o.video, "-an", "-vf", "fps=4,scale=320:-2,format=gray,lut=y='if(gt(val,250),255,0)',signalstats,metadata=print:file=-", "-f", "null", "-")
    def volume(): return ff("-i", o.video, "-vn", "-af", "ebur128=peak=true", "-f", "null", "-") if som else ""
    with ThreadPoolExecutor(4) as e: im, lu, br, vo = [f.result() for f in [e.submit(f) for f in (imagem, luz, branco, volume)]]
    falhas, avisos = [], []
    for a, b in re.findall(r"black_start:([\d.]+) black_end:([\d.]+)", im):
        (avisos if float(a) < 0.05 or float(b) > dur - 0.1 else falhas).append(f"tela preta de {float(a):.1f} s a {float(b):.1f} s")
    ini = re.findall(r"freeze_start: ([\d.]+)", im); fim = re.findall(r"freeze_end: ([\d.]+)", im)
    for i, a in enumerate(ini): falhas.append(f"imagem parada de {float(a):.1f} s a {float(fim[i]) if i < len(fim) else dur:.1f} s")
    med = lambda t: [float(x) for x in re.findall(r"signalstats\.YAVG=([\d.]+)", t)]
    m, w = med(lu), [x / 255 for x in med(br)]
    if w and max(w) > 0.12: falhas.append(f"branco estourado: {max(w):.0%} da tela por volta de {w.index(max(w)) / 4:.1f} s")
    elif w and max(w) > 0.05: avisos.append(f"branco forte: {max(w):.0%} da tela por volta de {w.index(max(w)) / 4:.1f} s")
    if m and sum(m) / len(m) < 22: avisos.append(f"imagem escura no todo (média {sum(m) / len(m):.0f} de 255): confira no celular")
    lufs = pico = None
    if som:
        lufs = float(re.findall(r"I:\s+(-?[\d.]+) LUFS", vo)[-1]); pico = float(re.findall(r"Peak:\s+(-?[\d.]+|-inf) dBFS", vo)[-1])
        if pico > -0.5: falhas.append(f"som estourando (pico {pico} dB): baixe para −1 dB")
        if lufs < -30: falhas.append(f"som baixo demais ({lufs} LUFS)")
        elif not -20 <= lufs <= -12: avisos.append(f"volume em {lufs} LUFS; redes costumam usar perto de −14")
    elif not o.mudo: falhas.append("vídeo sem som (use --mudo se for de propósito)")
    if o.folha: ff("-y", "-i", o.video, "-an", "-vf", f"fps=12/{dur:.3f},scale=480:-2,tile=4x3", "-frames:v", "1", "-update", "1", "-q:v", "3", o.folha)
    print(f"{o.video}: {v['width']}x{v['height']}, {dur:.1f} s" + (f", {lufs} LUFS, pico {pico} dB" if som else ", sem som"))
    for a in avisos: print("  aviso:", a)
    for f in falhas: print("  REPROVADO:", f)
    print("REPROVADO" if falhas else "APROVADO"); sys.exit(1 if falhas else 0)

if __name__ == "__main__": main()
