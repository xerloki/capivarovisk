function yv(A, B) {
  try {
    let g = new oA(A),
      Q = g.move({
        from: B.slice(0, 2),
        to: B.slice(2, 4),
        promotion: B[4]
      });
    if (!Q) return 0;
    let C = Q.to,
      f = vB[Q.promotion ?? Q.piece] ?? 0,
      w = Q.captured ? vB[Q.captured] ?? 0 : 0,
      e = g.attackers(C, g.turn());
    if (e.length === 0) return 0;
    let D = 1 / 0;
    for (let n of e) {
      let t = g.get(n);
      if (t) D = Math.min(D, vB[t.type] ?? 0);
    }
    if (!isFinite(D)) return 0;
    let a = f - w;
    if (D < f && a >= 1.8) return a;
    let c = g.attackers(C, Q.color),
      o = a;
    if (c.length > 0) o -= D;
    return Math.max(0, o);
  } catch {
    return 0;
  }
}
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
    for (let n of w.board()) for (let t of n) {
      if (!t || t.color !== D) continue;
      if (w.attackers(t.square, e).includes(f.to) && (t.type === "k" || (vB[t.type] ?? 0) >= 3)) a.push(t.square);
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
function exchangeValue(A, B) {
  try {
    let g = new oA(A),
      Q = g.move({
        from: B.slice(0, 2),
        to: B.slice(2, 4),
        promotion: B[4]
      });
    if (!Q) return 0;
    let C = Q.to,
      f = vB[Q.promotion ?? Q.piece] ?? 0,
      w = [Q.captured ? vB[Q.captured] ?? 0 : 0],
      e = Q.color === "w" ? "b" : "w";
    for (let D = 1; D < 16; D++) {
      let a = g.attackers(C, e);
      if (!a.length) break;
      let c = null,
        o = 1 / 0;
      for (let n of a) {
        let t = g.get(n);
        if (!t) continue;
        let s = t.type === "k" ? 100 : vB[t.type] ?? 0;
        if (s < o) o = s, c = n;
      }
      if (!c) break;
      if (o >= 100) {
        if (g.attackers(C, e === "w" ? "b" : "w").length) break;
      }
      w.push(f - (w[D - 1] ?? 0)), g.remove(c), f = o >= 100 ? 0 : o, e = e === "w" ? "b" : "w";
    }
    for (let D = w.length - 1; D > 0; D--) w[D - 1] = -Math.max(-(w[D - 1] ?? 0), w[D] ?? 0);
    return w[0] ?? 0;
  } catch {
    return 0;
  }
}
function materialOffered(A, B) {
  try {
    let g = new oA(A),
      Q = g.move({
        from: B.slice(0, 2),
        to: B.slice(2, 4),
        promotion: B[4]
      });
    if (!Q) return 0;
    let C = vB[Q.promotion ?? Q.piece] ?? 0,
      f = Q.captured ? vB[Q.captured] ?? 0 : 0,
      w = g.attackers(Q.to, g.turn());
    if (!w.length) return 0;
    let e = 1 / 0;
    for (let D of w) {
      let a = g.get(D);
      if (a) e = Math.min(e, a.type === "k" ? 100 : vB[a.type] ?? 0);
    }
    if (e < C) return Math.max(0, C - f);
    return 0;
  } catch {
    return 0;
  }
}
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
    } else if (w.san.includes("+") && Q.has("sacrifice")) Q.add("mate-threat");
    let a = new oA(g),
      c = w.from.charCodeAt(0) - 97,
      o = Number(w.from[1]) - 1,
      n = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
    for (let [t, s] of n) {
      let i = c - t,
        h = o - s,
        F = null;
      while (i >= 0 && i < 8 && h >= 0 && h < 8) {
        let H = `${"abcdefgh"[i]}${h + 1}`,
          d = a.get(H);
        if (d) {
          if (d.color === e) {
            let R = t !== 0 && s !== 0;
            if (d.type === "q" || R && d.type === "b" || !R && d.type === "r") F = d.type;
          }
          break;
        }
        i -= t, h -= s;
      }
      if (!F) continue;
      i = c + t, h = o + s;
      while (i >= 0 && i < 8 && h >= 0 && h < 8) {
        let H = `${"abcdefgh"[i]}${h + 1}`,
          d = a.get(H);
        if (d) {
          if (d.color === D && (d.type === "k" || (vB[d.type] ?? 0) >= 3)) Q.add(d.type === "k" ? "discovered-check" : "discovered-attack");
          break;
        }
        i += t, h += s;
      }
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
