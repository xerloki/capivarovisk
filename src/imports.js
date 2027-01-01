class na extends Error {
  attempts;
  constructor(A, B) {
    super(A);
    this.attempts = B;
  }
}
function xn(A, B, owner) {
  return A.map(g => ({
    id: g.id,
    label: g.label,
    pgn: g.pgn,
    date: g.playedAt > 0 ? new Date(g.playedAt).toLocaleDateString("pt-BR") : "",
    white: g.white,
    black: g.black,
    source: B,
    owner
  }));
}
var jv = "capivarovisk-import-cache-v1";
function q5(A, B) {
  try {
    let Q = JSON.parse(localStorage.getItem(jv) ?? "{}")[`${A}:${B.trim().toLowerCase()}`];
    return Q && Array.isArray(Q.games) && Q.games.length ? Q : null;
  } catch {
    return null;
  }
}
function Rj(A, B, g) {
  try {
    let Q = JSON.parse(localStorage.getItem(jv) ?? "{}");
    Q[`${A}:${B.trim().toLowerCase()}`] = {
      games: g.slice(0, 30),
      ts: Date.now()
    }, localStorage.setItem(jv, JSON.stringify(Q));
  } catch {}
}
function Zv(A) {
  return `A consulta ao vivo falhou agora, então estou mostrando as partidas guardadas de ${new Date(A).toLocaleString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  })}. Toque de novo mais tarde para atualizar.`;
}
async function importGames(A, B, g) {
  let Q = B.trim();
  g?.(`Buscando suas partidas no ${A === "chesscom" ? "Chess.com" : "Lichess"}…`);
  let f;
  try {
    f = await Kg.importGames({
      source: A,
      username: Q
    });
  } catch {
    let e = [{
        route: A === "chesscom" ? "API oficial do Chess.com (direto do navegador)" : "API oficial do Lichess (direto do navegador)",
        status: null,
        detail: "não respondeu (rede ou tempo esgotado)"
      }],
      D = q5(A, Q);
    if (D) return {
      games: xn(D.games, A, Q),
      notice: Zv(D.ts),
      route: "cache",
      attempts: e
    };
    throw new na("Não consegui buscar as partidas agora pelo seu navegador. Confira sua conexão, tente de novo em instantes, ou cole o PGN manualmente acima.", e);
  }
  if (f.ok) return Rj(A, Q, f.games), {
    games: xn(f.games, A, Q),
    notice: null,
    route: f.route,
    attempts: f.attempts
  };
  if (f.cachedGames.length && f.cachedAt) return {
    games: xn(f.cachedGames, A, Q),
    notice: Zv(Date.parse(f.cachedAt)),
    route: "cache",
    attempts: f.attempts
  };
  let w = q5(A, Q);
  if (w && f.code !== "not_found" && f.code !== "invalid") return {
    games: xn(w.games, A),
    notice: Zv(w.ts),
    route: "cache",
    attempts: f.attempts
  };
  throw new na(f.message, f.attempts);
}
function gp(A, B) {
  return importGames("chesscom", A, B);
}
function Qp(A, B) {
  return importGames("lichess", A, B);
}
var Cp = "capivarovisk-avatars-v2",
  Gj = 604800000,
  Nn = new Map();
function Ip() {
  try {
    return JSON.parse(localStorage.getItem(Cp) ?? "{}");
  } catch {
    return {};
  }
}
function _5(A) {
  let B = A.trim().toLowerCase();
  if (!B || /\s/.test(B)) return {
    hit: !0,
    url: null
  };
  if (Nn.has(B)) return {
    hit: !0,
    url: Nn.get(B) ?? null
  };
  let g = Ip()[B];
  if (g && Date.now() - g.ts < Gj) return Nn.set(B, g.url), {
    hit: !0,
    url: g.url
  };
  return {
    hit: !1,
    url: null
  };
}
function un(A, B) {
  let g = A.trim().toLowerCase();
  if (!g) return;
  Nn.set(g, B);
  try {
    let Q = Ip();
    Q[g] = {
      url: B,
      ts: Date.now()
    }, localStorage.setItem(Cp, JSON.stringify(Q));
  } catch {}
}
async function lookupAvatars(A, B, signal) {
  let g = _5(A),
    Q = _5(B);
  if (g.hit && Q.hit) return {
    whiteAvatar: g.url,
    blackAvatar: Q.url,
    error: null
  };
  let C = g.url,
    f = Q.url,
    w = !1;
  try {
    let e = await Kg.fetchAvatars({
      signal,
      white: g.hit ? "" : A.trim(),
      black: Q.hit ? "" : B.trim()
    });
    if (!g.hit) if (e.whiteAvatar) C = e.whiteAvatar, un(A, C);else if (!e.whiteFailed) un(A, null);else w = !0;
    if (!Q.hit) if (e.blackAvatar) f = e.blackAvatar, un(B, f);else if (!e.blackFailed) un(B, null);else w = !0;
  } catch {
    w = !0;
  }
  return {
    whiteAvatar: C,
    blackAvatar: f,
    error: w && !C && !f ? "Não consegui buscar as fotos agora — ficam as iniciais. Tente de novo em instantes." : null
  };
}
async function Ep(A) {
  let {
    whiteAvatar: B
  } = await lookupAvatars(A, "");
  return B;
}
