const REVIEW_METHODOLOGY = "1.6.2";
var clampValue = (A, B, g) => Math.max(B, Math.min(g, A)),
  p5 = A => clampValue(A, 400, 3000);
function Cj(A) {
  return clampValue(0.002 + 0.0000025 * p5(A), 0.003, 0.0095);
}
function K5(A, B) {
  return 1 / (1 + Math.exp(-B * A));
}
function expectedPoints(A, B, g, Q) {
  if (Q) return ue(Q);
  if (B !== null) {
    if (B === 0) return 0.5;
    let C = 0.002 + 0.001 * Math.min(20, Math.abs(B));
    return B > 0 ? 1 - C : C;
  }
  return K5(A ?? 0, Cj(g));
}
function lossCategory(A) {
  if (A <= 0.03) return "excellent";
  if (A <= 0.05) return "good";
  if (A <= 0.1) return "inaccuracy";
  if (A <= 0.2) return "mistake";
  return "blunder";
}
function winningChances(A, B, g) {
  if (g) return ue(g) * 100;
  if (B === 0) return 50;
  let Q = B !== null ? B > 0 ? 1000 : -1000 : Math.max(-1000, Math.min(1000, A ?? 0));
  return 50 + 50 * (2 / (1 + Math.exp(-0.00368208 * Q)) - 1);
}
function accuracyByLoss(A) {
  return clampValue(103.17 * Math.exp(-6 * A) - 3.17, 0, 100);
}
function k5(A, B) {
  let g = Math.max(0, A - B);
  return clampValue(103.1668 * Math.exp(-0.04354 * g) - 3.1669 + 1, 0, 100);
}
function buildReview(A, B, g, Q, C, f, w = {}) {
  const repeated = repetitionDraw(A);
  let e = A.headers,
    D = readRating(e.WhiteElo),
    a = readRating(e.BlackElo),
    c = w.defaultRating ?? 1500,
    o = M => (M === "w" ? D : a) ?? c,
    n = new Set();
  for (let M = 0; M < Math.min(A.moves.length, openingData.longest); M++) {
    if (!g.bookPlies.has(M)) break;
    n.add(M);
  }
  let t = {
      ...g,
      bookPlies: n
    },
    s = B.map((M, u) => {
      if (repeated && u === A.moves.length) return repeated;
      let y = M?.fen ?? (u < A.moves.length ? A.moves[u]?.fenBefore : A.moves.at(-1)?.fenAfter);
      return (y ? terminalEvaluation(y) : null) ?? M;
    }),
    i = A.moves.map((M, u) => {
      let y = o(M.color),
        v = s[u] ?? null,
        b = s[u + 1] ?? null,
        comparison = rootComparison(v,b,M),
        K = comparison.best ?? v?.lines[0] ?? null,
        aA = v?.lines[1] ?? null,
        BA = b?.lines[0] ?? null,
        wA = K?.pv[0] ?? v?.tablebase?.bestUci ?? null,
        O = wA !== null && M.uci === wA && v?.bestVerified!==false && BA?.reason!=="repetition",
        EA = EB => {
          if (!EB) return null;
          let Ye = expectedPoints(EB.cp, EB.mate, y, EB.terminal);
          return M.color === "w" ? Ye : 1 - Ye;
        },
        CB = BA?.reason === "repetition" ? "draw" : terminalStatus(M.fenAfter),
        pA = CB === null ? null : M.color === "w" ? ue(CB) : 1 - ue(CB),
        yA = EA(K) ?? 0.5,
        IB = pA ?? EA(comparison.played) ?? 0.5,
        SB = sameDepth(v?.lines?.[0],aA) ? EA(aA) : null,
        qB = SB === null ? 0 : clampValue(EA(v.lines[0]) - SB, 0, 1),
        HB = M.san.includes("#") || CB === (M.color === "w" ? "white-mate" : "black-mate"),
        z = K !== null && K.mate !== null && K.mate !== 0 && (K.mate ?? 0) > 0 === (M.color === "w"),
        fA = K !== null && K.mate !== null && K.mate !== 0 && (K.mate ?? 0) > 0 !== (M.color === "w"),
        judged = comparison.played ?? BA,
        FA = HB || judged !== null && judged.mate !== null && judged.mate !== 0 && (judged.mate ?? 0) > 0 === (M.color === "w"),
        _B = judged !== null && judged.mate !== null && judged.mate !== 0 && (judged.mate ?? 0) > 0 !== (M.color === "w"),
        NA = _B && Math.abs(judged?.mate ?? 0) === 1,
        $B = clampValue(yA - IB, 0, 1);
      if (HB) $B = 0;
      if (z && FA) $B = Math.min($B, 0.01);

      
      let jg = n.has(u),
        Vg = legalMoveCount(M.fenBefore),
        MQ = Vg <= 1;
      if (MQ || O) { $B = 0; }
      const equivalent = !O && !CB && !NA && !_B && comparison.confirmed &&
        equivalentMove([comparison.best,comparison.played],M.uci);
      if(equivalent){ $B=0; }
      let exchange = legalExchange(M.fenBefore,M.uci),
        RQ = exchange.offered,
        fC = exchange.net,
        jC = RQ,
        wC = moveMotifs(M.fenBefore, M.uci, M.fenAfter),
        Xg = ln(M.fenBefore, M.uci, M.fenAfter),
        VC = wA && wA !== M.uci ? ln(M.fenBefore, wA, ej(M.fenBefore, wA) ?? M.fenAfter) : Xg,
        eC = gamePhase(M.fenBefore, u),
        DC = u > 0 ? A.moves[u - 1] : void 0,
        Ne = !!DC && DC.to === M.to && !!DC.captured && !!M.captured,
        TC = 0,
        rB = b?.lines ?? [];
      if (sameDepth(rB[0],rB[1])) {
        let EB = expectedPoints(rB[0].cp, rB[0].mate, y, rB[0].terminal),
          PB = expectedPoints(rB[1].cp, rB[1].mate, y, rB[1].terminal);
        TC = Math.abs(EB - PB);
      }
      let Fg = HB ? Dj(M.fenBefore) : 0,
        brillante = brillianceEvidence(v,b,M,y),
        provaMate = mateOfferProof(M.fenBefore,M.uci),
        {
          category: Hg,
          rule: P,
          brilliantKind
        } = classifyMove({
          ply: u,
          color: M.color,
          uci: M.uci,
          bestUci: wA,
          isEngineBest: O,
          equivalent,
          confirmed:comparison.confirmed,
          brilliantEvidence: brillante,
          mateOffer: provaMate,
          consistent: comparison.confirmed && !v?.refinement?.volatile && !b?.refinement?.volatile &&
            !v?.refinement?.changed && (v?.lines[0]?.depth??0)>=14 && sameDepth(v?.lines[0],aA),
          loss: $B,
          epBest: yA,
          epAfter: IB,
          epSecond: SB,
          secondGap: qB,
          replyGap: TC,
          isBook: jg,
          forced: MQ,
          legalCount: Vg,
          gross: RQ,
          see: fC,
          threats: Xg,
          bestThreats: VC,
          rating: y,
          piece: M.piece,
          capturedValue: M.captured ? vB[M.captured] ?? 0 : 0,
          promotion: !!M.promotion,
          promotionPiece: M.promotion,
          inCheckBefore: inCheck(M.fenBefore),
          playedMate: HB,
          matingMoveCount: Fg,
          bestMateForMover: z,
          bestMateAgainst: fA,
          afterMateForMover: FA,
          afterMateAgainst: _B,
          afterMateIn1Against: NA,
          terminalAfter: CB,
          capture: !!M.captured,
          check: M.san.includes("+") || M.san.includes("#"),
          isRecapture: Ne,
          retreat: isRetreat(M.fenBefore, M.uci),
          mateReplyShare: Xg.includes("mate-threat") ? L5(M.fenAfter) : 0,
          bestCpForMover: K ? m5(K, M.color) : null
        }),
        AA = A.clocks[u] ?? null,
        hA = u >= 2 ? A.clocks[u - 2] ?? null : null,
        GA = spentSeconds(e.TimeControl, hA, AA);
      return {
        ply: u,
        moveNumber: parseInt(M.fenBefore.split(" ")[5] ?? "", 10) || Math.floor(u / 2) + 1,
        color: M.color,
        san: M.san,
        sanPt: translateSan(M.san),
        uci: M.uci,
        from: M.from,
        to: M.to,
        fenBefore: M.fenBefore,
        fenAfter: M.fenAfter,
        category: Hg,
        loss: $B,
        epBefore: yA,
        epAfter: IB,
        accLoss: $B,
        rule: equivalent && Hg==="best" ? "Alternativa equivalente na mesma busca (até 0,10 peão ou mesmo mate)." : P,
        ...(brilliantKind ? {brilliantKind, brilliantEvidence:brillante, brilliantProof:brilliantKind==="mate-offer" ? provaMate : null} : {}),
        comparison:{method:comparison.method,confirmed:comparison.confirmed,depthBefore:K?.depth??0,depthAfter:comparison.played?.depth??0},
        ratingUsed: y,
        seeNet: fC,
        accuracy: accuracyByLoss($B),
        evalBefore: K,
        evalAfter: terminalLine(M.fenAfter) ?? BA,
        bestUci: wA,
        bestSanPt: wA ? toLocalSan(M.fenBefore, wA) : null,
        bestPvSanPt: K ? variationSan(M.fenBefore, K.pv, 8) : [],
        secondGap: qB,
        forced: MQ,
        book: Hg==="book",
        sacrifice: jC,
        comment: "",
        motifs: wC,
        clockSec: AA,
        timeSpentSec: GA,
        phase: eC,
        domain: aj(eC, jg, M, qB, wC)
      };
    });
  detectMissedChances(i);
  for (let M of i) M.comment = moveComment(M, i[M.ply - 1] ?? null, t);
  let h = M => {
      return decisionAccuracy(i.filter(move=>move.color===M));
    },
    F = M => {
      let u = i.filter(K => K.color === M);
      if (!u.length) return 0;
      let y = u.map(K => {
          let aA = K.evalBefore ? winningChances(K.evalBefore.cp, K.evalBefore.mate, K.evalBefore.terminal) : 50,
            BA = terminalLine(K.fenAfter) ?? K.evalAfter,
            wA = BA ? winningChances(BA.cp, BA.mate, BA.terminal) : aA;
          return M === "w" ? k5(aA, wA) : k5(100 - aA, 100 - wA);
        }),
        v = y.reduce((K, aA) => K + aA, 0) / y.length,
        b = y.length / y.reduce((K, aA) => K + 1 / Math.max(1, aA), 0);
      return (v + b) / 2;
    },
    H = {
      w: emptyCounts(),
      b: emptyCounts()
    };
  for (let M of i) H[M.color][M.category]++;
  let d = e.Result ?? "*",
    R = {
      w: estimatePerformance(h("w"), d === "1-0" ? 1 : d === "0-1" ? 0 : 0.5, a),
      b: estimatePerformance(h("b"), d === "0-1" ? 1 : d === "1-0" ? 0 : 0.5, D)
    },
    r = i.filter(M => ["brilliant", "great", "tricky", "miss", "blunder", "mistake"].includes(M.category) || M.san.includes("#")).map(M => M.ply),
    J = {
      headers: e,
      white: e.White ?? "Brancas",
      black: e.Black ?? "Pretas",
      whiteElo: D,
      blackElo: a,
      result: d,
      openingEco: g.eco,
      openingName: g.name,
      openingVariation: g.variation ?? "",
      noveltyPly: g.noveltyPly,
      moves: i,
      methodologyVersion:REVIEW_METHODOLOGY,
      comparisonStats:{total:i.length,confirmed:i.filter(m=>m.comparison.confirmed||m.forced).length},
      evals: s,
      accuracy: {
        w: h("w"),
        b: h("b")
      },
      lichessAccuracy: {
        w: F("w"),
        b: F("b")
      },
      counts: H,
      gameRating: R,
      domains: {
        w: b5(i, "w"),
        b: b5(i, "b")
      },
      criticalPlies: r,
      summary: "",
      engineLabel: Q,
      modeLabel: C,
      pgn: f,
      timeControlLabel: null,
      dateLabel: e.Date && e.Date !== "????.??.??" ? e.Date : null
    };
  return J.summary = coachSummary(J), J;
}
function detectMissedChances(moves) {
  for (const m of moves) {
    if (!m.comparison?.confirmed || !["good","inaccuracy","mistake"].includes(m.category)) continue;
    if (m.evalAfter?.terminal || terminalStatus(m.fenAfter) || m.seeNet<=-2) continue;
    const gain=m.bestUci && m.bestUci!==m.uci ? exchangeValue(m.fenBefore,m.bestUci):0;
    const mate=m.evalBefore?.mate && (m.evalBefore.mate>0)===(m.color==="w");
    // Uma chance perdida deve alterar de modo relevante a vantagem, não apenas desperdiçar material em posição ganha.
    if (m.loss>=0.05 && m.epBefore>=0.70 && m.epAfter>=0.42 && m.epAfter<=0.84 &&
        (gain>=2.5 || mate || m.epBefore>=0.90)) {
      m.category="miss";
      m.rule="Havia uma oportunidade concreta de obter vantagem decisiva; a comparação na mesma raiz indica que o lance desperdiçou parte relevante dessa vantagem.";
    }
  }
}
function m5(A, B) {
  if (A.cp === null) return null;
  return B === "w" ? A.cp : -A.cp;
}
function ej(A, B) {
  try {
    let g = new oA(A);
    return g.move({
      from: B.slice(0, 2),
      to: B.slice(2, 4),
      promotion: B[4]
    }) ? g.fen() : null;
  } catch {
    return null;
  }
}
function Dj(A) {
  try {
    return new oA(A).moves({
      verbose: !0
    }).filter(B => B.san.includes("#")).length;
  } catch {
    return 0;
  }
}
function readRating(A) {
  if (!A) return null;
  let B = parseInt(A, 10);
  return isFinite(B) && B > 0 ? B : null;
}
function emptyCounts() {
  let A = {};
  for (let B of BC) A[B] = 0;
  return A;
}
function estimatePerformance(A, B, g) {
  let Q = 300 + 18.5 * A + (B - 0.5) * 120;
  if (g) Q = Q * 0.65 + (g + (B - 0.5) * 400) * 0.35;
  return Math.max(100, Math.round(Q / 100) * 100);
}
function aj(A, B, g, Q, C) {
  if (A === "endgame") return "endgame";
  if (B || A === "opening") return "opening";
  return !!g.captured || g.san.includes("+") || Q >= 0.08 || C.some(w => ["fork", "double-attack", "sacrifice", "mate-threat-against"].includes(w)) ? "tactics" : "strategy";
}
var kv = {
  opening: "Abertura",
  tactics: "Táticas",
  strategy: "Estratégia",
  endgame: "Final"
};
function b5(A, B) {
  return Object.keys(kv).map(g => {
    let Q = A.filter(f => f.color === B && f.domain === g);
    if (Q.length < 2) return {
      key: g,
      label: kv[g],
      rating: null,
      accuracy: null,
      moves: Q.length
    };
    let C = Q.reduce((f, w) => f + w.accuracy, 0) / Q.length;
    return {
      key: g,
      label: kv[g],
      rating: Math.round(300 + 18.5 * C),
      accuracy: C,
      moves: Q.length
    };
  });
}
var formatPoints = A => A.toFixed(2).replace(".", ",");
// Critérios próprios, por faixa de rating. A perda de pontos esperados NÃO
// substitui o limite em centipeões: em posições ganhas a curva satura.
function brilliancePolicy(rating) {
  if(rating<=1000)return {loss:.035,cp:150,offer:1.5,after:.40,second:.96,gap:.22,depth:11};
  if(rating<=1500)return {loss:.03,cp:125,offer:1.8,after:.43,second:.94,gap:.25,depth:12};
  if(rating<=2000)return {loss:.025,cp:105,offer:2,after:.45,second:.92,gap:.28,depth:12};
  if(rating<=2400)return {loss:.018,cp:85,offer:2.5,after:.47,second:.90,gap:.30,depth:13};
  return {loss:.012,cp:65,offer:3,after:.50,second:.88,gap:.33,depth:14};
}
function brillianceEvidence(before,after,move,rating) {
  const policy=brilliancePolicy(rating),global=before?.lines?.[0],reply=after?.lines?.[0];
  if(!global?.pv?.[0]||!reply||before.incomplete||before.bestVerified===false||
     global.depth<policy.depth||reply.depth<policy.depth-2||reply.terminal)return null;
  const rootCandidate=before.lines.find(l=>l.pv?.[0]===move.uci);
  let best=global,played=sameDepth(global,rootCandidate)?rootCandidate:null,method="multipv";
  // Uma busca direcionada pode inverter o primeiro lugar. Isso não prova o
  // melhor global, mas permite comprovar a proximidade ao melhor conhecido.
  for(const paired of [before.comparison,before.brilliancePair]){
    if(!paired||paired.incomplete||paired.bestVerified===false)continue;
    const first=paired.lines.find(l=>l.pv?.[0]===global.pv[0]);
    const candidate=paired.lines.find(l=>l.pv?.[0]===move.uci);
    if(!sameDepth(first,candidate)||first.depth<policy.depth||played&&first.depth<played.depth)continue;
    if(![first,candidate].includes(paired.lines[0]))continue;
    best=paired.lines[0];played=candidate;method="paired";
  }
  if(!played || played.depth<policy.depth)return null;
  const sign=move.color==="w"?1:-1;
  const ep=l=>{const p=expectedPoints(l.cp,l.mate,rating,l.terminal);return sign===1?p:1-p;};
  const favorableMate=l=>l.mate!=null&&l.mate!==0&&l.mate*sign>0;
  const unfavorableMate=l=>l.mate!=null&&l.mate!==0&&l.mate*sign<0;
  const cpGap=(a,b)=>a.cp!=null&&b.cp!=null?Math.max(0,(a.cp-b.cp)*sign):
    favorableMate(b)?0:favorableMate(a)?Infinity:null;
  const loss=Math.max(0,ep(best)-ep(played)), checkLoss=Math.max(0,ep(played)-ep(reply));
  const cpLoss=cpGap(best,played),checkCp=cpGap(played,reply),globalCp=cpGap(global,reply);
  // Em uma posição decididamente favorável, uma oferta cuja aceitação é
  // mate comprovado pode tolerar até meio peão extra de diferença na raiz.
  const cpLimit=policy.cp+(ep(best)>=.93&&ep(played)>=.90&&mateOfferProof(move.fenBefore,move.uci)?50:0);
  // Busca independente da resposta para barrar armadilhas refutáveis. Margem
  // maior só aqui, pois são posições/profundidades diferentes.
  const sound=!unfavorableMate(best)&&!unfavorableMate(played)&&!unfavorableMate(reply)&&
    cpLoss!==null&&cpLoss<=cpLimit&&loss<=policy.loss&&
    ep(played)>=policy.after&&ep(reply)>=policy.after&&
    checkLoss<=policy.loss+.035&&checkCp!==null&&checkCp<=cpLimit+80&&
    globalCp!==null&&globalCp<=cpLimit+100;
  return {sound,loss,cpLoss,depth:played.depth,method,epAfter:ep(played)};
}
function classifyBrilliance(A,second) {
  const p=brilliancePolicy(A.rating),proof=A.brilliantEvidence;
  if(!proof?.sound||A.loss>p.loss||A.ply<2||A.playedMate||A.inCheckBefore||A.isRecapture||
     A.legalCount<=2||A.afterMateAgainst||A.terminalAfter||A.epAfter<p.after)return null;
  const offered=!A.promotion&&A.piece!=="p"&&A.piece!=="k"&&A.gross>=p.offer&&A.see<=-1;
  // Exceção mesmo estando ganho: TODAS as capturas legais da peça ofertada
  // levam a mate em 1; recusar a oferta também preserva a posição.
  if(offered&&A.mateOffer?.length)return {
    category:"brilliant",brilliantKind:"mate-offer",
    rule:"Oferta de sacrifício com mate imediato comprovado se a peça for capturada; a busca confirma que recusar também preserva a vantagem."
  };
  // Sacrifícios ordinários continuam exigindo estabilidade e não estar
  // trivialmente ganho por muitas outras linhas.
  if(offered&&A.consistent&&second<p.second)return {
    category:"brilliant",brilliantKind:"sacrifice",
    rule:`Sacrifício de peça correto (SEE ${A.see}); perda de ${formatPoints(proof.loss)} pontos esperados, com compensação confirmada.`
  };
  // Não basta ser o melhor lance. Uma ideia silenciosa só ganha "!!" se
  // resolver uma posição difícil, com efeito tático concreto e decisivo.
  const unique=A.consistent&&A.isEngineBest&&A.secondGap>=p.gap&&second<=.50&&A.epAfter>=.72;
  if(unique&&A.promotionPiece&&A.promotionPiece!=="q")return {
    category:"brilliant",brilliantKind:"underpromotion",
    rule:"Subpromoção decisiva: as alternativas não preservavam a mesma vantagem."
  };
  if(unique&&!A.capture&&!A.check&&!A.promotion&&A.threats?.some(t=>["fork","double-attack","mate-threat","discovered-attack"].includes(t)))return {
    category:"brilliant",brilliantKind:"quiet",
    rule:"Lance silencioso e decisivo: cria uma ameaça concreta que as alternativas não ofereciam em uma posição difícil."
  };
  return null;
}
function classifyMove(A) {
  let B = lossCategory(A.loss),
    g = `Perda de ${formatPoints(A.loss)} pontos esperados (${formatPoints(A.epBest)} → ${formatPoints(A.epAfter)}), na faixa da categoria do Capivarovisk.`,
    Q = A.epSecond ?? A.epBest;
  if (A.playedMate) {
    if (A.forced) return {
      category: "best",
      rule: "Único lance legal — e é xeque-mate. Melhor (★), perda 0,00."
    };
    if (A.epSecond != null && A.matingMoveCount <= 1 && Q <= 0.65 && A.legalCount > 2) return {
      category: "great",
      rule: `Xeque-mate único e decisivo: as alternativas ficavam em ${formatPoints(Q)} pontos esperados, sem vitória clara. Excelente (!), perda 0,00.`
    };
    return {
      category: "best",
      rule: A.matingMoveCount > 1 ? "Xeque-mate entregue (perda 0,00). Havia outros mates na posição, por isso Melhor (★) e não Excelente." : `Xeque-mate entregue (perda 0,00), o desfecho mais rápido — a posição já estava ganha sem ele (2ª linha em ${formatPoints(Q)}), por isso Melhor (★) e não Excelente.`
    };
  }
  if (!A.forced && A.isBook && !A.afterMateIn1Against && A.loss <= 0.05) return {
    category: "book",
    rule: "Lance de teoria conhecida (explorador/base ECO), ainda dentro do livro."
  };
  if (A.forced) return {
    category: "best",
    rule: "Único lance legal — forçado, sem prêmio nem punição."
  };
  let C = A.rating,
    f = A.epSecond ?? A.epBest;
  const brilliant=classifyBrilliance(A,f);
  if(brilliant)return brilliant;
  let D = C <= 1200 ? 0.1 : C <= 2000 ? 0.13 : 0.15,
    a = A.secondGap >= Math.max(0.18, D + 0.05) && f <= 0.58 && A.epAfter >= 0.45,
    c = f < 0.42 && A.epAfter >= 0.5 || f < 0.6 && A.epAfter >= 0.74 || f < 0.3 && A.epAfter >= 0.4,
    o = A.capture && A.capturedValue >= 3 && A.see >= 2 && f >= 0.45;
  if (A.consistent && A.isEngineBest && A.ply >= 2 && A.legalCount > 2 && !A.isRecapture && !o && !A.playedMate && A.epAfter >= 0.4 && (A.epBest < 0.93 || f < 0.5) && A.secondGap >= D && (a || c)) return {
    category: "great",
    rule: a ? `Melhor lance e praticamente o único que segura: a 2ª opção fica em ${formatPoints(f)} pontos esperados (diferença de ${formatPoints(A.secondGap)}).` : `Melhor lance que muda o resultado esperado: alternativas em ${formatPoints(f)}, este lance leva a ${formatPoints(A.epAfter)}.`
  };
  if (A.confirmed && !A.isEngineBest && A.loss > 0.03 && A.loss <= 0.1 && A.ply >= 3 && !A.isRecapture && !A.retreat && A.epAfter >= 0.25 && A.epAfter <= 0.82) {
    let n = A.threats.filter(h => ["sacrifice", "fork", "double-attack", "mate-threat", "discovered-attack", "discovered-check"].includes(h)),
      t = n.some(h => A.bestThreats.includes(h)),
      s = C <= 1200 ? 0.06 : C <= 2000 ? 0.08 : 0.1,
      i = A.replyGap >= s || n.includes("mate-threat") && A.mateReplyShare >= 0.35;
    if (n.length > 0 && !t && i) return {
      category: "tricky",
      rule: `Lance ${B === "good" ? "Bom" : "Imprecisão"} (perda ${formatPoints(A.loss)}) mas com ameaça concreta (${n.join(", ")}) e respostas difíceis: a 2ª melhor resposta do adversário perde ${formatPoints(A.replyGap)} a mais.`
    };
  }
  if (A.afterMateIn1Against && !A.isEngineBest) {
    if (A.bestMateAgainst) return {
      category: "mistake",
      rule: "Já estava perdido de mate forçado, mas este lance permite mate em 1 e encurta a resistência: Erro, não Capivarada."
    };
    if (A.epBest >= 0.15) return {
      category: "blunder",
      rule: `Permite xeque-mate em 1 a partir de ${formatPoints(A.epBest)} pontos esperados, havendo defesa: Capivarada.`
    };
    return {
      category: "mistake",
      rule: `Permite xeque-mate em 1; a posição já era ruim (${formatPoints(A.epBest)} pontos esperados), mas ainda havia defesa: Erro.`
    };
  }
  if (A.confirmed && A.bestMateForMover && !A.afterMateForMover && !A.afterMateAgainst && A.terminalAfter === null && A.loss > 0.1 && A.epAfter >= 0.45) return {
    category: "miss",
    rule: `Havia mate forçado e o lance deixou escapar, mas a posição segue ${A.epAfter >= 0.7 ? "ganha" : "favorável"} (${formatPoints(A.epAfter)} pontos esperados): Chance Perdida, não erro grave.`
  };
  if (A.isEngineBest) return {
    category: "best",
    rule: "Primeira escolha da engine (perda 0,00)."
  };
  if (A.equivalent) return {
    category: "best",
    rule: `Empate técnico com a primeira escolha (perda ${formatPoints(A.loss)}).`
  };
  if (A.loss <= 0.001 && !A.isEngineBest) return {
    category: "excellent",
    rule: "Sem perda mensurável; a equivalência à primeira escolha não foi confirmada."
  };
  if (A.bestMateForMover && A.afterMateForMover) return {
    category: "excellent",
    rule: "Mantém o mate forçado, só mais longo que o mais rápido."
  };
  if (A.terminalAfter === "draw" && A.loss > 0.03) return {
    category: B,
    rule: `O lance encerra a partida em empate: pontos esperados ${formatPoints(A.epBest)} → 0,50, perda de ${formatPoints(A.loss)}.`
  };
  return {
    category: B,
    rule: g
  };
}
function rankCriticalPositions(A, B, g = 1500) {
  let Q = A.headers,
    C = D => readRating(D === "w" ? Q.WhiteElo : Q.BlackElo) ?? g,
    f = new Map(),
    w = [0.03, 0.05, 0.1, 0.2],
    e = 0;
  return A.moves.forEach((D, a) => {
    let c = C(D.color),
      o = B[a]?.lines[0] ?? null,
      n = B[a]?.lines[1] ?? null,
      t = terminalLine(D.fenAfter) ?? B[a + 1]?.lines[0] ?? null;
    if (!o || !t) return;
    let s = r => {
        let J = expectedPoints(r.cp, r.mate, c, r.terminal);
        return D.color === "w" ? J : 1 - J;
      },
      i = clampValue(s(o) - s(t), 0, 1),
      h = n ? clampValue(s(o) - s(n), 0, 1) : 0,
      F = o.pv[0] === D.uci,
      H = w.some(r => i >= r * 0.72 && i <= r * 1.35),
      d = o.cp !== null && t.cp !== null && Math.abs(o.cp - t.cp) >= 150,
      R = F && h >= 0.07 || i > 0.015 && i <= 0.13 && ln(D.fenBefore, D.uci, D.fenAfter).length > 0 || e >= 0.07 && i >= 0.035 || o.mate !== null || t.mate !== null;
    const sacrifice=i<=0.03 && materialOffered(D.fenBefore,D.uci)>=1.5;
    if(sacrifice || H || d || R || i>=0.1){
      // Priorizar sacrifícios, decisões únicas e erros graves mesmo no fim da partida.
      const priority = (sacrifice?9:0)+(F && h>=.10?6:0)+(i>=.2?5:0)+
        (o.mate!==null || t.mate!==null?4:0)+(H?3:0)+i;
      for(const j of [a,a+1]){
        if(!["terminal","tablebase"].includes(B[j]?.source))
          f.set(j,Math.max(priority,f.get(j)??0));
      }
    }
    e = i;
  }), [...f.keys()].sort((a,b)=>f.get(b)-f.get(a)||a-b);
}

// Reavaliar primeiro candidatos ausentes do MultiPV e pontos sensíveis aos limiares.
function verificationPriority(move,before,after,rating) {
  const best=before?.lines?.[0];
  if (!best?.pv?.[0] || best.pv[0]===move.uci || before.source==="tablebase" || after?.lines?.[0]?.terminal) return 0;
  if(mateOfferProof(move.fenBefore,move.uci)&&!brillianceEvidence(before,after,move,rating)?.sound)return 30;
  const compared=rootComparison(before,after,move);
  const points=l=>l ? expectedPoints(l.cp,l.mate,rating,l.terminal) : .5;
  const sign=move.color==="w"?1:-1;
  const successor=Math.max(0,(points(best)-points(after?.lines?.[0]))*sign);
  const loss=Math.max(0,(points(compared.best)-points(compared.played))*sign);
  const boundary=[.03,.05,.1,.2].some(k=>Math.abs(loss-k)<.025);
  const disagreement=Math.abs(loss-successor);
  if(compared.confirmed && disagreement<.035 && !(boundary&&best.depth<14)) return 0;
  return (!compared.confirmed?5:0)+(loss<=.035?4:0)+(boundary?3:0)+
    (loss>=.18?3:0)+(best.mate!=null||after?.lines?.[0]?.mate!=null?4:0)+
    (before.refinement?.volatile||after?.refinement?.volatile?3:0)+disagreement*10+loss+.01;
}
function rankVerificationMoves(game,evals,defaultRating=1500) {
  return game.moves.map((move,i)=>({i,score:verificationPriority(move,evals[i],evals[i+1],
    readRating(game.headers[move.color==="w"?"WhiteElo":"BlackElo"])??defaultRating)}))
    .filter(x=>x.score>0).sort((a,b)=>b.score-a.score||a.i-b.i).map(x=>x.i);
}
