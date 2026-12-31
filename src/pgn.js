var vB = {
  p: 1,
  n: 3,
  b: 3,
  r: 5,
  q: 9,
  k: 0
};
function translateSan(A) {
  if (!A) return A;
  if (A.startsWith("O-O")) return A;
  let B = {
      K: "R",
      Q: "D",
      R: "T",
      B: "B",
      N: "C"
    },
    g = A.replace(/^([KQRBN])/, Q => B[Q] ?? Q);
  return g = g.replace(/=([KQRBN])/, (Q, C) => "=" + (B[C] ?? C)), g;
}
function parseGame(A) {
  let B = new oA();
  try {
    B.loadPgn(A);
  } catch (err) {
    if (/Invalid move in PGN/.test(err.message)) {
      const san = err.message.split(": ").pop();
      throw Error("Lance inválido no PGN (" + san + "). Confira a posição e use as letras em inglês, como Nf3 para Cf3, Q para dama e K para rei.");
    }
    throw err;
  }
  let g = B.getHeaders(),
    Q = B.history({
      verbose: !0
    }),
    C = readClocks(A, Q.length),
    f = Q.map(e => ({
      san: e.san,
      uci: e.from + e.to + (e.promotion ?? ""),
      from: e.from,
      to: e.to,
      color: e.color,
      fenBefore: e.before,
      fenAfter: e.after,
      piece: e.piece,
      captured: e.captured,
      promotion: e.promotion,
      flags: e.flags
    })),
    w = f[0]?.fenBefore ?? B.fen();
  return {
    headers: g,
    chess: B,
    moves: f,
    clocks: C,
    startFen: w
  };
}
// Os comentários pertencem aos nós da linha principal, inclusive quando há variantes.
function readClocks(pgn, count) {
  const clocks = Array(count).fill(null);
  if (!/\[%clk\s/i.test(pgn)) return clocks;
  let ply = 0;
  for (let node = k7(pgn).root; node && ply < count; node = node.variations[0]) {
    if (!node.move) continue;
    const clock = /\[%clk\s+(\d+):([0-5]\d):([0-5]\d(?:\.\d+)?)\s*\]/i.exec(node.comment || "");
    if (clock) clocks[ply] = Number(clock[1]) * 3600 + Number(clock[2]) * 60 + Number(clock[3]);
    ply++;
  }
  return clocks;
}
function spentSeconds(control, before, after) {
  if (before == null || after == null) return null;
  const tc = /^\d+(?:\+(\d+))?$/.exec(control || "");
  if (!tc && control && control !== "?" && control !== "-") return null;
  return Math.max(0, before + Number(tc?.[1] || 0) - after);
}
function positionKey(fen) {
  return fen.split(" ").slice(0, 4).join(" ");
}
function repetitionDraw(game) {
  // Só registrar empate na posição final de um PGN que terminou empatado.
  if (game.headers.Result !== "1/2-1/2" || !game.chess.isThreefoldRepetition()) return null;
  const fen = game.chess.fen();
  return {
    fen,
    depth: 0,
    source: "terminal",
    lines: [{
      multipv: 1,
      cp: 0,
      mate: null,
      depth: 0,
      pv: [],
      terminal: "draw",
      reason: "repetition"
    }]
  };
}
function formatControl(A) {
  if (!A || A === "-" || A === "?") return null;
  let B = A.match(/^(\d+)(?:\+(\d+))?$/);
  if (!B) return A;
  let g = Number(B[1]),
    Q = B[2] ? Number(B[2]) : 0,
    C = g >= 60 ? `${Math.floor(g / 60)} min` + (g % 60 ? " " + g % 60 + " s" : "") : `${g} s`;
  return Q ? `${C} + ${Q} s` : C;
}
