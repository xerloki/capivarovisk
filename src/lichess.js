var bv = new Map();
async function pv(A, B, g = 2, signal) {
  try {
    let {
      data: Q
    } = await Kg.lichessBase({
      kind: A,
      fen: B,
      multiPv: g,
      signal
    });
    return Q ? JSON.parse(Q) : null;
  } catch {
    return null;
  }
}
async function Fj(A, signal) {
  if (bv.has(A)) return bv.get(A) ?? null;
  let B = await pv("explorer", A, 2, signal);
  if (B) bv.set(A, B);
  return B;
}
async function lookupOpening(A, B, signal) {
  let g = localOpening(A);
  if (!B) return {
    book: g,
    usedExplorer: !1
  };
  let Q = new Set(),
    {
      eco: C,
      name: f
    } = g,
    w = null,
    e = null,
    D = !1,
    a = Math.min(A.moves.length, 28);
  for (let c = 0; c < a; c++) {
    let o = A.moves[c];
    if (!o) break;
    let n = await Fj(o.fenBefore, signal);
    if (!n) break;
    if (D = !0, n.opening) C = n.opening.eco, f = openingNamePt(n.opening.name);
    let t = n.white + n.draws + n.black,
      s = n.moves.find(F => F.uci === o.uci),
      i = s ? s.white + s.draws + s.black : 0;
    if (s !== void 0 && i >= 10 && t > 0 && (i / t >= 0.005 || i >= 100)) {
      if (Q.add(c), s?.opening) C = s.opening.eco, f = openingNamePt(s.opening.name);
    } else {
      w = c, e = n.moves[0]?.san ?? null;
      break;
    }
  }
  if (!D) return {
    book: g,
    usedExplorer: !1
  };
  if (Q.size < g.bookPlies.size) return {
    book: g,
    usedExplorer: !0
  };
  return {
    book: {
      bookPlies: Q,
      variation: g.eco===C?g.variation:"",
      eco: C,
      name: f,
      noveltyPly: w,
      theoryMoveAtNovelty: e
    },
    usedExplorer: !0
  };
}
async function lookupTablebase(A, signal) {
  let B = terminalEvaluation(A);
  if (B) return B;
  try {
    let g = await pv("tablebase", A, 2, signal);
    if (!g || !["win","loss","draw","cursed-win","blessed-loss"].includes(g.category)) return null;
    let Q = A.split(" ")[1] !== "b",
      C = g.moves[0] ?? null,
      f = g.category === "win",
      w = g.category === "loss",
      e = Number.isFinite(g.dtm) && f ? Math.ceil(Math.abs(g.dtm) / 2) : null,
      D = Number.isFinite(g.dtm) && w ? Math.ceil(Math.abs(g.dtm) / 2) : null,
      a = e !== null ? Q ? e : -e : D !== null ? Q ? -D : D : null,
      c = a !== null ? null : f ? Q ? 900 : -900 : w ? Q ? -900 : 900 : 0,
      o = C !== null && g.moves.filter(n => n.category === C.category).length === 1;
    return {
      fen: A,
      depth: 99,
      source: "tablebase",
      lines: C ? [{
        multipv: 1,
        cp: c,
        mate: a,
        depth: 99,
        pv: [C.uci]
      }] : [],
      tablebase: {
        category: g.category,
        dtm: g.dtm,
        bestUci: C?.uci ?? null,
        onlyMove: o
      }
    };
  } catch {
    return null;
  }
}
async function lookupCloud(A, B, signal) {
  let g = terminalEvaluation(A);
  if (g) return g;
  try {
    let Q = await pv("cloud", A, B, signal);
    if (!Q) return null;
    let C = A.split(" ")[1] !== "b",
      f = C ? 1 : -1;
    return {
      fen: A,
      depth: Q.depth,
      source: "cloud",
      lines: Q.pvs.map((w, e) => ({
        multipv: e + 1,
        cp: w.cp !== void 0 ? f * w.cp : null,
        mate: w.mate !== void 0 ? f * w.mate : null,
        depth: Q.depth,
        pv: w.moves ? w.moves.split(/\s+/) : [],
        ...(w.mate === 0 ? {
          terminal: C ? "black-mate" : "white-mate"
        } : {})
      }))
    };
  } catch {
    return null;
  }
}
