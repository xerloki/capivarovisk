class EngineWorker {
  worker;
  busy = !1;
  ready;
  lines = new Map();
  current = null;
  readyResolve = null;
  turnWhite = !0;
  onIdle = null;
  constructor(A, B) {
    let g = new Blob([A], {
        type: "text/javascript"
      }),
      Q = URL.createObjectURL(g);
    this.scriptURL = Q;
    this.worker = new Worker(Q + "#" + encodeURIComponent(B)), this.ready = new Promise(C => {
      this.readyResolve = C;
    }), this.worker.onmessage = C => this.onLine(String(C.data)), this.worker.onerror = () => {
      const error = Error("A engine falhou durante a análise.");
      this.current?.reject(error);
      this.current = null;
      this.busy = false;
      this.onFailure?.(error);
    }, this.send("uci");
  }
  send(A) {
    this.worker.postMessage(A);
  }
  onLine(A) {
    if (A.startsWith("uciok")) {
      this.send("setoption name Threads value 1"), this.send("setoption name Hash value 32"), this.send("isready");
      return;
    }
    if (A.startsWith("readyok")) {
      this.readyResolve?.(), this.readyResolve = null;
      return;
    }
    if (!this.current) return;
    if (A.startsWith("info ") && A.includes(" pv ")) {
      let B = readUciLine(A, this.turnWhite);
      if (B && !/\b(?:upperbound|lowerbound)\b/.test(A)) this.lines.set(B.multipv, B);
      return;
    }
    if (A.startsWith("bestmove")) {
      let B = this.current;
      this.current = null, this.busy = !1;
      let g = [...this.lines.values()].sort((Q, C) => Q.multipv - C.multipv);
      const best=A.split(/\s+/)[1];
      const top=g.find(line=>line.pv[0]===best);
      if(top)g=[top,...g.filter(line=>line.pv[0]!==best && Math.abs(line.depth-top.depth)<=1)];
      if (this.lines.clear(), g.length === 0) {
        let Q = terminalEvaluation(B.fen);
        if (Q) g.push(...Q.lines);else {
          let C = A.split(/\s+/)[1];
          if (C && C !== "(none)") g.push({
            multipv: 1,
            cp: 0,
            mate: null,
            depth: 0,
            pv: [C]
          });
        }
      }
      this.onIdle?.(), B.resolve({
        fen: B.fen,
        depth: g[0]?.depth ?? 0,
        lines: g,
        source: "engine"
      });
    }
  }
  async analyze(A) {
    this.busy = true;
    this.current = A;
    await this.ready;
    if (A.signal?.aborted) {
      this.current = null;
      this.busy = false;
      A.reject(cancelError());
      this.onIdle?.();
      return;
    }
    this.lines.clear(), this.turnWhite = A.fen.split(" ")[1] !== "b", this.send(`setoption name MultiPV value ${A.multiPv}`), this.send(`position fen ${A.fen}`), this.send(`go movetime ${A.movetimeMs}`);
  }
  stop() {
    this.send("stop");
  }
  terminate() {
    this.worker.terminate();
    URL.revokeObjectURL(this.scriptURL);
  }
}
function readUciLine(A, B) {
  let g = Number(A.match(/\bdepth (\d+)/)?.[1] ?? 0),
    Q = Number(A.match(/\bmultipv (\d+)/)?.[1] ?? 1),
    C = A.match(/\bscore cp (-?\d+)/),
    f = A.match(/\bscore mate (-?\d+)/),
    w = A.match(/\bpv (.+)$/);
  if (!C && !f) return null;
  let e = B ? 1 : -1,
    D = f ? Number(f[1]) : null;
  if (D === 0) return {
    multipv: Q,
    depth: g,
    cp: null,
    mate: 0,
    pv: w ? (w[1] ?? "").trim().split(/\s+/) : [],
    terminal: B ? "black-mate" : "white-mate"
  };
  if (!w) return null;
  return {
    multipv: Q,
    depth: g,
    cp: C ? e * Number(C[1]) : null,
    mate: D !== null ? e * D : null,
    pv: (w[1] ?? "").trim().split(/\s+/)
  };
}
var ij = (A, B, g) => `sf19-v14|${B}|${g}|${A}`;
function dj() {
  try {
    let A = localStorage.getItem("revisao-eval-cache-v1");
    if (A) return new Map(Object.entries(JSON.parse(A)));
  } catch {}
  return new Map();
}
function Mj(A) {
  try {
    let B = [...A.entries()].slice(-400);
    localStorage.setItem("revisao-eval-cache-v1", JSON.stringify(Object.fromEntries(B)));
  } catch {}
}
class EnginePool {
  workers = [];
  queue = [];
  cache = dj();
  info = {
    label: "Stockfish 19 (lite, no aparelho)",
    embedded: !0
  };
  failure = null;
  static async create(A) {
    let B = new EnginePool(),
      g = z5,
      Q;
    try {
      let w = await fetch(W5);
      if (!w.ok) throw Error(String(w.status));
      let e = await w.arrayBuffer();
      Q = URL.createObjectURL(new Blob([e], {
        type: "application/wasm"
      }));
    } catch {
      throw Error("Não consegui carregar a engine de análise neste aparelho. Feche e abra a ferramenta e tente de novo.");
    }
    let timer;
    try {
      const deadline = new Promise((_, reject) => {
        timer = setTimeout(() => reject(Error("O Stockfish demorou para iniciar. Tente de novo.")), 20000);
      });
      const startWorker = () => {
        const worker = new EngineWorker(g, Q);
        B.workers.push(worker);
        worker.onIdle = () => B.pump();
        return new Promise((resolve, reject) => {
          worker.onFailure = err => {
            reject(err);
            B.fail(err);
          };
          worker.ready.then(resolve);
        });
      };
      await Promise.race([startWorker(), deadline]);
      await Promise.race([Promise.all(Array.from({
        length: A - 1
      }, startWorker)), deadline]);
      if (B.failure) throw B.failure;
      return B;
    } catch (error) {
      B.terminate();
      throw error;
    } finally {
      clearTimeout(timer);
      URL.revokeObjectURL(Q);
    }
  }
  analyze(fen, movetimeMs, multiPv, signal) {
    if (signal?.aborted) return Promise.reject(cancelError());
    if (this.failure) return Promise.reject(this.failure);
    const terminal = terminalEvaluation(fen);
    if (terminal) return Promise.resolve(terminal);
    const key = ij(fen, movetimeMs, multiPv);
    if (this.cache.has(key)) return Promise.resolve(this.cache.get(key));
    return new Promise((resolve, reject) => {
      this.queue.push({
        fen,
        movetimeMs,
        multiPv,
        signal,
        reject,
        resolve: result => {
          if (signal?.aborted) {
            reject(cancelError());
            return;
          }
          this.cache.set(key, result);
          resolve(result);
        }
      });
      this.pump();
    });
  }
  pump() {
    if (this.failure) return;
    for (const worker of this.workers) {
      if (worker.busy) continue;
      const task = this.queue.shift();
      if (!task) break;
      worker.analyze(task).catch(error => this.fail(error));
    }
  }
  cancel(signal) {
    const error = cancelError();
    this.queue = this.queue.filter(task => {
      if (task.signal !== signal) return true;
      task.reject(error);
      return false;
    });
    for (const worker of this.workers) {
      if (worker.current && worker.current.signal === signal) {
        worker.current.reject(error);
        // Aguardar bestmove antes de entregar outro trabalho ao mesmo worker.
        worker.stop();
      }
    }
  }
  fail(error) {
    if (this.failure) return;
    this.failure = error;
    for (const task of this.queue.splice(0)) task.reject(error);
    for (const worker of this.workers) worker.current?.reject(error);
    this.terminate();
    enginePromise = null;
  }
  persistCache() {
    Mj(this.cache);
  }
  terminate() {
    for (let A of this.workers) A.terminate();
  }
}
function workerCount() {
  let A = navigator.hardwareConcurrency ?? 4;
  return Math.max(2, Math.min(4, A - 1));
}
var enginePromise = null;
function getEngine() {
  if (!enginePromise) enginePromise = EnginePool.create(workerCount()).catch(A => {
    throw enginePromise = null, A;
  });
  return enginePromise;
}
function cancelError() {
  return Object.assign(Error("Análise cancelada."), {
    name: "AbortError"
  });
}
async function analyzeGame(pgn, options) {
  const {
    mode,
    signal,
    useCloudEval,
    usePublicBases,
    defaultRating,
    onProgress
  } = options;
  const check = () => {
    if (signal.aborted) throw cancelError();
  };
  check();
  const game = parseGame(pgn);
  if (!game.moves.length) throw Error("Nenhum lance encontrado nesse PGN.");
  const preset = SC[mode],
    pool = await getEngine();
  check();
  const fens = [game.startFen, ...game.moves.map(move => move.fenAfter)];
  const evals = Array(fens.length),
    repeated = repetitionDraw(game);
  const queries = new AbortController();
  const cancel = () => {
    queries.abort();
    pool.cancel(signal);
  };
  signal.addEventListener("abort", cancel, {
    once: true
  });
  let timer,
    done = 0,
    total = fens.length;
  let phase="main";
  const progress = () => {
    check();
    onProgress(++done, total, phase);
  };
  try {
    const opening = lookupOpening(game, usePublicBases, queries.signal);
    await Promise.all(fens.map(async (fen, index) => {
      let score = index === fens.length - 1 && repeated || terminalEvaluation(fen);
      if (!score && usePublicBases && pieceCount(fen) <= 7) {
        const table = await lookupTablebase(fen, queries.signal);
        check();
        if (table?.lines.length) score = table;
      }
      if (!score && useCloudEval && index % 6 === 0) {
        const cloud = await lookupCloud(fen, preset.multiPv, queries.signal);
        check();
        if (cloud?.lines.length >= 2) score = cloud;
      }
      evals[index] = score || (await pool.analyze(fen, preset.movetimeMs, preset.multiPv, signal));
      progress();
    }));
    check();
    const limit = mode === "fast" ? 12 : mode === "balanced" ? 28 : 40;
    const refine = rankCriticalPositions(game, evals, defaultRating ?? 1500).filter(i => !["terminal", "tablebase"].includes(evals[i]?.source) && !terminalStatus(fens[i])).slice(0, limit);
    if (refine.length) {
      phase="refine";
      done=0;total=refine.length;
      onProgress(done,total,phase);
      check();
      const time = Math.max(1600, Math.round(preset.movetimeMs * 2.6));
      await Promise.all(refine.map(async i => {
        const result = await pool.analyze(fens[i], time, Math.max(3, preset.multiPv), signal);
        evals[i] = preferEvaluation(evals[i],result);
        progress();
      }));
    }
    check();
    pool.persistCache();
    const {
      book
    } = await Promise.race([opening, new Promise(resolve => {
      timer = setTimeout(() => resolve({
        book: localOpening(game)
      }), 9000);
    })]);
    check();
    const review = buildReview(game, evals, book, pool.info.label, preset.label, pgn, {
      defaultRating
    });
    review.timeControlLabel = formatControl(game.headers.TimeControl);
    return review;
  } catch (error) {
    if (!signal.aborted) pool.cancel(signal);
    throw error;
  } finally {
    clearTimeout(timer);
    queries.abort();
    signal.removeEventListener("abort", cancel);
  }
}
function Ap(A, B, g, Q, C, f) {
  let w = parseGame(A),
    e = buildReview(w, B, {
      bookPlies: new Set(g),
      eco: Q,
      name: C,
      noveltyPly: null,
      theoryMoveAtNovelty: null
    }, f, "Demonstração", A);
  return e.timeControlLabel = formatControl(w.headers.TimeControl), e;
}
