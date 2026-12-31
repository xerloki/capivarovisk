var ta = "abcdefgh",
  lj = {
    k: "♚",
    q: "♛",
    r: "♜",
    b: "♝",
    n: "♞",
    p: "♟"
  };
function Yn(A) {
  return new Promise((B, g) => {
    let Q = new Image();
    Q.onload = () => B(Q), Q.onerror = () => g(Error("Não foi possível carregar uma imagem do cartão.")), Q.src = A;
  });
}
async function hj(A, B) {
  if (!A) return null;
  try {
    if (A.startsWith("data:image/")) return await Yn(A);
    let g = await Ep(B);
    return g ? await Yn(g) : null;
  } catch {
    return null;
  }
}
function fp(A) {
  let B = new Map();
  return (A.split(" ")[0] ?? "").split("/").forEach((Q, C) => {
    let f = 8 - C,
      w = 0;
    for (let e of Q) {
      if (/\d/.test(e)) {
        w += Number(e);
        continue;
      }
      let D = `${ta[w] ?? "a"}${f}`;
      B.set(D, {
        type: e.toLowerCase(),
        color: e === e.toUpperCase() ? "w" : "b"
      }), w += 1;
    }
  }), B;
}
function Ln(A, B, g, Q, C) {
  let f = categories[C];
  A.save(), A.beginPath(), A.arc(B, g, Q, 0, Math.PI * 2), A.fillStyle = f.color, A.fill(), A.lineWidth = Math.max(1.5, Q * 0.09), A.strokeStyle = "rgba(255,255,255,.9)", A.stroke(), A.fillStyle = "#fff", A.strokeStyle = "#fff", A.translate(B - Q, g - Q), A.scale(Q * 2 / 24, Q * 2 / 24);
  let e = {
    brilliant: "!!",
    great: "!",
    tricky: "!?",
    inaccuracy: "?!",
    mistake: "?",
    blunder: "??"
  }[C];
  if (e) A.font = `900 ${e.length > 1 ? 10.5 : 14}px system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif`, A.textAlign = "center", A.textBaseline = "middle", A.fillText(e, 12, 12.6);else if (C === "best") A.fill(new Path2D("M12 4.4 14.3 9.3 19.6 9.9 15.6 13.4 16.8 18.6 12 15.8 7.2 18.6 8.4 13.4 4.4 9.9 9.7 9.3Z"));else if (C === "excellent") A.fill(new Path2D("M4.4 11.2h3.5v8.1H4.4z")), A.fill(new Path2D("M9.5 19.3v-7.2c1.5-.4 2.6-1.6 3.2-3.2.3-.9.6-2.2 1.1-3 .3-.5 1-.6 1.4-.1.7.8.6 2 .2 3.2-.2.6-.4 1.2-.6 1.8h4.4c.8 0 1.4.7 1.2 1.5l-.9 5.4c-.1.8-.8 1.6-1.7 1.6H9.5z"));else if (C === "good") A.lineWidth = 3, A.lineCap = "round", A.lineJoin = "round", A.beginPath(), A.moveTo(6.4, 12.6), A.lineTo(10.2, 16.3), A.lineTo(17.6, 7.7), A.stroke();else if (C === "book") A.fill(new Path2D("M12 7.1C10.4 5.8 8.2 5.2 5.3 5.2v12.5c2.9 0 5.1.6 6.7 1.9 1.6-1.3 3.8-1.9 6.7-1.9V5.2c-2.9 0-5.1.6-6.7 1.9z")), A.strokeStyle = f.color, A.lineWidth = 1.1, A.beginPath(), A.moveTo(12, 7.1), A.lineTo(12, 19.6), A.stroke();else if (C === "miss") A.lineWidth = 3, A.lineCap = "round", A.beginPath(), A.moveTo(8.2, 8.2), A.lineTo(15.8, 15.8), A.moveTo(15.8, 8.2), A.lineTo(8.2, 15.8), A.stroke();
  A.restore();
}
function rj(A) {
  let B = fp(A.fenAfter).get(A.to);
  if (!B || B.type === "p") return A.sanPt;
  let g = lj[B.type] ?? "",
    Q = /^[RDTBC]/.test(A.sanPt) ? A.sanPt.slice(1) : A.sanPt;
  return `${g}${Q}`;
}
function Fa(A) {
  return A.category === "great" ? "Lance Excelente!" : "Lance Brilhante!";
}
function Tv(A) {
  return `lance-${A.category === "great" ? "excelente" : "brilhante"}-${A.moveNumber}-${A.sanPt.replace(/[^a-zA-Z0-9]/g, "")}.png`;
}
async function renderMoveCard(A, B, g, Q) {
  let w = document.createElement("canvas");
  w.width = 1200, w.height = 630;
  let e = w.getContext("2d");
  if (!e) throw Error("Canvas indisponível neste aparelho.");
  let D = B.category !== "great",
    a = D ? "#26c2a3" : "#7fb2d9",
    c = fp(B.fenAfter),
    o = B.color,
    n = z => {
      let fA = ta.indexOf(z[0] ?? "a"),
        FA = Number(z[1] ?? "1") - 1;
      return o === "w" ? {
        x: fA,
        y: 7 - FA
      } : {
        x: 7 - fA,
        y: FA
      };
    },
    t = 30,
    s = 600,
    i = s / 8,
    h = boardThemes[g];
  e.fillStyle = "#ffffff", e.fillRect(0, 0, t + s, 630);
  for (let z = 0; z < 8; z++) for (let fA = 0; fA < 8; fA++) {
    let FA = o === "w" ? fA : 7 - fA,
      _B = o === "w" ? 7 - z : z,
      NA = `${ta[FA]}${_B + 1}`;
    if (e.fillStyle = (fA + z) % 2 === 0 ? h.light : h.dark, e.fillRect(t + fA * i, z * i, i, i), NA === B.from || NA === B.to) e.fillStyle = "rgba(246,246,105,.72)", e.fillRect(t + fA * i, z * i, i, i);
  }
  e.fillStyle = "#6b6b6b", e.font = "600 19px system-ui, sans-serif", e.textAlign = "center", e.textBaseline = "middle";
  for (let z = 0; z < 8; z++) {
    let fA = o === "w" ? 8 - z : z + 1;
    e.fillText(String(fA), t / 2, z * i + i / 2);
    let FA = o === "w" ? ta[z] : ta[7 - z];
    e.fillText(FA ?? "", t + z * i + i / 2, s + t / 2);
  }
  let F = new Map();
  for (let z of c.values()) {
    let fA = `${z.color}${z.type}`,
      FA = pieceSets[Q][fA];
    if (FA && !F.has(fA)) F.set(fA, Yn(FA));
  }
  let H = new Map();
  for (let [z, fA] of F) H.set(z, await fA);
  for (let [z, fA] of c) {
    let FA = H.get(`${fA.color}${fA.type}`);
    if (!FA) continue;
    let {
      x: _B,
      y: NA
    } = n(z);
    e.drawImage(FA, t + _B * i, NA * i, i, i);
  }
  let d = n(B.to);
  Ln(e, t + d.x * i + i - 7, d.y * i + 9, 21, B.category);
  let R = t + s,
    r = e.createLinearGradient(R, 0, 1200, 630);
  if (D) r.addColorStop(0, "#1fae9d"), r.addColorStop(1, "#0c5f66");else r.addColorStop(0, "#5c8bb0"), r.addColorStop(1, "#2e4a63");
  e.fillStyle = r, e.fillRect(R, 0, 1200 - R, 630);
  let J = R + 52,
    M = 138,
    u = 1200 - R - 104,
    y = 362,
    v = R + (1200 - R) / 2;
  e.beginPath(), e.roundRect(J, M, u, y, 22), e.fillStyle = "#0d2f3a", e.fill(), e.lineWidth = 2, e.strokeStyle = "rgba(255,255,255,.28)", e.stroke();
  let b = B.color === "w" ? A.white : A.black,
    K = B.color === "w" ? A.whiteAvatar : A.blackAvatar,
    aA = await hj(K, b),
    BA = 96,
    wA = v - BA / 2,
    O = M - BA / 2;
  if (e.save(), e.beginPath(), e.roundRect(wA, O, BA, BA, 14), e.clip(), aA) {
    let z = Math.min(aA.naturalWidth, aA.naturalHeight),
      fA = (aA.naturalWidth - z) / 2,
      FA = (aA.naturalHeight - z) / 2;
    e.drawImage(aA, fA, FA, z, z, wA, O, BA, BA);
  } else e.fillStyle = B.color === "w" ? "#ffffff" : "#2b2b2b", e.fillRect(wA, O, BA, BA), e.fillStyle = B.color === "w" ? "#0d2f3a" : "#ffffff", e.font = "900 46px system-ui, sans-serif", e.textAlign = "center", e.textBaseline = "middle", e.fillText((b.trim()[0] ?? "?").toUpperCase(), v, M + 2);
  e.restore(), e.beginPath(), e.roundRect(wA, O, BA, BA, 14), e.lineWidth = 3, e.strokeStyle = "rgba(255,255,255,.35)", e.stroke();
  let EA = 34;
  e.font = `700 ${EA}px system-ui, sans-serif`;
  while (e.measureText(b).width > u - 48 && EA > 18) EA -= 2, e.font = `700 ${EA}px system-ui, sans-serif`;
  e.fillStyle = "#ffffff", e.fillText(b, v, M + 88);
  let CB = rj(B);
  e.font = "900 62px system-ui, sans-serif";
  let pA = e.measureText(CB).width,
    yA = 33,
    IB = yA * 2 + 16 + pA,
    SB = M + 172;
  Ln(e, v - IB / 2 + yA, SB, yA, B.category), e.fillStyle = a, e.textAlign = "left", e.fillText(CB, v - IB / 2 + yA * 2 + 16, SB + 3), e.textAlign = "center", e.fillStyle = "#ffffff", e.font = "900 52px system-ui, sans-serif", e.fillText(Fa(B), v, M + 262), e.font = "800 32px system-ui, sans-serif";
  let qB = e.measureText(gC).width,
    L = 26,
    tg = L * 2 + 14 + qB,
    HB = 566;
  try {
    let z = await Yn(Fn);
    e.save(), e.beginPath(), e.arc(v - tg / 2 + L, HB, L, 0, Math.PI * 2), e.clip(), e.drawImage(z, v - tg / 2, HB - L, L * 2, L * 2), e.restore();
  } catch {}
  return e.fillStyle = "#ffffff", e.textAlign = "left", e.fillText(gC, v - tg / 2 + L * 2 + 14, HB + 1), new Promise((z, fA) => w.toBlob(FA => FA ? z(FA) : fA(Error("Falha ao gerar a imagem.")), "image/png"));
}
