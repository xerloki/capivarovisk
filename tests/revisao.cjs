// Testes da página distribuída, sem dependências externas. Node.js 22 ou superior.
const assert=require("node:assert/strict");
const {test}=require("node:test");
const {load}=require("../tools/node-engine.cjs");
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
test('Alternativas • equivalência limitada a 10 centipeões em mesma profundidade',()=>{
  const first={depth:15,pv:['e2e4'],cp:34,mate:null};
  const candidate={depth:15,pv:['d2d4'],cp:24,mate:null};
  const accepts=overrides=>app.equivalentMove([first,{...candidate,...overrides}],'d2d4');
  assert.ok(accepts({}));
  assert.ok(!accepts({cp:23}));
  assert.ok(!accepts({depth:14}));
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

test('Preferências • Neo e Default na primeira visita e respeito a escolhas salvas',()=>{
  const prefs=(pieceSet,pieceThemeVersion)=>load({
    'revisao-settings':JSON.stringify({pieceSet,pieceThemeVersion})
  }).settings();
  assert.equal(app.settings().pieceSet,'neo');
  assert.equal(app.sound(),'default');
  assert.equal(prefs('cburnett').pieceSet,'cburnett');
  assert.equal(prefs('merida',14).pieceSet,'merida');
  const migrated=prefs('torneio',14);
  assert.equal(migrated.pieceSet,'neo');
  assert.equal(prefs('torneio',migrated.pieceThemeVersion).pieceSet,'torneio');
});

test('Preferências • restaurar só as peças e o som, mantendo volume e mudo',()=>{
  const storage={'revisao-sound-pack':'seca','revisao-muted':'1','revisao-volume':'0.25'};
  const api=load(storage);
  assert.equal(api.sound(),'seca');
  api.setHooks({useState:value=>[value,()=>{}]});
  let settings={...api.settings(),pieceSet:'merida',boardTheme:'blue',defaultRating:1900};
  const before={...settings};
  const view=api.settingsView({settings,setSettings:value=>{settings=value}});
  const button=view.props.children.find(item=>item.props.children==='Restaurar peças e sons da 1.1');
  button.props.onClick();
  assert.deepEqual({...settings},{...before,pieceSet:'cburnett'});
  assert.equal(api.sound(),'classica');
  assert.deepEqual(storage,{'revisao-sound-pack':'classica','revisao-muted':'1','revisao-volume':'0.25'});
});

test('Sons locais • nomes, limites e prioridade dos lances especiais',()=>{
  const key=(name,size=5000)=>app.soundKey({name,size});
  assert.equal(key('MOVE-SELF.mp3'),'move');
  assert.equal(key('move-opponent.mp3'),'opponent');
  assert.equal(key('move-check.mp3'),'check');
  assert.equal(key('capture.mp3',0),undefined);
  assert.equal(key('capture.mp3',1048577),undefined);
  assert.equal(key('lance.mp3'),undefined);
  assert.equal(app.soundForMove('e4',false),'move');
  assert.equal(app.soundForMove('Nf6',true),'opponent');
  assert.equal(app.soundForMove('O-O',true),'castle');
  assert.equal(app.soundForMove('Rxa5',true),'capture');
  assert.equal(app.soundForMove('Rxa5+',true),'check');
  assert.equal(app.soundForMove('e8=Q',true),'promote');
  assert.equal(app.soundForMove('Qxe4#',true),'checkmate');
});

test('Peças locais • exigir 12 PNG distintos antes de trocar o conjunto',()=>{
  const files='wk wq wr wb wn wp bk bq br bb bn bp'.split(' ').map(name=>({name:name+'.PNG',size:2000}));
  assert.equal(app.matchPieceFiles(files).size,12);
  assert.throws(()=>app.matchPieceFiles(files.slice(1)),/wk.png/);
  assert.throws(()=>app.matchPieceFiles([...files,files[0]]),/apenas um conjunto/);
  assert.throws(()=>app.matchPieceFiles([{name:'wk.png',size:1048577}]),/tamanho/);
});

test('Neo e Default • 12 peças PNG, 12 MP3 e seleção pelo link',()=>{
  assert.equal(Object.keys(app.neoPieces).length,12);
  for(const side of ['w','b'])for(const type of 'kqrbnp'){
    const src=app.neoPieces[side+type];
    assert.match(src,/^data:image\/png;base64,/);
    const png=Buffer.from(src.split(',')[1],'base64');
    assert.equal(png.readUInt32BE(16),150);
    assert.equal(png.readUInt32BE(20),150);
  }
  const events=Object.keys(app.defaultMp3).map(name=>app.soundKey({name:name+'.mp3',size:3000}));
  assert.deepEqual(events.sort(),['start','end','move','opponent','capture','check','castle','promote','illegal','drawOffer','premove','tenSeconds'].sort());
  assert.notEqual(app.defaultMp3['move-self'],app.defaultMp3['move-opponent']);
  const storage={'revisao-settings':JSON.stringify({pieceSet:'merida',boardTheme:'blue'}),'revisao-sound-pack':'seca'};
  const api=load(storage,'?tema=neo');
  assert.equal(api.settings().pieceSet,'neo');
  assert.equal(api.settings().boardTheme,'blue');
  assert.equal(api.sound(),'default');
  assert.equal(load(storage).sound(),'seca');
});

test('Navegação • voltar do resumo não restaura uma análise encerrada',()=>{
  const stack=[];
  app.rememberScreen(stack,'home','analyzing');
  app.rememberScreen(stack,'analyzing','summary');
  assert.deepEqual(stack,['home']);
  app.rememberScreen(stack,'summary','review');
  app.rememberScreen(stack,'review','settings');
  assert.deepEqual(stack,['home','summary','review']);
  assert.equal(stack.pop(),'review');
  assert.equal(stack.pop(),'summary');
  assert.equal(stack.pop(),'home');
  app.rememberScreen(stack,'home','analyzing');
  app.rememberScreen(stack,'analyzing','history');
  assert.deepEqual(stack,['home']);
  app.rememberScreen(stack,'history','home');
  assert.deepEqual(stack,[]);
});

test('MultiPV • usa alternativas da mesma raiz, não a avaliação do sucessor',()=>{
  const line=(cp,uci,depth=16)=>({cp,mate:null,pv:[uci],depth});
  const root={lines:[line(60,'e2e4'),line(30,'d2d4')]};
  const after={lines:[line(150,'d7d5',10)]};
  const move={uci:'d2d4'};
  const a=app.rootComparison(root,after,move);
  assert.equal(a.method,'multipv');
  assert.equal(a.played.cp,30);
  const b=app.rootComparison({lines:[root.lines[0]]},after,move);
  assert.equal(b.confirmed,false);
  assert.equal(b.method,'successor');
  const c=app.rootComparison({lines:[root.lines[0]],comparison:{lines:[line(70,'e2e4',17),line(10,'d2d4',17)]}},after,move);
  assert.equal(c.method,'paired');
  assert.equal(c.played.cp,10);
  const d=app.rootComparison({lines:[root.lines[0]],comparison:{lines:[line(70,'e2e4',17),line(10,'d2d4',16)]}},after,move);
  assert.equal(d.confirmed,false);
  const reversed=app.rootComparison({lines:[root.lines[0]],comparison:{lines:[line(80,'d2d4',17),line(20,'e2e4',17)]}},after,move);
  assert.equal(reversed.method,'paired-reversed');
  assert.equal(reversed.confirmed,false);
  assert.equal(reversed.played.cp,80);
  assert.ok(app.verificationPriority({...move,color:"w"},root,after,1500)>0);
});
test('Classificação • zero estimado sem evidência não vira Melhor',()=>{
  const args={loss:0,epBest:.60,epAfter:.64,epSecond:.58,rating:1500,ply:12,
    piece:'n',gross:0,see:0,legalCount:26,isEngineBest:false,confirmed:false,consistent:false};
  assert.equal(app.classifyMove(args).category,'excellent');
  assert.equal(app.classifyMove({...args,equivalent:true,confirmed:true}).category,'best');
});
test('SEE • captura cravada é ilegal; promoção e troca com recaptura são contabilizadas',()=>{
  // Bispo em e7 cravado na coluna e pelo ataque da torre branca.
  const pin=app.legalExchange('4k3/4b3/8/8/8/8/3N4/4R1K1 w - - 0 1','d2f3');
  // Jogada em f6 realmente atacada pelo bispo em e7, mas que não pode capturar.
  const pinned=app.legalExchange('4k3/4b3/8/3N4/8/8/8/4R1K1 w - - 0 1','d5f6');
  assert.equal(pin.net,0);
  assert.equal(pinned.net,0);
  assert.equal(pinned.offered,0);
  const loose=app.legalExchange('4k3/4b3/8/3N4/8/8/8/6K1 w - - 0 1','d5f6');
  assert.equal(loose.net,-3);
  assert.equal(loose.offered,3);
  assert.equal(app.legalExchange('7k/P7/8/8/8/8/8/4K3 w - - 0 1','a7a8q').net,8);
  assert.equal(app.legalExchange('4k3/8/2p5/3p4/4P3/8/8/4K3 w - - 0 1','e4d5').net,0);
});
test('Pontos esperados • simetria entre cores e precisão monotônica',()=>{
  for(const rating of [800,1500,2200,2800])for(const cp of [-700,-100,0,100,700]){
    assert.ok(Math.abs(app.expectedPoints(cp,null,rating)+app.expectedPoints(-cp,null,rating)-1)<1e-9);
  }
  assert.equal(app.accuracyByLoss(0),100);
  assert.ok(app.accuracyByLoss(.03)>app.accuracyByLoss(.1));
  assert.ok(app.accuracyByLoss(.1)>app.accuracyByLoss(.2));
});
test('Stockfish real • searchmoves separa cache e confirma duas alternativas', {timeout:30000},async t=>{
  const engine=await load().Pool.create(1);
  t.after(()=>engine.terminate());
  const fen=app.parse('1. e4 *').startFen;
  const signal=new AbortController().signal;
  const first=await engine.analyze(fen,0,2,signal,{nodes:18000,searchMoves:['e2e4','a2a3']});
  assert.equal(first.lines.length,2);
  assert.equal(first.lines[0].depth,first.lines[1].depth);
  assert.deepEqual([...first.lines.map(l=>l.pv[0])].sort(),['a2a3','e2e4']);
  const next=await engine.analyze(fen,0,2,signal,{nodes:18000,searchMoves:['d2d4','h2h3']});
  assert.deepEqual([...next.lines.map(l=>l.pv[0])].sort(),['d2d4','h2h3']);
  assert.equal(engine.cache.size,2);
});

test('Revisão compacta • ações uniformes e detalhes técnicos recolhidos',()=>{
  const {a,render}=fixture(),review=a.demo();
  const move=review.moves.find(m=>m.category==='mistake');
  move.comparison={...move.comparison,confirmed:false,method:'unconfirmed'};
  const nodes=render(a.reviewPage,{review,initialPly:move.ply,guided:true});
  const actions=nodes.filter(x=>x?.type==='button'&&x.props.className==='cap-review-action');
  assert.equal(actions.length,2);
  assert.equal(actions[0].props.children,'Resumo');
  assert.equal(actions[1].props.children,'Nova partida');
  assert.equal(actions[1].props['aria-label'],'Analisar outra partida');
  const details=nodes.find(x=>x?.type==='details'&&x.props.className.includes('cap-review-details'));
  assert.ok(details);
  assert.ok(!details.props.open);
  assert.equal(walk(details).filter(x=>x?.type==='summary').length,1);
  assert.ok(walk(details).includes('Detalhes da avaliação'));
  const privateText=walk(details).filter(x=>typeof x==='string').join(' ');
  assert.match(privateText,/Pontos esperados/);
  assert.match(privateText,/Faixas de perda/);
  assert.ok(nodes.includes('Classificação provisória'));
  const toggles=nodes.filter(x=>x?.type==='input'&&x.props['aria-label']?.startsWith('Mostrar seta'));
  assert.equal(toggles.length,2);
});
