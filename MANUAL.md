# Manual: vídeo em código com cara de cinema

Este manual leva um pedido comum ("faz um vídeo em código") até uma cena com luz, lente, movimento e som de cinema. Você conversa com a IA; ela escreve o código; o computador desenha cada quadro. Não entra foto, banco de imagens nem gerador de vídeo por IA.

A prova está no próprio kit. O relógio de `filmes/relogio` foi feito assim, e a mesma cena aparece nos seis degraus, para você ver o que cada um acrescenta. Depois testamos o manual: uma sessão nova da IA, sem ajuda nossa, leu só este kit e fez a casa que se abre de `filmes/casa`. O que ela sentiu falta já está escrito aqui.

## 1. Por que o primeiro resultado parece "de computador"

Quem pede só "um relógio em 3D" recebe formas certas com luz chapada. Falta aquilo que o olho aprendeu vendo filme: reflexo, sombra macia, fundo desfocado, rastro no movimento, cor tratada. Nada disso aparece se você não pedir.

A saída é subir uma escada, um degrau por vez, olhando o quadro em cada um.

| Degrau | O que entra | O que pedir à IA | Como saber que funcionou |
|---|---|---|---|
| 1. Forma | as peças no lugar e na proporção certa | "Só as formas, cinza e cores simples. Quero conferir proporção e enquadramento." | dá para reconhecer o assunto numa miniatura |
| 2. Material e luz | metal, vidro, pedra; caixas de luz de estúdio | "Material físico. Quarto escuro com 4 ou 5 caixas de luz: uma quente grande, uma fria de contorno, uma faixa em cima." | o metal reflete formas claras e escuras, não uma cor só |
| 3. Detalhe e sombra | quina arredondada, risco, poeira, sombra | "Nenhuma quina viva: chanfro em tudo. Textura feita em código. Sombra em toda peça." | de perto ainda há o que ver |
| 4. Lente | foco num ponto, o resto desfocado | "Câmera com abertura. Diga em que ponto está o foco em cada segundo." | o olho vai sozinho para o assunto |
| 5. Movimento | rastro do obturador, aceleração, peso | "Obturador de meio quadro. Nada anda em velocidade constante, exceto máquina." | pausando no meio da ação, o que é rápido está borrado |
| 6. Acabamento | curva de cor, brilho, vinheta, grão, som | "Revelação de cinema: branco não estoura, sombra fria, luz quente. Grão leve. Som na mesma conta da imagem." | parece filmado, e o som bate com a ação |

**Regra de ouro:** não suba com o degrau de baixo torto. Lente bonita não salva enquadramento ruim.

**Brilho se acerta no fim.** A curva de cinema só entra no degrau 6 e escurece a cena. Na casa, a exposição foi de 1,25 para 3,0. Não corrija o brilho nos degraus de baixo.

## 2. O truque central: um quadro é a média de muitos

Câmera de verdade deixa a luz entrar por uma lente larga durante um tempo. Código comum desenha um instante, visto por um furo de alfinete. O arquivo `estudio/lente.js` resolve isso com uma ideia só: desenhar o mesmo quadro 64 vezes, mexendo um pouquinho em quatro coisas, e tirar a média.

| O que muda em cada desenho | O que aparece na média |
|---|---|
| o ponto dentro do pixel | borda lisa, sem serrilhado |
| o lugar na lente, mirando sempre o foco | fundo desfocado de verdade |
| o instante, dentro do tempo do obturador | rastro de movimento |
| o lugar da luz | sombra com borda macia |

Rascunho usa 8 desenhos por quadro. O final usa 64. Se o rastro sair "picado", como um leque de linhas, faltam desenhos.

**Sombra de canto.** Interior sem sombra nos cantos parece falso. Acrescente uma luz fraca, com sombra, e sorteie a direção dela no céu a cada desenho. A média vira penumbra de verdade. Está feito em `filmes/casa/motor.js`, na função `luz`.

## 3. O método, em nove passos

Os dois filmes abertos que estudamos (veja a seção 10) seguem estes mesmos princípios.

1. **Uma frase e um quadro.** Escreva o que acontece e qual imagem a pessoa vai lembrar. Se não cabe numa frase, são dois vídeos.
2. **O tempo num arquivo só.** Planos, cortes, foco e batidas ficam em `historia.json`. Imagem e som leem dali. Mudar o ritmo é mudar um número.
3. **Tudo sai de `t`.** A função `desenhar(t)` recebe o segundo e desenha aquele segundo, sem depender do quadro anterior. Sorteio só com semente fixa. Por isso dá para refazer um quadro solto.
4. **O movimento antes da beleza.** Calcule a trajetória da câmera e das peças e veja em formas simples. Só depois vista a cena.
5. **Três quadros antes do filme.** Começo, meio e fim, em tamanho pequeno. É aqui que você decide, quando mudar ainda é barato. Use uma pasta `--saida` por rodada: cada render limpa os quadros da pasta anterior.
6. **Suba a escada.** Um degrau por rodada. Peça à IA para abrir a imagem e dizer o que está errado antes de seguir.
7. **O som da mesma conta.** Se a roda anda aos 2,4 s, o tique nasce aos 2,4 s. Nada de encaixar o som depois. Para ouvir sem desenhar o vídeo: `node estudio/render.mjs filmes/relogio --so-som`.
8. **Conferência automática.** `python3 estudio/conferir.py video.mp4 --folha folha.jpg` procura quadro preto, imagem parada, branco estourado e volume fora do padrão, e grava em `folha.jpg` uma folha de quadros.
9. **Olho de fora.** Peça a uma sessão nova da IA, sem o histórico, que veja a folha e aponte os três piores problemas. Quem fez já se acostumou com o defeito.

## 4. O pedido completo para copiar

```text
Quero um vídeo feito só com código, com cara de cinema. Use o kit https://github.com/inematds/video-codecc56.
Leia primeiro o MANUAL.md, o estudio/lente.js e o filmes/relogio como exemplo.

O QUE ACONTECE: [uma frase]
O QUADRO QUE A PESSOA VAI LEMBRAR: [descreva]
PARECE COM: [algo de fora da internet: maquete fotografada, documentário de natureza, comercial de relógio]
DURAÇÃO E FORMATO: [12 s, deitado e em pé]
LUZ: [de onde vem, quente ou fria, uma cor de destaque]
CÂMERA: [de onde sai, para onde vai, onde está o foco no começo e no fim]
SOM: [o que se ouve e em que ação nasce]
NÃO QUERO: [texto na tela, céu chapado, tudo girando sem motivo]

Regras:
1. Faça só as formas e me mostre três quadros: começo, meio e fim. Espere o meu sim.
2. Suba um degrau por vez (material e luz, detalhe e sombra, lente, movimento, acabamento). A cada degrau, ABRA a imagem, diga os três piores defeitos e corrija antes de seguir.
3. Tudo sai de desenhar(t). Sorteio só com semente. Nenhum arquivo baixado da internet.
4. Som na mesma conta da imagem.
5. No fim, rode estudio/conferir.py, corrija o que ele reprovar e me diga o que não ficou bom.
```

Para trabalho longo, sem você por perto, acrescente: *"Não pergunte nada. Trabalhe até cumprir as cinco regras. Se três tentativas seguidas não melhorarem o mesmo defeito, pare e me conte."*

## 5. O que todo filme do kit precisa ter

Esta parte é para a IA. Um filme é uma pasta em `filmes/` com `index.html`, `motor.js` e `historia.json`. A página cria um objeto e o renderizador conversa só com ele:

```js
window.FILME = { largura, altura, fps, duracao, tela, pronto, desenhar(t), som() }
```

| Parte | O que é |
|---|---|
| `tela` | o canvas onde o quadro aparece |
| `pronto` | promessa que termina quando a cena está montada |
| `desenhar(t)` | desenha o segundo `t`, sem depender do quadro anterior |
| `som()` | opcional; devolve `{ taxa, esq, dir }`, com as amostras de cada lado entre -1 e 1 |

O motor lê do endereço da página: `l` e `a` (tamanho), `degrau`, `amostras` e `historia`. O caminho mais curto é copiar `filmes/relogio` e trocar a cena.

**Deitado e em pé são duas cenas.** No em pé, defina outra distância de câmera e mais espaço entre as peças. Confira os dois formatos desde o rascunho.

## 6. Pedidos curtos que mudam muito

| Se está assim | Peça isto |
|---|---|
| metal parece plástico | "O metal precisa de algo para refletir. Ponha caixas de luz claras num ambiente escuro e varie a rugosidade com uma textura." |
| tudo parece brinquedo | "Arredonde as quinas, diminua a repetição e ponha detalhe em três tamanhos: grande, médio e miúdo." |
| branco estourado | "Baixe a luz principal pela metade, suba a exposição e use curva de cinema." |
| a câmera parece robô | "Comece e termine devagar. Ponha um tremor de mão quase invisível." |
| não sei para onde olhar | "Um assunto por plano. Foco nele, luz mais forte nele, resto mais escuro." |
| rastro em forma de leque | "Dobre as amostras por quadro." |
| parece vazio | "Ponha algo desfocado bem perto da câmera, na borda do quadro." |
| ficou lento de fazer | "Rascunho em 1280 por 720 com 8 amostras. Só o final em tamanho cheio." |

## 7. Oito receitas de cena

Troque o assunto e use o pedido da seção 4.

1. **Produto em macro:** a câmera passeia a centímetros da peça; o foco anda da borda ao centro. *Luz:* faixa comprida que corre pelo metal.
2. **Máquina por dentro:** corte de um motor, relógio ou cafeteira funcionando. *Som:* cada peça tem o seu.
3. **Casa que se abre:** telhado, andares e móveis se separam no ar e voltam. *Câmera:* giro lento de maquete. *Segredo:* corte as paredes na altura do peitoril da janela; a metade de cima sobe com o andar de cima, senão a parede esconde os móveis. Pronta em `filmes/casa`.
4. **Cidade de noite:** blocos simples, janelas com semente fixa, neblina. *Segredo:* a neblina esconde o que falta.
5. **Olhos de um bicho:** câmera baixa, lente aberta, folhas borradas na frente. *Som:* passos presos ao chão.
6. **Chuva e reflexo:** chão molhado, luz atrás dos pingos. *Segredo:* a luz vem de trás, senão a chuva some.
7. **Dado que vira lugar:** números viram prédios, luzes ou caminhos. *Regra:* a fonte do dado aparece na tela.
8. **Do micro ao enorme:** começa num detalhe e se afasta até mostrar o todo. *Segredo:* um só movimento, sem corte.

## 8. Qual ferramenta usar

| Você quer | Use |
|---|---|
| objeto, máquina, produto, maquete, com a cena pronta em minutos | este kit (three.js no navegador) |
| natureza, pelo, folha, luz de sol muito realista | Blender comandado pela IA; reserve horas de render |
| filme 3D escrito em linguagem própria | [Bloodshot na Prática](https://github.com/inematds/boodshot) |
| personagem desenhado que se repete | [Filme em Código](https://github.com/inematds/filme-em-codigo) |
| vídeo de produto com voz e texto na tela | [video-codigo](https://github.com/inematds/video-codigo) |
| contador, série de episódios, tudo no mesmo relógio | [Relógio único](https://github.com/inematds/sincronia-em-codigo) |
| pessoa real, rosto, multidão | filmagem, ou gerador de vídeo por IA |

**Caminho misto.** Dá para dirigir em código e entregar o quadro inicial e o final a um gerador de vídeo por IA. Você ganha realismo e perde controle: letras, contagens e formas podem mudar. Esses geradores costumam cobrar; confira antes.

## 9. Erros que cometemos

- **Rubi que não aparecia.** A pedra estava enterrada na ponte. Quadro de perto em cada peça pequena.
- **Eixo grosso parado no ar.** Forma certa, tamanho errado. Conferir proporção no degrau 1.
- **Ponte branca, estourada.** Luz forte demais em metal claro. Menos luz e mais exposição resolveram.
- **Rastro picado no balanço.** 24 amostras eram poucas; 64 bastaram.
- **Grão com desenho de tecido.** O sorteio do grão repetia e formava uma trama no fundo escuro. Já corrigido em `estudio/lente.js`.
- **Beleza no lugar errado.** A luz mais forte caiu numa chapa lisa. Ela tem de cair no assunto.
- **Manta atravessando a cama.** Na saída, a peça de baixo subia junto. Tire primeiro o que está por cima.
- **Madeira riscada.** Onda forte demais no veio feito em código faz as linhas se cruzarem. Use onda baixa.
- **Emenda na parede da janela.** Quatro caixas juntas mostram a junção. Faça uma chapa só, com o vão recortado.
- **Borda da mesa no formato em pé.** O chão de fundo tem de ser bem maior que a cena.
- **Claraboia laranja, na casa.** Ficou chapada e disputa a atenção com a porta amarela. Deixamos assim para você ver: uma cor de destaque por cena.

**Quadro preto no Linux com `--gpu`?** O estúdio já escolhe o driver da NVIDIA e para com erro se a placa reiniciar no meio. Se ainda sair preto, rode sem `--gpu`: demora bem mais. Se assim aparecer a imagem, o problema é a placa, e não a cena.

## 10. De onde veio o método

Lemos o código de dois filmes que o público viu nas redes e que os autores publicaram com licença aberta (MIT):

- **[Squirrel View](https://github.com/Zambrini/squirrel-view-opus-5-6)**, de Daniel Zambrini: 30 segundos pelos olhos de um esquilo, 2.479 linhas, Blender. Primeiro calcula olhar, foco e passos; depois a imagem; o som sai da mesma trilha. O programa descarta sozinho os quadros com buraco preto.
- **[Tebeşir](https://github.com/avenoxai/tebesir)**, de Avenox: 3 minutos no navegador. O plano inteiro do filme mora num arquivo só, e há ferramentas próprias para tirar quadros soltos e folhas de conferência.

Não copiamos código deles. O estúdio deste kit foi escrito do zero, sobre o three.js.

## 11. O que este caminho não faz

- Rosto e corpo humano realistas.
- Água, pano e cabelo com física de verdade.
- Filme longo num pedido só: faça cenas de 5 a 15 segundos e junte.
- Resultado idêntico em qualquer máquina: o desenho pode mudar em detalhes de uma placa para outra.
