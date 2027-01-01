// Benchmark reproduzível da perda de pontos (não das categorias táticas especiais).
// Node >=22. Sem chamadas externas; o motor é o Stockfish WASM distribuído.
const {load}=require('./node-engine.cjs');
const {readFileSync,writeFileSync}=require('node:fs');
const {createHash}=require('node:crypto');
const {performance}=require('node:perf_hooks');
const path=require('node:path');
const args=Object.fromEntries(process.argv.slice(2).map(s=>s.replace(/^--/,'').split('=')));
const pgnPath=args.pgn||path.join(__dirname,'../data/benchmark-500.pgn');
const perBand=Number(args['per-band']||100), baseNodes=Number(args.nodes||6000);
const referenceNodes=Number(args.reference||30000), workers=Number(args.workers||2);
const pliesPerGame=Number(args.plies||1);
if(![perBand,baseNodes,referenceNodes,workers,pliesPerGame].every(n=>Number.isInteger(n)&&n>0)||referenceNodes<=baseNodes)
  throw Error('Argumentos inválidos; reference deve ser maior que nodes.');
const api=load(), signal=new AbortController().signal;
const band=elo=>elo<1000?0:elo<1500?1:elo<2000?2:elo<2500?3:4;
const bands=['<1000','1000–1499','1500–1999','2000–2499','2500+'];
const sha=s=>createHash('sha256').update(s).digest('hex');
const hash=s=>parseInt(sha(s).slice(0,8),16);
const raw=readFileSync(pgnPath,'utf8'), games=raw.split(/(?=^\[Event )/m).filter(s=>s.trim());
const bucket=bands.map(()=>[]), seen=new Set(), bad=[];
for(const pgn of games){
  try{
    const game=api.parse(pgn), w=Number(game.headers.WhiteElo), b=Number(game.headers.BlackElo);
    const id=game.headers.Site||sha(pgn);
    if(!w||!b||band(w)!==band(b)||seen.has(id)||game.moves.length<4)continue;
    seen.add(id);bucket[band(w)].push({id,game});
  }catch(e){bad.push(String(e.message));}
}
const selected=bucket.map(group=>group.sort((a,b)=>sha(a.id).localeCompare(sha(b.id))).slice(0,perBand));
const selection=selected.flatMap((group,i)=>group.flatMap(({id,game})=>{
  const candidates=game.moves.map((move,ply)=>({move,ply})).filter(({move,ply})=>
    ply>=Math.min(12,Math.floor(game.moves.length/3)) && !api.terminalEvaluation(move.fenAfter));
  candidates.sort((a,b)=>hash(id+':'+a.ply)-hash(id+':'+b.ply));
  return candidates.slice(0,pliesPerGame).map(({move,ply})=>({move,ply,id,band:i,rating:Number(game.headers[move.color==='w'?'WhiteElo':'BlackElo'])}));
}));
const points=(line,rating,color)=>{
  const p=api.expectedPoints(line.cp,line.mate,rating,line.terminal);
  return color==='w'?p:1-p;
};
const loss=(best,played,rating,color)=>Math.max(0,points(best,rating,color)-points(played,rating,color));
const same=(a,b)=>a&&b&&a.depth>0&&a.depth===b.depth;
const category=l=>l<=.001?0:l<=.03?1:l<=.05?2:l<=.10?3:l<=.20?4:5;
const labels=['zero','ótimo','bom','imprecisão','erro','capivarada'];
const metric=rows=>{
  const n=rows.length;
  const calc=field=>{
    let absolute=0,exact=0,within=0,tp=0,fp=0,fn=0;
    const matrix=labels.map(()=>labels.map(()=>0));
    for(const r of rows){
      const ref=category(r.reference),pred=category(r[field]);
      matrix[ref][pred]++;
      absolute+=Math.abs(r[field]-r.reference);
      exact+=+(ref===pred);within+=+(Math.abs(ref-pred)<=1);
      tp+=+(ref>=4&&pred>=4);fp+=+(ref<4&&pred>=4);fn+=+(ref>=4&&pred<4);
    }
    return {mae:n?absolute/n:null,exact:n?exact/n:null,withinOne:n?within/n:null,
      severePrecision:tp+fp?tp/(tp+fp):null,severeRecall:tp+fn?tp/(tp+fn):null,confusion:matrix};
  };
  return {n,confirmed:rows.filter(r=>r.confirmed).length,baseline:calc('baseline'),v15:calc('v15')};
};
(async()=>{
  console.log('Partidas por faixa:',selected.map(s=>s.length),'posições:',selection.length,'PGNs inválidos:',bad.length);
  const pool=await api.Pool.create(workers);const results=[],unresolved=[];
  const start=performance.now();
  const analyze=async(fen,nodes,multiPv=3,searchMoves)=>{
    try{return await pool.analyze(fen,0,multiPv,signal,{nodes,searchMoves});}
    catch(e){console.warn("Busca sem score exato; nova tentativa.",fen);return pool.analyze(fen,0,multiPv,signal,{nodes:nodes*2,searchMoves});}
  };
  const compare=async (entry)=>{
    const {move,rating}=entry,{fenBefore,fenAfter,uci,color}=move;
    const [root,after]=await Promise.all([analyze(fenBefore,baseNodes),analyze(fenAfter,baseNodes)]);
    const top=root.lines[0],next=after.lines[0];
    // Contrafactual: método de perda da 1.4.6 (antes/depois independentes, zero
    // para primeira escolha ou equivalência a 10 cp). Mesma busca inicial para isolar a mudança.
    let baseline=top.pv[0]===uci?0:loss(top,next,rating,color);
    const oldCandidate=root.lines.find(l=>l.pv[0]===uci);
    if(baseline<=.015&&oldCandidate&&same(top,oldCandidate)&&
      (top.mate!=null?top.mate===oldCandidate.mate:oldCandidate.mate==null&&Math.abs(top.cp-oldCandidate.cp)<=10))baseline=0;
    let computed=api.rootComparison(root,after,move);
    if(api.verificationPriority(move,root,after,rating)>0){
      const comparison=await analyze(fenBefore,baseNodes*4,2,[top.pv[0],uci]);
      if(comparison.depth>=root.depth-1) computed=api.rootComparison({...root,comparison},after,move);
    }
    let v15=loss(computed.best,computed.played,rating,color);
    if(computed.confirmed && api.equivalentMove([computed.best,computed.played],uci))v15=0;
    const ref=await analyze(fenBefore,referenceNodes);
    const refTop=ref.lines[0];
    let best=refTop,played=ref.lines.find(l=>l.pv[0]===uci);
    if(!same(best,played) && best.pv[0]!==uci){
      const paired=await analyze(fenBefore,referenceNodes,2,[best.pv[0],uci]);
      if(paired.lines[0]?.pv[0]!==best.pv[0]){
        unresolved.push({id:entry.id,ply:entry.ply,reason:'referência direcionada mudou a primeira escolha'});return;
      }
      best=paired.lines[0];played=paired.lines.find(l=>l.pv[0]===uci);
    }
    if(!same(best,played)){unresolved.push({id:entry.id,ply:entry.ply,reason:'referência sem par completo'});return;}
    const reference=api.equivalentMove([best,played],uci)?0:loss(best,played,rating,color);
    results.push({id:entry.id,ply:entry.ply,band:entry.band,rating,uci,baseline,v15,reference,confirmed:computed.confirmed,
      method:computed.method,baseDepth:top.depth,refDepth:best.depth});
    if((results.length+unresolved.length)%25===0)console.log('Processados:',results.length+unresolved.length,'/',selection.length);
  };
  try{
    for(let i=0;i<selection.length;i+=workers)await Promise.all(selection.slice(i,i+workers).map(async entry=>{
      try{await compare(entry);}catch(error){unresolved.push({id:entry.id,ply:entry.ply,reason:String(error.message)});}
    }));
  }finally{pool.terminate();}
  const report={schema:1,pgnSha256:sha(raw),games:selected.map(s=>s.length),invalidPgns:bad.length,positions:selection.length,
    baseNodes,verificationNodes:baseNodes*4,referenceNodes,pliesPerGame,workers,elapsedSeconds:(performance.now()-start)/1000,labels,
    total:metric(results),byBand:bands.map((band,i)=>({band,...metric(results.filter(r=>r.band===i))})),
    unresolved,results};
  if(args.output)writeFileSync(args.output,JSON.stringify(report,null,2)+'\n');
  console.log(JSON.stringify({...report,unresolved:unresolved.length,results:undefined},null,2));
})().catch(e=>{console.error(e);process.exitCode=1});
