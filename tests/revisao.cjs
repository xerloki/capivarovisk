// Testes da página distribuída, sem dependências externas. Node.js 22 ou superior.
const {readFileSync}=require('node:fs');
const vm=require('node:vm');
const {join}=require('node:path');
const assert=require('node:assert/strict');
const {test}=require('node:test');
const {Worker}=require('node:worker_threads');
const {resolveObjectURL}=require('node:buffer');
const html=readFileSync(join(__dirname,'..','index.html'),'utf8');
const code=html.split('\n<script>\n')[1].split('\n</script>')[0];
const mount=code.indexOf('var Jn=I(wB())');
assert.ok(mount>0,'Revisar o ponto de montagem da interface');
new vm.Script(code);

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
function load(){
  const env={console,setTimeout,clearTimeout,performance,URL,AbortController,Blob,TextDecoder,TextEncoder,
    atob,btoa,Worker:WebWorker,fetch:url=>{
      assert.match(url,/^data:application\/wasm/);
      return fetch(url);
    },localStorage:{getItem:()=>null,setItem:()=>{}},navigator:{hardwareConcurrency:2}};
  env.self=env;
  vm.runInNewContext(code.slice(0,mount)+`globalThis.api={
    openingData,preferEvaluation,equivalentMove,decisionAccuracy,readUciLine,lossCategory,classifyMove,tournamentSet,rankCriticalPositions,
    samples:()=>[Fv(JSON.parse(Fp).games).length,Hv(Hp).length],
    parse:parseGame,book:localOpening,demo:ep,review:analyzeGame,engine:getEngine,Pool:EnginePool,privacyLabel,
    repetitionDraw,spentSeconds,format:formatControl,board:ChessBoard,reviewPage:ReviewPage,
    hooks:h=>{tA=h;mg=h},usePool:p=>enginePromise=Promise.resolve(p)
  };})();`,env);
  return env.api;
}
const app=load();
test('Stockfish real • cancelar, recomeçar e concluir', {timeout:30000},async t=>{
  const engine=await app.engine();
  t.after(()=>engine.terminate());
  const first=new AbortController();
  const pending=app.review('1. e4 e5 2. Nf3 Nc6 3. Bb5 a6 4. Ba4 Nf6 *',{
    signal:first.signal,mode:'fast',onProgress:()=>first.abort()
  });
  await assert.rejects(pending,{name:'AbortError'});
  assert.equal(engine.queue.length,0);
  const game=await app.review('1. e4 a6 *',{
    signal:new AbortController().signal,mode:'fast',onProgress:()=>{}
  });
  assert.equal(game.openingName,'Defesa São Jorge');
  assert.equal(game.moves.length,2);
  assert.ok(game.evals.every(e=>e.depth>0 && e.lines.length));
  assert.ok([...engine.cache.values()].every(c=>game.evals.some(e=>e.fen===c.fen)));
});
test('Aberturas • sem antecipar uma variante e com transposições',()=>{
  const cases=[
    ['1. e4','B00','Abertura do Peão do Rei'],
    ['1. e4 a6 2. d4 b5','B00','Defesa São Jorge'],
    ['1. d4 d5 2. c4','D06','Gambito da Dama'],
    ['1. e4 c5 2. Nf3 d6','B50','Defesa Siciliana'],
    ['1. e4 c5 2. Nf3 d6 3. d4 cxd4 4. Nxd4 Nf6 5. Nc3 a6','B90','Siciliana Najdorf'],
    ['1. e4 c6 2. d4 d5','B12','Defesa Caro-Kann'],
    ['1. e4 e5 2. Bc4 Nc6 3. Nf3 Bc5','C50','Abertura Italiana'],
    ['1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5','C50','Abertura Italiana']
  ];
  for(const [pgn,eco,name] of cases){
    const book=app.book(app.parse(pgn+' *'));
    assert.equal(book.eco,eco,pgn);
    assert.equal(book.name,name,pgn);
  }
});
test('Relógios • ignorar variante, conservar lacunas e somar incremento',()=>{
  const game=app.parse('[TimeControl "180+2"]\n\n1. e4 {[%clk 0:03:00]} e5 (1... c5 {[%clk 0:02:30]}) 2. Nf3 {[%clk 0:02:59]} d6 {[%clk 0:02:57.5]} *');
  assert.deepEqual([...game.clocks],[180,null,179,177.5]);
  assert.equal(app.spentSeconds(game.headers.TimeControl,180,179),3);
  assert.equal(app.spentSeconds('180+2',null,177.5),null);
  assert.equal(app.spentSeconds('180',180,179),1);
  assert.equal(app.format('90+2'),'1 min 30 s + 2 s');
});
test('PGN • notação de entrada e saída',()=>{
  assert.equal(app.parse('1. e4 e5 2. Nf3 *').moves[2].uci,'g1f3');
  assert.throws(()=>app.parse('1. e4 e5 2. Cf3 *'),/Nf3 para Cf3/);
});
test('Empate por repetição • respeitar o desfecho do PGN',async()=>{
  const repeated='1. Nf3 Nf6 2. Ng1 Ng8 3. Nf3 Nf6 4. Ng1 Ng8 ';
  assert.equal(app.repetitionDraw(app.parse(repeated+'*')),null);
  assert.equal(app.repetitionDraw(app.parse(repeated+'5. e4 *')),null);
  const a=load();
  a.usePool({info:{label:'Teste'},persistCache(){},cancel(){},async analyze(fen){
    return {fen,depth:8,source:'engine',lines:[{cp:15,mate:null,pv:[]}]};
  }});
  const result=await a.review(repeated+'1/2-1/2',{mode:'fast',signal:new AbortController().signal,onProgress:()=>{}});
  assert.equal(result.evals.at(-1).lines[0].terminal,'draw');
  assert.match(result.moves.at(-1).comment,/terceira/);
  assert.equal(result.moves.at(-1).epAfter,0.5);
  assert.ok(result.moves.slice(0,-1).every(m=>!m.evalAfter.terminal));
});
test('Privacidade • bases e reforço em nuvem são independentes',()=>{
  for(const usePublicBases of [true,false])for(const useCloudEval of [true,false]){
    const label=app.privacyLabel({useCloudEval,usePublicBases});
    assert.equal(label.includes('Análise local'),!useCloudEval&&!usePublicBases);
    assert.equal(label.includes('meio-jogo'),useCloudEval);
  }
});
function walk(tree){
  if(Array.isArray(tree))return tree.flatMap(walk);
  return tree?.props?[tree,...walk(tree.props.children)]:[tree];
}
function fixture(){
  const a=load(),state=[];
  let next;
  a.hooks({useEffect(){},useRef:current=>({current}),useMemo:f=>f(),useCallback:f=>f,
    useState(initial){
      const i=next++;
      if(!(i in state))state[i]=initial;
      return [state[i],value=>{state[i]=typeof value==='function'?value(state[i]):value}];
    }});
  return {a,render(component,props){next=0;return walk(component(props))}};
}
test('Promoção • escolher cada peça, inclusive nas pretas',()=>{
  for(const [piece,label] of Object.entries({q:'dama',r:'torre',b:'bispo',n:'cavalo'})){
    for(const white of [true,false]){
      const {a,render}=fixture();
      let played;
      const props={fen:white?'7k/P7/8/8/8/8/8/4K3 w - - 0 1':'7k/8/8/8/8/8/p7/4K3 b - - 0 1',interactive:true,onMove:u=>played=u};
      const click=label=>render(a.board,props).find(x=>x?.props?.['aria-label']===label).props.onClick();
      click(white?'Casa a7':'Casa a2');
      click(white?'Casa a8':'Casa a1');
      assert.equal(played,undefined);
      click('Promover a '+label);
      assert.equal(played,(white?'a7a8':'a2a1')+piece);
    }
  }
});
test('Treino • esconder a resposta e permitir revelá-la',()=>{
  const {a,render}=fixture(),review=a.demo();
  assert.equal(review.moves[18].category,'brilliant');
  const move=review.moves.find(m=>m.category==='mistake');
  const view=()=>render(a.reviewPage,{review,initialPly:move.ply,guided:true});
  const button=label=>view().find(x=>x?.type==='button' && walk(x).includes(label));
  button(' Tentar de novo: ache o lance da máquina').props.onClick();
  assert.equal(view().find(x=>x?.type===a.board).props.fen,move.fenBefore);
  const text=()=>view().filter(x=>typeof x==='string').join(' ');
  assert.ok(!text().includes(move.bestSanPt));
  assert.doesNotMatch(text(),/Pontos esperados|Lance da máquina:/);
  button('Mostrar o lance da máquina').props.onClick();
  assert.ok(text().includes(move.bestSanPt));
});
test('Base offline • cobre todos os códigos ECO sem nomes antecipados',()=>{
  const records=Object.values(app.openingData.positions).filter(Boolean);
  assert.equal(app.openingData.lines,3865);
  assert.equal(new Set(records.map(pair=>pair[0])).size,500);
  assert.equal(Object.keys(app.openingData.positions).length,7982);
  assert.match(app.book(app.parse('1. e4 c6 2. d4 d5 3. e5 Bf5 *')).variation,/Caro-Kann/);
  assert.ok(app.samples().every(count=>count>0));
});
test('Alternativas • equivalência limitada a 10 centipeões em profundidades próximas',()=>{
  const first={depth:15,pv:['e2e4'],cp:34,mate:null};
  const candidate={depth:14,pv:['d2d4'],cp:24,mate:null};
  const accepts=overrides=>app.equivalentMove([first,{...candidate,...overrides}],'d2d4');
  assert.ok(accepts({}));
  assert.ok(!accepts({cp:23}));
  assert.ok(!accepts({depth:12}));
  assert.ok(!accepts({mate:-2,cp:null}));
});
test('Reanálise • preserva resultados profundos e detecta troca de primeira escolha',()=>{
  const score=(depth,cp,uci)=>({depth,lines:[{depth,cp,pv:[uci],mate:null}]});
  const before=score(14,31,'d2d4');
  assert.equal(app.preferEvaluation(before,score(12,45,'e2e4')),before);
  const updated=app.preferEvaluation(before,score(17,-95,'e2e4'));
  assert.ok(updated.refinement.changed && updated.refinement.volatile);
  assert.equal(updated.refinement.from,14);
});
test('Classificação • evita premiar um sacrifício instável',()=>{
  const move={loss:0,epBest:.78,epAfter:.78,epSecond:.56,rating:1500,ply:12,
    piece:'n',gross:3,see:-2,legalCount:26,isEngineBest:true};
  assert.equal(app.classifyMove({...move,consistent:true}).category,'brilliant');
  assert.equal(app.classifyMove({...move,consistent:false}).category,'best');
  assert.equal(app.classifyMove({...move,loss:.23,isBook:true,isEngineBest:false}).category,'blunder');
});
test('Limites e precisão • lances forçados não aumentam a média',()=>{
  assert.equal(app.decisionAccuracy([{forced:true,accuracy:100},{forced:false,accuracy:66}]),66);
  assert.deepEqual([.03,.05,.10,.20,.21].map(app.lossCategory),['excellent','good','inaccuracy','mistake','blunder']);
  assert.equal(app.readUciLine('info depth 15 multipv 1 score cp 94 pv d7d5',false).cp,-94);
});
test('Tabuleiro • arraste legal e ilegal nas duas orientações',()=>{
  const pieces=Object.values(app.tournamentSet());
  assert.equal(new Set(pieces).size,12);
  for(const orientation of ['w','b']){
    const {a,render}=fixture();
    const played=[];
    const props={fen:a.parse('1. e4 *').startFen,orientation,interactive:true,onMove:uci=>played.push(uci)};
    const nodes=render(a.board,props), board=nodes[0].props;
    const source=nodes.find(el=>el?.props?.['data-square']==='e2').props;
    const currentTarget={closest:()=>({getBoundingClientRect:()=>({width:800,height:800,left:0,top:0})})};
    const pointer=(x,y)=>({button:0,pointerId:1,currentTarget,clientX:orientation==='w'?x:800-x,clientY:orientation==='w'?y:800-y});
    for(const row of [250,450]){
      source.onPointerDown(pointer(450,650));
      board.onPointerMove(pointer(450,row));
      board.onPointerUp(pointer(450,row));
    }
    assert.deepEqual(played,['e2e4']);
  }
});
