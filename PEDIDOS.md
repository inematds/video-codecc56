# Pedidos prontos

Copie, troque o que está entre colchetes e cole no Claude Code ou no Codex, numa pasta sua. Para vídeo feito em código, use o pedido da seção 4 do [MANUAL](MANUAL.md).

Todos seguem a mesma forma: **seu material + o resultado + como conferir + o que não fazer**.

## 1. Vitrine em que se passeia (casos 12 e 13)

```text
Tenho [5 móveis] para vender. As fotos estão em fotos/ e a lista com nome, medida, preço e link está em itens.csv.
Faça uma página única, que abra no celular, com uma sala em 3D onde a pessoa anda com o dedo e toca no item para ver preço e link.
Modele cada item de forma simples, com a proporção certa pela medida. Não invente item, preço ou estado de conservação.
Antes de terminar, abra a página em 390 e em 1366 pixels de largura, toque em cada item e confira se o preço bate com o itens.csv.
```

## 2. Três propostas, três preços (caso 12)

```text
Esta é a foto do meu [quarto]. A parede da janela mede [3,20 m].
Monte três versões do ambiente: [R$ 2.000], [R$ 8.000] e [R$ 25.000]. Mantenha janela, porta e tomada no lugar.
Para cada versão entregue uma imagem 3D, a planta com medidas e uma tabela com item, medida, preço e loja.
Use só preço que você conseguiu abrir hoje, com o link. Sem link, escreva "a pesquisar". A soma tem de caber no orçamento.
```

## 3. Ideia de casa para levar ao arquiteto (caso 7)

```text
Quero organizar a ideia da minha casa para conversar com um arquiteto. Terreno de [10 x 25 m], [3 quartos], [2 vagas], orçamento de [valor].
Faça a planta por programa, em arquivo DXF e em PDF, com medidas e nomes dos cômodos, e uma vista 3D simples.
Depois confira com um segundo programa: porta que não abre, cômodo sem janela, medida que não fecha, corredor com menos de 90 cm. Liste o que achou.
Escreva em todas as folhas: "Estudo de ideia. Não serve para construir."
```

## 4. Painel com dado aberto da minha cidade (casos 3 e 11)

```text
Quero ver num mapa 3D [os ônibus / as obras / a chuva] de [cidade].
Primeiro procure fontes públicas e me mostre: endereço, licença, de quanto em quanto tempo atualiza e se pede cadastro. Espere eu escolher.
Depois faça a página. Mostre a hora do último dado. Se a posição for estimada, escreva "estimada".
Se a fonte cair, a página avisa. Ela nunca mostra dado velho como se fosse de agora.
```

## 5. Vídeos salvos viram mapa (caso 17)

```text
Em links.txt há [30] links de vídeos de lugares que quero visitar em [cidade].
Faça uma tabela com lugar, bairro, tipo e o que o vídeo recomenda. Se não tiver certeza do lugar, marque "conferir" e não ponha no mapa.
Depois faça uma página com o mapa, filtro por tipo e roteiro de [3] dias por proximidade. Cada ponto leva ao vídeo original.
```

## 6. Ler um documento antigo da família (casos 15 e 16)

```text
Esta é a foto de [uma certidão de 1902]. Transcreva linha por linha, com a grafia original.
Marque cada palavra duvidosa com [?] e dê até duas leituras possíveis. Não complete o que está apagado.
Depois escreva a versão em português atual e uma tabela com nome, data, lugar e a linha de onde tirou.
No fim, diga quais três palavras eu devo confirmar com um especialista.
```

## 7. Medir movimento num vídeo (caso 4)

```text
No vídeo salto.mp4, a [porta] ao fundo tem [2,10 m] de altura.
Siga [o quadril da pessoa] quadro a quadro, transforme pixels em metros por essa medida e calcule a altura do salto e o tempo no ar.
Mostre o gráfico, a margem de erro e um vídeo com o ponto marcado, para eu ver se ele seguiu a coisa certa.
Se a câmera se mexe, diga isso e corrija ou pare.
```

## 8. Jogo de uma tecla (casos 6 e 18)

```text
Faça um jogo de navegador, num arquivo só, para [divulgar a minha pousada na praia]. Uma ação: [tocar para subir na onda]. Partida de 60 segundos.
Comece com blocos simples e me deixe jogar. Só depois do meu sim, melhore o visual com a escada do MANUAL.
Tem de rodar liso num celular comum e funcionar com toque e com teclado. Nada baixado da internet.
```

## 9. Peça para impressora 3D (caso 10)

```text
Quero [um suporte de celular em forma de caracol], para imprimir em PLA numa mesa de [220 x 220 mm].
Escreva a peça em código (OpenSCAD ou Python), com as medidas no topo para eu trocar. Parede mínima de [1,6 mm], folga de 0,3 mm nos encaixes, sem suporte se der.
Confira se a malha está fechada e se cabe na mesa. Mostre quatro vistas antes de gerar o STL.
```

## 10. Painel do meu negócio (caso 14)

```text
Em vendas.csv está o que vendi em [2026]. Faça uma página que eu abra no computador, sem mandar meus dados para fora.
Primeira tela: quanto entrou, quanto falta para a meta, o que mais vende e o que parou de vender.
Confira os totais com uma segunda conta, feita de outro jeito, e me mostre as duas. Se houver linha repetida ou vazia, liste; não apague.
```
