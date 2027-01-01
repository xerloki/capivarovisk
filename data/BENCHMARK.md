# Validação do Capivarovisk 1.5

## Corpus

500 partidas públicas do Lichess, 100 em cada faixa de rating: abaixo de 1000, 1000–1499, 1500–1999, 2000–2499 e 2500+. Os dois jogadores de cada partida pertencem à mesma faixa. Não são ratings do Chess.com. O corpus foi extraído de [lichess_sample.pgn](https://github.com/EloiGomez/chess-rating-predictor/blob/main/data/raw/lichess_sample.pgn) (blob Git e02bb73b4b866cdb781499e86d42f4b359bf55de), cópia de partidas públicas de junho de 2026 da [base do Lichess, CC0](https://database.lichess.org/). Foram retirados comentários de relógio; os lances e cabeçalhos foram preservados. A seleção por faixas e identificadores é de conveniência, não uma amostra aleatória da população de jogadores. Os ritmos de jogo são misturados.

Arquivo: [benchmark-500.pgn](benchmark-500.pgn)

SHA-256: 393d67514aa8ec34cffb5c38f86c20fbd92e2d507415fe3e4730579a24de0e84

## Protocolo reproduzível

- Node.js 22+, Stockfish 19 lite (o WASM incluído no próprio HTML), dois workers, hash limpo por busca de orçamento fixo.
- Uma jogada não terminal por partida, escolhida por hash entre as posições elegíveis após o começo da partida. Não equivale à análise completa das 500 partidas.
- Busca inicial de 10.000 nós em MultiPV 3; comparação direcionada de 40.000 nós em MultiPV 2 quando o critério de verificação é acionado.
- Referência interna: 80.000 nós, MultiPV 3 e busca restrita às duas alternativas quando necessário. A referência é uma estimativa mais extensa do mesmo motor, não um gabarito humano.
- Baseline: método de perda antes/depois da 1.4.6 aplicado à mesma busca inicial, não uma execução integral da versão antiga. O experimento isola a mudança do método de estimar perda de pontos. A 1.5 consome mais busca nas posições selecionadas.
- Lances sem referência comparável são registrados como inconclusivos; quando a busca restrita troca a primeira opção, não se pressupõe que a opção de referência seja globalmente ótima.
- São comparadas as seis faixas numéricas: zero (até 0,001), Ótimo, Bom, Imprecisão, Erro e Capivarada. Os nomes especiais, livro, mate, treino, média de precisão da partida e desempenho estimado não são validados por essa métrica.
- Exatidão de faixa é a proporção com faixa idêntica à referência. Até uma faixa inclui diferenças de uma faixa. Precisão de erros graves é a proporção de Erros/Capivaradas previstos que a referência também aponta; sensibilidade é a fração dos Erros/Capivaradas da referência detectados.

```sh
node tools/build.cjs --check
node --test tests/revisao.cjs
node tools/benchmark.cjs --per-band=100 --nodes=10000 --reference=80000 --output=benchmark-local.json
```

## Resultado desta execução

- 500 posições provenientes de 500 jogos; nenhum PGN inválido.
- 484 posições com referência comparável; 16 inconclusivas por troca da primeira escolha na busca direcionada de referência.
- Entre as 484 posições comparáveis, 427 têm comparação confirmada pelo método 1.5; as demais mantêm a indicação de resultado provisório.
- Tempo da execução: aproximadamente 110 s neste ambiente, não uma previsão para o navegador de cada usuário.

| Métrica | Método 1.4.6 | Método 1.5 |
|---|---:|---:|
| Erro médio absoluto da perda de pontos | 0,0213 | 0,0130 |
| Concordância exata de faixa | 64,3% | 74,0% |
| Concordância até uma faixa | 87,8% | 91,9% |
| Precisão dos erros graves | 72,1% | 87,9% |
| Sensibilidade aos erros graves | 83,8% | 78,4% |

Redução de 39,2% no erro médio absoluto neste teste. A sensibilidade a erros graves caiu; o método ainda perde alguns erros graves, especialmente nas faixas intermediárias. Esta limitação deve ser reavaliada em uma amostra independente.

### Resultado por faixa de rating

| Faixa | Posições comparáveis | Erro médio 1.4.6 | Erro médio 1.5 | Concordância exata 1.4.6 | Concordância exata 1.5 |
|---|---:|---:|---:|---:|---:|
| <1000 | 98 | 0,0183 | 0,0112 | 54,1% | 69,4% |
| 1000–1499 | 97 | 0,0220 | 0,0117 | 64,9% | 75,3% |
| 1500–1999 | 98 | 0,0218 | 0,0133 | 71,4% | 75,5% |
| 2000–2499 | 96 | 0,0246 | 0,0153 | 63,5% | 74,0% |
| 2500+ | 95 | 0,0201 | 0,0134 | 67,4% | 75,8% |

[Resultados detalhados e matrizes de confusão (JSON)](benchmark-1.5.json).

## Limites e próximos experimentos

A amostra foi usada durante o desenvolvimento; as métricas não são uma validação independente. Não provam equivalência ao Chess.com, qualidade das etiquetas Brilhante/Traiçoeiro, calibração probabilística da curva ou correlação com Elo real. O próximo passo é executar um corpus separado com posições anotadas por jogadores e análises de referência mais profundas, além de analisar partidas completas por faixa. A versão deve continuar mostrando provisório quando falta evidência comparável.

A bateria de 25 testes cobre o motor real, comparação na raiz, capturas legais, promoções, cancelamento, repetição, leitura de PGN, aberturas e regressões de treino, navegação, peças e sons.
