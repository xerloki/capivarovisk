<div align="center">

<img src="og.jpg" alt="Capivarovisk — capivara treinadora de óculos e cachecol verde ao lado de um tabuleiro de xadrez" width="820">

# Capivarovisk 1.1

**Revisão de partidas de xadrez com classificação de lances, precisão e uma treinadora capivara.**

### ▶ [Abrir a versão publicada do Capivarovisk](https://xerloki.github.io/capivarovisk/)

Grátis, sem cadastro e sem instalar nada. A análise roda no seu próprio aparelho.

</div>

---

## O que ele faz

- **Importa suas partidas recentes** do **Chess.com** e do **Lichess** só pelo nome de usuário público — sem senha. Do Chess.com vêm também as fotos de perfil dos dois jogadores.
- **Analisa com Stockfish 19** embutido, direto no navegador, em três modos: Rápida, Equilibrada e Profunda.
- **Classifica cada lance** nas 11 categorias que você já conhece: Brilhante `!!`, Excelente `!`, Traiçoeiro `!?`, Melhor ★, Ótimo, Bom, Livro, Imprecisão `?!`, Erro `?`, Chance Perdida e Capivarada `??`.
- **Mostra a conta**: pontos esperados antes e depois, perda do lance, faixa da categoria e o lance da máquina — nada de caixa-preta.
- **Resumo da partida** com precisão dos dois jogadores, rating estimado, gráfico de avaliação clicável, estatísticas avançadas e os comentários da treinadora capivara.
- **Revisão guiada lance a lance**, com tabuleiro grande e fixo, barra de avaliação, seta do lance da máquina, sons de madeira, tela cheia e lista de lances clicável.
- **Compartilhe seu lance brilhante**: gera um cartão-imagem com o tabuleiro, seu nome e o selo `!!` para mandar no WhatsApp, Instagram e onde mais quiser.
- **Cole um PGN**, envie um arquivo `.pgn` ou abra a partida de exemplo (Jogo da Ópera, Morphy, 1858) já analisada, sem rede.
- **Histórico local** das análises no seu aparelho e exportação do PGN anotado.
- **Bases públicas do Lichess opcionais** (explorador de aberturas, tablebase de finais e avaliação em nuvem), desligadas por padrão. Para analisar sem enviar posições, mantenha desligados tanto as bases públicas quanto o reforço em nuvem.


## Novidades da versão 1.1

- A identificação local de aberturas usa posições alcançadas no tabuleiro. Ela reconhece transposições entre linhas conhecidas e evita antecipar variantes. A base local ainda é parcial.
- Os relógios ficam associados aos lances da linha principal. O cálculo do tempo gasto considera o incremento em ritmos como 3+2. Se faltar uma das leituras necessárias, o tempo gasto fica em branco.
- Cancelar interrompe a busca e remove as posições pendentes da análise. Você pode iniciar outra partida em seguida.
- Em **Tentar de novo**, a resposta, a avaliação e o gráfico ficam ocultos até você acertar ou pedir a solução.
- Ao promover um peão no tabuleiro interativo, escolha dama, torre, bispo ou cavalo.
- Se a partida termina empatada e a posição final aparece pelo menos três vezes, a revisão assinala a repetição. Uma repetição durante uma partida que continua não encerra a análise.
- O campo de PGN mostra a notação internacional esperada. A revisão continua exibindo os lances em português.

## Telas

Capturas da versão anterior. Alguns textos e controles mudaram na 1.1.

<div align="center">
<img src="docs/tela-inicial.svg" alt="Print real da tela inicial do Capivarovisk no computador" width="860">
<br><em>Tela inicial no computador: PGN, modos de análise e importação por nome de usuário.</em>
<br><br>
<img src="docs/resumo.svg" alt="Print real do resumo da partida no Capivarovisk" width="860">
<br><em>Resumo da partida: precisão, rating estimado, gráfico de avaliação e classificação dos lances.</em>
<br><br>
<img src="docs/revisao.svg" alt="Print real da revisão de partida no Capivarovisk" width="860">
<br><em>Revisão lance a lance: tabuleiro grande e fixo, barra de avaliação, painel com a conta dos pontos esperados e tela cheia.</em>
<br><br>
<img src="docs/lance-brilhante.svg" alt="Print real de um lance brilhante na revisão do Capivarovisk" width="860">
<br><em>Um lance brilhante de verdade: 10. Cxb5 do Morphy no Jogo da Ópera.</em>
<br><br>
<img src="docs/celular.svg" alt="Print real do Capivarovisk no celular" width="340">
<br><em>No celular, a mesma ferramenta em coluna única.</em>
</div>

## Compartilhando um lance brilhante

Achou um `!!` na sua partida? Na revisão, toque em **Compartilhar** e o Capivarovisk monta o cartão na hora:

<div align="center">
<img src="docs/cartao-lance-brilhante.svg" alt="Exemplo de cartão de lance brilhante gerado pelo Capivarovisk" width="640">
</div>

## Como usar

1. Abra **[xerloki.github.io/capivarovisk](https://xerloki.github.io/capivarovisk/)**.
2. Digite seu nome de usuário e toque em **Do Chess.com** ou **Do Lichess** — ou cole o PGN da partida em notação internacional (por exemplo, `1. e4 e5 2. Nf3 *`).
3. Escolha a partida e a profundidade da análise.
4. Veja o resumo e toque em **Começar a Revisão** para passar lance a lance com a treinadora.

Funciona no celular e no computador. No desktop, a revisão tem tabuleiro grande, fixo na tela e modo tela cheia.

## Privacidade

- Nenhuma conta, nenhum cadastro, nenhuma senha.
- A análise com Stockfish roda **no seu aparelho**; seu PGN não é enviado para servidor nenhum.
- A importação consulta as APIs públicas do Chess.com e do Lichess direto do seu navegador.
- Há duas opções independentes do Lichess. **Bases públicas** envia posições de abertura e final. **Reforço em nuvem** também pode enviar posições do meio-jogo. Ambas ficam desativadas por padrão.
- O histórico fica salvo só no seu navegador.

## Testar a versão 1.1

Baixe o ZIP da branch, extraia os arquivos e abra `index.html` em um navegador moderno com suporte a WebAssembly SIMD. Para testar com servidor local, rode `python -m http.server 8000 --bind 127.0.0.1` na pasta do projeto e abra [localhost:8000](http://127.0.0.1:8000).

Com Node.js 22 ou superior, execute `node --test tests/revisao.cjs` na raiz do projeto. A suíte usa o Stockfish embutido e não requer downloads adicionais.

## Créditos e fontes

- Engine: [Stockfish](https://stockfishchess.org/) 19 (lite, WebAssembly), GPLv3.
- Peças: conjunto Cburnett, de Colin M. L. Burnett, GPLv2+.
- Aberturas: base ECO do projeto Lichess (CC0).
- Classificação e precisão: modelo de pontos esperados com curvas ajustadas por rating, calibrado em partidas reais; é uma aproximação própria, não o algoritmo proprietário de nenhuma plataforma.
- Sons de madeira sintetizados originalmente para o Capivarovisk; mascote capivara treinadora original.
- Capivarovisk é um projeto independente, sem afiliação com Chess.com, Lichess ou Stockfish.

## Contato

Instagram: **[@nazareno.rar](https://www.instagram.com/nazareno.rar)**

---

<div align="center">

© 2026 Nazareno Santos — Todos os direitos reservados.

</div>
