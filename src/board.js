var bA = I(wB()),
  pieceSets = {
    neo: neoPieces,
    torneio: tournamentSet(),
    cburnett: {
      wk: $b,
      wq: A5,
      wr: B5,
      wb: g5,
      wn: Q5,
      wp: C5,
      bk: I5,
      bq: E5,
      br: f5,
      bb: w5,
      bn: e5,
      bp: D5
    },
    merida: {
      wk: a5,
      wq: c5,
      wr: n5,
      wb: o5,
      wn: t5,
      wp: F5,
      bk: H5,
      bq: s5,
      br: i5,
      bb: d5,
      bn: M5,
      bp: R5
    }
  },
  boardThemes = {
    green: {
      light: "#ebecd0",
      dark: "#739552",
      label: "Verde"
    },
    brown: {
      light: "#f0d9b5",
      dark: "#b58863",
      label: "Marrom"
    },
    blue: {
      light: "#dee3e6",
      dark: "#8ca2ad",
      label: "Azul"
    },
    dark: {
      light: "#c3c6d1",
      dark: "#6a6f8a",
      label: "Grafite"
    }
  },
  G5 = "abcdefgh";
function ca(A, B) {
  let g = G5.indexOf(A[0] ?? "a"),
    Q = Number(A[1] ?? "1") - 1;
  return B === "w" ? {
    x: g,
    y: 7 - Q
  } : {
    x: 7 - g,
    y: Q
  };
}
function ChessBoard(A) {
  const [promotion, choosePromotion] = mg.useState(null);
  let {
      fen: B,
      orientation: g,
      lastMove: Q,
      badge: C,
      arrows: f = [],
      theme: w = "green",
      pieceSet: e = "neo",
      interactive: D = !1,
      onMove: a,
      hintSquares: c = []
    } = A,
    o = boardThemes[w],
    [n, t] = mg.useState(null),

    h = mg.useRef(B);
  mg.useEffect(() => {
    if (h.current !== B) h.current = B, t(null), choosePromotion(null);
  }, [B]);
  const drag=mg.useRef(null), suppress=mg.useRef(false);
  const [floating,setFloating]=mg.useState(null);
  mg.useEffect(()=>{drag.current=null;setFloating(null)},[B,g]);
  let F = mg.useMemo(() => {
      try {
        let r = new oA(B),
          J = [];
        for (let M of r.board()) for (let u of M) if (u) J.push({
          square: u.square,
          type: u.type,
          color: u.color
        });
        return J;
      } catch {
        return [];
      }
    }, [B]),
    H = mg.useMemo(() => {
      if (!D || !n) return new Set();
      try {
        let r = new oA(B);
        return new Set(r.moves({
          square: n,
          verbose: !0
        }).map(J => J.to));
      } catch {
        return new Set();
      }
    }, [B, n, D]),
    d = r => {
      if (!D || !a) return;
      if (n && H.has(r)) {
        let y = new oA(B).moves({
          square: n,
          verbose: !0
        }).find(v => v.to === r && v.promotion);
        if (y) choosePromotion({
          fen: B,
          move: n + r,
          color: y.color
        });else a(n + r);
        t(null);
        return;
      }
      let J = F.find(u => u.square === r),
        M = B.split(" ")[1] === "b" ? "b" : "w";
      if (J && J.color === M) t(r);else {
        if (n) playSound("illegal");
        t(null);
      }
    },
    R = [];
  const ownPiece=square=>F.find(piece=>piece.square===square && piece.color===B.split(" ")[1]);
  function begin(event,square){
    suppress.current=false;
    const piece=ownPiece(square);
    if(!piece||!D||promotion||event.button!==0||event.isPrimary===false)return;
    const box=event.currentTarget.closest(".cap-board").getBoundingClientRect();
    drag.current={id:event.pointerId,x:event.clientX,y:event.clientY,box,piece};
    event.currentTarget.setPointerCapture?.(event.pointerId);
  }
  function locate(event,box){
    const x=(event.clientX-box.left)/box.width,y=(event.clientY-box.top)/box.height;
    const square=x>=0&&y>=0&&x<1&&y<1?R[Math.floor(y*8)*8+Math.floor(x*8)]:null;
    return {x,y,square};
  }
  function glide(event){
    const start=drag.current;
    if(!start||event.pointerId!==start.id)return;
    if(!start.moving && Math.hypot(event.clientX-start.x,event.clientY-start.y)<5)return;
    if(!start.moving)t(start.piece.square);
    start.moving=true;
    setFloating({...locate(event,start.box),piece:start.piece});
  }
  function end(event,cancelled=false){
    const start=drag.current;
    if(!start||event.pointerId!==start.id)return;
    drag.current=null;
    setFloating(null);
    if(!start.moving)return;
    suppress.current=true;
    const {square}=locate(event,start.box);
    if(cancelled||!square||square===start.piece.square){t(null);return}
    const from=start.piece.square;
    const legal=new oA(B).moves({square:from,verbose:true}).find(move=>move.to===square);
    t(null);
    if(!legal){playSound("illegal");return}
    if(legal.promotion)choosePromotion({fen:B,move:from+square,color:start.piece.color});
    else a(from+square);
  }
  for (let r = 0; r < 8; r++) for (let J = 0; J < 8; J++) {
    let M = g === "w" ? J : 7 - J,
      u = g === "w" ? 7 - r : r;
    R.push(`${G5[M]}${u + 1}`);
  }
  return bA.jsxs("div", {
    className: "cap-board relative aspect-square w-full select-none overflow-hidden shadow-2xl",
    onPointerMove:glide,onPointerUp:event=>end(event),onPointerCancel:event=>end(event,true),
    role: "group",
    "aria-label": "Tabuleiro de xadrez",
    children: [bA.jsx("div", {
      className: "grid h-full w-full grid-cols-8 grid-rows-8",
      children: R.map((r, J) => {
        let M = J % 8,
          u = Math.floor(J / 8),
          y = (M + u) % 2 === 0,
          v = Q && (r === Q.from || r === Q.to),
          b = n === r,
          K = c.includes(r);
        return bA.jsxs("button", {
          type: "button",
          disabled: !!promotion,
          tabIndex: D ? 0 : -1,
          "aria-label": `Casa ${r}`,
          "data-square":r,
          "data-piece": D&&ownPiece(r)?true:undefined,
          onPointerDown:event=>begin(event,r),
          onClick:event=>{if(suppress.current && event?.detail){suppress.current=false;return}d(r)},
          className: floating?.square===r?"drop":"relative min-h-0 p-0",
          style: {
            background: v || b ? (y?"#f5f682":"#b9ca43") : y ? o.light : o.dark
          },
          children: [M === 0 && bA.jsx("span", {
            className: "absolute left-0.5 top-0.5 text-[10px] font-bold",
            style: {
              color: y ? o.dark : o.light
            },
            children: r[1]
          }), u === 7 && bA.jsx("span", {
            className: "absolute bottom-0.5 right-0.5 text-[10px] font-bold",
            style: {
              color: y ? o.dark : o.light
            },
            children: r[0]
          }), H.has(r) && bA.jsx("span", {
            className: F.some(piece=>piece.square===r)?"target take":"target"
          }), K && bA.jsx("span", {
            className: "absolute inset-[6%] rounded-full border-4 border-red-500/70"
          })]
        }, r);
      })
    }), bA.jsx("div", {
      className: "pointer-events-none absolute inset-0",
      children: F.map(r => {
        let {
            x: J,
            y: M
          } = ca(r.square, g),
          u = Q && r.square === Q.to,
          y = 0,
          v = 0;
        const castling=Q && F.some(p=>p.type==="k"&&p.square===Q.to) && /^e[18]$/.test(Q.from) && /^[cg]/.test(Q.to);
        if(castling && r.type==="r" && r.square===(Q.to[0]==="g"?"f":"d")+Q.to[1]){
          u=true;
          y=(ca((Q.to[0]==="g"?"h":"a")+Q.to[1],g).x-J)*100;
        }else if (u && Q) {
          let b = ca(Q.from, g);
          y = (b.x - J) * 100, v = (b.y - M) * 100;
        }
        return bA.jsx("img", {
          src: pieceSets[e][`${r.color}${r.type}`],
          alt: "",
          draggable: !1,
          className: "cap-piece absolute h-[12.5%] w-[12.5%]",
          style: {
            opacity:floating?.piece.square===r.square?0.24:1,
            zIndex:u?1:0,
            left: `${J * 12.5}%`,
            top: `${M * 12.5}%`,
            ...(u && (y || v) ? {
              animation: "piece-slide .17s cubic-bezier(.23,.75,.35,1)",
              ["--dx"]: `${y}%`,
              ["--dy"]: `${v}%`
            } : {})
          }
        }, `${r.square}-${r.color}${r.type}-${u ? B : ""}`);
      })
    }), floating && bA.jsx("img",{
      alt:"",draggable:false,src:pieceSets[e][floating.piece.color+floating.piece.type],
      style:{position:"absolute",pointerEvents:"none",width:"14%",height:"14%",zIndex:17,
        left:floating.x*100+"%",top:floating.y*100+"%",transform:"translate(-50%,-54%)",filter:"drop-shadow(0 6px 4px #0006)"}
    }), !floating && f.length > 0 && bA.jsx("svg", {
      className: "pointer-events-none absolute inset-0 h-full w-full",
      viewBox: "0 0 800 800",
      style: {zIndex: 5},
      children: f.map((r, J) => {
        let M = ca(r.from, g), u = ca(r.to, g);
        let x1 = M.x * 100 + 50, y1 = M.y * 100 + 50, x2 = u.x * 100 + 50, y2 = u.y * 100 + 50;
        let dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1;
        let ux = dx / len, uy = dy / len, px = -uy, py = ux;
        let W = 15, HL = 52, HW = 34; // meia-largura do corpo, comprimento/largura da ponta
        let knight = (Math.abs(M.x - u.x) === 1 && Math.abs(M.y - u.y) === 2) || (Math.abs(M.x - u.x) === 2 && Math.abs(M.y - u.y) === 1);
        if (knight) {
          let horizFirst = Math.abs(dx) > Math.abs(dy);
          let cx = horizFirst ? x2 : x1, cy = horizFirst ? y1 : y2;
          let ddx = x2 - cx, ddy = y2 - cy, ll = Math.hypot(ddx, ddy) || 1;
          let vx = ddx / ll, vy = ddy / ll, qx = -vy, qy = vx;
          let bx = x2 - vx * HL, by = y2 - vy * HL;
          return bA.jsxs("g", {opacity: r.opacity ?? 0.82, children: [
            bA.jsx("polyline", {
              points: `${x1},${y1} ${cx},${cy} ${bx},${by}`,
              fill: "none", stroke: r.color, strokeWidth: W * 2,
              strokeLinecap: "round", strokeLinejoin: "round"
            }),
            bA.jsx("polygon", {
              points: `${x2},${y2} ${bx + qx * HW},${by + qy * HW} ${bx - qx * HW},${by - qy * HW}`,
              fill: r.color, stroke: "rgba(0,0,0,.18)", strokeWidth: 2, strokeLinejoin: "round"
            })
          ]}, J);
        }
        let bx = x2 - ux * HL, by = y2 - uy * HL;
        let pts = [
          [x1 + px * W, y1 + py * W],
          [bx + px * W, by + py * W],
          [bx + px * HW, by + py * HW],
          [x2, y2],
          [bx - px * HW, by - py * HW],
          [bx - px * W, by - py * W],
          [x1 - px * W, y1 - py * W]
        ];
        return bA.jsx("polygon", {
          points: pts.map(q => q.map(v => Math.round(v * 10) / 10).join(",")).join(" "),
          fill: r.color,
          opacity: r.opacity ?? 0.82,
          stroke: "rgba(0,0,0,.18)",
          strokeWidth: 2,
          strokeLinejoin: "round"
        }, J);
      })
    }), C && (() => {
      let {
        x: r,
        y: J
      } = ca(C.square, g);
      return bA.jsx("div", {
        className: "cap-tag pointer-events-none absolute z-10",
        style: {
          left: `${Math.min(94.4,r * 12.5 + 9.7)}%`,
          top: `${Math.max(.2,J * 12.5 - 1.9)}%`,
          width: "5.4%",
          aspectRatio: "1",
          filter: "drop-shadow(0 2px 3px rgba(0,0,0,.4))"
        },
        children: bA.jsx(MoveBadge, {
          category: C.category,
          className: "h-full w-full"
        })
      }, `${C.square}-${C.category}-${B}`);
    })(), promotion && promotion.fen === B && bA.jsx("div", {
      style: {
        position: "absolute",
        inset: 0,
        display: "grid",
        placeItems: "center",
        background: "#0009",
        zIndex: 20
      },
      onKeyDown: event => {
        if (event.key === "Escape") choosePromotion(null);
      },
      children: bA.jsxs("div", {
        role: "dialog",
        "aria-label": "Promoção de peão",
        style: {
          textAlign: "center",
          color: "#fff",
          background: "#312e2b",
          borderRadius: 16,
          padding: 12,
          maxWidth: "96%"
        },
        children: [bA.jsx("strong", {
          children: "Promover peão a…"
        }), bA.jsx("div", {
          style: {
            display: "flex",
            gap: 4,
            margin: "12px 0"
          },
          children: [["q", "Dama"], ["r", "Torre"], ["b", "Bispo"], ["n", "Cavalo"]].map(([piece, label]) => bA.jsxs("button", {
            type: "button",
            autoFocus: piece === "q",
            "aria-label": "Promover a " + label.toLowerCase(),
            style: {
              background: "#eeeed2",
              color: "#272522",
              fontSize: 12,
              fontWeight: 700,
              borderRadius: 8,
              padding: 4
            },
            onClick: () => {
              choosePromotion(null);
              a(promotion.move + piece);
            },
            children: [bA.jsx("img", {
              src: pieceSets[e][promotion.color + piece],
              alt: "",
              style: {
                display: "block",
                width: "min(12vw,64px)"
              }
            }), label]
          }, piece))
        }), bA.jsx("button", {
          type: "button",
          style: {
            padding: "6px 16px"
          },
          onClick: () => choosePromotion(null),
          children: "Cancelar"
        })]
      })
    })]
  });
}
function EvalBar({
  cp: A,
  mate: B,
  terminal: g,
  orientation: Q
}) {
  let C = g === "white-mate" || g === "black-mate" || B === 0,
    f = g ? g === "white-mate" ? 100 : g === "black-mate" ? 0 : 50 : B !== null && B !== 0 ? B > 0 ? 100 : 0 : B === 0 ? 50 : 50 + 50 * (2 / (1 + Math.exp(-0.00368208 * Math.max(-1200, Math.min(1200, A ?? 0)))) - 1),
    w = Q === "w" ? f : 100 - f,
    e = C ? "#" : g === "draw" ? "0,0" : B !== null ? `M${Math.abs(B)}` : Math.abs((A ?? 0) / 100).toFixed(1).replace(".", ","),
    D = g === "white-mate" ? "Xeque-mate das brancas" : g === "black-mate" ? "Xeque-mate das pretas" : g === "draw" ? "Empate" : `Avaliação ${e}`;
  return bA.jsxs("div", {
    className: "relative w-6 shrink-0 overflow-hidden rounded-md bg-[#3a3a3a] shadow-inner",
    "aria-label": D,
    children: [bA.jsx("div", {
      className: "absolute bottom-0 left-0 right-0 bg-[#f5f5f5] transition-all duration-500",
      style: {
        height: `${w}%`
      }
    }), bA.jsx("span", {
      className: `absolute left-0 right-0 text-center text-[10px] font-bold ${w > 55 ? "bottom-1 text-neutral-800" : "top-1 text-white"}`,
      children: e
    })]
  });
}

// Mantém a visualização disponível enquanto o conjunto local carrega.
pieceSets.local = pieceSets.cburnett;
const hasLocalPieces = ()=>pieceSets.local !== pieceSets.cburnett;
const pieceKeys = Object.keys(pieceSets.cburnett);
let pendingPieces;
function loadPiecePack(){
  if(!pendingPieces)pendingPieces=assetStore("pieces").then(pack=>{
    if(pack instanceof Map && pieceKeys.every(key=>pack.get(key)?.startsWith("data:image/png;base64,"))){
      pieceSets.local=Object.fromEntries(pack);
    }
  }).catch(()=>{});
  return pendingPieces;
}
function matchPieceFiles(files){
  const selected=new Map();
  for(const file of files){
    const match=/^([wb][kqrbnp])\.png$/i.exec(file.name);
    if(!match)continue;
    const key=match[1].toLowerCase();
    if(selected.has(key))throw Error("Selecione apenas um conjunto de peças por vez.");
    if(!file.size||file.size>1048576)throw Error("Confira o tamanho de "+file.name+".");
    selected.set(key,file);
  }
  const missing=pieceKeys.filter(key=>!selected.has(key));
  if(missing.length)throw Error("Faltam "+missing.map(key=>key+".png").join(", ")+". Selecione os 12 PNG juntos.");
  return selected;
}
async function readPieceFile(file){
  const bytes=await file.arrayBuffer();
  const view=new DataView(bytes);
  const invalid=Error("Use um PNG quadrado de até 1024 px para "+file.name+".");
  if(view.byteLength<24 || view.getUint32(0)!==0x89504e47 || view.getUint32(4)!==0x0d0a1a0a ||
     view.getUint32(12)!==0x49484452 || view.getUint32(16)!==view.getUint32(20) ||
     !view.getUint32(16) || view.getUint32(16)>1024)throw invalid;
  const src=await new Promise((resolve,reject)=>{
    const reader=new FileReader();
    reader.onload=()=>resolve(reader.result);
    reader.onerror=()=>reject(invalid);
    reader.readAsDataURL(new Blob([bytes],{type:"image/png"}));
  });
  const img=new Image();
  img.src=src;
  try {await img.decode()} catch {throw invalid}
  return src;
}
function LocalPieces({selected,select}){
  const [busy,setBusy]=DA.useState(true);
  const [status,setStatus]=DA.useState("");
  DA.useEffect(()=>{loadPiecePack().then(()=>setBusy(false))},[]);
  async function importPack(input){
    const files=Array.from(input.files);
    input.value="";
    if(!files.length)return;
    setBusy(true);
    try {
      const pack=new Map();
      for(const [key,file] of matchPieceFiles(files))pack.set(key,await readPieceFile(file));
      try {
        await assetStore("pieces",pack);
        setStatus("As 12 peças foram verificadas e salvas.");
      } catch {setStatus("O navegador não conseguiu salvar. Peças disponíveis só nesta sessão.")}
      pieceSets.local=Object.fromEntries(pack);
      select("local");
    } catch(error){setStatus(error.message)}
    finally{setBusy(false)}
  }
  async function removePack(){
    setBusy(true);
    try {
      await assetStore("pieces",new Map());
      setStatus("Conjunto removido.");
    } catch {setStatus("Conjunto removido desta sessão. Não foi possível verificar o armazenamento.")}
    pieceSets.local=pieceSets.cburnett;
    if(selected==="local")select("neo");
    setBusy(false);
  }
  return G.jsxs("details",{className:"cap-local",open:selected==="local"||!!status||undefined,children:[
    G.jsx("summary",{children:"Minhas peças (PNG)"+(selected==="local"?" · ativo":"")}),
    G.jsx("p",{children:"Selecione as 12 peças juntas. Use PNGs quadrados de até 1024 px e 1 MB. O conjunto fica neste navegador."}),
    G.jsx("p",{children:"Brancas · wk, wq, wr, wb, wn, wp"}),
    G.jsx("p",{children:"Pretas · bk, bq, br, bb, bn, bp"}),
    G.jsx("input",{type:"file",multiple:true,accept:".png,image/png",disabled:busy,
      "aria-label":"Importar 12 peças PNG",onChange:event=>importPack(event.currentTarget)}),
    G.jsx("p",{role:"status",children:status}),
    hasLocalPieces() && G.jsxs("div",{children:[
      G.jsx("div",{className:"cap-preview",children:pieceKeys.map(key=>G.jsx("img",{src:pieceSets.local[key],alt:key},key))}),
      G.jsxs("div",{className:"cap-sound-list",children:[
        G.jsx("button",{type:"button",className:"cap-sound-button","aria-pressed":selected==="local",disabled:busy,
          onClick:()=>select("local"),children:selected==="local"?"Minhas peças ativas":"Usar minhas peças"}),
        G.jsx("button",{type:"button",className:"cap-sound-button",disabled:busy,onClick:removePack,children:"Remover PNG"})
      ]})
    ]})
  ]});
}
