# Registro de componentes e fontes — Capivarovisk 1.6.10

Este registro distingue os recursos próprios dos componentes incorporados sob licença de terceiros. Os textos de licença são entregues no repositório e no HTML portátil, na tela **Fontes e créditos**.

## Motor

**Stockfish.js 19 lite, single-thread (WebAssembly)** — GPL-3.0. O cabeçalho original é preservado: Stockfish.js (c) 2026 Chess.com, LLC, baseado em Stockfish de T. Romstad, M. Costalba, J. Kiiski, G. Linscott e outros contribuidores; redes de Chris Bao (sscg13).

- [Texto GPLv3](STOCKFISH-GPL-3.0.txt).
- [Código-fonte correspondente upstream, tag v19.0.2, commit 6ab3d63f7fe06d609b113f1caff2eac039542843](https://github.com/nmrugg/stockfish.js/tree/6ab3d63f7fe06d609b113f1caff2eac039542843), incluindo código C++, JavaScript, instruções e scripts de compilação.
- [Arquivo completo do código-fonte upstream](https://github.com/nmrugg/stockfish.js/archive/6ab3d63f7fe06d609b113f1caff2eac039542843.zip) e [release original](https://github.com/nmrugg/stockfish.js/releases/tag/v19.0.2).
- [Stockfish, projeto original](https://github.com/official-stockfish/Stockfish).
- A integração local está em `src/vendor/stockfish.js`, `src/engine.js` e `tools/build.cjs`. O WASM extraído do HTML corresponde byte a byte ao WASM oficial de v19.0.2 (também presente em v19.0.1): SHA-256 `ee4f115bdb2d32cadf96cada104a05b5ec257d7ad6f57582190b49bc71f096de`. O JS incorporado foi identificado como da série v19.0.2 pela lógica de fila de `ucinewgame` introduzida nesse release. O empacotamento existente não tem o mesmo hash do arquivo JS oficial; sua forma distribuída pode ser extraída sem alterações pelo comando abaixo. Não foi feita uma reconstrução byte a byte do wrapper upstream.
- `node tools/extract-stockfish.cjs <pasta>` extrai os dois arquivos exatos, com seus hashes. O Capivarovisk executa o motor em um Web Worker por mensagens UCI; esta nota não altera as condições das licenças do motor.

## Peças

| Conjunto | Autor | Origem da cópia incorporada | Licença |
|---|---|---|---|
| Cburnett | Colin M. L. Burnett | [Lichess, 12 arquivos](https://github.com/lichess-org/lila/tree/f95fcb7071fad7bdbce5ceb91bed93617d423d72/public/piece/cburnett) | [GPL-2.0-or-later](CBURNETT-GPL-2.0.txt), conforme o [COPYING do Lichess](https://github.com/lichess-org/lila/blob/f95fcb7071fad7bdbce5ceb91bed93617d423d72/COPYING.md). |
| Chessnut | Alexis Luengas, copyright 2015 | [Lichess, 12 arquivos](https://github.com/lichess-org/lila/tree/f95fcb7071fad7bdbce5ceb91bed93617d423d72/public/piece/chessnut); [projeto do autor](https://github.com/LexLuengas/chessnut-pieces) | [Apache-2.0](CHESSNUT-APACHE-2.0.txt), [aviso de autoria](CHESSNUT-COPYRIGHT.txt). |

Os 24 SVGs incorporados nessas duas famílias correspondem exatamente aos respectivos blobs do Lichess registrados em `assets.json`. O autor de Cburnett também oferece as peças originais sob licenças alternativas na [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Chess_klt45.svg); preservamos o [aviso BSD-3-Clause](CBUNNETT-BSD-3.txt), mas identificamos a licença da distribuição exata utilizada (Lichess, GPL-2.0-or-later). Não se pressupõe que a oferta alternativa cubra alterações posteriores de terceiros. Cada SVG em `src/assets/pieces.js` e `src/assets/chessnut.js` é o próprio formato-fonte em base64; seus bytes podem ser decodificados sem alteração.

## Dependências da interface e regras

| Componente | Fonte | Aviso |
|---|---|---|
| chess.js | [Jeff Hlywa](https://github.com/jhlywa/chess.js) | [BSD-2-Clause](CHESS-JS-BSD-2-CLAUSE.txt) |
| React/React DOM (19.2.5 mostrado no bundle) e Scheduler | [React](https://github.com/react/react/tree/v19.2.5) | [MIT](REACT-MIT.txt) |
| TanStack Query | [TanStack Query](https://github.com/TanStack/query) | [MIT](TANSTACK-QUERY-MIT.txt) |
| Tailwind CSS 4.1.14 | [Tailwind CSS](https://github.com/tailwindlabs/tailwindcss/tree/v4.1.14) | [MIT](TAILWIND-MIT.txt) |
| Lucide e ícones derivados de Feather | [Lucide](https://github.com/lucide-icons/lucide) | [ISC e MIT](LUCIDE-ISC.txt) |

A aplicação herdou arquivos pré-compilados (`src/vendor/ui.js`, `src/vendor/chess.js`); não há lockfile original que permita certificar as versões exatas de chess.js, TanStack Query ou Lucide. Foram identificados os componentes e preservados seus avisos upstream. Uma futura recompilação verificável poderá fixar as versões sem alterar o comportamento nesta manutenção.

## Dados e recursos próprios

- Aberturas: [lichess-org/chess-openings](https://github.com/lichess-org/chess-openings/tree/468fab651fdf9d85683f1536b60a90c069b45c32), [CC0 1.0](../data/CC0.txt). O corpus do benchmark tem origem na base pública do Lichess (ver [protocolo](../data/BENCHMARK.md)).
- Sons: os quatro timbres são sintetizados por `src/audio.js`, sem efeitos de terceiros incorporados. O pacote Madeira oca está dedicado sob [CC0 1.0](../data/CC0.txt), conforme [aviso](../LICENSE.md). Sons e peças personalizados, carregados opcionalmente, ficam no aparelho do usuário e não são distribuídos pelo projeto.
- Mascote e selos: elementos próprios do projeto, produzidos com auxílio de IA conforme os registros existentes. Não é afirmada exclusividade jurídica automática sobre material gerado por IA.
- O site importa dados públicos das APIs de Chess.com e Lichess quando solicitado, sujeito às condições das APIs de origem. Não é afiliado, patrocinado ou endossado por essas plataformas.

Esta é uma regularização da distribuição atual, não uma certificação jurídica nem uma eliminação de arquivos em commits históricos.
