var Tb = {
    torneio:{baseFreq:264,decay:0.085,bright:3200,gain:0.82},
    classica: {
      baseFreq: 215,
      decay: 0.11,
      bright: 2700,
      gain: 1
    },
    seca: {
      baseFreq: 168,
      decay: 0.075,
      bright: 1650,
      gain: 1.05
    }
  },
  Hn = ["seca","classica","torneio"].find(key=>key===localStorage.getItem("revisao-sound-pack")) || "torneio",
  Xv = localStorage.getItem("revisao-muted") === "1",
  iQ = Number(localStorage.getItem("revisao-volume") ?? "0.9");
if (!Number.isFinite(iQ)) iQ = 0.9;
iQ = Math.max(0, Math.min(1, iQ));
function sn() {
  return Xv;
}
function dn(A) {
  Xv = A, localStorage.setItem("revisao-muted", A ? "1" : "0");
}
function zb() {
  return iQ;
}
function Wb(A) {
  if (iQ = Math.max(0, Math.min(1, A)), localStorage.setItem("revisao-volume", String(iQ)), lg && JB) lg.gain.setTargetAtTime(iQ, JB.currentTime, 0.01);
}
function Ob() {
  return Hn;
}
function qb(A) {
  Hn = A, localStorage.setItem("revisao-sound-pack", A);
}
var JB = null,
  lg = null,
  KC = null,
  Vb = 0,
  aa = null;
function _b() {
  try {
    if (!JB) {
      let A = window.AudioContext ?? window.webkitAudioContext;
      if (!A) return null;
      JB = new A();
      let B = JB.createDynamicsCompressor();
      B.threshold.value = -18, B.knee.value = 18, B.ratio.value = 8, B.attack.value = 0.001, B.release.value = 0.09, lg = JB.createGain(), lg.gain.value = iQ, lg.connect(B).connect(JB.destination);
      let g = Math.floor(JB.sampleRate * 0.5);
      KC = JB.createBuffer(1, g, JB.sampleRate);
      let Q = KC.getChannelData(0);
      for (let C = 0; C < g; C++) Q[C] = Math.random() * 2 - 1;
    }
    if (JB.state === "suspended") JB.resume();
    return JB;
  } catch {
    return null;
  }
}
function xv() {
  let A = _b();
  if (!A || !KC || !lg) return;
  try {
    let B = A.createBufferSource();
    B.buffer = KC;
    let g = A.createGain();
    g.gain.value = 0, B.connect(g).connect(lg), B.start(), B.stop(A.currentTime + 0.01);
  } catch {}
}
function yB(A, B) {
  let g = JB;
  if (!g || !lg || !KC) return;
  let Q = B.vary ?? !0,
    C = B.freq * (Q ? 0.97 + Math.random() * 0.06 : 1),
    f = B.gain * (Q ? 0.93 + Math.random() * 0.14 : 1),
    w = g.createBiquadFilter();
  w.type = "lowpass", w.frequency.value = B.bright, w.Q.value = 0.4, w.connect(lg);
  let e = [[1, 1, 1], [2.74, 0.42, 0.55], [5.43, 0.16, 0.3], [8.91, 0.05, 0.16]];
  for (let [s, i, h] of e) {
    let F = g.createOscillator();
    F.type = "sine";
    let H = C * s;
    F.frequency.setValueAtTime(H * 1.1, A), F.frequency.exponentialRampToValueAtTime(H, A + 0.022);
    let d = g.createGain(),
      R = f * i * 0.55;
    d.gain.setValueAtTime(0.0001, A), d.gain.linearRampToValueAtTime(R, A + 0.0015), d.gain.exponentialRampToValueAtTime(0.0001, A + B.decay * h), F.connect(d).connect(w), F.start(A), F.stop(A + B.decay * h + 0.02);
  }
  let D = g.createBufferSource();
  D.buffer = KC;
  let a = g.createBiquadFilter();
  a.type = "bandpass", a.frequency.value = B.bright * 0.85, a.Q.value = 0.8;
  let c = g.createGain();
  c.gain.setValueAtTime(0.0001, A), c.gain.linearRampToValueAtTime(f * 0.32, A + 0.001), c.gain.exponentialRampToValueAtTime(0.0001, A + 0.02), D.connect(a).connect(c).connect(lg), D.start(A, Math.random() * 0.3), D.stop(A + 0.04);
  let o = g.createBufferSource();
  o.buffer = KC;
  let n = g.createBiquadFilter();
  n.type = "lowpass", n.frequency.value = 340;
  let t = g.createGain();
  t.gain.setValueAtTime(0.0001, A), t.gain.linearRampToValueAtTime(f * 0.4, A + 0.002), t.gain.exponentialRampToValueAtTime(0.0001, A + Math.min(0.07, B.decay)), o.connect(n).connect(t).connect(lg), o.start(A, Math.random() * 0.3), o.stop(A + 0.09);
}
function hB(A, B, g, Q = 0.2) {
  let C = Tb[Hn];
  yB(A, {
    freq: B,
    gain: g,
    decay: Q,
    bright: Math.max(C.bright, 3400),
    vary: !1
  });
}
function tournamentTap(event,at){
  // Dois impactos de madeira com ataque e ressonância diferentes.
  const hit=(delay,freq,gain,decay,bright)=>yB(at+delay,{freq,gain,decay,bright});
  if(event==="castle"){
    hit(0,246,.70,.085,2900);hit(.084,208,.72,.088,2500);
  }else if(event==="capture"){
    hit(0,365,.53,.044,4100);hit(.023,181,1.02,.115,2270);
  }else if(event==="move"){
    hit(0,261,.75,.085,3090);hit(.009,158,.25,.058,1700);
  }else if(event==="check"){
    hit(0,238,.64,.089,2740);hit(.043,825,.35,.17,4050);
  }else if(event==="promote"){
    hit(0,251,.74,.08,2910);hit(.055,482,.38,.103,3600);
  }else if(event==="checkmate"){
    hit(0,203,.87,.12,2610);hit(.091,154,.8,.18,1770);
  }else return false;
  return true;
}
function playEvent(A, B) {
  if(Hn==="torneio"&&tournamentTap(A,B))return;
  let g = Tb[Hn],
    Q = {
      freq: g.baseFreq,
      decay: g.decay,
      bright: g.bright
    };
  switch (A) {
    case "move":
      yB(B, {
        ...Q,
        gain: 0.9 * g.gain
      });
      break;
    case "capture":
      yB(B, {
        freq: g.baseFreq * 1.18,
        decay: g.decay * 1.25,
        bright: g.bright * 1.2,
        gain: 1.25 * g.gain
      }), yB(B + 0.012, {
        freq: g.baseFreq * 0.82,
        decay: g.decay * 0.8,
        bright: g.bright * 0.8,
        gain: 0.45 * g.gain
      });
      break;
    case "castle":
      yB(B, {
        ...Q,
        gain: 0.85 * g.gain
      }), yB(B + 0.095, {
        freq: g.baseFreq * 1.12,
        decay: g.decay,
        bright: g.bright,
        gain: 0.8 * g.gain
      });
      break;
    case "check":
      yB(B, {
        ...Q,
        gain: 0.55 * g.gain
      }), hB(B + 0.01, 740, 0.5, 0.24);
      break;
    case "promote":
      yB(B, {
        ...Q,
        gain: 0.8 * g.gain
      }), hB(B + 0.07, 880, 0.38, 0.22);
      break;
    case "checkmate":
      yB(B, {
        freq: g.baseFreq * 0.9,
        decay: g.decay * 1.5,
        bright: g.bright,
        gain: 1.15 * g.gain
      }), hB(B + 0.11, 587, 0.42, 0.3), hB(B + 0.24, 440, 0.42, 0.38);
      break;
    case "start":
    case "notify":
      yB(B, {
        freq: g.baseFreq * 1.05,
        decay: g.decay,
        bright: g.bright,
        gain: 0.7 * g.gain
      }), yB(B + 0.1, {
        freq: g.baseFreq * 1.3,
        decay: g.decay,
        bright: g.bright,
        gain: 0.7 * g.gain
      });
      break;
    case "victory":
      hB(B, 523, 0.4, 0.24), hB(B + 0.11, 659, 0.4, 0.24), hB(B + 0.22, 784, 0.46, 0.4);
      break;
    case "defeat":
      hB(B, 440, 0.4, 0.26), hB(B + 0.13, 349, 0.4, 0.26), hB(B + 0.26, 294, 0.42, 0.42);
      break;
    case "draw":
      hB(B, 494, 0.4, 0.26), hB(B + 0.14, 494, 0.4, 0.34);
      break;
    case "brilliant":
      hB(B, 784, 0.3, 0.18), hB(B + 0.07, 988, 0.3, 0.18), hB(B + 0.14, 1319, 0.34, 0.3);
      break;
    case "blunder":
      yB(B, {
        freq: g.baseFreq * 0.85,
        decay: g.decay * 1.2,
        bright: g.bright * 0.7,
        gain: 0.8 * g.gain
      }), yB(B + 0.13, {
        freq: g.baseFreq * 0.68,
        decay: g.decay * 1.4,
        bright: g.bright * 0.6,
        gain: 0.8 * g.gain
      });
      break;
    case "illegal":
      yB(B, {
        freq: g.baseFreq * 0.75,
        decay: g.decay * 0.6,
        bright: g.bright * 0.55,
        gain: 0.55 * g.gain
      });
      break;
  }
}
function playSound(A, B) {
  if (Xv && !B?.force) return;
  let g = performance.now();
  if (!B?.force && g - Vb < 45) return;
  let Q = _b();
  if (!Q) return;
  Vb = g, playEvent(A, Q.currentTime + 0.001);
}
function soundForMove(A) {
  if (A.includes("#")) return "checkmate";
  if (A.includes("+")) return "check";
  if (A.startsWith("O-O")) return "castle";
  if (A.includes("=")) return "promote";
  if (A.includes("x")) return "capture";
  return "move";
}
function playReviewMove(A, B) {
  if (aa) clearTimeout(aa), aa = null;
  if (playSound(soundForMove(A)), B === "brilliant" || B === "blunder") {
    let g = B;
    aa = setTimeout(() => {
      aa = null, playSound(g);
    }, 230);
  }
}
