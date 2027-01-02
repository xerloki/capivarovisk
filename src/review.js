var tA = I(fB());
var N = I(wB());
function ReviewPage({
  review: A,
  initialPly: B,
  guided: g,
  categoryNav: Q,
  boardTheme: C,
  pieceSet: f,
  onBackToSummary: w,
  onNewGame
}) {
  let [e, D] = tA.useState(B),
    [a, c] = tA.useState(A.ownerColor === "b" ? "b" : "w"),
    [o, n] = tA.useState(!1),
    [t, s] = tA.useState(sn()),
    [i, h] = tA.useState(g),
    [F, H] = tA.useState(!1),
    [d, R] = tA.useState(null),
    [r, J] = tA.useState(null),
    [M, u] = tA.useState(null),
    [y, v] = tA.useState(!0),
    [threatOn, setThreatOn] = tA.useState(!0),
    [b, K] = tA.useState(Q ?? null),
    [aA, BA] = tA.useState(!1),
    [wA, O] = tA.useState(null),
    [EA, CB] = tA.useState(null),
    [pA, yA] = tA.useState(""),
    [IB, SB] = tA.useState(!1),
    qB = tA.useRef(null);
  tA.useEffect(() => {
    window.scrollTo({
      top: 0
    });
  }, []);
  let L = e >= 0 ? A.moves[e] : void 0,
    tg = r ?? (L ? L.fenAfter : A.moves[0]?.fenBefore ?? ""),
    HB = F ? null : r ? xe(null, r) : xe(A.evals[e + 1]?.lines[0] ?? L?.evalAfter ?? null, L ? L.fenAfter : A.moves[0]?.fenBefore),
    z = L ? xe(L.evalAfter, L.fenAfter) : null,
    fA = L ? terminalStatus(L.fenAfter) : null,
    FA = L && fA ? fA === "draw" ? 0.5 : fA === "white-mate" === (L.color === "w") ? 1 : 0 : L?.epAfter,
    _B = L && fA && L.epBefore !== void 0 && FA !== void 0 ? Math.max(0, L.epBefore - FA) : L?.loss,
    NA = tA.useCallback((P, AA = !1, hA = !1) => {
      if (!hA) K(null);
      let GA = Math.max(-1, Math.min(A.moves.length - 1, P));
      J(null), u(null), H(!1), R(null), D(EB => {
        if (!AA && GA > EB && GA >= 0) {
          let PB = A.moves[GA];
          if (PB) playReviewMove(PB.san, PB.category, PB.color !== a);
        } else if (!AA && GA !== EB && GA >= 0) {
          let PB = A.moves[GA];
          if (PB) playSound(soundForMove(PB.san, PB.color !== a));
        }
        return GA;
      });
    }, [A.moves, a]);
  tA.useEffect(() => {
    if (!o) return;
    let P = setInterval(() => {
      D(AA => {
        if (AA >= A.moves.length - 1) return n(!1), AA;
        let hA = AA + 1,
          GA = A.moves[hA];
        if (GA) playReviewMove(GA.san, GA.category, GA.color !== a);
        return hA;
      });
    }, 1100);
    return () => clearInterval(P);
  }, [o, A.moves, a]), tA.useEffect(() => {
    let P = AA => {
      if (AA.key === "ArrowRight") NA(e + 1);else if (AA.key === "ArrowLeft") NA(e - 1);else if (AA.key === "f" || AA.key === "F") c(hA => hA === "w" ? "b" : "w");
    };
    return window.addEventListener("keydown", P), () => window.removeEventListener("keydown", P);
  }, [e, NA]), tA.useEffect(() => {
    let P = qB.current,
      AA = P?.querySelector(`[data-ply="${e}"]`);
    if (P && AA) P.scrollTo({
      top: AA.offsetTop - P.clientHeight / 2,
      behavior: "smooth"
    });
  }, [e]);
  let $B = tA.useMemo(() => A.criticalPlies, [A]),
    _A = $B.find(P => P > e),
    jg = [...$B].reverse().find(P => P < e),
    Vg = b ? b.plies.indexOf(e) : -1,
    MQ = P => {
      if (!b || b.plies.length === 0) return;
      let AA = b.plies.length,
        hA = b.plies[((Vg + P) % AA + AA) % AA];
      if (hA !== void 0) NA(hA, !1, !0);
    },
    RQ = tA.useMemo(() => L && !r && !F ? xj(L) : {
      arrows: [],
      squares: []
    }, [L, r, F]),
    fC = tA.useMemo(() => {
      if (r || F || !L) return [];
      let P = [];
      if (threatOn) P.push(...threatArrows(L));
      if (y && L.bestUci && L.bestUci !== L.uci && ["inaccuracy", "mistake", "miss", "blunder", "good"].includes(L.category)) P.push({
        from: L.bestUci.slice(0, 2),
        to: L.bestUci.slice(2, 4),
        color: "#f5a623",
        opacity: 0.88
      });
      for (let a of RQ.arrows) if (!P.some(q => q.from === a.from && q.to === a.to)) P.push({...a, color: "#e03c31", opacity: 0.85});
      return P;
    }, [L, y, threatOn, r, F, RQ]),
    jC = !!L && (L.category === "brilliant" || L.category === "great") && !F && !r,
    wC = async () => {
      if (!L) return;
      BA(!0), yA(""), SB(!0);
      try {
        let P = await renderMoveCard(A, L, C, f);
        O(P), CB(AA => {
          if (AA) URL.revokeObjectURL(AA);
          return URL.createObjectURL(P);
        });
      } catch {
        yA("Não foi possível gerar o cartão neste aparelho.");
      } finally {
        SB(!1);
      }
    },
    Xg = wA && L ? new File([wA], Tv(L), {
      type: "image/png"
    }) : null,
    VC = !!Xg && typeof navigator < "u" && !!navigator.canShare?.({
      files: [Xg]
    }),
    eC = async () => {
      if (!Xg || !L) return;
      try {
        await navigator.share({
          files: [Xg],
          title: Fa(L),
          text: `${L.moveNumber}${L.color === "w" ? "." : "..."} ${L.sanPt} — ${Fa(L)}`
        }), yA("");
        usageAnalytics.track("compartilhamento");
      } catch (P) {
        if (P instanceof DOMException && P.name === "AbortError") return;
        yA("O compartilhamento não abriu aqui — baixe ou copie a imagem.");
      }
    },
    DC = () => {
      if (!EA || !L) return;
      let P = document.createElement("a");
      P.href = EA, P.download = Tv(L), P.click(), yA("Imagem baixada ✓");
      usageAnalytics.track("exportacao-compartilhavel");
    },
    Ne = async () => {
      if (!wA) return;
      try {
        await navigator.clipboard.write([new ClipboardItem({
          "image/png": wA
        })]), yA("Imagem copiada ✓");
        usageAnalytics.track("exportacao-compartilhavel");
      } catch {
        yA("Copiar imagem não é suportado aqui — baixe o PNG.");
      }
    },
    TC = tA.useMemo(() => {
      if (d) return d;
      if (F && L) return `Sua vez! Qual era o melhor lance para ${L.color === "w" ? "as brancas" : "as pretas"} aqui? Toque na peça e no destino.`;
      if (r) return M ?? "Explorando variação… a engine está avaliando.";
      if (!L) return `Posição inicial. ${A.openingName}${A.openingEco ? ` (${A.openingEco})` : ""}. Avance para começar a revisão.`;
      return L.comment;
    }, [L, F, d, r, M, A]),
    rB = async P => {
      if (F && L) {
        if(P!==L.bestUci && equivalentMove(A.evals[L.ply]?.lines,P)){
          playSound("correct"); R("Boa! Sua alternativa é equivalente na análise do Stockfish. A primeira opção foi "+L.bestSanPt+"."); H(false); return;
        }
        if (P === L.bestUci) playSound("correct"), R(`Isso! ${L.bestSanPt} era o lance da máquina. ${L.comment}`), H(!1);else {
          playSound("decline");
          let AA = (() => {
            try {
              let GA = new oA(L.fenBefore).move({
                from: P.slice(0, 2),
                to: P.slice(2, 4),
                promotion: P[4]
              });
              return GA ? translateSan(GA.san) : P;
            } catch {
              return P;
            }
          })();
          R(`${AA} não é o lance da máquina. Tente de novo — ou toque em "Mostrar o lance da máquina".`);
        }
        return;
      }
      try {
        let AA = new oA(tg),
          hA = AA.move({
            from: P.slice(0, 2),
            to: P.slice(2, 4),
            promotion: P[4]
          });
        if (!hA) return;
        playSound(soundForMove(hA.san, hA.color !== a));
        let GA = AA.fen();
        J(GA);
        let EB = terminalStatus(GA);
        if (EB) {
          u(EB === "draw" ? `Você jogou ${translateSan(hA.san)}. Empate — afogamento ou material insuficiente. Fim da variação.` : `Você jogou ${translateSan(hA.san)}. Xeque-mate! Fim da variação.`);
          return;
        }
        u(`Você jogou ${translateSan(hA.san)}. Avaliando…`);
        let GQ = (await (await getEngine()).analyze(GA, 600, 2)).lines[0],
          sa = GQ?.pv[0] ? (() => {
            try {
              let ia = new oA(GA).move({
                from: GQ.pv[0].slice(0, 2),
                to: GQ.pv[0].slice(2, 4),
                promotion: GQ.pv[0][4]
              });
              return ia ? translateSan(ia.san) : null;
            } catch {
              return null;
            }
          })() : null;
        u(`Após ${translateSan(hA.san)}, a avaliação é ${formatEval(GQ ?? null)}${sa ? ` e a melhor resposta é ${sa}` : ""}. Continue explorando ou volte à partida.`);
      } catch {
        u("Não consegui avaliar essa variação agora.");
      }
    },
    Fg = a === "w" ? {
      name: A.black,
      elo: A.blackElo,
      acc: A.accuracy.b,
      avatar: A.blackAvatar,
      dark: !0
    } : {
      name: A.white,
      elo: A.whiteElo,
      acc: A.accuracy.w,
      avatar: A.whiteAvatar,
      dark: !1
    },
    Hg = a === "w" ? {
      name: A.white,
      elo: A.whiteElo,
      acc: A.accuracy.w,
      avatar: A.whiteAvatar,
      dark: !1
    } : {
      name: A.black,
      elo: A.blackElo,
      acc: A.accuracy.b,
      avatar: A.blackAvatar,
      dark: !0
    };
  return N.jsxs("div", {
    className: "mx-auto w-full max-w-5xl px-3 pb-10 lg:grid lg:grid-cols-[minmax(0,560px)_1fr] lg:gap-6",
    children: [N.jsxs("div", {
      children: [N.jsxs("div", {
        className: "cap-review-toolbar justify-between",
        children: [N.jsx("button", {
          type: "button",
          onClick: w,
          className: "cap-review-action",
          children: "Resumo"
        }), N.jsx("button", {
          type: "button",
          onClick: onNewGame,
          className: "cap-review-action",
          "aria-label": "Analisar outra partida",
          title: "Analisar outra partida",
          children: "Nova partida"
        }), N.jsxs("span", {
          className: "cap-review-opening truncate text-[var(--dim)]",
          title: [A.openingEco, A.openingName].filter(Boolean).join(" "),
          children: [A.openingEco, " ", A.openingName]
        }), N.jsx("button", {
          type: "button",
          "aria-label": t ? "Ativar som" : "Silenciar",
          onClick: () => {
            let P = !t;
            dn(P), s(P);
          },
          className: "cap-review-sound",
          children: t ? N.jsx(vC, {
            size: 20
          }) : N.jsx(JC, {
            size: 20
          })
        })]
      }), e === A.moves.length - 1 && (() => { const ri = resultInfo(A); return N.jsxs("div", {
        className: "mb-2 rounded-2xl bg-[#272522] px-4 py-3 text-center ring-1 ring-[var(--accent)]/50",
        children: [N.jsx("p", {className: "text-lg font-black", children: "🏁 " + ri.headline}),
          N.jsx("p", {className: "text-sm text-[var(--dim)]", children: ri.detail})]
      }); })(), N.jsx(pC, {
        text: TC,
        compact: !0
      }), N.jsxs("div", {
        className: "cap-review-player-top mt-3 flex items-center gap-2 px-1",
        children: [N.jsx(Ue, {
          name: Fg.name,
          dark: Fg.dark,
          src: Fg.avatar,
          size: 30
        }), N.jsx("span", {
          className: "cap-review-player-name font-bold",
          title: Fg.name,
          children: Fg.name
        }), Fg.elo ? N.jsxs("span", {
          className: "text-sm text-[var(--dim)] shrink-0",
          children: ["(", Fg.elo, ")"]
        }) : null, N.jsxs("span", {
          className: "rounded-md bg-[#3d3a37] px-2 py-0.5 text-sm font-bold text-green-300 shrink-0",
          children: [Fg.acc.toFixed(1).replace(".", ","), "%"]
        }), jC && L && N.jsxs("button", {
          type: "button",
          onClick: () => void wC(),
          "aria-label": `Compartilhar ${L.category === "great" ? "lance excelente" : "lance brilhante"} ${L.sanPt}`,
          title: "Compartilhar lance",
          className: "cap-review-share",
          children: [N.jsx(FQ, {size: 18}), N.jsx("span", {children: "Compartilhar"})]
        })]
      }), N.jsxs("div", {
        className: "mt-1 flex gap-2",
        children: [F ? N.jsx("div", {
          style: {
            width: 18
          },
          "aria-hidden": true
        }) : N.jsx(EvalBar, {
          cp: HB?.cp ?? null,
          mate: HB?.mate ?? null,
          terminal: HB?.terminal ?? null,
          orientation: A.ownerColor === "b" ? "b" : "w"
        }), N.jsx("div", {
          className: "min-w-0 flex-1",
          children: N.jsx(ChessBoard, {
            fen: F && L ? L.fenBefore : tg,
            orientation: a,
            lastMove: F || r ? null : L ? {
              from: L.from,
              to: L.to
            } : null,
            badge: !F && !r && L ? {
              square: L.to,
              category: L.category
            } : null,
            arrows: fC,
            hintSquares: RQ.squares,
            theme: C,
            pieceSet: f,
            interactive: !0,
            onMove: P => void rB(P)
          })
        })]
      }), N.jsxs("div", {
        className: "mt-1 flex items-center gap-2 px-1",
        children: [N.jsx(Ue, {
          name: Hg.name,
          dark: Hg.dark,
          src: Hg.avatar,
          size: 30
        }), N.jsx("span", {
          className: "font-bold",
          children: Hg.name
        }), Hg.elo ? N.jsxs("span", {
          className: "text-sm text-[var(--dim)]",
          children: ["(", Hg.elo, ")"]
        }) : null, N.jsxs("span", {
          className: "rounded-md bg-[#3d3a37] px-2 py-0.5 text-sm font-bold text-green-300",
          children: [Hg.acc.toFixed(1).replace(".", ","), "%"]
        }), HB && N.jsx("span", {
          className: "ml-auto text-sm font-bold text-[var(--dim)]",
          children: formatEval(HB)
        })]
      }), N.jsxs("div", {
        className: "cap-nav-mobile mt-3 grid grid-cols-6 gap-2",
        children: [N.jsx(Ha, {
          label: "Início",
          onClick: () => NA(-1),
          children: N.jsx(zD, {})
        }), N.jsx(Ha, {
          label: "Lance anterior",
          onClick: () => NA(e - 1),
          children: N.jsx(TI, {})
        }), N.jsx("button", {
          type: "button",
          "aria-label": o ? "Pausar" : "Reproduzir",
          onClick: () => {
            if (H(!1), R(null), K(null), e >= A.moves.length - 1) NA(-1, !0);
            n(P => !P);
          },
          className: "flex h-12 items-center justify-center rounded-xl bg-[var(--accent)] text-white shadow",
          children: o ? N.jsx($D, {}) : N.jsx(yC, {})
        }), N.jsx(Ha, {
          label: "Próximo lance",
          onClick: () => NA(e + 1),
          children: N.jsx(zI, {})
        }), N.jsx(Ha, {
          label: "Fim",
          onClick: () => NA(A.moves.length - 1),
          children: N.jsx(WD, {})
        }), N.jsx(Ha, {
          label: "Virar tabuleiro",
          onClick: () => c(P => P === "w" ? "b" : "w"),
          children: N.jsx(ZD, {})
        })]
      }), i ? N.jsxs("div", {
        className: "mt-3 grid grid-cols-2 gap-2",
        children: [N.jsx("button", {
          type: "button",
          disabled: jg === void 0,
          onClick: () => jg !== void 0 && NA(jg),
          className: "rounded-xl bg-[#3d3a37] py-3 font-bold disabled:opacity-40",
          children: "← Momento anterior"
        }), N.jsx("button", {
          type: "button",
          disabled: _A === void 0,
          onClick: () => _A !== void 0 && NA(_A),
          className: "rounded-xl bg-[var(--accent)] py-3 font-bold text-white shadow disabled:opacity-40",
          children: "Próximo momento →"
        }), N.jsx("button", {
          type: "button",
          onClick: () => h(!1),
          className: "col-span-2 rounded-xl py-2 font-semibold text-[var(--dim)]",
          children: "Sair do fluxo guiado (navegação livre)"
        })]
      }) : N.jsx("button", {
        type: "button",
        onClick: () => {
          if (h(!0), _A !== void 0) NA(_A);
        },
        className: "mt-3 w-full rounded-xl bg-[#3d3a37] py-3 font-bold",
        children: "Revisão guiada pelos momentos-chave"
      }), b && Vg >= 0 && N.jsxs("div", {
        className: "mt-3 flex items-center gap-2 rounded-2xl bg-[#272522] px-3 py-2 ring-1 ring-white/10",
        children: [N.jsxs("span", {
          className: "min-w-0 flex-1 text-[15px] font-bold leading-snug",
          children: [b.label, N.jsx("span", {
            className: "font-semibold text-[var(--dim)]",
            children: b.plies.length > 1 ? ` · ${Vg + 1} de ${b.plies.length}` : " · lance único"
          })]
        }), b.plies.length > 1 && N.jsxs(N.Fragment, {
          children: [N.jsx("button", {
            type: "button",
            "aria-label": `Lance anterior: ${b.label}`,
            onClick: () => MQ(-1),
            className: "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#3d3a37] active:bg-white/20",
            children: N.jsx(TI, {})
          }), N.jsx("button", {
            type: "button",
            "aria-label": `Próximo lance: ${b.label}`,
            onClick: () => MQ(1),
            className: "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#3d3a37] active:bg-white/20",
            children: N.jsx(zI, {})
          })]
        }), N.jsx("button", {
          type: "button",
          "aria-label": "Sair da navegação por categoria",
          onClick: () => K(null),
          className: "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#3d3a37] active:bg-white/20",
          children: N.jsx(WI, {
            size: 20
          })
        })]
      }), L && ["inaccuracy", "mistake", "miss", "blunder"].includes(L.category) && !F && N.jsxs("button", {
        type: "button",
        onClick: () => {
          n(!1), H(!0), R(null), J(null);
        },
        className: "mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-amber-500/90 py-3 font-black text-neutral-900 shadow",
        children: [N.jsx(Ba, {
          size: 20
        }), " Tentar de novo: ache o lance da máquina"]
      }), F && L && N.jsx("button", {
        type: "button",
        onClick: () => {
          H(!1), R(`O lance da máquina era ${L.bestSanPt}. ${L.comment}`);
        },
        className: "mt-2 w-full rounded-xl bg-[#3d3a37] py-3 font-bold",
        children: "Mostrar o lance da máquina"
      }), r && N.jsx("button", {
        type: "button",
        onClick: () => {
          J(null), u(null);
        },
        className: "mt-2 w-full rounded-xl bg-[#3d3a37] py-3 font-bold",
        children: "Voltar à partida"
      })]
    }), N.jsxs("div", {
      className: "mt-4 lg:mt-14",
      children: F ? N.jsxs("div", {
        className: "rounded-2xl bg-[#272522] p-4",
        children: [N.jsx("strong", {
          children: "Encontre o melhor lance"
        }), N.jsx("p", {
          className: "mt-2 text-sm",
          children: "Toque na peça e na casa de destino."
        })]
      }) : [N.jsx(EvalChart, {
        review: A,
        currentPly: e,
        onSelect: P => NA(P),
        height: 84
      }), L && N.jsxs("div", {
        className: "mt-3 rounded-2xl bg-[#272522] p-4",
        children: [N.jsxs("div", {
          className: "flex items-center gap-3",
          children: [N.jsx(re, {
            category: L.category,
            size: 32
          }), N.jsxs("div", {
            children: [N.jsxs("p", {
              className: "text-lg font-black",
              style: {
                color: categories[L.category].color
              },
              children: [L.moveNumber, L.color === "w" ? "." : "...", " ", L.sanPt, " — ", categories[L.category].label]
            }), N.jsxs("p", {
              className: "text-sm text-[var(--dim)]",
              children: ["avaliação ", formatEval(L.evalBefore), " → ", formatEval(z), L.clockSec !== null ? ` · relógio ${Math.floor(L.clockSec / 60)}:${String(Math.floor(L.clockSec % 60)).padStart(2, "0")}` : ""]
            })]
          })]
        }), jC && N.jsxs("button", {
          type: "button",
          onClick: () => void wC(),
          "aria-label": `Compartilhar ${L.category === "great" ? "lance excelente" : "lance brilhante"} ${L.sanPt}`,
          className: "mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-white py-3 font-black text-neutral-800 shadow active:bg-neutral-200",
          children: [N.jsx(FQ, {
            size: 20
          }), " Compartilhar ", L.category === "great" ? "lance excelente" : "lance brilhante"]
        }), N.jsxs("div", {
          className: "cap-review-toggles",
          children: [N.jsxs("label", {
            children: [N.jsx("span", {children: "Seta da máquina"}), N.jsx("input", {
              type: "checkbox",
              checked: y,
              onChange: P => v(P.target.checked),
              "aria-label": "Mostrar seta do lance da máquina",
              className: "h-5 w-5 shrink-0 accent-green-500"
            })]
          }), N.jsxs("label", {
            children: [N.jsx("span", {children: "Ameaças"}), N.jsx("input", {
              type: "checkbox",
              checked: threatOn,
              onChange: P => setThreatOn(P.target.checked),
              "aria-label": "Mostrar seta de ameaça",
              className: "h-5 w-5 shrink-0 accent-red-500"
            })]
          })]
        }), L.bestSanPt && L.bestUci !== L.uci && N.jsxs("p", {
          className: "mt-2 text-[15px] font-black text-green-400",
          children: ["Lance da máquina: ", L.bestSanPt]
        }), L.comparison && !L.comparison.confirmed && N.jsx("p", {
          className: "mt-1 text-xs text-amber-200",
          children: L.brilliantKind ? "Melhor alternativa provisória" : "Classificação provisória"
        }), L.forced && N.jsx("p", {
          className: "mt-1 text-xs text-[var(--dim)]",
          children: "Lance forçado"
        }), N.jsxs("details", {
          className: "cap-lines cap-review-details",
          key: L.ply,
          children: [N.jsx("summary", {children: "Detalhes da avaliação"}),
            L.bestPvSanPt?.length > 1 && N.jsxs("p", {
              className: "cap-note",
              children: ["Linha da engine: ", L.bestPvSanPt.join(" ")]
            }), reviewLines(A,L),
            L.comparison && !L.comparison.confirmed && N.jsx("p", {
              className: "cap-note",
              children: L.brilliantKind ? "A melhor opção global ainda é provisória. O brilho foi verificado por uma prova tática e busca específica." : "Classificação provisória: as duas alternativas ainda não foram comparadas na mesma busca."
            }),
            A.evals[L.ply]?.refinement?.changed && N.jsx("p", {
              className: "cap-note",
              children: "A primeira escolha mudou na reanálise. Confira as variantes."
            }),
            L.epBefore !== void 0 && FA !== void 0 && _B !== void 0 && N.jsxs("div", {
              className: "mt-3 text-sm",
              children: [N.jsxs("p", {
                className: "font-bold",
                children: ["Pontos esperados: ", Wv(L.epBefore), " → ", Wv(FA), N.jsxs("span", {
                  className: "text-[var(--dim)]",
                  children: [" · perda de ", Wv(_B)]
                })]
              }), N.jsxs("p", {
                className: "cap-note",
                children: ["Faixas de perda: Ótimo até 0,03 · Bom até 0,05 · Imprecisão até 0,10 · Erro até 0,20 · Capivarada acima", L.ratingUsed ? ` · curva do rating ${L.ratingUsed}` : ""]
              }), L.rule && N.jsx("p", {
                className: "cap-note",
                children: L.rule
              })]
            })
          ]
        })]
      }), N.jsx("div", {
        ref: qB,
        className: "mt-3 max-h-80 overflow-y-auto rounded-2xl bg-[#272522] p-3 lg:max-h-[520px]",
        children: N.jsx("div", {
          className: "grid grid-cols-[2.2rem_1fr_1fr] items-center gap-y-1",
          children: Array.from({
            length: Math.ceil(A.moves.length / 2)
          }, (P, AA) => {
            let hA = A.moves[AA * 2],
              GA = A.moves[AA * 2 + 1];
            return [N.jsxs("span", {
              className: "text-sm font-bold text-[var(--dim)]",
              children: [AA + 1, "."]
            }, `n${AA}`), hA ? N.jsx(cp, {
              review: A,
              ply: hA.ply,
              current: e,
              onSelect: NA
            }, hA.ply) : N.jsx("span", {}, `ew${AA}`), GA ? N.jsx(cp, {
              review: A,
              ply: GA.ply,
              current: e,
              onSelect: NA
            }, GA.ply) : N.jsx("span", {}, `eb${AA}`)];
          })
        })
      }), N.jsxs("div", {
        className: "cap-nav-desktop mt-3 gap-2",
        children: [N.jsx(Ha, {
          label: "Início",
          onClick: () => NA(-1),
          children: N.jsx(zD, {})
        }), N.jsx(Ha, {
          label: "Lance anterior",
          onClick: () => NA(e - 1),
          children: N.jsx(TI, {})
        }), N.jsx("button", {
          type: "button",
          "aria-label": o ? "Pausar" : "Reproduzir",
          onClick: () => {
            if (H(!1), R(null), K(null), e >= A.moves.length - 1) NA(-1, !0);
            n(P => !P);
          },
          className: "flex h-12 items-center justify-center rounded-xl bg-[var(--accent)] text-white shadow",
          children: o ? N.jsx($D, {}) : N.jsx(yC, {})
        }), N.jsx(Ha, {
          label: "Próximo lance",
          onClick: () => NA(e + 1),
          children: N.jsx(zI, {})
        }), N.jsx(Ha, {
          label: "Fim",
          onClick: () => NA(A.moves.length - 1),
          children: N.jsx(WD, {})
        }), N.jsx(Ha, {
          label: "Virar tabuleiro",
          onClick: () => c(P => P === "w" ? "b" : "w"),
          children: N.jsx(ZD, {})
        })]
      }), N.jsx("p", {
        className: "mt-2 text-center text-xs text-[var(--dim)]",
        children: "Arraste ou toque nas peças para explorar variações · setas do teclado navegam · F vira o tabuleiro"
      })]
    }), aA && L && N.jsx("div", {
      className: "fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-3 pb-safe sm:items-center",
      role: "dialog",
      "aria-modal": "true",
      "aria-label": "Compartilhar lance",
      children: N.jsxs("div", {
        className: "max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-[#272522] p-4 shadow-2xl",
        children: [N.jsxs("div", {
          className: "flex items-center justify-between",
          children: [N.jsx("h2", {
            className: "text-xl font-black",
            children: "Compartilhar lance"
          }), N.jsx("button", {
            type: "button",
            "aria-label": "Fechar compartilhamento",
            onClick: () => BA(!1),
            className: "flex h-10 w-10 items-center justify-center rounded-full bg-[#3d3a37]",
            children: N.jsx(WI, {
              size: 20
            })
          })]
        }), N.jsxs("div", {
          className: "mt-3 overflow-hidden rounded-2xl bg-[#21201d]",
          children: [IB && N.jsx("p", {
            className: "p-8 text-center font-bold text-[var(--dim)]",
            children: "Gerando o cartão…"
          }), !IB && EA && N.jsx("img", {
            src: EA,
            className: "w-full",
            alt: `Cartão do lance ${L.sanPt}: ${Fa(L)}`
          }), !IB && !EA && N.jsx("p", {
            className: "p-8 text-center font-bold text-red-300",
            children: "Não foi possível gerar o cartão neste aparelho."
          })]
        }), N.jsxs("div", {
          className: "mt-4 grid grid-cols-3 gap-2",
          children: [N.jsxs("button", {
            type: "button",
            disabled: !wA || !VC,
            onClick: () => void eC(),
            className: "flex items-center justify-center gap-1 rounded-xl bg-[var(--accent)] px-1 py-3 text-sm font-black text-white shadow disabled:opacity-40 sm:text-base",
            children: [N.jsx(FQ, {
              size: 17
            }), " Compartilhar"]
          }), N.jsxs("button", {
            type: "button",
            disabled: !EA,
            onClick: DC,
            className: "flex items-center justify-center gap-1 rounded-xl bg-[#3d3a37] px-1 py-3 text-sm font-bold disabled:opacity-40 sm:text-base",
            children: [N.jsx(tQ, {
              size: 17
            }), " Baixar"]
          }), N.jsxs("button", {
            type: "button",
            disabled: !wA,
            onClick: () => void Ne(),
            className: "flex items-center justify-center gap-1 rounded-xl bg-[#3d3a37] px-1 py-3 text-sm font-bold disabled:opacity-40 sm:text-base",
            children: [N.jsx(qD, {
              size: 17
            }), " Copiar"]
          })]
        }), !VC && wA && N.jsx("p", {
          className: "mt-2 text-center text-sm text-[var(--dim)]",
          children: "Neste navegador a folha de compartilhamento não abre com imagem — baixe ou copie o PNG."
        }), pA && N.jsx("p", {
          role: "status",
          className: "mt-2 text-center text-sm font-semibold text-green-300",
          children: pA
        })]
      })
    })]
  });
}
var Wv = A => A.toFixed(2).replace(".", ",");
function Ha({
  children: A,
  label: B,
  onClick: g
}) {
  return N.jsx("button", {
    type: "button",
    "aria-label": B,
    onClick: g,
    className: "flex h-12 items-center justify-center rounded-xl bg-[#3d3a37] text-white shadow active:bg-white/20",
    children: A
  });
}
function cp({
  review: A,
  ply: B,
  current: g,
  onSelect: Q
}) {
  let C = A.moves[B];
  if (!C) return null;
  return N.jsxs("button", {
    type: "button",
    "data-ply": B,
    onClick: () => Q(B),
    "aria-label": `Ir para o lance ${C.moveNumber}${C.color === "w" ? "." : "..."} ${C.sanPt}, ${categories[C.category].label}`,
    "aria-current": B === g ? "true" : void 0,
    className: `flex min-h-11 cursor-pointer items-center gap-2 rounded-lg px-2 py-2 text-left font-bold active:bg-white/10 ${B === g ? "bg-[var(--accent)]/35 ring-1 ring-[var(--accent)]" : "hover:bg-white/5"}`,
    children: [N.jsx(re, {
      category: C.category,
      size: 18
    }), N.jsx("span", {
      children: C.sanPt
    })]
  });
}
// Seta vermelha de ameaça: a peça que acabou de se mover ataca o quê?
// Mostra a captura mais valiosa disponível a partir da casa de destino
// (ou o xeque ao rei), como nas explicações do Chess.com.
function threatArrows(L) {
  try {
    let parts = L.fenAfter.split(" ");
    parts[1] = L.color; parts[3] = "-";
    let board = new oA(parts.join(" "));
    let value = {p: 1, n: 3, b: 3, r: 5, q: 9, k: 100};
    let caps = board.moves({square: L.to, verbose: true})
      .filter(m => m.captured)
      .sort((a, b) => (value[b.captured] ?? 0) - (value[a.captured] ?? 0));
    if (!caps.length) return [];
    let top = caps[0];
    // Peão atacando peão só vira seta em lance de livro/bom ou melhor;
    // ameaça de verdade (peça ou xeque) aparece sempre.
    if (top.captured === "p" && ["inaccuracy", "mistake", "miss", "blunder"].includes(L.category)) return [];
    return [{from: L.to, to: top.to, color: "#e03c31", opacity: 0.85}];
  } catch { return []; }
}
function xj(A) {
  let B = {
    arrows: [],
    squares: []
  };
  if (A.category !== "brilliant" && A.category !== "great") return B;
  try {
    let g = new oA(A.fenAfter),
      Q = new Map();
    for (let t of g.board()) for (let s of t) if (s) Q.set(s.square, {
      type: s.type,
      color: s.color
    });
    let C = Q.get(A.to);
    if (!C || C.color !== A.color) return B;
    let f = "abcdefgh",
      w = f.indexOf(A.to[0] ?? "a"),
      e = Number(A.to[1] ?? "1") - 1,
      D = (t, s) => t >= 0 && t < 8 && s >= 0 && s < 8 ? Q.get(`${f[t]}${s + 1}`) : void 0,
      a = (t, s) => `${f[t]}${s + 1}`,
      c = {
        p: 1,
        n: 3,
        b: 3,
        r: 5,
        q: 9,
        k: 100
      },
      o = "#f59e0b",
      n = C.type === "b" ? [[1, 1], [1, -1], [-1, 1], [-1, -1]] : C.type === "r" ? [[1, 0], [-1, 0], [0, 1], [0, -1]] : C.type === "q" ? [[1, 1], [1, -1], [-1, 1], [-1, -1], [1, 0], [-1, 0], [0, 1], [0, -1]] : [];
    for (let [t, s] of n) {
      let i = w + t,
        h = e + s,
        F = null;
      while (i >= 0 && i < 8 && h >= 0 && h < 8) {
        let H = D(i, h);
        if (H) if (!F) {
          if (H.color !== A.color && H.type === "k") F = a(i, h);else break;
        } else {
          if (H.color !== A.color && H.type !== "p") return {
            arrows: [{
              from: A.to,
              to: a(i, h),
              color: o,
              opacity: 0.9
            }],
            squares: [F, a(i, h)]
          };
          break;
        }
        i += t, h += s;
      }
    }
    if (A.motifs.includes("fork") || A.motifs.includes("double-attack")) {
      let t = [],
        s = (i, h) => {
          let F = D(i, h);
          if (F && F.color !== A.color && (c[F.type] ?? 0) >= 3) t.push(a(i, h));
        };
      if (C.type === "n") for (let [i, h] of [[1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2]]) s(w + i, e + h);else {
        for (let [i, h] of n) {
          let F = w + i,
            H = e + h;
          while (F >= 0 && F < 8 && H >= 0 && H < 8) {
            if (D(F, H)) {
              s(F, H);
              break;
            }
            F += i, H += h;
          }
        }
        if (C.type === "p") {
          let i = A.color === "w" ? 1 : -1;
          s(w - 1, e + i), s(w + 1, e + i);
        }
      }
      if (t.length >= 2) return {
        arrows: t.slice(0, 3).map(i => ({
          from: A.to,
          to: i,
          color: o,
          opacity: 0.9
        })),
        squares: t.slice(0, 3)
      };
    }
    return B;
  } catch {
    return B;
  }
}
