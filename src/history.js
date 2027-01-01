// Biblioteca local: metadados e payloads separados, sem limite artificial de partidas.
// A migração não apaga a chave antiga: ela só é marcada após a transação confirmar.
const historyLegacyKey="capivarovisk-history-v1";
const historyDatabaseName="capivarovisk-library-v1";
const historyStores=["analyses","payloads","meta"];
const historyEmptyProfile=()=>({name:"",chesscom:"",lichess:"",rating:null,avatar:""});
const historyText=(value,max=100)=>typeof value==="string"?value.trim().slice(0,max):"";
const historyName=value=>historyText(value,100).toLowerCase();
function normalizeHistoryProfile(input={}) {
  const rating=input.rating===""||input.rating==null?null:Number(input.rating);
  if(rating!==null&&(!Number.isInteger(rating)||rating<100||rating>4000))throw Error("Informe um rating inteiro entre 100 e 4000, ou deixe em branco.");
  const chesscom=historyText(input.chesscom,40),lichess=historyText(input.lichess,40);
  if([chesscom,lichess].some(v=>v&&!/^[A-Za-z0-9_-]{1,40}$/.test(v)))throw Error("Use apenas letras, números, hífen ou sublinhado nos nomes de usuário.");
  const avatar=typeof input.avatar==="string"?input.avatar:"";
  if(avatar && (avatar.length>720000||!/^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(avatar)))throw Error("Use uma foto PNG, JPEG ou WebP de até 500 KB.");
  return {name:historyText(input.name,60),chesscom,lichess,rating,avatar};
}
function historySource(headers,provided) {
  if(["chesscom","lichess"].includes(provided))return provided;
  const site=String(headers?.Site??"")+" "+String(headers?.Link??"");
  return /(?:^|[/.\s])chess\.com\b/i.test(site)?"chesscom":/(?:^|[/.\s])lichess\.org\b/i.test(site)?"lichess":"";
}
function historyGameKey(game){
  const h=game.headers??{};
  // Identidade pelo PGN canônico, sem comentários/NAGs e sem depender da formatação do arquivo.
  // Metadados impedem mesclar duas partidas distintas que repetiram os mesmos lances.
  return JSON.stringify(["game1",game.startFen??game.moves?.[0]?.fenBefore??"",
    ...["White","Black","Date","UTCDate","UTCTime","Round","Event","Site","Link","Result","TimeControl"].map(
      key=>key==="White"||key==="Black"?historyName(h[key]):String(h[key]??"").trim()),
    ...(game.moves??[]).map(m=>m.uci)]);
}
function historySignature(payload){
  let hash=2166136261;
  for(let i=0;i<payload.length;i++)hash=Math.imul(hash^payload.charCodeAt(i),16777619)>>>0;
  // Só um índice de busca; antes de deduplicar comparamos o payload integral.
  return payload.length+":"+hash.toString(16);
}
function historyInsights(review){
  const sides={};
  for(const color of ["w","b"]){
    const moves=review.moves.filter(m=>m.color===color), counts={},domains={};
    for(const m of moves){
      const kind=String(m.category??"");
      if(BC.includes(kind))counts[kind]=(counts[kind]??0)+1;
      const domain=m.domain;
      if(["opening","tactics","strategy","endgame"].includes(domain)&&!m.forced&&!m.book){
        const row=domains[domain]??(domains[domain]={moves:0,errors:0});
        row.moves++;
        if(["mistake","miss","blunder"].includes(kind))row.errors++;
      }
    }
    sides[color]={counts,domains,moves:moves.length};
  }
  return sides;
}
function readHistoryReview(payload){
  if(typeof payload!=="string"||!payload.length||payload.length>32*1024*1024)throw Error("Análise ausente ou muito grande.");
  let review;
  try{review=JSON.parse(payload)}catch{throw Error("Análise JSON inválida.")}
  if(!review||typeof review!=="object"||typeof review.pgn!=="string"||
    !Array.isArray(review.moves)||!review.moves.length||!Array.isArray(review.evals)||
    review.evals.length!==review.moves.length+1||!["w","b"].every(c=>
      Number.isFinite(review.accuracy?.[c])&&review.accuracy[c]>=0&&review.accuracy[c]<=100)||
    !review.moves.every(m=>m&&["w","b"].includes(m.color)&&typeof m.uci==="string"&&
      /^[a-h][1-8][a-h][1-8][qrbn]?$/.test(m.uci)&&typeof m.fenBefore==="string"&&typeof m.fenAfter==="string"))
    throw Error("A análise não tem o formato de uma revisão compatível.");
  return review;
}
function historyRecord(input){
  const review=readHistoryReview(input.payload);
  const created=typeof input.createdAt==="string"&&Number.isFinite(Date.parse(input.createdAt))?input.createdAt:new Date().toISOString();
  const headers=review.headers??{};
  const white=historyText(review.white??input.white,100)||"Brancas",black=historyText(review.black??input.black,100)||"Pretas";
  const date=historyText(headers.UTCDate??headers.Date,30);
  return {
    title:historyText(input.title,220)||white+" × "+black,
    white,black,result:historyText(review.result??input.result,20),
    opening:historyText([review.openingEco,review.openingName].filter(Boolean).join(" "),240)||"Abertura não informada",
    accuracyWhite:review.accuracy.w,accuracyBlack:review.accuracy.b,
    createdAt:created,gameDate:/^\d{4}\.\d{2}\.\d{2}$/.test(date)?date.replace(/\./g,"-"):null,
    source:historySource(headers,review.historySource),mode:historyText(review.modeLabel,40),
    methodology:historyText(review.methodologyVersion,20)||"Anterior à 1.5",
    gameKey:historyGameKey({headers,startFen:review.moves[0].fenBefore,moves:review.moves}),
    signature:historySignature(input.payload),insights:historyInsights(review),payload:input.payload
  };
}
function historyLegacyRows(){
  const raw=localStorage.getItem(historyLegacyKey);
  if(raw===null)return {entries:[],invalid:[],raw:null};
  let rows;
  try{rows=JSON.parse(raw)}catch{throw Error("O histórico antigo contém JSON inválido; a cópia original foi preservada.")}
  if(!Array.isArray(rows))throw Error("O histórico antigo tem formato desconhecido; a cópia original foi preservada.");
  const entries=[],invalid=[];
  rows.forEach((row,index)=>{
    try{entries.push({...historyRecord(row),legacyId:row.id})}catch{invalid.push(index)}
  });
  return {entries,invalid,raw};
}
function historyRequest(request){
  return new Promise((resolve,reject)=>{
    request.onsuccess=()=>resolve(request.result);
    request.onerror=()=>reject(request.error??Error("Falha no armazenamento local."));
  });
}
function historyTransaction(db,names,mode,work){
  return new Promise((resolve,reject)=>{
    let tx,result,failure;
    try{tx=db.transaction(names,mode)}catch(error){reject(error);return;}
    tx.oncomplete=()=>resolve(result);
    tx.onabort=()=>reject(failure??tx.error??Error("Operação de armazenamento cancelada."));
    Promise.resolve().then(()=>work(tx)).then(value=>{result=value},error=>{
      failure=error;
      try{tx.abort()}catch{reject(error)}
    });
  });
}
async function historyInsert(tx,input,{dedupe=true}={}){
  const records=tx.objectStore("analyses"),payloads=tx.objectStore("payloads");
  if(dedupe){
    const candidates=await historyRequest(records.index("signature").getAll(input.signature));
    for(const candidate of candidates){
      const previous=await historyRequest(payloads.get(candidate.id));
      if(previous?.payload===input.payload)return {id:candidate.id,duplicate:true};
    }
  }
  const {payload,...data}=input;
  delete data.id;
  const id=await historyRequest(records.add(data));
  await historyRequest(payloads.add({id,payload}));
  return {id,duplicate:false};
}
let historyDBPromise=null;
function historyDB(){
  if(historyDBPromise)return historyDBPromise;
  historyDBPromise=new Promise((resolve,reject)=>{
    if(typeof indexedDB==="undefined"){reject(Error("IndexedDB indisponível neste navegador."));return;}
    const request=indexedDB.open(historyDatabaseName,1);
    let blocked=false;
    request.onupgradeneeded=()=>{
      const db=request.result;
      const store=db.createObjectStore("analyses",{keyPath:"id",autoIncrement:true});
      store.createIndex("gameKey","gameKey");store.createIndex("signature","signature");
      db.createObjectStore("payloads",{keyPath:"id"});
      db.createObjectStore("meta");
    };
    request.onerror=()=>reject(request.error);
    request.onblocked=()=>{blocked=true;reject(Error("Feche outras abas do Capivarovisk e tente novamente."));};
    request.onsuccess=()=>{
      const db=request.result;
      if(blocked){db.close();return;}
      db.onversionchange=()=>{db.close();historyDBPromise=null;};
      resolve(db);
    };
  }).then(async db=>{
    try{
      await historyTransaction(db,historyStores,"readwrite",async tx=>{
        const meta=tx.objectStore("meta");
        if(await historyRequest(meta.get("legacy-migration")))return;
        let legacy;
        try{legacy=historyLegacyRows()}catch(error){
          // Um histórico antigo ilegível não impede novas análises. A chave
          // original permanece intacta para download/recuperação.
          await historyRequest(meta.put({migrated:0,skipped:1,reason:error.message,at:new Date().toISOString()},"legacy-migration"));
          return;
        }
        // Conservar cada registro legado, inclusive avaliações repetidas.
        for(const row of legacy.entries)await historyInsert(tx,row,{dedupe:false});
        await historyRequest(meta.put({migrated:legacy.entries.length,skipped:legacy.invalid.length,
          at:new Date().toISOString()},"legacy-migration"));
      });
      return db;
    }catch(error){db.close();throw error;}
  }).catch(error=>{historyDBPromise=null;throw error});
  return historyDBPromise;
}
function historyStorageError(error){
  return error?.name==="QuotaExceededError"?"Armazenamento cheio. Exporte um backup e libere espaço antes de tentar salvar novamente.":
    "Não foi possível acessar o armazenamento local. As análises antigas não foram apagadas. "+(error?.message??"");
}
async function historyList(){
  const db=await historyDB();
  return historyTransaction(db,["analyses"],"readonly",async tx=>
    (await historyRequest(tx.objectStore("analyses").getAll())).sort(historyNewest));
}
const historyNewest=(a,b)=>Date.parse(b.createdAt)-Date.parse(a.createdAt)||(b.id??0)-(a.id??0);
async function historySave(review){
  const record=historyRecord({payload:JSON.stringify(review)});
  const db=await historyDB();
  return historyTransaction(db,["analyses","payloads"],"readwrite",tx=>historyInsert(tx,record));
}
async function historyGet(id){
  const db=await historyDB();
  return historyTransaction(db,["payloads"],"readonly",async tx=>
    (await historyRequest(tx.objectStore("payloads").get(id)))?.payload??null);
}
function historyReusable(rows,mode,methodology){
  return rows.filter(row=>(!mode||row.mode===mode)&&(!methodology||row.methodology===methodology)).sort(historyNewest)[0]??null;
}
async function historyFind(pgn,mode,methodology){
  const key=historyGameKey(parseGame(pgn)),db=await historyDB();
  return historyTransaction(db,["analyses"],"readonly",async tx=>{
    const rows=await historyRequest(tx.objectStore("analyses").index("gameKey").getAll(key));
    return historyReusable(rows,mode,methodology);
  });
}
async function historyDelete(id){
  const db=await historyDB();
  return historyTransaction(db,["analyses","payloads"],"readwrite",async tx=>{
    await historyRequest(tx.objectStore("analyses").delete(id));
    await historyRequest(tx.objectStore("payloads").delete(id));
    return {ok:true};
  });
}
async function historyProfile(){
  const db=await historyDB();
  return historyTransaction(db,["meta"],"readonly",async tx=>
    (await historyRequest(tx.objectStore("meta").get("profile")))??historyEmptyProfile());
}
async function historySaveProfile(input){
  const profile=normalizeHistoryProfile(input),db=await historyDB();
  return historyTransaction(db,["meta"],"readwrite",async tx=>{
    await historyRequest(tx.objectStore("meta").put(profile,"profile"));
    return profile;
  });
}
async function historyMigrationStatus(){
  const db=await historyDB();
  return historyTransaction(db,["meta"],"readonly",tx=>historyRequest(tx.objectStore("meta").get("legacy-migration")));
}
async function historyExport(){
  const db=await historyDB();
  return historyTransaction(db,historyStores,"readonly",async tx=>{
    const [analyses,payloads,profile]=await Promise.all([
      historyRequest(tx.objectStore("analyses").getAll()),
      historyRequest(tx.objectStore("payloads").getAll()),
      historyRequest(tx.objectStore("meta").get("profile"))]);
    const map=new Map(payloads.map(row=>[row.id,row.payload]));
    const rows=analyses.sort(historyNewest).map(row=>{
      if(!map.has(row.id))throw Error("Uma análise está sem os dados correspondentes. Nenhum backup parcial foi gerado.");
      return {createdAt:row.createdAt,title:row.title,payload:map.get(row.id)};
    });
    return {format:"capivarovisk-backup",version:1,createdAt:new Date().toISOString(),profile:profile??historyEmptyProfile(),analyses:rows};
  });
}
function prepareHistoryBackup(text){
  if(typeof text!=="string"||text.length>160*1024*1024)throw Error("Arquivo de backup muito grande.");
  let data;try{data=JSON.parse(text)}catch{throw Error("Arquivo JSON inválido.")}
  if(Array.isArray(data))data={format:"capivarovisk-backup",version:1,profile:null,analyses:data};
  if(data?.format!=="capivarovisk-backup"||data.version!==1||!Array.isArray(data.analyses))
    throw Error("Selecione um backup JSON do Capivarovisk.");
  const profile=data.profile==null?null:normalizeHistoryProfile(data.profile);
  // Validar TODOS antes de escrever qualquer dado.
  const analyses=data.analyses.map((row,index)=>{
    try{return historyRecord(row)}catch(error){throw Error("Análise "+(index+1)+" inválida: "+error.message);}
  });
  return {profile,analyses};
}
async function historyImport(text,{restoreProfile=false}={}){
  const prepared=prepareHistoryBackup(text),db=await historyDB();
  return historyTransaction(db,historyStores,"readwrite",async tx=>{
    let added=0,duplicates=0;
    for(const record of prepared.analyses){
      const result=await historyInsert(tx,record);
      if(result.duplicate)duplicates++;else added++;
    }
    const restoredProfile=restoreProfile&&prepared.profile!==null?prepared.profile:null;
    if(restoredProfile)await historyRequest(tx.objectStore("meta").put(restoredProfile,"profile"));
    return {added,duplicates,profile:restoredProfile};
  });
}
function downloadHistoryJSON(value,name){
  const url=URL.createObjectURL(new Blob([typeof value==="string"?value:JSON.stringify(value)],{type:"application/json"}));
  const a=document.createElement("a");a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),30000);
}
function historyPlayerSide(row,profile){
  const names=row.source==="chesscom"?[profile.chesscom]:row.source==="lichess"?[profile.lichess]:
    [profile.chesscom,profile.lichess,profile.name];
  const aliases=new Set(names.map(historyName).filter(Boolean));
  const w=aliases.has(historyName(row.white)),b=aliases.has(historyName(row.black));
  return w!==b?(w?"w":"b"):null;
}
function historyPlayerStats(rows,profile){
  const unique=new Map();
  for(const row of [...rows].sort(historyNewest)){
    if(row.mode==="Demonstração")continue;
    const side=historyPlayerSide(row,profile);
    if(side&&!unique.has(row.gameKey))unique.set(row.gameKey,{row,side});
  }
  const entries=[...unique.values()],counts={},domains={},openings=new Map(),sides={w:[],b:[]};
  let wins=0,draws=0,losses=0;
  for(const {row,side} of entries){
    const accuracy=side==="w"?row.accuracyWhite:row.accuracyBlack;
    if(Number.isFinite(accuracy))sides[side].push(accuracy);
    if(row.result==="1/2-1/2")draws++;
    else if(["1-0","0-1"].includes(row.result)){
      if((row.result==="1-0")===(side==="w"))wins++;else losses++;
    }
    const info=row.insights?.[side];
    for(const [key,n] of Object.entries(info?.counts??{}))counts[key]=(counts[key]??0)+n;
    for(const [key,item] of Object.entries(info?.domains??{})){
      const total=domains[key]??(domains[key]={moves:0,errors:0});
      total.moves+=item.moves;total.errors+=item.errors;
    }
    if(row.opening&&row.opening!=="Abertura não informada")openings.set(row.opening,(openings.get(row.opening)??0)+1);
  }
  const average=values=>values.length?values.reduce((a,b)=>a+b,0)/values.length:null;
  const opening=[...openings].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0]))[0]??null;
  const strongestWeakness=Object.entries(domains).filter(([,d])=>d.moves>=5&&d.errors>0)
    .sort((a,b)=>b[1].errors/b[1].moves-a[1].errors/a[1].moves||b[1].moves-a[1].moves)[0]??null;
  const trend=entries.map(({row,side})=>({id:row.id,date:row.gameDate??row.createdAt.slice(0,10),
    createdAt:row.createdAt,title:row.title,accuracy:side==="w"?row.accuracyWhite:row.accuracyBlack,
    methodology:row.methodology})).sort((a,b)=>a.date.localeCompare(b.date)||a.createdAt.localeCompare(b.createdAt)).slice(-12);
  return {saved:rows.length,matched:entries.length,average:average([...sides.w,...sides.b]),white:average(sides.w),black:average(sides.b),
    wins,draws,losses,counts,domains,opening,weakness:strongestWeakness,trend};
}
