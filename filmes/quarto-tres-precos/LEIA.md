# O mesmo quarto, três jeitos

Um quarto vazio vira três: simples, médio e caprichado. As paredes, a janela e o piso são sempre os mesmos. Os móveis caem no lugar, saem e dão a vez aos próximos. No fim, os três quartos aparecem juntos. São 12 segundos, deitado e em pé.

A faixa aparece só na plaquinha amarela: 1, 2 e 3. Não há preço na tela, e os móveis são inventados, só como exemplo.

**Inspirado em:** o mesmo quarto com três orçamentos, de @mika_systems (caso 12 do IDEIAS.md): https://www.evalcases.com/cases/opus-5-6-same-room-three-budgets. A cena é nossa, feita do zero. Não vimos nem copiamos o código do autor.

## Como rodar

```bash
node estudio/render.mjs filmes/quarto-tres-precos --gpu --quadros 3.2,6.1,8.7,11.8 --amostras 8      # rascunho
node estudio/render.mjs filmes/quarto-tres-precos --gpu --amostras 64                                # deitado
node estudio/render.mjs filmes/quarto-tres-precos --gpu --amostras 64 --largura 1080 --altura 1920 --saida saida/quarto-tres-precos-em-pe
node estudio/render.mjs filmes/quarto-tres-precos --so-som                                           # só o som
```

**Quadro preto?** O estúdio já cuida disso no Linux com placa NVIDIA. Se ainda acontecer, veja o fim da seção 9 do MANUAL.

## O que trocar para fazer a sua

Os tempos ficam em `historia.json`:

| Quero mudar | Mexa em |
|---|---|
| quando cada quarto entra e sai | `quartos`: `entra`, `sai` e `passo` (segundos entre um móvel e outro) |
| velocidade da queda e da saída | `dura_cai` e `dura_sai` |
| giro do quarto, em graus | `giro` |
| quando a plaquinha vira | `plaquinha` |
| quando os três se juntam | `abre` e `chega` |
| distância da câmera, deitado e em pé | `quadro`: `altura` (menor = mais perto) e `elev` (mais alto = mais de cima) |
| claro ou escuro | `exposicao` |

Os móveis ficam em `motor.js`:

- Procure `JEITO 1`, `JEITO 2` e `JEITO 3`. Cada `movel(...)` é uma peça, na ordem em que cai.
- Os números depois do som são o lugar em metros: direita, altura e frente. O seguinte é o giro.
- O som sai da palavra `'madeira'`, `'tecido'`, `'metal'` ou `'papel'` e toca quando a peça encosta.
- As cores estão na lista `M`. Cor de parede: `parede` e `salvia`. Madeiras: `pinho`, `carvalho` e `nogueira`.
- O tamanho do quarto está na linha que começa com `const X = 2.1, Z = 1.8`.
