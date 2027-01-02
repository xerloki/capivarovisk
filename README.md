<div align="center">

<img src="og.jpg" alt="Capivarovisk — capivara treinadora de óculos e cachecol verde ao lado de um tabuleiro de xadrez" width="820">

# Capivarovisk 1.6.11

**Revisão de partidas de xadrez com classificação de lances, precisão e uma treinadora capivara.**

### ▶ [Abrir a versão publicada do Capivarovisk](https://xerloki.github.io/capivarovisk/)

Grátis, sem cadastro e sem instalar nada. A análise roda no seu próprio aparelho.

</div>

---

## O que ele faz

- **Importa suas partidas recentes** do **Chess.com** e do **Lichess** só pelo nome de usuário público — sem senha. Do Chess.com vêm também as fotos de perfil dos dois jogadores.
- **Analisa com Stockfish 19** embutido, direto no navegador, em três modos: Rápida, Equilibrada e Profunda.
- **Classifica cada lance** nas 10 categorias: Brilhante `!!`, Excelente `!`, Melhor ★, Ótimo, Bom, Livro, Imprecisão `?!`, Erro `?`, Chance Perdida e Capivarada `??`.
- **Mostra a conta**: pontos esperados antes e depois, perda do lance, faixa da categoria e o lance da máquina — nada de caixa-preta.
- **Resumo da partida** com precisão dos dois jogadores, rating estimado, gráfico de avaliação clicável, estatísticas avançadas e os comentários da treinadora capivara.
- **Revisão guiada lance a lance**, com tabuleiro grande e fixo, barra de avaliação, seta do lance da máquina, sons de madeira, tela cheia e lista de lances clicável.
- **Compartilhe seu lance brilhante**: gera um cartão-imagem com o tabuleiro, seu nome e o selo `!!` para mandar no WhatsApp, Instagram e onde mais quiser.
- **Cole um PGN**, envie um arquivo `.pgn` ou abra a partida de exemplo (Jogo da Ópera, Morphy, 1858) já analisada, sem rede.
- **Perfil e histórico local** com salvamento automático, armazenamento IndexedDB, estatísticas pessoais, backup JSON e exportação do PGN anotado.
- **Bases públicas do Lichess opcionais** (explorador de aberturas, tablebase de finais e avaliação em nuvem), desligadas por padrão. Para analisar sem enviar posições, mantenha desligados tanto as bases públicas quanto o reforço em nuvem.


## Versão 1.6.11 — estatísticas de uso

- A instância pública no GitHub Pages contabiliza visitas e eventos agregados no [GoatCounter](https://www.goatcounter.com/) gratuito. Não carrega scripts externos, não envia PGNs, FENs, nomes, resultados ou conteúdo dos cartões, nem usa cookies para o contador.
- Eventos: análise concluída pelo Stockfish, análise reaberta do histórico, seleção de partida importada de cada plataforma, compartilhamento pelo sistema e exportação/cópia de resumo ou cartão. Análise cancelada, erro e demonstração não contam como análise concluída; reanálises reais contam novamente. Download indica solicitação, não recebimento do arquivo. Compartilhamento indica sucesso reportado pelo sistema, não recebimento por terceiros.
- Desative em **Configurações → Estatísticas de uso**. Do Not Track e Global Privacy Control, uso offline/arquivo local, localhost, iframe e automação ficam fora da contagem. Não há fila de eventos nem tentativa de contornar bloqueadores. Visitas são estimativas; não há reconstrução retroativa de acessos.
- Painel do responsável: [capivarovisk.goatcounter.com](https://capivarovisk.goatcounter.com/). Mantenha o painel privado. Para não contar seus acessos, desligue as estatísticas no seu navegador (ou use o filtro de IP no painel). O código usa apenas o endpoint público `/count`; nunca inclua chaves ou senhas.
- O algoritmo, histórico, sons e tabuleiro não mudaram.

## Versão 1.6.10 — manutenção, licenças e estabilidade

- Removidos os arquivos de peças e efeitos desativados; os conjuntos em uso e os sons sintetizados continuam iguais.
- Registro de componentes e fontes, avisos de licença completos disponíveis no próprio HTML, inclusive offline. Cburnett e Chessnut foram conferidos com os SVGs exatos distribuídos no Lichess.
- A barra mantém a cor correta na perspectiva do titular; reutilizar uma análise existente respeita a perspectiva da importação atual, sem recalcular a partida.
- Verificações automatizadas de integridade, licenças, HTML, histórico e regressões. Histórico, perfil, preferências e método de classificação foram preservados.
- O projeto é independente e gratuito. Esta limpeza se aplica à versão atual da árvore Git; não reescreve commits antigos.

## Versão 1.6.9 — barra na perspectiva do titular

A barra de avaliação acompanha a perspectiva de quem importou a partida: se você jogou de pretas, suas pretas ficam embaixo na barra. Virar o tabuleiro manualmente continua sem mexer nela.

## Versão 1.6.8 — perspectiva do titular e barra estável

Partida importada do seu perfil (Chess.com ou Lichess) abre a revisão na sua perspectiva, jogando de brancas ou de pretas. E a barra de avaliação não inverte mais ao virar o tabuleiro: as brancas ficam sempre embaixo. A capivara ganhou 36 curiosidades do xadrez brasileiro (Mequinho, Trompowsky, Fier, Supi, Leitão e companhia): são 103 no total.

## Versão 1.6.7 — análise mais rápida e capivara com mais repertório

Sem mexer na qualidade: até 7 workers em aparelhos de 8 núcleos (antes 4), posições repetidas não são reanalisadas em paralelo, resultado mais profundo em cache atende pedidos mais rasos e a verificação de lances críticos reusa as linhas do refino quando o melhor lance e o jogado já estão nelas. A capivara ganhou repertório: 67 curiosidades de xadrez durante a análise, começando de um ponto aleatório a cada partida.

## Versão 1.6.6 — sem Traiçoeiro

A classificação Traiçoeiro foi removida a pedido do Nazareno: são 10 categorias. Lances que antes caíam nela agora são Bom ou Imprecisão pela perda de pontos esperados, e análises salvas antigas exibem esses lances como Bom.

## Versão 1.6.5 — pacote de sons Madeira oca

O pacote padrão de sons agora é o Madeira oca, escolhido pelo Nazareno entre três receitas sintetizadas próprias (12 sons: lance, adversário, captura, xeque, roque, promoção, ilegal, pré-lance, início, fim, empate e 10 s), sob CC0.

## Versão 1.6.4 — peças e sons sem material do Chess.com

As peças e os efeitos anteriores deixaram de integrar a versão publicada. O padrão passou a Cburnett (Colin M. L. Burnett), com Chessnut (Alexis Luengas, Apache 2.0) como opção; Merida e Torneio também saíram do menu. Todos os sons são sintetizados no navegador. Projeto independente, sem afiliação com o Chess.com.

## Versão 1.6.3 — ajuste do compartilhamento

- Atalho de compartilhamento na linha do jogador, com ícone compacto no celular. Não cobre o comentário, mesmo no último lance. O botão completo permanece no cartão de avaliação.
- Apenas ajuste visual; metodologia de análise 1.6.2, dados salvos e geração do cartão permanecem inalterados.

## Versão 1.6.2 — lances brilhantes

- Critérios próprios de sacrifícios e qualidade por faixa de rating. Um lance deve preservar a posição contra a melhor defesa; a perda de centipeões impede que a saturação da curva de pontos esperados premie lances inferiores numa posição ganha.
- Detector de ofertas de sacrifício: simula todas as capturas legais da peça oferecida e comprova mate imediato. A busca independente e a comparação na mesma raiz verificam também a recusa do sacrifício. Essa exceção pode receber !! mesmo em posição já ganha.
- Sacrifícios comuns exigem estabilidade; lances silenciosos com ameaças decisivas e subpromoções podem receber !! em condições estritas. Não há classificação por nome do jogador, FEN específico ou reconhecimento de partidas.
- A metodologia é identificada como 1.6.2. Análises antigas permanecem disponíveis no histórico; a importação de uma partida com método anterior pode gerar uma nova revisão sem apagar a anterior.
- Base conceitual: Le Lionnais (1951), *Les Prix de Beauté aux Échecs*; Levitt e Friedgood (1995), *Secrets of Spectacular Chess*. São heurísticas próprias, não uma réplica ou uma calibração validada do algoritmo do Chess.com. Os limites de perda/precisão existentes não foram modificados.

## Versão 1.6.1 — interface compacta

- Botões Resumo e Nova partida com as mesmas dimensões na revisão, inclusive no celular.
- Setas da máquina e de ameaças lado a lado; variantes, pontos esperados e critérios ficam em **Detalhes da avaliação**, fechado por padrão. O aviso de classificação provisória continua visível.
- Textos iniciais, importação e perfil mais objetivos, mantendo avisos de privacidade e backup. Sem alterações no motor ou no armazenamento.

## Versão 1.6 — perfil, histórico e evolução

Acesse **Meu perfil e evolução** na tela inicial ou **Meu perfil e backup** no histórico.

- **Perfil local:** nome, foto PNG/JPEG/WebP, rating informado e nomes públicos do Chess.com e Lichess. Os nomes ajudam a importar partidas e identificar o lado do jogador; não são contas autenticadas, e não alteram o rating de análise configurado.
- **Salvamento automático:** análises concluídas são salvas em IndexedDB (há opção para desligar em Configurações). A demonstração não é salva automaticamente. Sem limite artificial de 50 avaliações; o histórico é pesquisável e carrega mais itens sob demanda. A capacidade real depende do navegador.
- **Migração:** os registros válidos do histórico anterior são copiados exatamente, incluindo posições, variantes, comentários, avaliações e precisão, em uma transação. A origem antiga permanece como cópia de recuperação, e registros não convertidos são informados. Itens apagados do histórico novo não reaparecem na próxima visita. O usuário pode baixar a cópia original pelo painel de backup.
- **Partidas já analisadas:** PGNs com a mesma identidade (metadados, posição inicial e lances da linha principal) e profundidade selecionada podem reabrir a avaliação salva; o botão Reanalisar permite recalcular. Análises diferentes da mesma partida são preservadas; o salvamento e a importação evitam duplicatas exatas.
- **Meu desempenho:** precisão média, brancas/pretas, resultados, categorias, abertura mais jogada, proporção de erros graves por área e últimas partidas. Só contam os jogos em que é possível identificar o lado do perfil, usando a análise mais recente de cada partida. Dados de metodologias diferentes podem não ser diretamente comparáveis.
- **Backup e restauração:** exporte o perfil, foto e avaliações completas para um JSON. Importe em outro navegador ou dispositivo, mesclando sem apagar o histórico existente e escolhendo se deseja restaurar também o perfil. Arquivos inválidos são rejeitados antes de inserir dados. Há também backup individual no resumo. Os temas, peças, sons personalizados, preferências e cache da engine não integram esse backup.
- **Privacidade e custo:** não há login, sincronização automática entre dispositivos, servidor novo ou serviço pago. Apagar os dados do navegador pode apagar o perfil e o histórico; guarde backups em outro local. As análises e preferências continuam locais.

O motor, as categorias, as peças, os sons e o tabuleiro da 1.5 foram mantidos.

### Verificação da versão 1.6

```sh
node tools/build.cjs
node --test tests/*.cjs
node tools/build.cjs --check
```

A suíte Node.js inclui testes com o Stockfish real e os testes de identidade, validação de backup, migração, perfil e estatísticas. Há também um teste de integração com IndexedDB real no navegador. Para executá-lo com uma instância Chromium de teste e depuração remota, prepare uma página temporária com `node tools/storage-browser.mjs --prepare=storage-test.html`, sirva a pasta em localhost, abra a página nessa instância (porta CDP 9222) e rode `node tools/storage-browser.mjs`. Use uma origem local de teste isolada: o teste reinicializa apenas o armazenamento dessa origem. Em um navegador antigo sem WebAssembly SIMD, `--mock-engine=true` permite testar o fluxo de salvamento sem usar a engine naquele navegador; a engine real segue coberta pela suíte Node.

## Versão 1.5 — análise verificável

- **Comparação na raiz:** avalia o lance jogado e a alternativa do Stockfish na mesma posição e profundidade. Uma busca direcionada (`searchmoves`) pode complementar o MultiPV nos lances críticos. Se a ordem das alternativas muda ou falta evidência comparável, o resultado é sinalizado como provisório.
- **Trocas legais:** a estimativa de sacrifícios considera capturas, recapturas, cravadas, promoção e abertura de raios. Ela é uma medida local de material, não uma prova de vantagem posicional.
- **Categorias especiais:** Brilhante e Excelente exigem evidência comparável e estabilidade. Chance Perdida exige perda relevante de vantagem, e Traiçoeiro exige ameaça concreta. Zero de perda estimada não basta para premiar um lance como Melhor.
- **Precisão:** a mesma perda de pontos esperados alimenta a precisão e as faixas de classificação. Exclui lances forçados quando há outras decisões. A curva de conversão e o desempenho estimado continuam heurísticos, sem equivalência demonstrada ao Elo ou à metodologia do Chess.com.
- **Transparência:** o painel Stockfish informa o método de comparação e a profundidade observada. O resumo informa quantos lances tiveram confirmação. A análise continua local por padrão.
- **Validação:** corpus de 500 partidas públicas, estratificado por rating, e benchmark reproduzível de uma posição por partida. [Metodologia e resultados](data/BENCHMARK.md). As 11 categorias, preferências, peças, sons, tabuleiro, setas e navegação das versões anteriores foram preservados.

Para verificar localmente (Node.js 22+):

```sh
node tools/build.cjs --check
node --test tests/revisao.cjs
node tools/benchmark.cjs --per-band=100 --nodes=10000 --reference=80000 --output=benchmark-local.json
```

## Versão 1.4.6

A seta de voltar ganhou um ícone vetorial compacto, alinhado com a marca e com área de toque própria. As telas de análise em andamento saíram da pilha de retorno, para impedir a reabertura de uma análise já concluída ou cancelada.

## Versão 1.4.5

Toda tela fora da inicial ganhou a seta de voltar no canto superior esquerdo, como no Chess.com: resumo, revisão, histórico, fontes e configurações. A seta volta para a tela anterior de verdade — sair das configurações abertas a partir do resumo retorna ao resumo, não à tela inicial.

## Versão 1.4.4

O resultado final ficou visível: o resumo e o último lance da revisão mostram quem venceu e como — xeque-mate, tempo, desistência, abandono ou empate (acordo, rei afogado, repetição, material insuficiente), lido do cabeçalho Termination do PGN e da posição final. E dá para voltar direto para analisar outra partida, com botão no cabeçalho da revisão e no resumo.

## Versão 1.4.3

A revisão ficou mais perto da experiência do Chess.com: os selos de classificação ficaram menores no canto da casa (e na lista de lances), os selos são os desenhados pelo próprio Nazareno, surgiram as setas grossas de ameaça em vermelho — inclusive em L para cavalo — e a seta do lance da máquina em laranja, cada uma com seu interruptor. Em Configurações, **Meus selos de classificação (SVG)** permite carregar um conjunto próprio de 11 selos, salvo só no navegador do visitante. No computador, os botões de navegação (início, anterior, reproduzir, próximo, fim e virar tabuleiro) saíram de baixo do tabuleiro e foram para o rodapé do painel lateral.

## Versão 1.4.2

Este registro histórico antecede a substituição dos recursos na 1.6.4. Na versão atual, os conjuntos licenciados Cburnett e Chessnut e os quatro pacotes sintetizados funcionam offline. Na revisão, cada lado tem seu próprio som de lance. Captura, xeque, roque, promoção, lance ilegal e mate usam efeitos específicos. Mate usa o som de fim de partida. Os alertas de classificação não se sobrepõem aos lances desse pacote. Em Configurações é possível ouvir todos os arquivos, inclusive os efeitos de pré-lance, oferta de empate e aviso de dez segundos, que não são eventos da revisão.

## Correção da versão 1.4.1

As peças Cburnett e o som Madeira clássica voltaram a ser o padrão. A 1.4 salvava Torneio automaticamente, então as peças Torneio dessa versão voltam para Cburnett uma única vez. O pacote de som escolhido manualmente permanece salvo. Em Configurações, **Restaurar peças e sons da 1.1** recupera os dois padrões sem mudar o volume, o modo silencioso ou o histórico.

Em **Configurações → Minhas peças (PNG)**, selecione as 12 imagens de um conjunto de uma só vez. Cada PNG deve ser quadrado, com até 1024 pixels de lado e 1 MB. O site verifica o conjunto antes de aplicá-lo. As imagens ficam no navegador e também aparecem nos cartões gerados.

Em **Configurações → Meus sons (MP3)**, selecione seus próprios efeitos de até 5 segundos e 1 MB por arquivo. Os nomes aceitos aparecem na lista. Os sons ficam no navegador, em IndexedDB. O botão **Remover MP3** apaga o conjunto importado. As peças e o som padrão podem ser restaurados sem apagar os arquivos.

O lance do lado de cima usa `move-opponent.mp3` se disponível. Na falta desse arquivo, usa `move-self.mp3`. Eventos sem arquivo no pacote personalizado usam Madeira clássica. Pré-lance, oferta de empate e aviso de dez segundos só têm prévia, pois a revisão não é uma partida ao vivo.

## Novidades da versão 1.4

- **Tabuleiro**. Arraste uma peça ou toque na origem e no destino. Pontos indicam casas livres, aros indicam capturas e o roque movimenta rei e torre. O exercício esconde a solução até você jogar ou pedir a resposta.
- **Peças e sons**. Em Configurações, experimente o conjunto Torneio, desenhado para o Capivarovisk. Os sons de madeira são gerados no navegador. Cburnett, Merida e os dois timbres anteriores continuam disponíveis.
- **Revisão**. Abra o painel Stockfish para comparar até três continuações da posição anterior ao lance. As avaliações positivas favorecem as brancas. A profundidade mostra o alcance informado pelo motor.
- **Reanálise**. O orçamento de busca prioriza sacrifícios, decisões críticas e grandes perdas, inclusive nos finais. Uma avaliação mais rasa não substitui uma mais profunda. Quando a nova análise muda o melhor lance, a revisão sinaliza a mudança.
- **Classificação**. A média de precisão desconsidera lances forçados quando existem outras decisões. Alternativas próximas na mesma busca podem ser aceitas no treino, e a classificação de sacrifícios exige evidências de profundidade e estabilidade. Os critérios são do Capivarovisk e dependem do tempo de busca e do aparelho.

### Versão 1.3

A base local inclui 3.865 linhas, 7.982 posições e os 500 códigos ECO. O índice considera posição, turno, roques e captura en passant. A revisão mostra o nome da família em português quando disponível e preserva a variante da base original. Uma partida pode sair da teoria ou seguir uma continuação sem nome registrado.

### Versão 1.2

O projeto separa interface, regras, integração com o motor, análise, áudio, importação e dados. A página publicada continua sendo um único HTML portátil.

### Versão 1.1

- A identificação local de aberturas usa posições alcançadas no tabuleiro. Ela reconhece transposições entre linhas conhecidas e evita antecipar variantes.
- Os relógios ficam associados aos lances da linha principal. O cálculo do tempo gasto considera o incremento em ritmos como 3+2. Se faltar uma das leituras necessárias, o tempo gasto fica em branco.
- Cancelar interrompe a busca e remove as posições pendentes da análise. Você pode iniciar outra partida em seguida.
- Em **Tentar de novo**, a resposta, a avaliação e o gráfico ficam ocultos até você acertar ou pedir a solução.
- Ao promover um peão no tabuleiro interativo, escolha dama, torre, bispo ou cavalo.
- Se a partida termina empatada e a posição final aparece pelo menos três vezes, a revisão assinala a repetição. Uma repetição durante uma partida que continua não encerra a análise.
- O campo de PGN mostra a notação internacional esperada. A revisão continua exibindo os lances em português.

## Telas

Capturas de referência da versão **1.6.5**, com a partida de demonstração (Jogo da Ópera, 1858).

<div align="center">
<img src="docs/tela-inicial.svg" alt="Print real da tela inicial do Capivarovisk no computador" width="860">
<br><em>Tela inicial no computador: PGN, modos de análise e importação por nome de usuário.</em>
<br><br>
<img src="docs/resumo.svg" alt="Print real do resumo da partida no Capivarovisk" width="860">
<br><em>Resumo da partida: precisão, desempenho estimado, gráfico de avaliação e classificação dos lances.</em>
<br><br>
<img src="docs/revisao.svg" alt="Print real da revisão de partida no Capivarovisk" width="860">
<br><em>Revisão lance a lance: tabuleiro, barra de avaliação, seta da máquina e detalhes sob demanda.</em>
<br><br>
<img src="docs/lance-brilhante.svg" alt="Print real de um lance brilhante na revisão do Capivarovisk" width="860">
<br><em>10. Cxb5 de Paul Morphy, classificado como Brilhante, com o atalho de compartilhamento.</em>
<br><br>
<img src="docs/celular.svg" alt="Print real do Capivarovisk no celular" width="340">
<br><em>Visualização responsiva de 390 px em ambiente local de teste (com ajustes de compatibilidade do navegador de captura).</em>
</div>

## Compartilhando um lance brilhante

Achou um `!!` na sua partida? Na revisão, toque em **Compartilhar** e o Capivarovisk monta o cartão na hora.

## Como usar

1. Abra **[xerloki.github.io/capivarovisk](https://xerloki.github.io/capivarovisk/)**.
2. Digite seu nome de usuário e toque em **Do Chess.com** ou **Do Lichess** — ou cole o PGN da partida em notação internacional (por exemplo, `1. e4 e5 2. Nf3 *`).
3. Escolha a partida e a profundidade da análise.
4. Veja o resumo e toque em **Começar a Revisão** para passar lance a lance com a treinadora.

Funciona no celular e no computador. No desktop, a revisão tem tabuleiro grande, fixo na tela e modo tela cheia.

## Privacidade

- Perfil local sem conta autenticada, cadastro remoto ou senha.
- A análise com Stockfish roda **no seu aparelho**; seu PGN não é enviado para servidor nenhum.
- A importação consulta as APIs públicas do Chess.com e do Lichess direto do seu navegador.
- Há duas opções independentes do Lichess. **Bases públicas** envia posições de abertura e final. **Reforço em nuvem** também pode enviar posições do meio-jogo. Ambas ficam desativadas por padrão.
- O perfil e o histórico são armazenados em IndexedDB neste navegador, com backup JSON manual e salvamento automático opcional.
- A versão publicada usa o GoatCounter para contagens agregadas de visitas e ações, sem cookies ou dados das partidas. O serviço recebe dados técnicos da conexão (IP e navegador); apenas a origem do site referenciador (sem caminho/parâmetros) e a largura aproximada da tela podem acompanhar a visita. Veja a [política de privacidade do GoatCounter](https://www.goatcounter.com/privacy). É possível desativar em Configurações; offline não envia nem acumula eventos.

## Executar e desenvolver

Baixe o [ZIP do projeto](https://github.com/xerloki/capivarovisk/archive/refs/heads/main.zip), extraia os arquivos e abra `index.html` em um navegador moderno com suporte a WebAssembly SIMD. Para testar com servidor local, rode `python -m http.server 8000 --bind 127.0.0.1` na pasta do projeto e abra [localhost:8000](http://127.0.0.1:8000).

Edite os módulos em `src/`. A ordem dos arquivos no HTML fica em `src/modules.json`. Eles compartilham o escopo interno da aplicação. Os componentes herdados do pacote original ainda contêm identificadores curtos. Os recursos incorporados ficam em `src/assets` e as dependências pré-compiladas em `src/vendor`.

Com Node.js 22 ou superior, execute na raiz do projeto, sem instalar dependências adicionais.

```sh
node tools/build.cjs
node --test tests/*.cjs
node tools/build.cjs --check
```

O primeiro comando valida as linhas de abertura e gera `index.html`. O teste usa o Stockfish WebAssembly incorporado. O último comando verifica a correspondência entre os fontes e o HTML. Inclua o HTML gerado no commit que irá para o GitHub Pages.

A suíte automatizada usa amostras locais das importações. Ela não mede a disponibilidade das APIs externas. A verificação do GitHub Actions roda em PRs e em alterações da branch principal. Antes de publicar, confirme que o HTML está sincronizado e que os testes passaram.

## Créditos e fontes

- Engine: [Stockfish.js 19.0.2](https://github.com/nmrugg/stockfish.js/tree/6ab3d63f7fe06d609b113f1caff2eac039542843), Stockfish 19 lite, GPLv3. Créditos preservados aos autores e contribuidores, inclusive Chess.com, LLC.
- Peças Cburnett de Colin M. L. Burnett (SVGs do Lichess sob GPL-2.0-or-later; a oferta BSD do autor consta dos créditos) e Chessnut de Alexis Luengas (Apache-2.0).
- Regras, interface e ícones: chess.js (BSD-2-Clause), React, TanStack Query, Tailwind CSS (MIT) e Lucide (ISC/MIT).
- Aberturas do [Lichess](https://github.com/lichess-org/chess-openings/tree/468fab651fdf9d85683f1536b60a90c069b45c32) e base pública usada no benchmark: CC0.
- Classificação e precisão: modelo próprio de pontos esperados com curvas por rating. Sons sintetizados e mascote do projeto.
- Projeto independente, sem afiliação com Chess.com, Lichess ou Stockfish.

Veja o [registro de componentes, fontes e licenças](licenses/README.md) e o [aviso de direitos do projeto](LICENSE.md). As licenças também estão incorporadas ao HTML na tela **Fontes e créditos**.

## Contato

Instagram: **[@nazareno.rar](https://www.instagram.com/nazareno.rar)**

---

<div align="center">

© 2026 Nazareno Santos — Todos os direitos reservados.

</div>
