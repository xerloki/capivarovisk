// Executa o mesmo Stockfish WASM da página publicada em Node.js.
const {readFileSync}=require('node:fs');
const vm=require('node:vm');
const {join}=require('node:path');
const assert=require('node:assert/strict');
const {Worker}=require('node:worker_threads');
const {resolveObjectURL}=require('node:buffer');
// Transfere os blobs do navegador a uma thread local e executa o Stockfish original.
class WebWorker {
  constructor(url){
    const [js,hash]=url.split('#');
    this.thread=new Worker(`
      const {parentPort,workerData}=require('node:worker_threads');
      const vm=require('node:vm');
      const location={hash:'#'+encodeURIComponent(URL.createObjectURL(workerData.wasm))};
      const worker={location,WorkerGlobalScope:true,onmessage:null,
        postMessage:data=>parentPort.postMessage(data),console,URL,performance,
        setTimeout,clearTimeout,TextDecoder,TextEncoder,fetch,ReadableStream,Headers,Response,WebAssembly};
      worker.self=worker;
      workerData.js.text().then(source=>{
        vm.runInNewContext(source,worker);
        parentPort.on('message',data=>worker.onmessage({data}));
      });
    `,{eval:true,workerData:{js:resolveObjectURL(js),wasm:resolveObjectURL(decodeURIComponent(hash))}});
    this.thread.on('message',data=>this.onmessage({data}));
    this.thread.on('error',err=>{console.error(err);this.onerror(err)});
  }
  postMessage(value){this.thread.postMessage(value)}
  terminate(){this.thread.terminate()}
}
function load(storage = {},search = "",file = join(__dirname,"..","index.html")){
  const html=readFileSync(file,"utf8");
  const code=html.split("\n<script>\n")[1].split("\n</script>")[0];
  const mount=code.indexOf("var Jn=I(wB())");
  assert.ok(mount>0,"Ponto de montagem da interface");
  new vm.Script(code);
  const env={location:{search},URLSearchParams,console,setTimeout,clearTimeout,performance,URL,AbortController,Blob,TextDecoder,TextEncoder,
    atob,btoa,Worker:WebWorker,fetch:url=>{
      assert.match(url,/^data:application\/wasm/);
      return fetch(url);
    },localStorage:{getItem:key=>storage[key]??null,setItem:(key,value)=>{storage[key]=value}},navigator:{hardwareConcurrency:2}};
  env.self=env;
  vm.runInNewContext(code.slice(0,mount)+`globalThis.api={
    rememberScreen,importPerspective,evalBar:EvalBar,matchPieceFiles,soundKey,soundForMove,chessnutPieces,settings:uj,sound:Ob,settingsView:SettingsView,setHooks:hooks=>{DA=hooks},
    openingData,preferEvaluation,equivalentMove,decisionAccuracy,readUciLine,lossCategory,classifyMove,rankCriticalPositions,
    expectedPoints,accuracyByLoss,buildReview,moveMotifs,terminalEvaluation,brilliancePolicy,brillianceEvidence,mateOfferProof,REVIEW_METHODOLOGY,
    historyGameKey,historySignature,historyRecord,readHistoryReview,normalizeHistoryProfile,historyReusable,
    historyPlayerStats,historyPlayerSide,prepareHistoryBackup,historyLegacyRows,
    rootComparison:typeof rootComparison==="function"?rootComparison:null,
    rankVerificationMoves:typeof rankVerificationMoves==="function"?rankVerificationMoves:null,
    verificationPriority:typeof verificationPriority==="function"?verificationPriority:null,
    legalExchange:typeof legalExchange==="function"?legalExchange:null,
    samples:()=>[Fv(JSON.parse(Fp).games).length,Hv(Hp).length],
    parse:parseGame,book:localOpening,demo:ep,review:analyzeGame,engine:getEngine,Pool:EnginePool,privacyLabel,
    repetitionDraw,spentSeconds,format:formatControl,board:ChessBoard,reviewPage:ReviewPage,
    hooks:h=>{tA=h;mg=h},usePool:p=>enginePromise=Promise.resolve(p)
  };})();`,env);
  return env.api;
}

module.exports={load};
