// Teste de integração com IndexedDB real, via Chrome DevTools Protocol.
// Use apenas em uma origem local de teste. Não limpa dados do site de produção.
import {readFileSync,writeFileSync} from "node:fs";
import {resolve} from "node:path";
import assert from "node:assert/strict";
const options=Object.fromEntries(process.argv.slice(2).map(arg=>arg.replace(/^--/,"").split("=")));
if(options.prepare){
  const html=readFileSync(resolve("index.html"),"utf8");
  const hook='globalThis.__capStorage={historyList,historySave,historyGet,historyFind,historyDelete,historyProfile,historySaveProfile,historyExport,historyImport,historyMigrationStatus,historyPlayerStats,useTestEngine:()=>{enginePromise=Promise.resolve({info:{label:"Motor simulado para teste de UI"},persistCache(){},cancel(){},async analyze(fen,time,multiPv,signal,options={}){const board=new oA(fen);let candidates=board.moves({verbose:true}).map(m=>m.from+m.to+(m.promotion??""));if(options.searchMoves)candidates=options.searchMoves.filter(u=>candidates.includes(u));return {fen,depth:14,source:"engine",lines:candidates.slice(0,multiPv).map((uci,i)=>({cp:0,mate:null,depth:14,multipv:i+1,pv:[uci]}))};}});},fixture:(pgn)=>{const game=parseGame(pgn);const fens=[game.startFen,...game.moves.map(m=>m.fenAfter)];const scores=fens.map((fen,i)=>terminalEvaluation(fen)??{fen,depth:14,source:"engine",lines:[{cp:0,mate:null,depth:14,pv:game.moves[i]?[game.moves[i].uci]:[]}]});return buildReview(game,scores,localOpening(game),"Teste de armazenamento","Rápida",pgn);}};';
  assert.ok(html.includes('var Jn=I(wB())'));
  writeFileSync(resolve(options.prepare),html.replace('var Jn=I(wB())',hook+'\nvar Jn=I(wB())'));
  console.log("Página de teste preparada:",options.prepare);
  process.exit(0);
}
const port=Number(options.port||9222);
const targets=await (await fetch("http://127.0.0.1:"+port+"/json/list")).json();
const page=targets.find(t=>t.type==="page"&&/^http:\/\/(?:127\.0\.0\.1|localhost)(?::\d+)?\//.test(t.url)&&
    (options.page?t.url.endsWith(options.page):t.url.endsWith("/storage-test.html")));
assert.ok(page,"Abra a página de teste local com depuração remota");
const ws=new WebSocket(page.webSocketDebuggerUrl);
await new Promise((resolve,reject)=>{ws.onopen=resolve;ws.onerror=reject;});
let requestId=0;
function request(method,params={}){
  return new Promise((resolve,reject)=>{
    const id=++requestId;
    const timer=setTimeout(()=>reject(Error("Timeout CDP: "+method)),65000);
    const listener=e=>{const message=JSON.parse(e.data);if(message.id!==id)return;
      clearTimeout(timer);ws.removeEventListener("message",listener);
      if(message.error)reject(Error(JSON.stringify(message.error)));else resolve(message.result);
    };
    ws.addEventListener("message",listener);ws.send(JSON.stringify({id,method,params}));
  });
}
async function evaluate(expression){
  const response=await request("Runtime.evaluate",{expression,returnByValue:true,awaitPromise:true});
  if(response.exceptionDetails)throw Error(response.exceptionDetails.exception?.description??JSON.stringify(response.exceptionDetails));
  return response.result.value;
}
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function waitFor(text,timeout=12000){
  for(let i=0;i<timeout/200;i++){
    const body=await evaluate("document.body?.innerText??''");
    if(body.includes(text))return body;
    await sleep(200);
  }
  throw Error("Não apareceu: "+text+"\n"+await evaluate("document.body?.innerText??''"));
}
async function click(label){
  await evaluate("(()=>{const el=[...document.querySelectorAll('button')].find(b=>b.textContent.trim()==="+JSON.stringify(label)+"||b.getAttribute('aria-label')==="+JSON.stringify(label)+");if(!el)throw Error('Botão ausente');el.click()})()");
  await sleep(150);
}
try{
  await waitFor("PGN da partida");
  assert.equal(await evaluate("typeof __capStorage==='object'"),true,"Use a página de teste, não a produção");
  const check=await evaluate(`(async()=>{
    const api=__capStorage,fail=m=>{throw Error(m)},ok=(v,m)=>{if(!v)fail(m)};
    await new Promise((resolve,reject)=>{const request=indexedDB.deleteDatabase("capivarovisk-library-v1");request.onsuccess=resolve;request.onerror=()=>reject(request.error);request.onblocked=()=>reject(Error("Feche outras abas da origem de teste."))});
    localStorage.removeItem("capivarovisk-history-v1");
    const pgn='[White "Nazareno"]\\n[Black "Opponent"]\\n[Site "https://lichess.org/test-local"]\\n[Date "2026.12.20"]\\n\\n1. e4 e5 2. Nf3 *';
    const first=api.fixture(pgn),payload=JSON.stringify(first);
    localStorage.setItem("capivarovisk-history-v1",JSON.stringify([{id:100,createdAt:"2026-12-20T12:00:00Z",payload}]));
    let rows=await api.historyList();
    ok(rows.length===1,"migração de registro antigo");
    ok(await api.historyGet(rows[0].id)===payload,"payload antigo foi preservado exatamente");
    ok((await api.historyMigrationStatus()).migrated===1,"marcador transacional");
    ok((await api.historySave(first)).duplicate,"revisão idêntica não duplica");
    ok((await api.historyFind(pgn.replace("1. e4","1. e4 {Comentário}"),"Rápida"))?.id===rows[0].id,"PGN equivalente identificado");
    ok(!(await api.historyFind(pgn,"Profunda")),"modo diferente não é reaproveitado");
    for(let i=0;i<55;i++){
      const reviewed={...first,headers:{...first.headers,Site:"https://lichess.org/test-"+i}};
      const save=await api.historySave(reviewed);
      ok(!save.duplicate,"partida distinta "+i);
    }
    rows=await api.historyList();ok(rows.length===56,"mais de 50 análises preservadas");
    const profile=await api.historySaveProfile({name:"Nazareno",lichess:"Nazareno",rating:1926});
    ok((await api.historyProfile()).rating===1926,"perfil persistido");
    const backup=await api.historyExport();ok(backup.analyses.length===56,"backup completo");
    const again=await api.historyImport(JSON.stringify(backup));
    ok(again.added===0&&again.duplicates===56,"restauração idempotente");
    await api.historySaveProfile({name:"Temporário"});
    const restore=await api.historyImport(JSON.stringify(backup),{restoreProfile:true});
    ok(restore.profile.name==="Nazareno"&&(await api.historyProfile()).name==="Nazareno","restaurar perfil explicitamente");
    const noProfile=await api.historyImport(JSON.stringify({...backup,profile:null}),{restoreProfile:true});
    ok(noProfile.profile===null&&(await api.historyProfile()).name==="Nazareno","backup sem perfil nunca apaga perfil atual");
    const imported=await api.historyImport(JSON.stringify({...backup,analyses:[{payload:JSON.stringify({...first,headers:{...first.headers,Site:"https://lichess.org/restored"}})}]}));
    ok(imported.added===1,"restauração de análise ausente");
    const importedRow=(await api.historyList()).find(r=>r.gameKey.includes("https://lichess.org/restored"));
    ok(!!importedRow&&!!(await api.historyGet(importedRow.id)),"payload restaurado");
    await api.historyDelete(importedRow.id);
    const invalid={...backup,analyses:[...backup.analyses,{payload:"{}"}]};
    let blocked=false;try{await api.historyImport(JSON.stringify(invalid))}catch{blocked=true}
    ok(blocked&&(await api.historyList()).length===56,"backup inválido não altera dados");
    const stats=api.historyPlayerStats(rows,profile);ok(stats.matched===56,"estatísticas por jogador");
    const legacy=rows.find(r=>r.legacyId===100);ok(!!legacy,"legado identificado");
    await api.historyDelete(legacy.id);ok(await api.historyGet(legacy.id)===null,"exclusão do payload");
    ok((await api.historyList()).length===55,"exclusão de metadados");
    return {migrated:1,stored:55,duplicates:56,profile:profile.name,deletedId:legacy.id};
  })()`);
  console.log("IndexedDB e restauração OK",check);
  await click("Meu perfil e evolução");
  await waitFor("55 análises salvas");
  await waitFor("Minha evolução");
  await waitFor("Nazareno");
  await click("Histórico");
  await waitFor("55 análises neste navegador");
  await click("Mostrar mais (25)");
  await waitFor("55 análises neste navegador");
  await request("Page.reload",{ignoreCache:true});
  await waitFor("PGN da partida");
  const after=await evaluate(`(async()=>({name:(await __capStorage.historyProfile()).name,count:(await __capStorage.historyList()).length,deleted:await __capStorage.historyGet(${check.deletedId})}))()`);
  assert.deepEqual(after,{name:"Nazareno",count:55,deleted:null});
  console.log("Recarga, perfil, histórico, paginação e migração sem reaparecer OK");
  // Interface com motor real por padrão. Em navegador antigo sem SIMD, o
  // motor simulado serve só para testar o fluxo; os testes Node usam Stockfish real.
  if(options["mock-engine"]==="true")await evaluate("__capStorage.useTestEngine()");
  await evaluate(`(()=>{const t=document.querySelector('#pgn');Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,'value').set.call(t,'[White "Nazareno"]\\n[Black "Opponent"]\\n[Site "https://lichess.org/auto-save-test"]\\n\\n1. d4 d5 *');t.dispatchEvent(new Event('input',{bubbles:true}));})()`);
  await click("Rápida~0,35 s por posição").catch(async()=>{await evaluate("document.querySelector('[role=radiogroup] button').click()")});
  await click("Analisar partida");
  await waitFor("Salva automaticamente",55000);
  const count=await evaluate("(async()=> (await __capStorage.historyList()).length)()");
  assert.equal(count,56,"salvamento automático da análise real");
  await click("Ver histórico ✓");await waitFor("56 análises neste navegador");
  console.log((options["mock-engine"]==="true"?"Fluxo com motor simulado":"Análise real")+" e salvamento automático OK");
  await click("Voltar");
  await click("Analisar outra partida");
  await waitFor("PGN da partida");
  await click("Analisar partida");
  await waitFor("aberta sem repetir o Stockfish",15000);
  assert.equal(await evaluate("(async()=> (await __capStorage.historyList()).length)()"),56,"reaproveitamento não duplica");
  console.log("Reaproveitamento automático sem reanálise OK");
}finally{ws.close()}
