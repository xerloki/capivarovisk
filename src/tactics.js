// Material líquido após uma sequência de capturas legais na mesma casa.
// Não é uma avaliação posicional: a opção de não continuar a troca vale zero.
function captureGain(move) {
  return (vB[move.captured] ?? 0) + (move.promotion ? (vB[move.promotion] ?? 0) - vB.p : 0);
}
const exchangeCache=new Map();
function legalExchange(fen,uci) {
  const key=fen+"|"+uci;
  if(exchangeCache.has(key)) return exchangeCache.get(key);
  const value=calculateExchange(fen,uci);
  if(exchangeCache.size>=512) exchangeCache.delete(exchangeCache.keys().next().value);
  exchangeCache.set(key,value);
  return value;
}
function calculateExchange(fen, uci) {
  try {
    const board = new oA(fen);
    const move = board.move({from:uci.slice(0,2),to:uci.slice(2,4),promotion:uci[4]});
    if (!move) return {net:0,offered:0};
    const target = move.to, initial = captureGain(move);
    const captures = () => board.moves({verbose:true}).filter(m=>m.to===target && m.captured);
    const first = captures(), memo = new Map();
    let remaining = 2048;
    function reply() {
      if (--remaining < 0) throw Error("Limite de troca");
      const key = board.fen().split(" ").slice(0,4).join(" ");
      if (memo.has(key)) return memo.get(key);
      let value = 0;
      for (const m of captures()) {
        board.move(m);
        const gain = captureGain(m) - reply();
        board.undo();
        value = Math.max(value,gain);
      }
      memo.set(key,value);
      return value;
    }
    let loss = 0;
    for (const m of first) {
      board.move(m);
      loss = Math.max(loss,captureGain(m)-reply());
      board.undo();
    }
    const net=initial-loss;
    return {net,offered:net<0 ? Math.max(0,(vB[move.promotion ?? move.piece] ?? 0)-initial):0};
  } catch { return {net:0,offered:0}; }
}
// Prova por regras do jogo, não por uma estimativa de avaliação. Se qualquer
// captura legal da peça ofertada não permitir mate imediato, a prova falha.
const mateOfferCache=new Map();
function mateOfferProof(fen,uci) {
  const key=fen+"|"+uci;
  if(mateOfferCache.has(key))return mateOfferCache.get(key);
  let proof=null;
  const exchange=legalExchange(fen,uci);
  if(exchange.offered>=1.5 && exchange.net<=-1)try {
    const board=new oA(fen);
    const move=board.move({from:uci.slice(0,2),to:uci.slice(2,4),promotion:uci[4]});
    if(move && move.piece!=="p" && move.piece!=="k" && !move.promotion){
      const captures=board.moves({verbose:true}).filter(m=>m.to===move.to&&m.captured);
      if(captures.length){
        const lines=[];
        for(const capture of captures){
          board.move(capture);
          const mate=board.moves({verbose:true}).find(m=>m.san.endsWith("#"));
          board.undo();
          if(!mate)break;
          lines.push({capture:capture.san,mate:mate.san});
        }
        if(lines.length===captures.length)proof=lines;
      }
    }
  }catch{}
  if(mateOfferCache.size>=512)mateOfferCache.delete(mateOfferCache.keys().next().value);
  mateOfferCache.set(key,proof);
  return proof;
}
function yv(fen,uci) { return legalExchange(fen,uci).offered; }
function legalMoveCount(A) {
  try {
    return new oA(A).moves().length;
  } catch {
    return 0;
  }
}
function pieceCount(A) {
  return (A.split(" ")[0] ?? "").replace(/[^a-zA-Z]/g, "").length;
}
function gamePhase(A, B) {
  let g = A.split(" ")[0] ?? "",
    Q = (g.match(/[qQ]/g) ?? []).length,
    C = 0;
  for (let f of g) {
    let w = f.toLowerCase();
    if (w === "n" || w === "b") C += 3;else if (w === "r") C += 5;else if (w === "q") C += 9;
  }
  if (Q === 0 || C <= 26) return "endgame";
  if (B < 20 && C >= 56) return "opening";
  return "middlegame";
}
function moveMotifs(A, B, g) {
  let Q = [];
  try {
    let f = new oA(A).move({
      from: B.slice(0, 2),
      to: B.slice(2, 4),
      promotion: B[4]
    });
    if (!f) return Q;
    let w = new oA(g),
      e = f.color,
      D = e === "w" ? "b" : "w";
    if (f.san.includes("#")) Q.push("mate");else if (f.san.includes("+")) Q.push("check");
    if (f.captured) Q.push("capture");
    if (f.flags.includes("k") || f.flags.includes("q")) Q.push("castle");
    if (f.promotion) Q.push("promotion");
    let a = [];
    const turnFen=g.split(" "); turnFen[1]=e; turnFen[3]="-";
    const attacks = new oA(turnFen.join(" ")).moves({verbose:true}).filter(m=>m.from===f.to && m.captured);
    for (let n of w.board()) for (let t of n) {
      if (!t || t.color !== D) continue;
      if ((t.type==="k" && w.attackers(t.square,e).includes(f.to)) || ((vB[t.type]??0)>=3 && attacks.some(m=>m.to===t.square))) a.push(t.square);
    }
    if (a.length >= 2 && f.piece === "n") Q.push("fork");else if (a.length >= 2) Q.push("double-attack");
    if (yv(A, B) >= 2) Q.push("sacrifice");
    if (w.moves({
      verbose: !0
    }).some(n => n.san.includes("#"))) Q.push("mate-threat-against");
    if (f.piece === "p") {
      let n = f.to.charCodeAt(0) - 97,
        t = Number(f.to[1]),
        s = !1;
      for (let i of w.board()) for (let h of i) {
        if (!h || h.type !== "p" || h.color !== D) continue;
        let F = h.square.charCodeAt(0) - 97,
          H = Number(h.square[1]);
        if (Math.abs(F - n) <= 1 && (e === "w" ? H > t : H < t)) s = !0;
      }
      if (!s && (e === "w" ? t >= 5 : t <= 4)) Q.push("passed-pawn");
    }
  } catch {}
  return Q;
}
function toLocalSan(A, B) {
  try {
    let Q = new oA(A).move({
      from: B.slice(0, 2),
      to: B.slice(2, 4),
      promotion: B[4]
    });
    return Q ? translateSan(Q.san) : null;
  } catch {
    return null;
  }
}
function variationSan(A, B, g = 8) {
  let Q = [];
  try {
    let C = new oA(A);
    for (let f of B.slice(0, g)) {
      let w = C.move({
        from: f.slice(0, 2),
        to: f.slice(2, 4),
        promotion: f[4]
      });
      if (!w) break;
      Q.push(translateSan(w.san));
    }
  } catch {}
  return Q;
}
function terminalStatus(A) {
  try {
    let B = new oA(A);
    if (B.isCheckmate()) return B.turn() === "w" ? "black-mate" : "white-mate";
    if (B.isStalemate() || B.isInsufficientMaterial() || B.isDraw()) return "draw";
  } catch {}
  return null;
}
function terminalLine(A) {
  let B = terminalStatus(A);
  if (!B) return null;
  return {
    multipv: 1,
    cp: B === "draw" ? 0 : null,
    mate: B === "draw" ? null : 0,
    depth: 0,
    pv: [],
    terminal: B
  };
}
function terminalEvaluation(A) {
  let B = terminalLine(A);
  return B ? {
    fen: A,
    depth: 0,
    lines: [B],
    source: "terminal"
  } : null;
}
function xe(A, B) {
  if (B) {
    let g = terminalLine(B);
    if (g) return g;
  }
  return A;
}
function ue(A) {
  return A === "white-mate" ? 1 : A === "black-mate" ? 0 : 0.5;
}
function formatEval(A) {
  if (!A) return "—";
  if (A.terminal === "white-mate" || A.terminal === "black-mate") return "Mate";
  if (A.terminal === "draw") return "Empate";
  if (A.mate !== null) {
    if (A.mate === 0) return "Mate";
    return A.mate > 0 ? `M${A.mate}` : `-M${Math.abs(A.mate)}`;
  }
  let B = A.cp ?? 0,
    g = (B / 100).toFixed(2).replace(".", ",");
  return B > 0 ? `+${g}` : g;
}
function kB(A, B = 1) {
  return A.toFixed(B).replace(".", ",");
}
function exchangeValue(fen,uci) { return legalExchange(fen,uci).net; }
function materialOffered(fen,uci) { return legalExchange(fen,uci).offered; }
function inCheck(A) {
  try {
    return new oA(A).inCheck();
  } catch {
    return !1;
  }
}
function ln(A, B, g) {
  let Q = new Set(),
    C = moveMotifs(A, B, g);
  for (let f of C) if (f === "fork" || f === "double-attack") Q.add(f);
  if (materialOffered(A, B) >= 1.5 && exchangeValue(A, B) <= -1) Q.add("sacrifice");
  try {
    let w = new oA(A).move({
      from: B.slice(0, 2),
      to: B.slice(2, 4),
      promotion: B[4]
    });
    if (!w) return [...Q];
    let e = w.color,
      D = e === "w" ? "b" : "w";
    if (!w.san.includes("+") && !w.san.includes("#")) {
      let t = g.split(" ");
      if (t[1] = e, t[3] = "-", new oA(t.join(" ")).moves({
        verbose: !0
      }).some(i => i.san.includes("#"))) Q.add("mate-threat");
    }
    const a = new oA(g), before = new oA(A);
    for (const row of a.board()) for (const target of row) {
      if (!target || target.color!==D || (target.type!=="k" && (vB[target.type]??0)<3)) continue;
      const old = before.attackers(target.square,e);
      if (a.attackers(target.square,e).some(square=>{
        const piece=a.get(square);
        return square!==w.to && piece && ["b","r","q"].includes(piece.type) &&
          !old.includes(square) && before.get(square)?.type===piece.type;
      })) Q.add(target.type==="k"?"discovered-check":"discovered-attack");
    }
    for (let t of a.board()) for (let s of t) {
      if (!s || s.color !== D || (vB[s.type] ?? 0) < 3) continue;
      if (!a.attackers(s.square, e).includes(w.to)) continue;
      if (a.attackers(s.square, D).length === 0) Q.add("wins-material");
    }
  } catch {}
  return [...Q];
}
function isRetreat(A, B) {
  try {
    let Q = new oA(A).move({
      from: B.slice(0, 2),
      to: B.slice(2, 4),
      promotion: B[4]
    });
    if (!Q || Q.captured || Q.piece === "k") return !1;
    let C = Number(Q.from[1]),
      f = Number(Q.to[1]);
    return Q.color === "w" ? f < C : f > C;
  } catch {
    return !1;
  }
}
function L5(A) {
  try {
    let g = new oA(A).moves({
      verbose: !0
    });
    if (!g.length) return 0;
    let Q = 0;
    for (let C of g) {
      let f = new oA(A);
      if (f.move({
        from: C.from,
        to: C.to,
        promotion: C.promotion
      }), f.moves({
        verbose: !0
      }).some(w => w.san.includes("#"))) Q++;
    }
    return Q / g.length;
  } catch {
    return 0;
  }
}
