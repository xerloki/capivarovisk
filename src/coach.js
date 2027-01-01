var og = (A, B) => A[Math.abs(B) % A.length];
function moveComment(A, B, g) {
  let Q = `${A.moveNumber}${A.color === "w" ? "." : "..."} ${A.sanPt}`,
    C = A.bestSanPt,
    f = A.ply * 7 + A.sanPt.length,
    w = A.evalAfter && !A.evalAfter.terminal ? ` A avaliação fica em ${formatEval(A.evalAfter)}.` : "";
  if (A.evalAfter?.reason === "repetition") return Q + " repete a posição pela terceira vez ou mais. A partida terminou empatada.";
  if (A.motifs.includes("mate") || A.san.includes("#")) {
    if (A.category === "great") return `${Q} é xeque-mate — e era o lance decisivo: sem ele, não havia vitória clara. Excelente! Fim da história!`;
    if (A.forced) return `${Q} é xeque-mate, e era o único lance legal. Fim da história!`;
    return `${Q} é xeque-mate. Fim da história! Melhor lance (★): mate na hora, sem perda nenhuma${A.rule?.includes("outros mates") ? " — havia outros mates na posição" : " — a posição já estava ganha"}.`;
  }
  if (A.evalAfter?.terminal === "draw" && (A.category === "blunder" || A.category === "mistake")) return `${Q} encerra a partida em empate — afogamento/material insuficiente numa posição que era para ganhar. ${A.bestSanPt ? `${A.bestSanPt} era o caminho.` : ""}`;
  switch (A.category) {
    case "book":
      {
        if (g.noveltyPly !== null && A.ply === g.noveltyPly - 1) return og([`${Q} ainda é teoria conhecida. A partir do próximo lance, vocês saem do livro.`, `Teoria até aqui com ${Q}. O que vem depois é território novo nesta partida.`], f);
        return og([`${Q} é lance de livro — a teoria aprova.`, `${Q}: caminho conhecido da abertura, sem problemas.`, `Livro. ${Q} já foi jogado muitas vezes por mestres.`], f);
      }
    case "brilliant":
      if(A.brilliantKind==="mate-offer"&&A.brilliantProof?.length){
        const proof=A.brilliantProof[0];
        return `Brilhante! ${Q} oferece material: se ${translateSan(proof.capture)}, ${translateSan(proof.mate)}.`;
      }
      if(A.brilliantKind==="quiet")return `Brilhante! ${Q} cria uma ameaça decisiva sem xeque nem captura.`+w;
      if(A.brilliantKind==="underpromotion")return `Brilhante! ${Q}: a subpromoção é a solução decisiva.`+w;
      return og([`${Q} é brilhante!! Sacrifício de verdade: a peça pode ser capturada, mas a compensação é maior que o material.`, `Brilhante! ${Q} oferece material com compensação suficiente.`, `${Q}!! Sacrifício correto, confirmado pela análise.`], f) + w;
    case "great":
      return og([`${Q} é excelente! Era praticamente o único lance que mantinha a posição de pé — os outros desabavam.`, `Excelente. ${Q} muda o rumo da partida; era o lance crítico da posição.`, `${Q}! Encontrar esse lance não era nada óbvio, e ele salva (ou vira) o jogo.`], f) + w;
    case "best":
      if (A.forced) return `${Q} era forçado — não havia alternativa real.`;
      return og([`${Q} é o melhor lance da posição. Preciso.`, `Melhor lance: ${Q}. A engine assina embaixo.`, `${Q} — exatamente o que a posição pedia.`], f) + w;
    case "excellent":
      return og([`${Q} é ótimo — quase tão bom quanto ${C ?? "o melhor"}.`, `Ótimo lance. ${Q} mantém tudo sob controle.`, `${Q}: escolha sólida, praticamente sem perda.`], f) + w;
    case "good":
      return og([`${Q} é um bom lance, embora ${C ?? "outra opção"} fosse um pouco mais preciso.`, `Bom. ${Q} não estraga nada; só não é o máximo da posição.`], f) + w;
    case "inaccuracy":
      return og([`${Q} é uma imprecisão. ${C ? `${C} mantinha a pressão melhor.` : ""}`, `Imprecisão: ${Q} deixa escapar um pouco da vantagem${C ? `; ${C} era mais preciso` : ""}.`, `${Q}?! Não perde a partida, mas afrouxa a posição.${C ? ` Prefira ${C}.` : ""}`], f) + w;
    case "mistake":
      return y5(A, B, f, "erro") + w;
    case "miss":
      return og([`Chance perdida! O adversário tinha acabado de errar e ${C ?? "o lance certo"} punia na hora. ${Q} deixa a oportunidade escapar.`, `${Q} não aproveita o presente: ${C ? `${C} ganhava material/posição` : "havia punição clara"}. Chance perdida.`, `Era a hora de punir! Depois do erro anterior, ${C ?? "a continuação certa"} decidia; ${Q} perdoa.`], f) + w;
    case "blunder":
      return y5(A, B, f, "capivarada") + w;
  }
}
function y5(A, B, g, Q) {
  let C = `${A.moveNumber}${A.color === "w" ? "." : "..."} ${A.sanPt}`,
    f = A.bestSanPt,
    w = [];
  if (A.motifs.includes("mate-threat-against")) w.push("deixa um mate em 1 disponível para o adversário");
  if (A.sacrifice >= 2) w.push("entrega material sem compensação suficiente");
  if (A.motifs.includes("fork") || A.motifs.includes("double-attack")) w.push("expõe duas peças ao mesmo tempo");
  let e = w[0];
  if (Q === "capivarada") return og([`Capivarada! ${C} ${e ?? "desaba a avaliação de uma vez"}.${f ? ` ${f} era o caminho.` : ""}`, `${C}?? Lance que muda a partida para pior${e ? `: ${e}` : ""}.${f ? ` O certo era ${f}.` : ""}`, `Ai. ${C} é uma capivarada — ${e ?? "a posição não se sustenta depois disso"}.${f ? ` ${f} segurava tudo.` : ""}`], g);
  return og([`${C} é um erro${e ? ` — ${e}` : ""}.${f ? ` ${f} era bem melhor.` : ""}`, `Erro: ${C} entrega a iniciativa${f ? `; ${f} mantinha o equilíbrio` : ""}.`, `${C}? A posição pedia ${f ?? "outra coisa"}; assim, o adversário assume o comando.`], g);
}
function coachSummary(A) {
  let B = A.counts.w.blunder + A.counts.w.mistake,
    g = A.counts.b.blunder + A.counts.b.mistake,
    Q = A.moves.filter(w => w.category === "brilliant"),
    C = [...A.moves].reverse().find(w => w.loss >= 0.18),
    f = A.result === "1-0" ? A.white : A.result === "0-1" ? A.black : null;
  if (Q.length) {
    let w = Q[0];
    return `${w.color === "w" ? A.white : A.black} jogou um lance brilhante (${w.moveNumber}${w.color === "w" ? "." : "..."} ${w.sanPt})! Vale rever esse momento com calma.`;
  }
  if (C && C.phase === "endgame") return `Um erro no final fez ${C.color === "w" ? A.white : A.black} perder a vantagem que construiu; um bom momento para revisar!`;
  if (f && Math.abs(A.accuracy.w - A.accuracy.b) >= 12) return `${f} dominou a precisão do início ao fim. Vamos ver onde a partida se decidiu?`;
  if (B + g >= 6) return `Partida maluca, cheia de viradas! ${B + g} erros graves no total — ótima para aprender.`;
  if (A.accuracy.w >= 88 && A.accuracy.b >= 88) return "Partida de altíssimo nível dos dois lados. Precisão rara de ver!";
  if (f) return `${f} levou a melhor, mas a partida teve momentos críticos dos dois lados. Bora revisar?`;
  return "Partida equilibrada, com chances para os dois lados. Vamos aos momentos-chave!";
}
var vv = ["Stanley Kubrick jogava xadrez por dinheiro em uma praça de Washington para pagar suas refeições quando tinha 20 e poucos anos.", "O jogo mais longo teoricamente possível tem 5.949 lances.", 'A palavra "xeque-mate" vem do persa "shah mat": o rei está morto (ou indefeso).', "O número de partidas possíveis de xadrez (número de Shannon) é maior que o de átomos no universo observável.", "Em 1997, o Deep Blue da IBM venceu Garry Kasparov — primeira vitória de máquina sobre um campeão mundial em match clássico.", "O cavalo é a única peça que pode pular sobre as outras.", "A dama nem sempre foi poderosa: na Idade Média ela andava só uma casa na diagonal.", "Paul Morphy, aos 21 anos, derrotou praticamente todos os mestres da Europa em 1858.", "O roque é o único lance em que duas peças se movem ao mesmo tempo.", "Capablanca perdeu apenas 35 partidas em toda a carreira adulta.", "O primeiro torneio internacional de xadrez foi em Londres, em 1851, vencido por Adolf Anderssen.", "Um peão pode promover a qualquer peça, exceto rei — inclusive uma segunda dama.", "Magnus Carlsen ficou invicto por 125 partidas clássicas seguidas entre 2018 e 2020.", "A Defesa Pirc leva o nome do mestre esloveno Vasja Pirc.", "Bobby Fischer aprendeu xadrez aos 6 anos com um conjunto comprado numa loja de doces.", "O tabuleiro tem 64 casas — e a lenda do trigo no tabuleiro dobra a cada casa até passar da produção mundial.", "O xadrez nasceu na Índia, por volta do século VI, com o nome de chaturanga.", "A partida mais longa de um Mundial foi Karpov x Korchnoi, em 1978: 124 lances.", "O recorde de partidas simultâneas às cegas é de Timur Gareyev: 48 tabuleiros em 2016.", "Judit Polgár foi a mulher que chegou mais alto no ranking mundial: 8ª do mundo em 2005.", "O primeiro campeão mundial oficial foi Wilhelm Steinitz, em 1886.", "A notação algébrica que usamos hoje só virou padrão mundial nos anos 1970.", "Um rei e um bispo sozinhos nunca dão xeque-mate: falta material.", "Dois cavalos sozinhos também não forçam mate contra um rei pelado.", "O mate mais rápido possível tem só dois lances: é o mate do tolo.", "O mate do pastor, em quatro lances, é a armadilha mais famosa entre iniciantes.", "Capablanca propôs mudar as regras do xadrez porque temia o empate inevitável.", "Em 1972, Fischer x Spassky foi chamado de Match do Século, em plena Guerra Fria.", "Fischer chegou a 2785 de rating em 1972, um abismo para a época.", "Carlsen atingiu 2882 de rating em 2014, o maior da história.", "O rating Elo leva o nome do físico húngaro-americano Arpad Elo.", "A FIDE, federação mundial de xadrez, foi fundada em Paris em 1924.", "O lema da FIDE é Gens una sumus: somos uma só família.", "Nas Olimpíadas de xadrez, o Brasil já foi 7º colocado, em 1952 e 1972.", "Henrique Mecking, o Mequinho, foi o maior enxadrista brasileiro e chegou a 3º do mundo.", "Mequinho venceu o Interzonal de 1973, em Petrópolis, com só 21 anos.", "A Defesa Siciliana é a resposta mais popular contra 1.e4 em alto nível.", "Depois de 1.e4 e5, a abertura mais jogada da história é a Ruy López, ou Espanhola.", "O Gambito da Dama ficou famoso de novo com a série da Netflix de 2020.", "Beth Harmon, da série, foi inspirada em parte na trajetória de Bobby Fischer.", "O xadrez por correspondência já foi jogado por carta, com partidas durando anos.", "Hoje, no xadrez por correspondência com engine, quase tudo termina empatado.", "O Stockfish, a engine que analisa aqui, é um projeto de código aberto mantido por voluntários.", "Uma engine moderna avalia milhões de posições por segundo.", "O AlphaZero aprendeu xadrez jogando contra si mesmo por algumas horas, em 2017.", "Em 2017, o AlphaZero venceu o Stockfish da época em match de 100 partidas.", "O primeiro programa de xadrez foi escrito por Alan Turing, em 1951, no papel.", "Turing chegou a simular seu programa à mão, lance a lance, porque não havia computador pra rodá-lo.", "Claude Shannon estimou em 1950 que resolver o xadrez por força bruta é impossível.", "O número de posições legais do xadrez é estimado em cerca de 10 elevado a 44.", "Um peão na sétima fileira vale quase uma dama: está a um passo da promoção.", "Promover a cavalo, em vez de dama, às vezes é o único lance que vence.", "O rei é uma peça forte no final: no centro, ele vale como uma peça menor.", "Bispos de cores opostas tendem ao empate, mesmo com peões a mais.", "A torre atrás do peão passado é um princípio clássico de finais, de Tarrasch.", "Philidor dizia que os peões são a alma do xadrez, já no século XVIII.", "A primeira partida registrada com notação completa é de 1475, na Espanha.", "O livro de xadrez mais antigo impresso é de Luis Ramírez de Lucena, de 1497.", "Na Idade Média, o xadrez era chamado de jogo dos reis nas cortes europeias.", "O desenho atual das peças, o Staunton, foi criado em 1849 e virou padrão mundial.", "Howard Staunton, que dá nome às peças, foi o melhor jogador do mundo nos anos 1840.", "O relógio de xadrez foi inventado em 1883, para acabar com partidas infinitas.", "Antes do relógio, um jogador chegou a pensar por mais de duas horas num único lance.", "Vishy Anand, da Índia, foi campeão mundial e é ídolo num país de 1,4 bilhão de pessoas.", "Ding Liren foi o primeiro campeão mundial da China, em 2023.", "Gukesh, da Índia, virou o campeão mundial mais jovem da história em 2024, aos 18 anos.", "Capivara também joga: o maior roedor do mundo é brasileiro e adora uma boa posição."];
