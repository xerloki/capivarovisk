var G = I(wB());
function qv(A, B) {
  let g = A instanceof Error ? A.message : "";
  if (!g || /failed to fetch|load failed|network|fetch/i.test(g)) return B;
  return g;
}
var sp = {
  mode: "balanced",
  usePublicBases: !1,
  useCloudEval: !1,
  boardTheme: "green",
  pieceSet: "cburnett",
  pieceThemeVersion: 142,
  bgTheme: "padrao",
  defaultRating: 1500,
  autoSave:true,
  usageStats:true
};
function uj() {
  try {
    let A = JSON.parse(localStorage.getItem("revisao-settings") ?? "{}"),
      {
        cosmicBg: B,
        ...g
      } = A;
    return {
      ...sp,
      ...g,
      // A 1.4 forçou Torneio e não registrou se a troca foi manual.
      // Corrige uma vez e respeita qualquer seleção posterior.
      pieceSet:
        Object.prototype.hasOwnProperty.call(pieceSets, A.pieceSet) ? A.pieceSet : sp.pieceSet,
      pieceThemeVersion: 142,
      bgTheme: A.bgTheme ?? "padrao"
    };
  } catch {
    return sp;
  }
}
// A navegação guarda apenas telas que podem ser reabertas.
function rememberScreen(stack, previous, target) {
  if (target === "home") stack.length = 0;
  else if (previous !== target && previous !== "analyzing" && stack.at(-1) !== previous)
    stack.push(previous);
}
// A perspectiva pertence à importação atual; não altera a análise armazenada.
function importPerspective(review, players) {
  const owner = typeof players?.owner === "string" ? players.owner.trim().toLowerCase() : "";
  if(!owner) return review;
  const normalized = value => typeof value === "string" ? value.trim().toLowerCase() : "";
  const side = normalized(players.white) === owner ? "w" : normalized(players.black) === owner ? "b" : null;
  return side ? {...review, ownerColor:side} : review;
}
function Application() {
  let A = lQ(),
    [B, g] = DA.useState("home"),
    [Q, C] = DA.useState(null),
    [f, w] = DA.useState(""),
    [e, D] = DA.useState(null),
    [a, c] = DA.useState({
      done: 0,
      total: 1
    }),
    [o, n] = DA.useState(() => Math.floor(Math.random() * vv.length)),
    [t, s] = DA.useState(uj),
    [i, h] = DA.useState(-1),
    [F, H] = DA.useState(!1),
    [d, R] = DA.useState(null),
    [r, J] = DA.useState(""),
    [M, u] = DA.useState(""),
    [savedState,setSavedState]=DA.useState(null),
    [importPref,setImportPref]=DA.useState(null),
    y = DA.useRef(null),
    v = DA.useRef(null);
  DA.useEffect(() => {
    if(t.pieceSet==="local")loadPiecePack().then(()=>{
      s(old=>old.pieceSet==="local" ? {...old,pieceSet:hasLocalPieces()?"local":sp.pieceSet} : old);
    });
  }, []);
  DA.useEffect(() => {usageAnalytics.setEnabled(t.usageStats!==false);}, [t.usageStats]);
  DA.useEffect(() => {
    try{localStorage.setItem("revisao-settings", JSON.stringify(t));}catch{}
  }, [t]), DA.useEffect(() => {
    let O = () => xv();
    return window.addEventListener("pointerdown", O, {
      once: !0
    }), () => window.removeEventListener("pointerdown", O);
  }, []), DA.useEffect(() => {
    if (B !== "analyzing") return;
    let O = setInterval(() => n(EA => (EA + 1) % vv.length), 7000);
    return () => clearInterval(O);
  }, [B]);
  const cancelReview = () => {
    y.current?.abort();
    y.current = null;
  };
  const navStack = DA.useRef([]), navPrev = DA.useRef("home"), navBack = DA.useRef(false);
  DA.useEffect(() => {
    if (navBack.current) navBack.current = false;
    else rememberScreen(navStack.current, navPrev.current, B);
    navPrev.current = B;
  }, [B]);
  const goBack = () => {
    cancelReview();
    playSound("click");
    const target = navStack.current.pop() ?? "home";
    if (target !== B) {
      navBack.current = true;
      g(target);
    }
  };
  const navigate = target => {
    cancelReview();
    playSound("click");
    g(target);
  };
  let b = async (pgn, players, force=false) => {
      D(null);
      if (!pgn.trim()) {
        D('Cole um PGN primeiro — ou toque em "Partida de exemplo".');
        return;
      }
      cancelReview();
      setSavedState(null);u("");J("");
      const run = new AbortController();
      y.current = run;
      c({
        done: 0,
        total: 1,phase:"lookup"
      });
      g("analyzing");
      playSound("start");
      try {
        // Uma revisão já salva pode ser aberta instantaneamente. Falhas de
        // armazenamento não bloqueiam a análise em memória.
        if(!force){
          let existing=null,payload=null;
          try{
            existing=await historyFind(pgn,SC[t.mode].label,REVIEW_METHODOLOGY);
            if(existing)payload=await historyGet(existing.id);
          }catch{}
          if(y.current!==run)return;
          if(payload){
            const review=importPerspective(readHistoryReview(payload),players);
            C(review);setSavedState({id:existing.id,reused:true});
            u("Análise já salva — aberta sem repetir o Stockfish.");
            g("summary");playSound("end");
            usageAnalytics.track("analise-reaberta");
            return;
          }
        }
        const photos = players?.source === "chesscom" ? lookupAvatars(players.white??"", players.black??"", run.signal) : Promise.resolve({
          whiteAvatar: null,blackAvatar: null
        });
        let result = await analyzeGame(pgn, {
          ...t,
          signal: run.signal,
          onProgress: (done, total, phase) => {
            if (y.current === run) c({
              phase,done,
              total
            });
          }
        });
        const avatars = await photos;
        if (y.current !== run) return;
        result.whiteAvatar = avatars.whiteAvatar;
        result.blackAvatar = avatars.blackAvatar;
        if(players?.source)result.historySource=players.source;
        result=importPerspective(result,players);
        if(t.autoSave!==false){
          c({done:1,total:1,phase:"save"});
          try{
            const saved=await historySave(result);
            if(y.current!==run)return;
            setSavedState({id:saved.id,reused:false});u("Salva automaticamente no histórico deste navegador.");
            void A.invalidateQueries({queryKey:["analyses"]});
          }catch(error){
            if(y.current!==run)return;
            setSavedState({error:true});u(historyStorageError(error)+" Baixe o backup desta análise ou tente salvar novamente.");
          }
        }else u("Salvamento automático desativado.");
        C(result);
        g("summary");
        usageAnalytics.track("analise-concluida");
        playSound("end", {fallback: result.result === "1/2-1/2" ? "draw" : "notify"});
      } catch (error) {
        if (y.current !== run) return;
        run.abort();
        D(qv(error, "Não foi possível analisar essa partida."));
        g("home");
      } finally {
        if (y.current === run) y.current = null;
      }
    },
    K = () => {
      setSavedState(null), C(ep()), w(zv), u("Demonstração · não é salva automaticamente."), J(""), g("summary"), playSound(Hn===defaultSoundPack ? "start" : "notify");
    },
    aA = La({
      mutationFn: async () => {
        if(!Q)throw Error("Nada para salvar.");
        return historySave(Q);
      },
      onSuccess: saved => {
        setSavedState({id:saved.id,reused:false});u(saved.duplicate?"Esta análise já estava salva.":"Análise salva no histórico ✓");
        void A.invalidateQueries({queryKey:["analyses"]});
      },
      onError: error => {setSavedState({error:true});u(historyStorageError(error));}
    }),
    BA = async () => {
      if (!Q) return;
      try {
        let O = await renderSummaryCard(Q),
          EA = new File([O], "revisao-da-partida.png", {
            type: "image/png"
          });
        if (navigator.canShare?.({
          files: [EA]
        })) {
          await navigator.share({
            files: [EA],
            title: gC
          }), J("");
          usageAnalytics.track("compartilhamento");
          return;
        }
        let CB = URL.createObjectURL(O),
          pA = document.createElement("a");
        pA.href = CB, pA.download = "revisao-da-partida.png", pA.click(), URL.revokeObjectURL(CB), J("Imagem-resumo baixada ✓");
        usageAnalytics.track("exportacao-compartilhavel");
      } catch {
        try {
          await navigator.clipboard.writeText(ip(Q)), J("Resumo copiado ✓");
          usageAnalytics.track("exportacao-compartilhavel");
        } catch {
          J("Não foi possível compartilhar neste aparelho.");
        }
      }
    },
    wA = t.bgTheme === "cosmico" ? {
      backgroundImage: `linear-gradient(rgba(5,8,20,.55), rgba(5,8,20,.72)), url(${op})`,
      backgroundSize: "cover",
      backgroundPosition: "center top",
      backgroundAttachment: "fixed"
    } : {
      background: "#312e2b"
    };
  return G.jsxs("div", {
    className: "min-h-screen text-[var(--text)]",
    style: wA,
    children: [G.jsxs("header", {
      className: "cap-site-header "+(B==="review"?"cap-site-review ":"")+"mx-auto flex w-full max-w-5xl items-center justify-between px-4 pb-1 pt-safe",
      children: [G.jsxs("div", {
        className: "cap-site-brand",
        children: [B !== "home" && G.jsx("button", {
          type: "button",
          onClick: goBack,
          "aria-label": "Voltar",
          title: "Voltar",
          className: "cap-back",
          children: G.jsx(TI, {
            size: 24,
            strokeWidth: 2.6,
            "aria-hidden": true
          })
        }), G.jsx("button", {
          type: "button",
          onClick: () => navigate(Q ? "summary" : "home"),
          className: "cap-wordmark font-black tracking-tight",
          children: [gC, G.jsx("small", {
            style: {
              fontSize: "11px",
              marginLeft: "5px",
              opacity: 0.7
            },
            children: "1.6.11"
          })]
        })]
      }), G.jsxs("nav", {
        className: "flex gap-1",
        children: [G.jsx(Ov, {
          label: "Histórico",
          onClick: () => navigate("history"),
          children: G.jsx(_D, {
            size: 21
          })
        }), G.jsx(Ov, {
          label: "Fontes e créditos",
          onClick: () => navigate("sources"),
          children: G.jsx(jD, {
            size: 21
          })
        }), G.jsx(Ov, {
          label: "Configurações",
          onClick: () => navigate("settings"),
          children: G.jsx(ga, {
            size: 21
          })
        })]
      })]
    }), B === "home" && G.jsx(Home, {
      pgn: f,
      setPgn: w,
      error: e,
      settings: t,
      setSettings: s,
      onAnalyze: () => void b(f),
      onProfile:()=>navigate("profile"),
      onSettings:()=>navigate("settings"),
      importPref,onImportPrefUsed:()=>setImportPref(null),
      onDemo: K,
      onFile: O => void O.text().then(EA => {
        w(EA), b(EA);
      }),
      fileRef: v,
      onImportPgn: O => {
        if(O.source==="chesscom")usageAnalytics.track("importacao-chesscom");
        else if(O.source==="lichess")usageAnalytics.track("importacao-lichess");
        w(O.pgn), b(O.pgn, {
          source: O.source,
          white: O.white,
          black: O.black,
          owner: O.owner
        });
      }
    }), B === "analyzing" && G.jsxs("div", {
      className: "mx-auto w-full max-w-2xl px-4 pt-6",
      children: [G.jsx(pC, {
        text: vv[o] ?? ""
      }), G.jsxs("div", {
        className: "mt-8 rounded-3xl bg-[#272522] p-6 text-center",
        children: [G.jsx(oQ, {
          className: "mx-auto animate-spin",
          size: 36
        }), G.jsxs("p", {
          className: "mt-3 text-xl font-black",
          children: a.phase==="lookup"?"Procurando análise no histórico…":a.phase==="save"?"Salvando análise…":[a.phase==="verify"?"Comparando alternativas… ":a.phase==="refine"?"Conferindo lances críticos… ":"Analisando… ", Math.round(a.done / Math.max(1, a.total) * 100), "%"]
        }), G.jsxs("p", {
          className: "mt-1 text-sm text-[var(--dim)]",
          children: ["Stockfish 19 no seu aparelho · posição ", a.done, " de ", a.total, " · modo ", SC[t.mode].label, G.jsx("span", {
            className: "block",
            children: "Posições na fronteira de categoria ganham uma segunda análise mais profunda."
          })]
        }), G.jsx("div", {
          className: "mt-4 h-4 overflow-hidden rounded-full bg-white/15",
          children: G.jsx("div", {
            className: "h-full rounded-full bg-white transition-all duration-300",
            style: {
              width: `${a.done / Math.max(1, a.total) * 100}%`
            }
          })
        }), G.jsx("button", {
          type: "button",
          onClick: () => navigate("home"),
          className: "mt-5 rounded-full bg-[#3d3a37] px-5 py-2 font-bold",
          children: "Cancelar"
        })]
      })]
    }), B === "summary" && Q && G.jsxs(G.Fragment, {
      children: [G.jsx(SummaryPage, {
        review: Q,
        shareNotice: r,
        onAvatarsFetched: O => C({
          ...Q,
          ...O
        }),
        onShare: () => void BA(),
        onNewGame: () => g("home"),
        onGraphSelect: O => {
          R(null), h(O), H(!0), g("review");
        },
        onCategorySelect: (O, EA) => {
          R({
            plies: O,
            label: EA
          }), h(O[0] ?? 0), H(!0), g("review");
        },
        onStartReview: () => {
          R(null), H(!0), h(Q.criticalPlies[0] ?? 0), g("review");
        }
      }), G.jsxs("div", {
        className: "mx-auto -mt-36 mb-44 flex w-full max-w-2xl flex-wrap justify-center gap-2 px-4",
        children: [savedState?.id?G.jsx("button",{
          type:"button",onClick:()=>navigate("history"),className:"rounded-full bg-[#3d3a37] px-4 py-2 font-bold",
          children:"Ver histórico ✓"
        }):G.jsx("button", {
          type: "button",
          onClick: () => aA.mutate(),
          disabled: aA.isPending,
          className: "rounded-full bg-[#3d3a37] px-4 py-2 font-bold disabled:opacity-50",
          children: aA.isPending ? "Salvando…" : "Salvar no histórico"
        }), Q.modeLabel!=="Demonstração"&&G.jsx("button",{
          type:"button",onClick:()=>{w(Q.pgn);void b(Q.pgn,{source:Q.historySource,white:Q.white,black:Q.black},true)},
          className:"rounded-full bg-[#3d3a37] px-4 py-2 font-bold",children:"Reanalisar"
        }), G.jsx("button",{
          type:"button",onClick:()=>downloadHistoryJSON({format:"capivarovisk-backup",version:1,profile:null,
            analyses:[{createdAt:new Date().toISOString(),payload:JSON.stringify(Q)}]},"capivarovisk-analise.json"),
          className:"rounded-full bg-[#3d3a37] px-4 py-2 font-bold",children:"Backup da análise"
        }), G.jsxs("button", {
          type: "button",
          onClick: () => downloadPgn(Q),
          className: "flex items-center gap-1 rounded-full bg-[#3d3a37] px-4 py-2 font-bold",
          children: [G.jsx(tQ, {
            size: 17
          }), " PGN anotado"]
        }), G.jsx("button", {
          type: "button",
          onClick: () => void navigator.clipboard.writeText(ip(Q)).then(() => {u("Resumo copiado ✓");usageAnalytics.track("exportacao-compartilhavel");}),
          className: "rounded-full bg-[#3d3a37] px-4 py-2 font-bold",
          children: "Copiar resumo"
        }), M && G.jsx("span", {
          role: "status",
          className: "w-full text-center text-sm "+(savedState?.error?"text-red-300":"text-green-300"),
          children: M
        })]
      })]
    }), B === "review" && Q && G.jsx(ReviewPage, {
      review: Q,
      initialPly: i,
      guided: F,
      categoryNav: d,
      boardTheme: t.boardTheme,
      pieceSet: t.pieceSet,
      onBackToSummary: () => navStack.current.at(-1)==="summary" ? goBack() : navigate("summary"),
      onNewGame: () => g("home")
    }), B === "history" && G.jsx(HistoryView, {
      onOpen: (O,id) => {
        C(O);w(O.pgn);J("");u("Análise aberta do histórico.");setSavedState(id?{id,reused:true}:null);g("summary");usageAnalytics.track("analise-reaberta");
      },
      onProfile:()=>navigate("profile")
    }), B === "profile" && G.jsx(ProfileView,{
      onHistory:()=>navigate("history"),
      onImportGames:(source,username)=>{setImportPref({source,username});navigate("home")}
    }), B === "sources" && G.jsx(Credits, {}), B === "settings" && G.jsx(SettingsView, {
      settings: t,
      setSettings: s
    })]
  });
}
function Ov({
  children: A,
  label: B,
  onClick: g
}) {
  return G.jsx("button", {
    type: "button",
    "aria-label": B,
    title: B,
    onClick: g,
    className: "flex h-10 w-10 items-center justify-center rounded-full bg-[#3d3a37]",
    children: A
  });
}
function privacyLabel({
  usePublicBases: bases,
  useCloudEval: cloud
}) {
  if (!cloud && !bases) return "Análise local. Opcional: consultar aberturas e finais.";
  if (!cloud) return "Envia posições de abertura e final ao Lichess.";
  return "Nuvem ativa: posições, inclusive do meio-jogo, podem ser enviadas ao Lichess.";
}
function Home(A) {
  let [B,g]=DA.useState(()=>A.importPref?.username??""),
    [Q, C] = DA.useState(null),
    [f, w] = DA.useState(null),
    [e, D] = DA.useState(null),
    [a, c] = DA.useState(null),
    [o, n] = DA.useState([]),
    [t, s] = DA.useState(null),
    i = async h => {
      if (!B.trim()) {
        w("Digite o nome de usuário primeiro.");
        return;
      }
      w(null), D(null), n([]), C(null), s(h);
      try {
        let F = h === "chesscom" ? await gp(B.trim(), c) : await Qp(B.trim(), c);
        C(F.games), D(F.notice), n(F.attempts);
      } catch (F) {
        if (w(qv(F, "Não consegui buscar as partidas agora. Confira o nome de usuário e sua conexão e tente de novo — ou cole o PGN manualmente.")), F instanceof na) n(F.attempts);
      } finally {
        s(null), c(null);
      }
    };
  const imported=DA.useRef(false);
  DA.useEffect(()=>{
    if(A.importPref&&!imported.current){imported.current=true;void i(A.importPref.source);A.onImportPrefUsed?.();}
  },[]);
  return G.jsxs("main", {
    className: "mx-auto w-full max-w-2xl px-4 pb-16",
    children: [G.jsx("div", {
      className: "pt-2",
      children: G.jsx(pC, {
        text: "Cole um PGN ou importe uma partida para revisar."
      })
    }), G.jsx("label", {
      htmlFor: "pgn",
      className: "mt-5 block font-bold",
      children: "PGN da partida"
    }), G.jsx("textarea", {
      id: "pgn",
      value: A.pgn,
      onChange: h => A.setPgn(h.target.value),
      placeholder: `[White "brancas"]
[Black "pretas"]

1. e4 e5 2. Nf3 *`,
      rows: 7,
      className: "mt-1 w-full rounded-2xl border border-white/10 bg-[#272522] p-3 font-mono text-sm text-white placeholder:text-white/35"
    }), A.error && G.jsx("p", {
      role: "alert",
      className: "mt-2 font-semibold text-red-300",
      children: A.error
    }), G.jsx("div", {
      className: "mt-3 grid grid-cols-3 gap-2",
      role: "radiogroup",
      "aria-label": "Profundidade da análise",
      children: Object.keys(SC).map(h => G.jsxs("button", {
        type: "button",
        role: "radio",
        "aria-checked": A.settings.mode === h,
        onClick: () => A.setSettings({
          ...A.settings,
          mode: h
        }),
        className: `rounded-2xl px-2 py-3 text-center ${A.settings.mode === h ? "bg-[var(--accent)] font-black text-white shadow" : "bg-[#3d3a37] font-bold"}`,
        children: [SC[h].label, G.jsx("span", {
          className: "block text-xs font-medium opacity-80",
          children: SC[h].hint
        })]
      }, h))
    }), G.jsxs("label", {
      className: "mt-3 flex items-center justify-between gap-3 rounded-2xl bg-[#272522] px-4 py-3",
      children: [G.jsxs("span", {
        className: "text-sm",
        children: [G.jsx("span", {
          className: "block font-bold",
          children: "Bases públicas do Lichess"
        }), G.jsx("span", {
          className: "text-[var(--dim)]",
          children: privacyLabel(A.settings)
        })]
      }), G.jsx("input", {
        type: "checkbox",
        checked: A.settings.usePublicBases,
        onChange: h => A.setSettings({
          ...A.settings,
          usePublicBases: h.target.checked
        }),
        "aria-label": "Usar bases públicas do Lichess",
        className: "h-6 w-6 shrink-0 accent-green-500"
      })]
    }), G.jsxs("button", {
      type: "button",
      onClick: A.onAnalyze,
      className: "mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-[var(--accent)] py-4 text-2xl font-black text-white shadow-xl",
      style: {
        boxShadow: "0 6px 0 var(--accent-dark), 0 12px 24px rgba(0,0,0,.45)"
      },
      children: [G.jsx(yC, {
        size: 26
      }), " Analisar partida"]
    }), G.jsxs("div", {
      className: "mt-3 grid grid-cols-2 gap-2",
      children: [G.jsxs("button", {
        type: "button",
        onClick: () => A.fileRef.current?.click(),
        className: "flex items-center justify-center gap-2 rounded-2xl bg-[#3d3a37] py-3 font-bold",
        children: [G.jsx(Ia, {
          size: 19
        }), " Enviar .pgn"]
      }), G.jsxs("button", {
        type: "button",
        onClick: A.onDemo,
        className: "flex items-center justify-center gap-2 rounded-2xl bg-[#3d3a37] py-3 font-bold",
        children: [G.jsx(Ca, {
          size: 19
        }), " Partida de exemplo"]
      }), G.jsx("input", {
        ref: A.fileRef,
        type: "file",
        accept: ".pgn,text/plain",
        className: "hidden",
        "aria-label": "Enviar arquivo PGN",
        onChange: h => {
          let F = h.target.files?.[0];
          if (F) A.onFile(F);
        }
      })]
    }), G.jsx("p", {
      className: "mt-1 text-center text-xs text-[var(--dim)]",
      children: "Exemplo offline: Jogo da Ópera (1858)."
    }), G.jsxs("section", {
      className: "mt-7 rounded-3xl bg-[#272522] p-4",
      children: [G.jsxs("h2", {
        className: "flex items-center gap-2 text-lg font-black",
        children: [G.jsx(OD, {
          size: 20
        }), " Importar partidas recentes"]
      }), G.jsx("button",{type:"button",className:"mt-2 w-full rounded-xl bg-[#3d3a37] px-3 py-2 font-bold",
        onClick:A.onProfile,children:"Meu perfil e evolução"}), G.jsx("p", {
        className: "mt-1 text-sm text-[var(--dim)]",
        children: "Use seu nome de usuário público, sem senha."
      }), G.jsx("label", {
        htmlFor: "username",
        className: "mt-3 block text-sm font-bold",
        children: "Nome de usuário"
      }), G.jsx("input", {
        id: "username",
        value: B,
        onChange: h => g(h.target.value),
        placeholder: "seu usuário",
        autoCapitalize: "none",
        autoCorrect: "off",
        spellCheck: !1,
        className: "mt-1 w-full rounded-xl border border-white/10 bg-[#272522] px-3 py-2.5 font-bold text-white placeholder:font-medium placeholder:text-white/35"
      }), G.jsxs("div", {
        className: "mt-3 grid grid-cols-2 gap-2",
        children: [G.jsx("button", {
          type: "button",
          disabled: t !== null,
          onClick: () => void i("chesscom"),
          className: "rounded-xl bg-[#3d3a37] py-3 font-bold disabled:opacity-50",
          children: t === "chesscom" ? "Buscando…" : "Do Chess.com"
        }), G.jsx("button", {
          type: "button",
          disabled: t !== null,
          onClick: () => void i("lichess"),
          className: "rounded-xl bg-[#3d3a37] py-3 font-bold disabled:opacity-50",
          children: t === "lichess" ? "Buscando…" : "Do Lichess"
        })]
      }), a && G.jsxs("p", {
        role: "status",
        className: "mt-2 flex items-center gap-2 text-sm font-semibold text-[var(--dim)]",
        children: [G.jsx(oQ, {
          className: "animate-spin",
          size: 16
        }), " ", a]
      }), f && G.jsx("p", {
        role: "alert",
        className: "mt-2 text-sm font-semibold text-red-300",
        children: f
      }), e && G.jsx("p", {
        role: "status",
        className: "mt-2 text-sm font-semibold text-amber-200",
        children: e
      }), o.length > 0 && (f || e) && G.jsxs("div", {
        className: "mt-2 rounded-xl bg-[#21201d] px-3 py-2 text-xs text-[var(--dim)]",
        children: [G.jsx("p", {
          className: "font-bold text-white/80",
          children: "Rotas tentadas:"
        }), G.jsx("ul", {
          className: "mt-1 space-y-0.5",
          children: o.map(h => G.jsxs("li", {
            children: ["• ", h.route, ": ", h.detail]
          }, h.route))
        })]
      }), Q && G.jsx("ul", {
        className: "mt-3 space-y-2",
        children: Q.map(h => G.jsx("li", {
          children: G.jsxs("button", {
            type: "button",
            onClick: () => A.onImportPgn(h),
            className: "w-full rounded-xl bg-[#3d3a37] px-3 py-2.5 text-left font-semibold",
            children: [h.label, G.jsxs("span", {
              className: "block text-xs text-[var(--dim)]",
              children: [h.date, " · tocar para revisar"]
            })]
          })
        }, h.id))
      })]
    }), G.jsxs("footer", {
      style: {
        marginTop: "2.5rem",
        paddingBottom: "0.5rem",
        textAlign: "center",
        fontSize: "12px",
        lineHeight: 1.7,
        color: "var(--dim)"
      },
      children: [G.jsx("p", {
        children: "© 2026 Nazareno Santos — Todos os direitos reservados."
      }), USAGE_ACCOUNT && G.jsx("button",{type:"button",onClick:A.onSettings,className:"underline",children:"Privacidade e estatísticas de uso"}), G.jsxs("p", {
        children: ["Contato: ", G.jsx("a", {
          href: "https://www.instagram.com/nazareno.rar",
          target: "_blank",
          rel: "noreferrer",
          style: {
            color: "var(--accent)",
            fontWeight: 700,
            textDecoration: "underline"
          },
          children: "@nazareno.rar"
        }), " no Instagram"]
      })]
    })]
  });
}
function HistoryView({onOpen,onProfile}){
  const query=lQ(),q=Co({queryKey:["analyses"],queryFn:()=>Kg.listAnalyses(),retry:false});
  const [selected,setSelected]=DA.useState(null),[filter,setFilter]=DA.useState(""),[limit,setLimit]=DA.useState(30),
    [message,setMessage]=DA.useState(""),[confirmDelete,setConfirmDelete]=DA.useState(null);
  const rows=q.data?.analyses??[];
  const filtered=rows.filter(row=>[row.title,row.opening,row.white,row.black,row.result].join(" ").toLowerCase().includes(filter.trim().toLowerCase()));
  async function open(row){
    setSelected(row.id);setMessage("");
    try{
      const payload=await historyGet(row.id);
      if(!payload)throw Error("Análise não encontrada.");
      onOpen(readHistoryReview(payload),row.id);
    }catch(error){setMessage(error.message??"Não consegui abrir a análise.")}
    finally{setSelected(null);}
  }
  async function remove(id){
    try{await historyDelete(id);setConfirmDelete(null);await query.invalidateQueries({queryKey:["analyses"]});setMessage("");}
    catch(error){setMessage(historyStorageError(error));}
  }
  return G.jsxs("main",{className:"mx-auto w-full max-w-2xl px-4 pb-16",children:[
    G.jsx("h2",{className:"pt-2 text-2xl font-black",children:"Histórico"}),
    G.jsxs("div",{className:"cap-history-toolbar",children:[
      G.jsx("button",{type:"button",onClick:onProfile,className:profileButton,children:"Meu perfil e backup"}),
      G.jsx("input",{type:"search",value:filter,placeholder:"Buscar jogador ou abertura","aria-label":"Buscar no histórico",
        className:profileInput,onChange:e=>{setFilter(e.target.value);setLimit(30)}})
    ]}),
    G.jsx("p",{className:"mt-2 text-sm text-[var(--dim)]",children:q.isPending?"Carregando…":rows.length+" análises neste navegador. Faça backups regularmente."}),
    q.error&&G.jsxs("div",{role:"alert",className:"mt-4 rounded-2xl bg-[#272522] p-4 text-red-300",children:[
      historyStorageError(q.error),G.jsx("button",{type:"button",onClick:onProfile,className:profileButton,children:"Opções de backup"})
    ]}),
    !q.isPending&&!q.error&&rows.length===0&&G.jsx("p",{className:"mt-4 rounded-2xl bg-[#272522] p-4",children:"Nenhuma análise salva ainda. As próximas partidas serão salvas automaticamente, salvo se você desligar essa opção em Configurações."}),
    rows.length>0&&filtered.length===0&&G.jsx("p",{className:"mt-4 text-sm text-[var(--dim)]",children:"Nenhuma partida corresponde à busca."}),
    G.jsx("ul",{className:"mt-4 space-y-2",children:filtered.slice(0,limit).map(row=>G.jsxs("li",{
      className:"flex items-center gap-2 rounded-2xl bg-[#272522] p-3",children:[
        G.jsxs("button",{type:"button",onClick:()=>void open(row),disabled:selected!==null,className:"min-w-0 flex-1 text-left",children:[
          G.jsx("span",{className:"block truncate font-bold",children:row.title+" · "+row.result}),
          G.jsx("span",{className:"block truncate text-sm text-[var(--dim)]",children:row.opening+" · precisão "+kB(row.accuracyWhite)+" × "+kB(row.accuracyBlack)}),
          G.jsx("span",{className:"block text-xs text-[var(--dim)]",children:new Date(row.createdAt).toLocaleDateString("pt-BR")+" · "+(row.mode||"")+" · método "+row.methodology})
        ]}),
        confirmDelete===row.id?G.jsxs("div",{className:"flex flex-col gap-1",children:[
          G.jsx("button",{type:"button",className:"rounded-xl bg-[#b33b31] px-3 py-2 font-bold",onClick:()=>void remove(row.id),children:"Apagar"}),
          G.jsx("button",{type:"button",className:"rounded-xl bg-[#3d3a37] px-3 py-2",onClick:()=>setConfirmDelete(null),children:"Cancelar"})
        ]}):G.jsx("button",{type:"button","aria-label":"Apagar análise "+row.title,onClick:()=>setConfirmDelete(row.id),
          className:"flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#3d3a37]",children:G.jsx(Qa,{size:18})})
      ]
    },row.id))}),
    limit<filtered.length&&G.jsx("button",{type:"button",className:"mt-4 w-full rounded-xl bg-[#3d3a37] py-3 font-bold",
      onClick:()=>setLimit(n=>n+30),children:"Mostrar mais ("+(filtered.length-limit)+")"}),
    message&&G.jsx("p",{role:"alert",className:"mt-2 text-red-300",children:message})
  ]});
}
function SettingsView({
  settings: A,
  setSettings: B
}) {
  let [g, Q] = DA.useState(sn()),
    [C, f] = DA.useState(zb()),
    [w, e] = DA.useState(Ob()),
    D = c => {
      xv(), playSound(c, {
        force: !0
      });
    },
    a = (c, o, n, t) => G.jsxs("label", {
      className: "flex items-center justify-between gap-3 rounded-2xl bg-[#272522] p-4",
      children: [G.jsxs("span", {
        children: [G.jsx("span", {
          className: "block font-bold",
          children: c
        }), t && G.jsx("span", {
          className: "block text-sm text-[var(--dim)]",
          children: t
        })]
      }), G.jsx("input", {
        type: "checkbox",
        checked: o,
        onChange: s => n(s.target.checked),
        "aria-label": c,
        className: "h-6 w-6 shrink-0 accent-green-500"
      })]
    });
  return G.jsxs("main", {
    className: "mx-auto w-full max-w-2xl space-y-3 px-4 pb-16",
    children: [G.jsx("h2", {
      className: "pt-2 text-2xl font-black",
      children: "Configurações"
    }), USAGE_ACCOUNT && a("Estatísticas de uso", A.usageStats!==false, value=>{usageAnalytics.setEnabled(value);B({...A,usageStats:value});}, "Contagem de acessos e ações pelo GoatCounter, sem cookies ou dados das partidas. Desative para não participar. Respeita os sinais de privacidade do navegador."), G.jsx("button", {
      type: "button",
      className: "rounded-xl bg-[#3d3a37] px-4 py-3 font-bold",
      onClick: () => {
        B({ ...A, pieceSet: "cburnett" });
        qb("madeira");
        e("madeira");
        playSound("move");
      },
      children: "Restaurar peças e sons padrão"
    }), a("Usar bases públicas (Lichess)", A.usePublicBases, c => B({
      ...A,
      usePublicBases: c
    }), "Envia posições de abertura e final ao Lichess. Para uma análise local, desligue também o reforço em nuvem."), a("Reforço em nuvem (cloud eval)", A.useCloudEval, c => B({
      ...A,
      useCloudEval: c
    }), "Envia algumas posições ao Lichess, inclusive do meio-jogo, mesmo com as bases públicas desligadas. Desligado por padrão."), G.jsxs("div", {
      className: "rounded-2xl bg-[#272522] p-4",
      children: [G.jsx("p", {
        className: "font-bold",
        children: "Fundo"
      }), G.jsx("div", {
        className: "mt-2 flex gap-2",
        children: [["padrao", "Clássico"], ["cosmico", "Cósmico"]].map(([c, o]) => G.jsx("button", {
          type: "button",
          onClick: () => B({
            ...A,
            bgTheme: c
          }),
          "aria-pressed": A.bgTheme === c,
          className: `rounded-full px-3 py-2 font-bold ${A.bgTheme === c ? "bg-[var(--accent)] text-white" : "bg-[#3d3a37]"}`,
          children: o
        }, c))
      }), G.jsx("label", {
        htmlFor: "default-rating",
        className: "mt-4 block font-bold",
        children: "Seu rating (quando o PGN não traz Elo)"
      }), G.jsx("p", {
        className: "text-sm text-[var(--dim)]",
        children: "A classificação depende do rating: o mesmo lance é mais grave para jogador forte. PGN do Chess.com já traz o Elo dos dois jogadores."
      }), G.jsx("input", {
        id: "default-rating",
        type: "number",
        min: 400,
        max: 3000,
        step: 50,
        "aria-label": "Seu rating quando o PGN não traz Elo",
        value: A.defaultRating,
        onChange: c => {
          let o = Math.max(400, Math.min(3000, Number(c.target.value) || 1500));
          B({
            ...A,
            defaultRating: o
          });
        },
        className: "mt-2 w-32 rounded-xl border border-white/10 bg-[#21201d] px-3 py-2.5 font-bold text-white"
      })]
    }), G.jsxs("div",{className:"rounded-2xl bg-[#272522] p-4",children:[
      a("Salvar análises automaticamente",A.autoSave!==false,value=>B({...A,autoSave:value}),"Salvar análises automaticamente"),
      G.jsx("p",{className:"mt-2 text-sm text-[var(--dim)]",children:"O histórico fica neste navegador. Use Meu perfil e backup para exportar as avaliações. Desligar esta opção não apaga nenhuma análise."})
    ]}), G.jsxs("div", {
      className: "rounded-2xl bg-[#272522] p-4",
      children: [G.jsx("p", {
        className: "font-bold",
        children: "Tema do tabuleiro"
      }), G.jsx("div", {
        className: "mt-2 flex flex-wrap gap-2",
        children: Object.keys(boardThemes).map(c => G.jsxs("button", {
          type: "button",
          onClick: () => B({
            ...A,
            boardTheme: c
          }),
          "aria-pressed": A.boardTheme === c,
          className: `flex items-center gap-2 rounded-full px-3 py-2 font-bold ${A.boardTheme === c ? "bg-[var(--accent)] text-white" : "bg-[#3d3a37]"}`,
          children: [G.jsxs("span", {
            className: "flex overflow-hidden rounded",
            children: [G.jsx("span", {
              className: "h-4 w-4",
              style: {
                background: boardThemes[c].light
              }
            }), G.jsx("span", {
              className: "h-4 w-4",
              style: {
                background: boardThemes[c].dark
              }
            })]
          }), boardThemes[c].label]
        }, c))
      }), G.jsx("p", {
        className: "mt-4 font-bold",
        children: "Peças"
      }), G.jsx("div", {
        className: "cap-pieces",
        children: [["cburnett", "Cburnett"], ["chessnut", "Chessnut"]].map(([c, o]) => G.jsx("button", {
          type: "button",
          onClick: () => B({
            ...A,
            pieceSet: c
          }),
          "aria-pressed": A.pieceSet === c,
          className:"font-bold",
          children: [G.jsx("img",{src:pieceSets[c].wn,alt:""}),o]
        }, c))
      }), G.jsx(LocalPieces, {
        selected:A.pieceSet,
        select:pack=>B(old=>({...old,pieceSet:pack}))
      }), G.jsx("p", {
        className: "mt-4 font-bold",
        children: "Selos de classificação"
      }), G.jsx(LocalBadges, {})]
    }), G.jsxs("div", {
      className: "rounded-2xl bg-[#272522] p-4",
      children: [G.jsxs("div", {
        className: "flex items-center justify-between",
        children: [G.jsx("p", {
          className: "font-bold",
          children: "Som"
        }), G.jsx("button", {
          type: "button",
          "aria-label": g ? "Ativar som" : "Silenciar",
          onClick: () => {
            let c = !g;
            if (dn(c), Q(c), !c) playSound("move");
          },
          className: "flex h-10 w-10 items-center justify-center rounded-full bg-[#3d3a37]",
          children: g ? G.jsx(vC, {
            size: 20
          }) : G.jsx(JC, {
            size: 20
          })
        })]
      }), G.jsx("label", {
        htmlFor: "volume",
        className: "mt-2 block text-sm text-[var(--dim)]",
        children: "Volume"
      }), G.jsx("input", {
        id: "volume",
        type: "range",
        min: 0,
        max: 1,
        step: 0.05,
        value: C,
        onChange: c => {
          let o = Number(c.target.value);
          Wb(o), f(o);
        },
        onMouseUp: () => playSound("move"),
        onTouchEnd: () => playSound("move"),
        className: "w-full accent-green-500"
      }), G.jsx("p", {
        className: "mt-4 font-bold",
        children: "Pacote de sons"
      }), G.jsx("p", {
        className: "text-sm text-[var(--dim)]",
        children: "Os quatro pacotes são sintetizados no seu aparelho."
      }), G.jsx("div", {
        className: "mt-2 flex flex-wrap gap-2",
        children: [["madeira", "Madeira oca"], ["classica", "Madeira clássica"], ["seca", "Seca e grave"], ["torneio", "Torneio"]].map(([c, o]) => G.jsx("button", {
          type: "button",
          onClick: () => {
            qb(c), e(c), D("move");
          },
          "aria-pressed": w === c,
          className: `rounded-full px-3 py-2 font-bold ${w === c ? "bg-[var(--accent)] text-white" : "bg-[#3d3a37]"}`,
          children: o
        }, c))
      }), G.jsx(LocalSounds, {
        selected: w,
        select: pack => {qb(pack); e(pack)}
      }), G.jsx("p", {
        className: "mt-4 font-bold",
        children: "Testar sons"
      }), g && G.jsx("p", {
        className: "text-sm text-[var(--dim)]",
        children: "Mudo ligado — os testes tocam mesmo assim, só para você ouvir."
      }), G.jsx("div", {
        className: "mt-2 grid grid-cols-4 gap-2 cap-samples",
        children: (w === defaultSoundPack ? [
          ["move","Lance"], ["opponent","Adversário"], ["capture","Captura"], ["check","Xeque"],
          ["castle","Roque"], ["promote","Promoção"], ["illegal","Ilegal"], ["premove","Pré-lance"],
          ["start","Início"], ["end","Fim"], ["drawOffer","Empate"], ["tenSeconds","10 s"]
        ] : [["move", "Lance"], ["capture", "Captura"], ["check", "Xeque"], ["castle", "Roque"], ["promote", "Promoção"], ["checkmate", "Mate"], ["brilliant", "Brilhante"], ["blunder", "Capivarada"]]).map(([c, o]) => G.jsx("button", {
          type: "button",
          onClick: () => D(c),
          "aria-label": `Testar som de ${o.toLowerCase()}`,
          className: "whitespace-nowrap rounded-xl bg-[#3d3a37] px-0.5 py-2.5 text-[13px] font-bold",
          children: o
        }, c))
      })]
    })]
  });
}
function Credits() {
  return G.jsxs("main", {
    className: "mx-auto w-full max-w-2xl px-4 pb-16",
    children: [G.jsx("h2", {
      className: "pt-2 text-2xl font-black",
      children: "Fontes e créditos"
    }), G.jsx("p", {
      className: "mt-1 text-sm text-[var(--dim)]",
      children: "Ferramenta independente. Não afiliada ao Chess.com, ao Lichess ou ao Stockfish."
    }), G.jsx("div", {
      className: "mt-4 space-y-3",
      children: [{
        title: "Engine",
        body: "Stockfish 19 lite (WASM, single-thread), distribuído por Stockfish.js sob GPLv3, com créditos aos autores do Stockfish, Nathan Rugg e Chess.com, LLC. Roda no seu aparelho. A origem, o código-fonte e as licenças completas estão no registro de componentes."
      }, {
        title: "Regras e PGN",
        body: "chess.js (BSD-2-Clause) para ler o PGN, validar lances e gerar posições."
      }, {
        title: "Classificação do Capivarovisk",
        body: "O Stockfish estima as melhores continuações. O Capivarovisk converte a avaliação em pontos esperados conforme o rating e mede a perda de cada lance. Os limites de Ótimo, Bom, Imprecisão e Erro são 0,03, 0,05, 0,10 e 0,20. Acima disso, Capivarada. Um lance forçado ou a primeira escolha do motor tem perda zero. Comparamos o lance jogado e o melhor na mesma posição e profundidade quando possível; alternativas até 0,10 peão podem empatar. Quando essa comparação não é possível, a classificação é provisória. Os critérios são próprios e podem divergir de outras plataformas.",
        link: ["Help Center do Chess.com — como os lances são classificados", "https://support.chess.com/en/articles/8572705-how-are-moves-classified-what-is-a-blunder-or-brilliant-etc"]
      }, {
        title: "Lances especiais",
        body: "Brilhante !!: lance de alta qualidade verificada com sacrifício correto ou oferta que força mate se aceita; também há condições estritas para subpromoções e ideias silenciosas decisivas. Excelente !: melhor lance crítico. Os critérios são próprios e ajustados pelo rating.",
        link: ["Guia das classificações de lance", "https://chessdock.com/learn/chess-com-move-classifications"]
      }, {
        title: "Precisão",
        body: "Calculamos a precisão de cada decisão com a mesma perda de pontos esperados da classificação, usando uma curva própria, ainda não calibrada com partidas reais. A média exclui lances em que só havia uma jogada legal. A estimativa de desempenho usa a precisão, o resultado e o rating do adversário, quando disponível. É uma estimativa heurística, não um Elo calibrado nem uma medida do seu nível real.",
        link: ["Calibração pública da precisão", "https://therooook.com/chess-accuracy/"]
      }, {
        title: "Aberturas",
        body: "Base local do Lichess (CC0) com 3.865 linhas nos 500 códigos ECO. A posição determina a abertura, inclusive nas transposições. O explorador de mestres é opcional."
      }, {
        title: "Finais",
        body: "Tablebase Syzygy do Lichess (até 7 peças) para verdade absoluta em finais."
      }, {
        title: "Peças",
        body: "Cburnett (padrão), de Colin M. L. Burnett; a cópia exata do Lichess é distribuída sob GPL-2.0-or-later. Chessnut, de Alexis Luengas (Apache-2.0). Os SVGs incorporados foram conferidos com os arquivos de origem."
      }, {
        title: "Sons",
        body: "Todos os pacotes são sintetizados no navegador com Web Audio, gerados por código do próprio Capivarovisk. O padrão, Madeira oca, é criação do projeto e está sob CC0. Nenhum efeito sonoro do Chess.com é usado."
      }, {
        title: "Treinador",
        body: "Mascote capivara do Capivarovisk, criado para a ferramenta. Os comentários são gerados dos dados da análise (avaliação, motivos táticos detectados e linhas da engine)."
      }, {
        title: "Importação e fotos de perfil",
        body: "APIs públicas do Chess.com e do Lichess, só com nome de usuário público, sem senha — e direto do seu navegador, sem servidor no meio: Chess.com pela lista de arquivos mensais (games/archives) e o mês mais recente; Lichess pelas partidas recentes em NDJSON (pgnInJson). As consultas dependem da disponibilidade, das regras e dos limites das APIs de origem. Se a consulta falhar, a tela mostra o que a API respondeu (404 usuário não encontrado, 403 barrado, 429 limite de consultas) e oferece as últimas partidas guardadas neste aparelho, com a data. Ao importar do Chess.com, a foto pública de perfil dos dois jogadores é buscada direto do navegador e aparece no resumo, na revisão e no cartão de lance brilhante/excelente, com cache local de uma semana; sem foto ou sem rede, fica a inicial do nome. Em PGN colado, nada é buscado sozinho — as fotos só vêm se você tocar em “Buscar fotos de perfil no Chess.com” no resumo. A API pública do Lichess não expõe foto de perfil, então partidas de lá ficam com a inicial."
      }, {
        title: "Símbolos e cartão de compartilhamento",
        body: "Os selos das 10 categorias são desenhos vetoriais próprios, com símbolos de notação enxadrística e ícones de avaliação. O cartão de lance brilhante/excelente é gerado no seu aparelho (canvas, PNG 1200×630) com o tabuleiro da posição e “Capivarovisk” no rodapé; compartilhar usa a folha do sistema quando disponível, com baixar/copiar como alternativas. Nada é enviado a servidor nenhum."
      }, {
        title: "Privacidade",
        body: "Esta página não tem servidor: é um único arquivo HTML e tudo roda no seu aparelho. Análise 100% local por padrão — colar o PGN e analisar não sai do aparelho. Rede para os serviços opcionais, direto do seu navegador: importar partidas, buscar fotos de perfil e, com “bases públicas” ligado, consultar posições de abertura/final (FEN) no Lichess. O reforço em nuvem é independente e também pode enviar posições de meio-jogo ao Lichess quando ativado. Perfil e histórico ficam em IndexedDB neste navegador, com salvamento automático opcional. Não há login nem sincronização em nuvem. É possível exportar um backup JSON com as avaliações completas e apagar análises individualmente." + (USAGE_ACCOUNT ? " A versão publicada envia contagens de visitas e ações ao GoatCounter, sem cookies, PGN, FEN, nomes ou resultados. O serviço recebe dados técnicos da conexão (como IP e navegador) para estatísticas agregadas. Desative em Configurações → Estatísticas de uso. Não há envio no arquivo local, e sinais Do Not Track e Global Privacy Control são respeitados." : "")
      }].map(B => G.jsxs("section", {
        className: "rounded-2xl bg-[#272522] p-4",
        children: [G.jsx("h3", {
          className: "font-black",
          children: B.title
        }), G.jsx("p", {
          className: "mt-1 text-[15px] leading-relaxed text-[#e8e6e3]",
          children: B.body
        }), B.link && G.jsxs("a", {
          href: B.link[1],
          target: "_blank",
          rel: "noreferrer",
          className: "mt-2 inline-block font-bold text-[var(--accent)] underline",
          children: [B.link[0], " ↗"]
        })]
      }, B.title))
    }), G.jsxs("section", {
      className: "mt-4 rounded-2xl bg-[#272522] p-4",
      children: [G.jsx("h3", {className: "font-black", children: "Licenças e código-fonte"}),
        G.jsx("a", {href:"https://github.com/xerloki/capivarovisk/blob/main/licenses/README.md",target:"_blank",rel:"noreferrer",className:"mt-2 inline-block font-bold text-[var(--accent)] underline",children:"Registro de componentes e fontes"}),
        G.jsx("a", {href:"https://github.com/nmrugg/stockfish.js/tree/6ab3d63f7fe06d609b113f1caff2eac039542843",target:"_blank",rel:"noreferrer",className:"mt-2 block font-bold text-[var(--accent)] underline",children:"Código-fonte do Stockfish.js"}),
        G.jsxs("details", {className:"mt-3",children:[
          G.jsx("summary",{className:"cursor-pointer font-bold",children:"Textos completos das licenças (offline)"}),
          ...Object.entries(thirdPartyNotices).map(([file,notice])=>G.jsxs("details",{className:"mt-2",children:[
            G.jsx("summary",{className:"cursor-pointer text-sm",children:file}),
            G.jsx("pre",{className:"mt-2 whitespace-pre-wrap break-words text-xs text-[var(--dim)]",children:notice})
          ]},file))
        ]})
      ]
    }), G.jsx(vj, {}), G.jsxs("footer", {
      style: {
        marginTop: "2.5rem",
        paddingBottom: "0.5rem",
        textAlign: "center",
        fontSize: "12px",
        lineHeight: 1.7,
        color: "var(--dim)"
      },
      children: [G.jsx("p", {
        children: "© 2026 Nazareno Santos — Todos os direitos reservados."
      }), G.jsxs("p", {
        children: ["Contato: ", G.jsx("a", {
          href: "https://www.instagram.com/nazareno.rar",
          target: "_blank",
          rel: "noreferrer",
          style: {
            color: "var(--accent)",
            fontWeight: 700,
            textDecoration: "underline"
          },
          children: "@nazareno.rar"
        }), " no Instagram"]
      })]
    })]
  });
}
function vj() {
  let [A, B] = DA.useState(null);
  return G.jsxs("section", {
    className: "mt-3 rounded-2xl bg-[#272522] p-4",
    children: [G.jsx("h3", {
      className: "font-black",
      children: "Teste offline da importação"
    }), G.jsx("p", {
      className: "mt-1 text-[15px] leading-relaxed text-[#e8e6e3]",
      children: "Roda a leitura das respostas reais das APIs (amostras capturadas em 31/12/2026 e embutidas nesta página) sem usar a rede. Isso prova a leitura; a chamada ao vivo se prova importando um nome de usuário na tela inicial."
    }), G.jsx("button", {
      type: "button",
      onClick: () => {
        let Q = [];
        try {
          let C = JSON.parse(tp).archives,
            f = Array.isArray(C) ? C : [],
            w = f[f.length - 1];
          Q.push(`Chess.com archives: ${f.length} meses na amostra, mais recente ${String(w).split("/games/")[1] ?? "?"} ✓`);
          let e = JSON.parse(Fp),
            D = Fv(e.games);
          Q.push(`Chess.com mês: ${D.length} partidas lidas — ${D[0]?.label ?? ""} ✓`);
          let a = Hv(Hp);
          Q.push(`Lichess NDJSON: ${a.length} partidas lidas — ${a[0]?.label ?? ""} ✓`);
          let c = [...D, ...a].every(o => o.pgn.includes("[White "));
          Q.push(c ? "PGN presente em todas as partidas da amostra ✓" : "PGN faltando em alguma partida ✕");
        } catch {
          Q.push("O teste offline falhou ✕");
        }
        B(Q);
      },
      className: "mt-3 rounded-xl bg-[#3d3a37] px-4 py-2.5 font-bold",
      children: "Rodar teste offline"
    }), A && G.jsx("ul", {
      role: "status",
      className: "mt-3 space-y-1 text-sm font-semibold text-green-200",
      children: A.map(Q => G.jsxs("li", {
        children: ["• ", Q]
      }, Q))
    })]
  });
}
function ip(A) {
  return [`${gC} — ${A.white} × ${A.black} (${A.result})`, `${A.openingEco} ${A.openingName}`, `Precisão: ${kB(A.accuracy.w)} × ${kB(A.accuracy.b)} · Desempenho estimado: ${A.gameRating.w} × ${A.gameRating.b}`, ...BC.map(g => `${categories[g].label}: ${A.counts.w[g]} × ${A.counts.b[g]}`), A.summary].join(`
`);
}
function downloadPgn(A) {
  let B = Object.entries(A.headers).map(([w, e]) => `[${w} "${e}"]`).join(`
`),
    g = A.moves.map(w => {
      let e = w.color === "w" ? `${w.moveNumber}. ` : "",
        D = w.evalAfter ? w.evalAfter.terminal === "white-mate" ? "[%eval #0]" : w.evalAfter.terminal === "black-mate" ? "[%eval #-0]" : w.evalAfter.terminal === "draw" ? "[%eval 0.00]" : w.evalAfter.mate !== null ? `[%eval #${w.evalAfter.mate}]` : `[%eval ${((w.evalAfter.cp ?? 0) / 100).toFixed(2)}]` : "";
      return `${e}${w.san} {${D} ${categories[w.category].label}. ${w.comment}}`;
    }).join(" "),
    Q = new Blob([`${B}

${g} ${A.result}
`], {
      type: "application/x-chess-pgn"
    }),
    C = URL.createObjectURL(Q),
    f = document.createElement("a");
  f.href = C, f.download = `${A.white}-vs-${A.black}-anotado.pgn`.replace(/\s+/g, "-"), f.click(), URL.revokeObjectURL(C);
}
async function renderSummaryCard(A) {
  let Q = document.createElement("canvas");
  Q.width = 1080, Q.height = 1350;
  let C = Q.getContext("2d");
  if (!C) throw Error("Canvas indisponível");
  let f = C.createLinearGradient(0, 0, 1080, 1350);
  f.addColorStop(0, "#312e2b"), f.addColorStop(0.6, "#272522"), f.addColorStop(1, "#21201d"), C.fillStyle = f, C.fillRect(0, 0, 1080, 1350), C.fillStyle = "#ffffff", C.textAlign = "center", C.font = "900 64px system-ui, sans-serif", C.fillText(gC, 540, 110), C.font = "700 40px system-ui, sans-serif", C.fillText(`${A.white} × ${A.black}`, 540, 180), C.font = "500 34px system-ui, sans-serif", C.fillStyle = "#c3c2c1", C.fillText(`${A.openingEco} ${A.openingName} · ${A.result}`, 540, 232);
  let w = (D, a, c) => {
    C.fillStyle = c ? "#3f3f46" : "#ffffff", C.beginPath(), C.roundRect(D, 290, 300, 150, 24), C.fill(), C.fillStyle = c ? "#ffffff" : "#27272a", C.font = "900 84px system-ui, sans-serif", C.fillText(a, D + 150, 395);
  };
  C.fillStyle = "#ffffff", C.font = "700 36px system-ui, sans-serif", C.fillText("Precisão", 540, 267), w(210, kB(A.accuracy.w), !1), w(570, kB(A.accuracy.b), !0);
  let e = 540;
  C.textAlign = "left";
  for (let D of BC) {
    let a = categories[D];
    C.fillStyle = "#ffffff", C.font = "600 38px system-ui, sans-serif", C.fillText(a.label, 90, e), C.fillStyle = a.color, C.font = "900 44px system-ui, sans-serif", C.textAlign = "center", C.fillText(String(A.counts.w[D]), 450, e), C.fillText(String(A.counts.b[D]), 730, e), Ln(C, 590, e - 14, 26, D), C.textAlign = "left", e += 64;
  }
  return C.fillStyle = "#c3c2c1", C.font = "500 30px system-ui, sans-serif", C.textAlign = "center", C.fillText(`Desempenho estimado: ${A.gameRating.w} × ${A.gameRating.b}`, 540, e + 30), new Promise((D, a) => Q.toBlob(c => c ? D(c) : a(Error("Falha ao gerar imagem")), "image/png"));
}
