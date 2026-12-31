var R7 = /^[A-Za-z0-9_-]{1,40}$/;
class oB extends Error {
  code;
  status;
  stage;
  constructor(A, B = "unavailable", g = null, Q = "") {
    super(A);
    this.code = B, this.status = g, this.stage = Q;
  }
}
function kb(A) {
  let B = A.trim();
  return R7.test(B) ? B : null;
}
async function getText(A, B = {}) {
  let g = new AbortController();
  const cancel = () => g.abort();
  if (B.signal?.aborted) cancel();else B.signal?.addEventListener("abort", cancel, {
    once: true
  });
  let Q = setTimeout(() => g.abort(), B.timeoutMs ?? 15000);
  try {
    let C = await fetch(A, {
      headers: {
        Accept: B.accept ?? "application/json"
      },
      credentials: "omit",
      signal: g.signal
    });
    return {
      status: C.status,
      text: await C.text()
    };
  } finally {
    clearTimeout(Q);
    B.signal?.removeEventListener("abort", cancel);
  }
}
function tv(A, B, g, Q) {
  if (A === 404) return new oB(`Não encontrei o usuário “${g}” no ${B}. Confira a grafia do nome de usuário e tente de novo.`, "not_found", A, Q);
  if (A === 403) return new oB(`O ${B} barrou a consulta feita pelo seu navegador (403). Tente de novo em alguns minutos ou cole o PGN manualmente acima.`, "blocked", A, Q);
  if (A === 429) return new oB(`O ${B} pediu para esperar um pouco (limite de consultas, 429). Tente de novo em um minuto.`, "rate_limited", A, Q);
  return new oB(`Não consegui buscar as partidas agora (o ${B} respondeu ${A}). Tente de novo em alguns minutos ou cole o PGN manualmente acima.`, "unavailable", A, Q);
}
function pg(A) {
  return typeof A === "object" && A !== null ? A : null;
}
function Gg(A) {
  return typeof A === "string" && A.length > 0 ? A : null;
}
function kC(A) {
  return typeof A === "number" && Number.isFinite(A) ? A : null;
}
function Fv(A) {
  let B = [];
  for (let g of Array.isArray(A) ? A : []) {
    let Q = pg(g),
      C = Q ? Gg(Q.pgn) : null,
      f = Q ? pg(Q.white) : null,
      w = Q ? pg(Q.black) : null,
      e = f ? Gg(f.username) : null,
      D = w ? Gg(w.username) : null;
    if (!Q || !C || C.length > 200000 || !e || !D) continue;
    let a = f ? kC(f.rating) : null,
      c = w ? kC(w.rating) : null,
      o = Gg(Q.time_class) ?? "";
    B.push({
      id: Gg(Q.url) ?? `${e}-${D}-${kC(Q.end_time) ?? B.length}`,
      label: `${e}${a !== null ? ` (${a})` : ""} × ${D}${c !== null ? ` (${c})` : ""}${o ? ` · ${o}` : ""}`,
      pgn: C,
      playedAt: (kC(Q.end_time) ?? 0) * 1000,
      white: e,
      black: D
    });
  }
  return B;
}
function Hv(A) {
  let B = [];
  for (let g of A.split(`
`)) {
    if (!g.trim()) continue;
    let Q;
    try {
      Q = JSON.parse(g);
    } catch {
      continue;
    }
    let C = pg(Q),
      f = C ? Gg(C.pgn) : null,
      w = C ? pg(C.players) : null,
      e = w ? pg(w.white) : null,
      D = w ? pg(w.black) : null;
    if (!C || !f || f.length > 200000) continue;
    let a = e ? pg(e.user) : null,
      c = D ? pg(D.user) : null,
      o = (a ? Gg(a.name) : null) ?? "Brancas",
      n = (c ? Gg(c.name) : null) ?? "Pretas",
      t = e ? kC(e.rating) : null,
      s = D ? kC(D.rating) : null,
      i = Gg(C.speed) ?? "";
    B.push({
      id: Gg(C.id) ?? `${o}-${n}-${B.length}`,
      label: `${o}${t !== null ? ` (${t})` : ""} × ${n}${s !== null ? ` (${s})` : ""}${i ? ` · ${i}` : ""}`,
      pgn: f,
      playedAt: kC(C.createdAt) ?? 0,
      white: o,
      black: n
    });
  }
  return B;
}
function G7(A) {
  return [...A].sort((B, g) => g.playedAt - B.playedAt).slice(0, 30);
}
function Sb(A, B, g) {
  let Q = B.toLowerCase();
  if (A.length && !A.some(C => C.white.toLowerCase() === Q || C.black.toLowerCase() === Q)) throw new oB("A resposta veio inesperada (jogos de outro usuário).", "unavailable", 200, g);
}
var l7 = "API oficial do Chess.com (direto do navegador)",
  h7 = "API oficial do Lichess (direto do navegador)";
async function r7(A) {
  let B = encodeURIComponent(A.toLowerCase()),
    g;
  try {
    g = await getText(`https://api.chess.com/pub/player/${B}/games/archives`);
  } catch {
    throw new oB("Não consegui falar com o Chess.com pelo seu navegador. Confira sua conexão e tente de novo — ou cole o PGN manualmente acima.", "unavailable", null, "chesscom-archives");
  }
  if (g.status !== 200) throw tv(g.status, "Chess.com", A, "chesscom-archives");
  let Q;
  try {
    Q = JSON.parse(g.text).archives;
  } catch {
    throw new oB("O Chess.com respondeu algo inesperado.", "unavailable", 200, "chesscom-archives");
  }
  let C = Array.isArray(Q) ? Q.filter(f => typeof f === "string") : [];
  if (!C.length) throw new oB(`Encontrei o usuário “${A}”, mas não há partidas públicas no Chess.com para importar.`, "not_found", 200, "chesscom-archives");
  for (let f of C.slice(-2).reverse()) {
    if (!/^https:\/\/api\.chess\.com\/pub\/player\/[A-Za-z0-9_-]+\/games\/\d{4}\/\d{2}$/.test(f)) throw new oB("O Chess.com respondeu algo inesperado.", "unavailable", 200, "chesscom-archives");
    let w;
    try {
      w = await getText(f, {
        timeoutMs: 30000
      });
    } catch {
      throw new oB("Não consegui baixar as partidas do Chess.com pelo seu navegador. Confira sua conexão e tente de novo — ou cole o PGN manualmente acima.", "unavailable", null, "chesscom-month");
    }
    if (w.status === 404) continue;
    if (w.status !== 200) throw tv(w.status, "Chess.com", A, "chesscom-month");
    let e;
    try {
      e = JSON.parse(w.text).games;
    } catch {
      throw new oB("O Chess.com respondeu algo inesperado.", "unavailable", 200, "chesscom-month");
    }
    let D = G7(Fv(e));
    if (D.length) return Sb(D, A, "chesscom-month"), D;
  }
  throw new oB(`Encontrei o usuário “${A}”, mas não há partidas públicas recentes no Chess.com para importar.`, "not_found", 200, "chesscom-month");
}
async function U7(A) {
  let B;
  try {
    B = await getText(`https://lichess.org/api/games/user/${encodeURIComponent(A)}?max=30&pgnInJson=true&opening=true`, {
      accept: "application/x-ndjson",
      timeoutMs: 30000
    });
  } catch {
    throw new oB("Não consegui falar com o Lichess pelo seu navegador. Confira sua conexão e tente de novo — ou cole o PGN manualmente acima.", "unavailable", null, "lichess-games");
  }
  if (B.status !== 200) throw tv(B.status, "Lichess", A, "lichess-games");
  let g = Hv(B.text);
  if (!g.length) throw new oB(`Encontrei o usuário “${A}”, mas não há partidas públicas recentes no Lichess para importar.`, "not_found", 200, "lichess-games");
  return Sb(g, A, "lichess-games"), g;
}
function X7(A, B) {
  switch (A.code) {
    case "blocked":
      return `barrada pelo ${B} (403)`;
    case "not_found":
      return A.status === 404 ? "usuário não encontrado (404)" : "sem partidas públicas recentes";
    case "rate_limited":
      return "limite de consultas (429)";
    case "invalid":
      return "nome de usuário inválido";
    default:
      if (A.status === 200) return "resposta inesperada";
      if (A.status !== null) return `respondeu ${A.status}`;
      return "não respondeu (rede ou tempo esgotado)";
  }
}
function x7(A) {
  if (!A) return null;
  try {
    let B = new URL(A);
    if (B.protocol !== "https:" || B.hostname !== "images.chesscomfiles.com") return null;
    return B.toString();
  } catch {
    return null;
  }
}
async function yb(A, signal) {
  let B = kb(A);
  if (!B) return {
    dataUrl: null,
    failed: !1
  };
  try {
    let g = await getText(`https://api.chess.com/pub/player/${encodeURIComponent(B.toLowerCase())}`, {
      timeoutMs: 1e4,
      signal
    });
    if (g.status === 404) return {
      dataUrl: null,
      failed: !1
    };
    if (g.status !== 200) return {
      dataUrl: null,
      failed: !0
    };
    let Q = JSON.parse(g.text);
    if (typeof Q.username === "string" && Q.username.toLowerCase() !== B.toLowerCase()) return {
      dataUrl: null,
      failed: !0
    };
    let C = x7(Gg(Q.avatar));
    if (!C) return {
      dataUrl: null,
      failed: !1
    };
    let f = new AbortController(),
      w = setTimeout(() => f.abort(), 1e4);
    const stopAvatar = () => f.abort();
    if (signal?.aborted) stopAvatar();else signal?.addEventListener("abort", stopAvatar, {
      once: true
    });
    try {
      let e = await fetch(C, {
        credentials: "omit",
        signal: f.signal
      });
      if (!e.ok) return {
        dataUrl: C,
        failed: !1
      };
      let D = (e.headers.get("content-type") ?? "").split(";")[0]?.trim() ?? "";
      if (!["image/png", "image/jpeg", "image/webp", "image/gif"].includes(D)) return {
        dataUrl: C,
        failed: !1
      };
      let a = new Uint8Array(await e.arrayBuffer());
      if (a.byteLength === 0 || a.byteLength > 600000) return {
        dataUrl: C,
        failed: !1
      };
      let c = "";
      for (let o = 0; o < a.length; o += 32768) c += String.fromCharCode(...a.subarray(o, o + 32768));
      return {
        dataUrl: `data:${D};base64,${btoa(c)}`,
        failed: !1
      };
    } catch {
      return signal?.aborted ? {
        dataUrl: null,
        failed: true
      } : {
        dataUrl: C,
        failed: !1
      };
    } finally {
      clearTimeout(w);
      signal?.removeEventListener("abort", stopAvatar);
    }
  } catch {
    return {
      dataUrl: null,
      failed: !0
    };
  }
}
var Dn = new Map(),
  Jb = new Map();
async function u7(A, B, g, signal) {
  if (signal?.aborted) return null;
  let Q = `${A}|${g}|${B}`,
    C = Dn.get(Q);
  if (C) return C;
  if ((Jb.get(A) ?? 0) > Date.now()) return null;
  let f = A === "explorer" ? `https://explorer.lichess.org/masters?fen=${encodeURIComponent(B)}&topGames=0&recentGames=0` : A === "tablebase" ? `https://tablebase.lichess.org/standard?fen=${encodeURIComponent(B)}` : `https://lichess.org/api/cloud-eval?fen=${encodeURIComponent(B)}&multiPv=${g}`;
  try {
    let w = await getText(f, {
      timeoutMs: 8000,
      signal
    });
    if (w.status === 404) return null;
    if (w.status !== 200) throw Error(String(w.status));
    if (JSON.parse(w.text), Dn.size > 500) Dn.clear();
    return Dn.set(Q, w.text), w.text;
  } catch {
    if (!signal?.aborted) Jb.set(A, Date.now() + 300000);
    return null;
  }
}
var Pb = "capivarovisk-history-v1",
  N7 = 50;
function an() {
  try {
    let A = JSON.parse(localStorage.getItem(Pb) ?? "[]");
    if (!Array.isArray(A)) return [];
    return A.filter(B => {
      let g = pg(B);
      return !!g && typeof g.id === "number" && typeof g.payload === "string" && typeof g.title === "string";
    });
  } catch {
    return [];
  }
}
function vb(A) {
  localStorage.setItem(Pb, JSON.stringify(A.slice(0, N7)));
}
var Kg = {
  async importGames(A) {
    let B = kb(A.username);
    if (!B) return {
      ok: !1,
      message: "Esse nome de usuário não parece válido — use só letras, números, hífen e sublinhado, sem espaços.",
      code: "invalid",
      status: null,
      stage: "validate",
      attempts: [],
      cachedGames: [],
      cachedAt: null
    };
    let g = A.source === "chesscom" ? "Chess.com" : "Lichess",
      Q = A.source === "chesscom" ? l7 : h7;
    try {
      return {
        ok: !0,
        games: A.source === "chesscom" ? await r7(B) : await U7(B),
        route: Q,
        attempts: [{
          route: Q,
          status: 200,
          detail: "funcionou"
        }]
      };
    } catch (C) {
      let f = C instanceof oB ? C : new oB(`Não consegui buscar as partidas do ${g} agora. Tente de novo em alguns minutos ou cole o PGN manualmente acima.`, "unavailable", null, A.source);
      return {
        ok: !1,
        message: f.message,
        code: f.code,
        status: f.status,
        stage: f.stage,
        attempts: [{
          route: Q,
          status: f.status,
          detail: X7(f, g)
        }],
        cachedGames: [],
        cachedAt: null
      };
    }
  },
  async fetchAvatars(A) {
    let B = {
        dataUrl: null,
        failed: !1
      },
      [g, Q] = await Promise.all([A.white.trim() ? yb(A.white, A.signal) : Promise.resolve(B), A.black.trim() ? yb(A.black, A.signal) : Promise.resolve(B)]);
    return {
      whiteAvatar: g.dataUrl,
      blackAvatar: Q.dataUrl,
      whiteFailed: g.failed,
      blackFailed: Q.failed
    };
  },
  async lichessBase(A) {
    return {
      data: await u7(A.kind, A.fen, A.multiPv, A.signal)
    };
  },
  async listAnalyses(A) {
    return {
      analyses: an().slice(0, Math.max(1, A.limit)).map(({
        payload: g,
        ...Q
      }) => Q)
    };
  },
  async saveAnalysis(A) {
    let B = an(),
      g = Math.max(Date.now(), (B[0]?.id ?? 0) + 1),
      Q = {
        id: g,
        title: A.title,
        white: A.white,
        black: A.black,
        result: A.result,
        opening: A.opening,
        accuracyWhite: A.accuracyWhite,
        accuracyBlack: A.accuracyBlack,
        createdAt: new Date().toISOString(),
        payload: A.payload
      };
    try {
      vb([Q, ...B]);
    } catch {
      throw Error("Não coube no armazenamento deste navegador. Apague análises antigas do histórico e tente de novo.");
    }
    return {
      id: g
    };
  },
  async getAnalysis(A) {
    return {
      payload: an().find(B => B.id === A.id)?.payload ?? null
    };
  },
  async deleteAnalysis(A) {
    return vb(an().filter(B => B.id !== A.id)), {
      ok: !0
    };
  }
};

// Um banco por tipo. Um Map vazio remove apenas o conjunto indicado.
function assetStore(kind, data){
  return new Promise((resolve,reject)=>{
    const open = indexedDB.open("capivarovisk-"+kind,1);
    open.onupgradeneeded = ()=>open.result.createObjectStore("files");
    open.onerror = ()=>reject(open.error);
    open.onsuccess = ()=>{
      const db = open.result;
      try {
        const tx = db.transaction("files",data ? "readwrite" : "readonly");
        const files = tx.objectStore("files");
        const request = data ? data.size ? files.put(data,"pack") : files.delete("pack") : files.get("pack");
        tx.oncomplete = ()=>resolve(request.result);
        tx.onabort = ()=>reject(tx.error);
      } catch(error){reject(error)}
      finally {db.close()}
    };
  });
}
