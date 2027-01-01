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
    case "tricky":
      return og([`${Q} é traiçoeiro!? Não é a primeira escolha da engine, mas cria um problema prático enorme: quase toda resposta natural perde.`, `Traiçoeiro! ${Q} arma uma armadilha — só respostas muito precisas seguram a posição.`, `${Q}!? Lance especulativo e venenoso: a engine não refuta de imediato e o adversário precisa andar na corda bamba.`], f) + w;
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
var vv = ["Stanley Kubrick jogava xadrez por dinheiro em uma praça de Washington para pagar suas refeições quando tinha 20 e poucos anos.", "O jogo mais longo teoricamente possível tem 5.949 lances.", 'A palavra "xeque-mate" vem do persa "shah mat": o rei está morto (ou indefeso).', "O número de partidas possíveis de xadrez (número de Shannon) é maior que o de átomos no universo observável.", "Em 1997, o Deep Blue da IBM venceu Garry Kasparov — primeira vitória de máquina sobre um campeão mundial em match clássico.", "O cavalo é a única peça que pode pular sobre as outras.", "A dama nem sempre foi poderosa: na Idade Média ela andava só uma casa na diagonal.", "Paul Morphy, aos 21 anos, derrotou praticamente todos os mestres da Europa em 1858.", "O roque é o único lance em que duas peças se movem ao mesmo tempo.", "Capablanca perdeu apenas 35 partidas em toda a carreira adulta.", "O primeiro torneio internacional de xadrez foi em Londres, em 1851, vencido por Adolf Anderssen.", "Um peão pode promover a qualquer peça, exceto rei — inclusive uma segunda dama.", "Magnus Carlsen ficou invicto por 125 partidas clássicas seguidas entre 2018 e 2020.", "A Defesa Pirc leva o nome do mestre esloveno Vasja Pirc.", "Bobby Fischer aprendeu xadrez aos 6 anos com um conjunto comprado numa loja de doces.", "O tabuleiro tem 64 casas — e a lenda do trigo no tabuleiro dobra a cada casa até passar da produção mundial."];
