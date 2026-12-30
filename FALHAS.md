# Falhas

| data | o que quebrou | menor correção | tipo |
|---|---|---|---|
| 30/12/2026 | com `--gpu` no Linux o navegador travava ao abrir, o quadro saía preto ou o WebGL nem abria (sem acesso a /dev/dri), e o render dizia que deu certo | render.mjs aponta o driver da NVIDIA, usa EGL quando falta acesso, não espera o cofre de senhas e para com erro se a placa cair | infra |
| 30/12/2026 | o grão da lente formava uma trama regular em fundo escuro liso (achado no teste da casa) | trocar o sorteio por um por pixel em estudio/lente.js e refazer os filmes do relógio | infra |
| 30/12/2026 | a ajuda do render.mjs citava pastas que não existem e o contrato do motor não estava no manual | exemplos reais na ajuda, seção 5 no MANUAL e opção --so-som | prompt |
| 30/12/2026 | rubi enterrado na ponte, eixo grosso no ar, ponte estourada e rastro picado no relógio | quadro de perto por peça, luz principal de 5,2 para 1,5, 64 amostras por quadro | prompt |
