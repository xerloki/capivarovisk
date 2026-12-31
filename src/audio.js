const defaultSoundPack = "default";
const requestedNeo = typeof location !== "undefined" && new URLSearchParams(location.search).get("tema")==="neo";
const defaultBuffers = new Map();
let sampleGain = null;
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
  savedSoundPack = requestedNeo ? defaultSoundPack : localStorage.getItem("revisao-sound-pack"),
  Hn = savedSoundPack === "local" || Object.prototype.hasOwnProperty.call(Tb, savedSoundPack) ? savedSoundPack : defaultSoundPack,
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
  iQ = Math.max(0, Math.min(1, A));
  localStorage.setItem("revisao-volume", String(iQ));
  for (const output of [lg, sampleGain]) {
    if (output && JB) output.gain.setTargetAtTime(iQ, JB.currentTime, 0.01);
  }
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
      // Os MP3 já vêm mixados. Só o volume é aplicado a eles.
      sampleGain = JB.createGain();
      sampleGain.gain.value = iQ;
      sampleGain.connect(JB.destination);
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
  let C = Tb[Hn] ?? Tb.classica;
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
  let g = Tb[Hn] ?? Tb.classica,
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
  const useFile = B?.preview || Hn === "local";
  const key = A === "checkmate" ? "end" : A;
  if (A === "click" && !(useFile && importedBuffers.has(key))) return;
  let g = performance.now();
  if (!B?.force && g - Vb < 45) return;
  let Q = _b();
  if (!Q) return;
  if (A !== "click") Vb = g;
  const at = Q.currentTime + 0.001;
  if (!useFile && Hn===defaultSoundPack && playBuffer(defaultBuffers.get(key), at, sampleGain)) return;
  if (useFile && playImported(key, at)) return;
  if (A === "opponent" && useFile && playImported("move", at)) return;
  if (A === "checkmate" && useFile && playImported("check", at)) return;
  const fallback = {correct:"brilliant",decline:"blunder",end:"notify",premove:"move",opponent:"move"};
  playEvent(B?.fallback ?? fallback[A] ?? A, at);
}
function soundForMove(A, opponent = false) {
  if (A.includes("#")) return "checkmate";
  if (A.includes("+")) return "check";
  if (A.startsWith("O-O")) return "castle";
  if (A.includes("=")) return "promote";
  if (A.includes("x")) return "capture";
  return opponent ? "opponent" : "move";
}
function playReviewMove(A, B, opponent = false) {
  if (aa) clearTimeout(aa), aa = null;
  playSound(soundForMove(A, opponent));
  // Não sobrepor alertas sintetizados aos lances do pacote Default.
  if (Hn !== defaultSoundPack && (B === "brilliant" || B === "blunder")) {
    let g = B;
    aa = setTimeout(() => {
      aa = null, playSound(g);
    }, 230);
  }
}

// Os efeitos importados ficam no navegador. O pacote clássico cobre lacunas.
const soundFiles = {
  start: ["game-start", "Início"], end: ["game-end", "Fim"],
  move: ["move-self", "Lance"], opponent: ["move-opponent", "Adversário"],
  drawOffer: ["drawoffer", "Oferta de empate"], tenSeconds: ["tenseconds", "Dez segundos"],
  premove: ["premove", "Pré-lance"],
  capture: ["capture", "Captura"], castle: ["castle", "Roque"],
  check: ["move-check", "Xeque"], promote: ["promote", "Promoção"],
  illegal: ["illegal", "Ilegal"], notify: ["notify", "Aviso"],
  correct: ["correct", "Acerto"], decline: ["decline", "Erro"], click: ["click", "Clique"]
};
const soundByName = new Map(Object.entries(soundFiles).map(([event,[name]])=>[name+".mp3",event]));
// Decodifica uma vez, antes da primeira revisão, sem rede e sem tocar áudio.
async function prepareDefaultSounds(){
  const Decoder = globalThis.OfflineAudioContext ?? globalThis.webkitOfflineAudioContext;
  if(!Decoder) return;
  const decoder = new Decoder(1,1,44100);
  await Promise.allSettled(Object.entries(defaultMp3).map(async ([name,base64])=>{
    const key = soundByName.get(name+".mp3");
    const bytes = Uint8Array.from(atob(base64), ch=>ch.charCodeAt(0));
    const buffer = await decoder.decodeAudioData(bytes.buffer);
    if(key && buffer.length)defaultBuffers.set(key,buffer);
  }));
}
prepareDefaultSounds().catch(()=>{}); // Em caso de codec ausente, permanece o som sintetizado.
const importedBuffers = new Map();
const originalBytes = new Map();
function soundKey(file){
  if(!file.size || file.size > 1024*1024) return;
  return soundByName.get(file.name.toLowerCase());
}
async function decodeEffects(entries){
  const decoder = new OfflineAudioContext(1,1,44100);
  let count = 0;
  for(const [event,source] of entries){
    if(!Object.prototype.hasOwnProperty.call(soundFiles,event))continue;
    try {
      const bytes = source instanceof ArrayBuffer ? source : await source.arrayBuffer();
      const buffer = await decoder.decodeAudioData(bytes.slice(0));
      if(buffer.duration<=0 || buffer.duration>5 || buffer.numberOfChannels>2)continue;
      originalBytes.set(event,bytes);
      importedBuffers.set(event,buffer);
      count++;
    } catch { /* Um arquivo inválido não impede a leitura dos demais. */ }
  }
  return count;
}
let pendingEffects;
function loadEffects(){
  if(!pendingEffects) pendingEffects=assetStore("sounds").then(saved=>saved?.size ? decodeEffects(saved) : 0).catch(()=>0);
  return pendingEffects;
}
if(Hn==="local")loadEffects();
function playImported(event,at){
  return playBuffer(importedBuffers.get(event),at,lg);
}
function playBuffer(buffer,at,output){
  if(!buffer)return false;
  const node=JB.createBufferSource();
  node.buffer=buffer;
  node.connect(output);
  node.start(at);
  return true;
}
function LocalSounds({selected,select}){
  const [message,setMessage]=DA.useState("");
  const [busy,setBusy]=DA.useState(true);
  DA.useEffect(()=>{loadEffects().then(()=>setBusy(false))},[]);
  async function importFiles(input){
    const files=Array.from(input.files);
    input.value="";
    if(!files.length)return;
    setBusy(true);
    const entries=new Map();
    for(const file of files){
      const event=soundKey(file);
      if(event)entries.set(event,file);
    }
    try{
      const count=await decodeEffects(entries);
      if(!count){
        setMessage("Nenhum efeito válido. Confira os nomes, o formato e a duração.");
        return;
      }
      select("local");
      try {
        await assetStore("sounds",originalBytes);
        setMessage(count+" de "+files.length+" arquivo(s) carregado(s).");
      } catch {
        setMessage("Sons disponíveis só nesta sessão. O navegador não conseguiu salvá-los.");
      }
    } catch {setMessage("Não foi possível decodificar o áudio neste navegador.")}
    finally {setBusy(false)}
  }
  async function clearFiles(){
    setBusy(true);
    let status="Efeitos removidos.";
    try {await assetStore("sounds",new Map())}
    catch {status="Efeitos removidos desta sessão. Não foi possível verificar o armazenamento."}
    importedBuffers.clear();
    originalBytes.clear();
    if(selected==="local")select(defaultSoundPack);
    setMessage(status);
    setBusy(false);
  }
  const buttons=[...importedBuffers.keys()].map(event=>G.jsx("button",{
    type:"button",className:"cap-sound-button",onClick:()=>playSound(event,{force:true,preview:true}),
    children:"▶ "+soundFiles[event][1]
  },event));
  return G.jsxs("details",{className:"cap-local",open:selected==="local"||!!message||undefined,children:[
    G.jsx("summary",{children:"Meus sons (MP3)"+(selected==="local"?" · ativo":"")}),
    G.jsx("p",{children:"Escolha um ou mais efeitos de até 5 segundos e 1 MB cada. Eles ficam neste navegador. O som Madeira clássica cobre os lances sem arquivo."}),
    G.jsx("input",{type:"file",multiple:true,accept:".mp3,audio/mpeg",disabled:busy,
      "aria-label":"Importar efeitos MP3",onChange:event=>importFiles(event.currentTarget)}),
    G.jsx("p",{role:"status",children:message}),
    !!buttons.length&&G.jsxs("div",{className:"cap-sound-list",children:[
      G.jsx("button",{type:"button",className:"cap-sound-button","aria-pressed":selected==="local",
        onClick:()=>select("local"),children:selected==="local"?"Meus sons ativos":"Usar meus sons"}),
      ...buttons,
      G.jsx("button",{type:"button",disabled:busy,className:"cap-sound-button",onClick:clearFiles,children:"Remover MP3"})
    ]}),
    G.jsxs("details",{children:[G.jsx("summary",{children:"Nomes de arquivo aceitos"}),
      ...Object.values(soundFiles).map(([name,label])=>G.jsx("p",{children:label+" · "+name+".mp3"},name)),
      G.jsx("p",{children:"O adversário é o lado de cima do tabuleiro. Pré-lance, oferta de empate e aviso de dez segundos estão disponíveis apenas para ouvir."})
    ]})
  ]});
}
