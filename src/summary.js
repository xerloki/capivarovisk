var ZC = I(fB());
var Ug = I(wB());
function EvalChart({
  review: A,
  currentPly: B,
  onSelect: g,
  height: Q = 92
}) {
  let C = A.evals.map((s, i) => {
      let h = s?.fen ?? (i === 0 ? A.moves[0]?.fenBefore : A.moves[i - 1]?.fenAfter),
        F = xe(s?.lines[0] ?? null, h);
      if (!F) return 50;
      return winningChances(F.cp, F.mate, F.terminal);
    }),
    f = C.length,
    w = 800,
    e = 200,
    D = s => f <= 1 ? 0 : s / (f - 1) * 800,
    a = s => 200 - s / 100 * 200,
    c = C.map((s, i) => `${i === 0 ? "M" : "L"}${D(i).toFixed(1)},${a(s).toFixed(1)}`).join(" "),
    o = `${c} L800,200 L0,200 Z`,
    n = `${c} L800,0 L0,0 Z`;
  return Ug.jsxs("svg", {
    viewBox: "0 0 800 200",
    preserveAspectRatio: "none",
    onClick: s => {
      let i = s.currentTarget.getBoundingClientRect(),
        h = (s.clientX - i.left) / i.width,
        F = Math.round(h * (f - 1));
      g(Math.max(-1, Math.min(A.moves.length - 1, F - 1)));
    },
    className: "w-full cursor-pointer rounded-xl shadow-lg",
    style: {
      height: Q
    },
    role: "img",
    "aria-label": "Gráfico de avaliação da partida — toque num ponto para ir àquele lance",
    children: [Ug.jsx("path", {
      d: n,
      fill: "#45413c"
    }), Ug.jsx("path", {
      d: o,
      fill: "#f4f1ea"
    }), Ug.jsx("line", {
      x1: 0,
      x2: 800,
      y1: 100,
      y2: 100,
      stroke: "#8a8578",
      strokeWidth: 1.5,
      opacity: 0.7
    }), B >= -1 && Ug.jsx("line", {
      x1: D(B + 1),
      x2: D(B + 1),
      y1: 0,
      y2: 200,
      stroke: "#f7c631",
      strokeWidth: 3,
      opacity: 0.9
    }), A.moves.map(s => {
      if (!["brilliant", "great", "tricky", "mistake", "miss", "blunder", "inaccuracy"].includes(s.category) && !s.san.includes("#")) return null;
      let i = C[s.ply + 1] ?? 50;
      return Ug.jsxs("g", {
        className: "cursor-pointer",
        onClick: h => {
          h.stopPropagation(), g(s.ply);
        },
        children: [Ug.jsx("circle", {
          cx: D(s.ply + 1),
          cy: a(i),
          r: 26,
          fill: "transparent"
        }), Ug.jsx("circle", {
          cx: D(s.ply + 1),
          cy: a(i),
          r: 9,
          fill: categories[s.category].color,
          stroke: "#312e2b",
          strokeWidth: 2,
          children: Ug.jsx("title", {
            children: `${s.moveNumber}${s.color === "w" ? "." : "..."} ${s.sanPt} — ${categories[s.category].label} (toque para ver no tabuleiro)`
          })
        })]
      }, s.ply);
    })]
  });
}
var S = I(wB());
function SummaryPage({
  review: A,
  onStartReview: B,
  onNewGame: g,
  onShare: Q,
  onGraphSelect: C,
  onCategorySelect: f,
  shareNotice: w,
  onAvatarsFetched: e
}) {
  ZC.useEffect(() => {
    window.scrollTo({
      top: 0
    });
  }, []);
  let [D, a] = ZC.useState(!0),
    [c, o] = ZC.useState(!1),
    [n, t] = ZC.useState(""),
    s = !A.whiteAvatar || !A.blackAvatar,
    i = A.modeLabel === "Demonstração",
    h = async () => {
      o(!0), t("");
      try {
        let R = await lookupAvatars(A.white, A.black);
        if (e({
          whiteAvatar: A.whiteAvatar ?? R.whiteAvatar,
          blackAvatar: A.blackAvatar ?? R.blackAvatar
        }), R.error) t(R.error);else if (!R.whiteAvatar && !R.blackAvatar) t("Não encontrei foto pública desses usuários no Chess.com — ficam as iniciais.");
      } finally {
        o(!1);
      }
    },
    [F, H] = ZC.useState(!1),
    d = D ? BC : BC.slice(0, 6);
  return S.jsxs("div", {
    className: "mx-auto w-full max-w-2xl px-4 pb-40",
    children: [S.jsx("div", {
      className: "pt-3",
      children: S.jsx(pC, {
        text: A.summary
      })
    }), (() => { const ri = resultInfo(A); return S.jsxs("div", {
      className: "mt-4 rounded-2xl bg-[#272522] px-4 py-3 text-center ring-1 ring-white/10",
      children: [S.jsx("p", {className: "text-xl font-black", children: ri.headline}),
        S.jsx("p", {className: "text-sm text-[var(--dim)]", children: ri.detail})]
    }); })(), S.jsx("div", {
      className: "mt-4",
      children: S.jsx(EvalChart, {
        review: A,
        currentPly: -1,
        onSelect: C,
        height: 96
      })
    }), S.jsxs("p", {
      className: "mt-3 text-center text-sm text-[var(--dim)]",
      children: [A.openingEco ? `${A.openingEco} · ` : "", A.openingName, A.timeControlLabel ? ` · ${A.timeControlLabel}` : "", A.result !== "*" ? ` · ${A.result}` : "", A.openingVariation && S.jsx("span",{className:"block cap-note",children:A.openingVariation})]
    }), S.jsxs("div", {
      className: "mt-2 grid grid-cols-[1fr_auto_auto] items-center gap-x-4 gap-y-3",
      children: [S.jsx("span", {
        className: "text-base font-semibold",
        children: "Jogadores"
      }), S.jsxs("div", {
        className: "flex w-24 flex-col items-center gap-1",
        children: [S.jsx("span", {
          className: "max-w-24 text-center text-sm font-bold leading-tight",
          children: A.white
        }), S.jsx(Ue, {
          name: A.white,
          src: A.whiteAvatar
        }), A.whiteElo ? S.jsx("span", {
          className: "text-xs text-[var(--dim)]",
          children: A.whiteElo
        }) : null]
      }), S.jsxs("div", {
        className: "flex w-24 flex-col items-center gap-1",
        children: [S.jsx("span", {
          className: "max-w-24 text-center text-sm font-bold leading-tight",
          children: A.black
        }), S.jsx(Ue, {
          name: A.black,
          dark: !0,
          src: A.blackAvatar
        }), A.blackElo ? S.jsx("span", {
          className: "text-xs text-[var(--dim)]",
          children: A.blackElo
        }) : null]
      }), S.jsx("span", {
        className: "text-base font-semibold",
        children: "Precisão"
      }), S.jsx("div", {
        className: "w-24 rounded-xl bg-white py-2 text-center text-3xl font-black text-neutral-800 shadow",
        children: kB(A.accuracy.w)
      }), S.jsx("div", {
        className: "w-24 rounded-xl bg-neutral-700 py-2 text-center text-3xl font-black text-white shadow",
        children: kB(A.accuracy.b)
      })]
    }), A.comparisonStats && S.jsx("p",{className:"mt-2 text-center text-xs text-[var(--dim)]",children:`${A.comparisonStats.confirmed}/${A.comparisonStats.total} lances com comparação na raiz, primeira opção ou desfecho confirmado.`}), s && !i && S.jsxs("div", {
      className: "mt-3 text-center",
      children: [S.jsx("button", {
        type: "button",
        onClick: () => void h(),
        disabled: c,
        className: "rounded-full bg-[#3d3a37] px-4 py-2 text-sm font-bold disabled:opacity-50",
        children: c ? "Buscando fotos…" : "Buscar fotos de perfil no Chess.com"
      }), n && S.jsx("p", {
        role: "status",
        className: "mt-1 text-xs text-[var(--dim)]",
        children: n
      })]
    }), S.jsx("hr", {
      className: "my-4 border-white/10"
    }), S.jsx("div", {
      className: "space-y-1",
      children: d.map(R => {
        let r = categories[R],
          J = M => {
            let u = A.counts[M][R],
              y = M === "w" ? A.white : A.black;
            if (u === 0) return S.jsx("span", {
              className: "flex h-11 w-12 items-center justify-center text-2xl font-black opacity-70",
              style: {
                color: r.color
              },
              children: "0"
            });
            let v = A.moves.filter(b => b.color === M && b.category === R).map(b => b.ply);
            return S.jsx("button", {
              type: "button",
              onClick: () => f(v, `${r.label} de ${y}`),
              "aria-label": `Ver ${u === 1 ? "o lance" : `os ${u} lances`} ${r.label} de ${y} no tabuleiro`,
              title: `Ver no tabuleiro: ${r.label} de ${y}`,
              className: "flex h-11 w-12 cursor-pointer items-center justify-center rounded-xl bg-white/5 text-2xl font-black ring-1 ring-white/10 transition hover:bg-white/10 active:scale-95",
              style: {
                color: r.color
              },
              children: u
            });
          };
        return S.jsxs("div", {
          className: "grid grid-cols-[1fr_auto_auto_auto] items-center gap-x-3 py-0.5",
          children: [S.jsx("span", {
            className: "text-base font-medium",
            children: r.label
          }), J("w"), S.jsx(re, {
            category: R,
            size: 34
          }), J("b")]
        }, R);
      })
    }), S.jsx("p", {
      className: "mt-1 text-center text-xs text-[var(--dim)]",
      children: "Toque numa contagem para ver aqueles lances no tabuleiro."
    }), S.jsx("button", {
      type: "button",
      onClick: () => a(R => !R),
      "aria-label": D ? "Recolher classificações" : "Expandir classificações",
      className: "mx-auto mt-1 flex h-9 w-16 items-center justify-center rounded-full text-[var(--dim)]",
      children: D ? S.jsx(TD, {
        size: 26
      }) : S.jsx(VD, {
        size: 26
      })
    }), S.jsx("hr", {
      className: "my-3 border-white/10"
    }), S.jsxs("div", {
      className: "grid grid-cols-[1fr_auto_auto] items-center gap-x-4",
      children: [S.jsx("span", {
        className: "text-base font-semibold",
        children: "Desempenho estimado"
      }), S.jsx("div", {
        className: "w-24 rounded-xl bg-white py-2 text-center text-3xl font-black text-neutral-800 shadow",
        children: A.gameRating.w
      }), S.jsx("div", {
        className: "w-24 rounded-xl bg-neutral-700 py-2 text-center text-3xl font-black text-white shadow",
        children: A.gameRating.b
      })]
    }), S.jsx("p", {
      className: "mt-1 text-right text-xs text-[var(--dim)]",
      children: "estimativa por precisão, resultado e adversário"
    }), S.jsx("h2", {
      className: "mt-6 text-center text-2xl font-black",
      children: "Estatísticas Avançadas"
    }), S.jsx("div", {
      className: "mt-3 space-y-2",
      children: A.domains.w.map((R, r) => {
        let J = A.domains.b[r];
        return S.jsxs("div", {
          className: "grid grid-cols-[1fr_auto_auto] items-center gap-x-4 py-1",
          children: [S.jsx("span", {
            className: "text-base font-medium",
            children: R.label
          }), S.jsx(Dp, {
            rating: R.rating,
            accuracy: R.accuracy,
            playerElo: A.whiteElo
          }), S.jsx(Dp, {
            rating: J?.rating ?? null,
            accuracy: J?.accuracy ?? null,
            playerElo: A.blackElo
          })]
        }, R.key);
      })
    }), S.jsxs("button", {
      type: "button",
      onClick: () => H(R => !R),
      className: "mx-auto mt-3 flex items-center gap-2 rounded-full px-4 py-2 font-semibold text-[var(--dim)]",
      children: [S.jsx(AC, {
        size: 20,
        "aria-hidden": !0
      }), " Ver todas as estatísticas"]
    }), F && S.jsx(Xj, {
      review: A
    }), S.jsxs("div", {
      className: "mt-5 grid grid-cols-2 gap-3",
      children: [S.jsxs("button", {
        type: "button",
        onClick: Q,
        className: "flex items-center justify-center gap-2 rounded-2xl bg-[#3d3a37] px-4 py-3 text-lg font-bold shadow",
        children: [S.jsx(FQ, {
          size: 22
        }), " Compartilhar"]
      }), S.jsxs("button", {
        type: "button",
        onClick: g,
        className: "flex items-center justify-center gap-2 rounded-2xl bg-[#3d3a37] px-4 py-3 text-lg font-bold shadow",
        children: [S.jsx(Aa, {
          size: 24
        }), " Analisar outra partida"]
      })]
    }), w && S.jsx("p", {
      role: "status",
      className: "mt-2 text-center text-sm text-[var(--dim)]",
      children: w
    }), S.jsx("div", {
      className: "fixed inset-x-0 bottom-0 z-20 bg-gradient-to-t from-[#312e2b]/95 to-transparent px-4 pb-safe pt-6",
      children: S.jsx("button", {
        type: "button",
        onClick: B,
        className: "mx-auto block w-full max-w-2xl rounded-2xl bg-[var(--accent)] py-4 text-2xl font-black text-white shadow-xl transition active:scale-[0.99]",
        style: {
          boxShadow: "0 6px 0 var(--accent-dark), 0 12px 24px rgba(0,0,0,.45)"
        },
        children: "Começar a Revisão"
      })
    })]
  });
}
function Dp({
  rating: A,
  accuracy: B,
  playerElo: g
}) {
  if (A === null || B === null) return S.jsx("span", {
    className: "w-24 text-center text-xl font-bold text-[var(--dim)]",
    children: "—"
  });
  let Q = B >= 92 ? "excellent" : B >= 82 ? "good" : B >= 70 ? "inaccuracy" : "mistake",
    C = g ? A - g : null;
  return S.jsxs("span", {
    className: "flex w-24 items-center justify-center gap-2",
    children: [S.jsx(re, {
      category: Q,
      size: 28
    }), S.jsx("span", {
      className: "text-xl font-black",
      children: A
    }), C !== null && Math.abs(C) >= 10 && S.jsxs("span", {
      className: `text-sm font-bold ${C > 0 ? "text-green-400" : "text-red-400"}`,
      children: [C > 0 ? "↑" : "↓", Math.abs(Math.round(C / 10))]
    })]
  });
}
function Xj({
  review: A
}) {
  let B = (D, a) => {
      let c = A.moves.filter(o => o.color === D && o.phase === a);
      return c.length ? kB(c.reduce((o, n) => o + n.accuracy, 0) / c.length) : "—";
    },
    g = D => {
      let a = A.moves.filter(o => o.color === D);
      if (!a.length) return "—";
      let c = a.map(o => {
        let n = o.evalBefore?.cp ?? null,
          t = o.evalAfter?.cp ?? null;
        if (n === null || t === null) return 0;
        return Math.max(0, D === "w" ? n - t : t - n);
      });
      return String(Math.round(c.reduce((o, n) => o + n, 0) / c.length));
    },
    Q = D => {
      let a = A.moves.filter(o => o.color === D);
      if (!a.length) return "—";
      let c = a.filter(o => ["best", "great", "brilliant", "book"].includes(o.category)).length;
      return `${Math.round(c / a.length * 100)}%`;
    },
    C = D => {
      let a = A.moves.filter(n => n.color === D && n.timeSpentSec !== null);
      if (!a.length) return null;
      let c = a.reduce((n, t) => n + (t.timeSpentSec ?? 0), 0) / a.length,
        o = A.moves.filter(n => n.color === D && n.clockSec !== null && n.clockSec < 30).length;
      return {
        avg: Math.round(c),
        low: o
      };
    },
    f = C("w"),
    w = C("b"),
    e = (D, a, c) => S.jsxs("div", {
      className: "grid grid-cols-[1fr_auto_auto] gap-x-4 py-1 text-[15px]",
      children: [S.jsx("span", {
        className: "text-[var(--dim)]",
        children: D
      }), S.jsx("span", {
        className: "w-24 text-center font-bold",
        children: a
      }), S.jsx("span", {
        className: "w-24 text-center font-bold",
        children: c
      })]
    });
  return S.jsxs("div", {
    className: "mt-2 rounded-2xl bg-[#21201d] p-4",
    children: [e("Precisão (estilo Lichess)", kB(A.lichessAccuracy.w), kB(A.lichessAccuracy.b)), e("Precisão na abertura", B("w", "opening"), B("b", "opening")), e("Precisão no meio-jogo", B("w", "middlegame"), B("b", "middlegame")), e("Precisão no final", B("w", "endgame"), B("b", "endgame")), e("Perda média (centipeões)", g("w"), g("b")), e("Melhores lances", Q("w"), Q("b")), (f || w) && e("Tempo médio por lance", f ? `${f.avg}s` : "—", w ? `${w.avg}s` : "—"), (f || w) && e("Lances com <30s no relógio", f ? String(f.low) : "—", w ? String(w.low) : "—"), A.noveltyPly !== null && S.jsxs("p", {
      className: "mt-2 text-sm text-[var(--dim)]",
      children: ["Saiu da teoria no lance ", Math.floor(A.noveltyPly / 2) + 1, A.noveltyPly % 2 === 1 ? " das pretas" : " das brancas", "."]
    }), S.jsxs("p", {
      className: "mt-2 text-xs text-[var(--dim)]",
      children: ["Engine: ", A.engineLabel, " · modo ", A.modeLabel]
    })]
  });
}
