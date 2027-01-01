// Validação de identidade, backups, migração e estatísticas, sem dependências externas.
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {load}=require('../tools/node-engine.cjs');
const app=load();
const sample=app.demo();
const fixture=(overrides={})=>({...sample,modeLabel:"Equilibrada",white:"Nazareno",black:"Adversário",
  headers:{...sample.headers,White:"Nazareno",Black:"Adversário",Site:"https://lichess.org/example",Date:"2026.12.20"},
  accuracy:{w:76,b:98},result:"1-0",...overrides});
const item=(review,date="2026-12-20T12:00:00Z")=>app.historyRecord({payload:JSON.stringify(review),createdAt:date});
test('Identidade • PGN equivalente com variação na formatação e comentários',()=>{
  const a='[White "Nazareno"]\n[Black "Opponent"]\n[Date "2026.12.20"]\n\n1. e4 e5 2. Nf3 *';
  const b=a.replace('1. e4 e5','1. e4 {Comentário} e5');
  assert.equal(app.historyGameKey(app.parse(a)),app.historyGameKey(app.parse(b)));
  assert.notEqual(app.historyGameKey(app.parse(a)),app.historyGameKey(app.parse(a.replace("2026.12.20","2026.12.21"))));
  assert.notEqual(app.historyGameKey(app.parse(a)),app.historyGameKey(app.parse(a.replace("Nf3","Bc4"))));
});
test('Backup • validação integral, mantém avaliações antigas e não altera os payloads',()=>{
  const payload=JSON.stringify(fixture());
  const pack={format:"capivarovisk-backup",version:1,profile:{name:"Nazareno",rating:1926,lichess:"Nazareno"},analyses:[{payload}]};
  const prepared=app.prepareHistoryBackup(JSON.stringify(pack));
  assert.equal(prepared.profile.rating,1926);
  assert.equal(prepared.analyses[0].payload,payload);
  assert.equal(prepared.analyses[0].accuracyWhite,76);
  assert.throws(()=>app.prepareHistoryBackup(JSON.stringify({...pack,analyses:[{payload},{payload:"{}"}]})),/Análise 2 inválida/);
  assert.throws(()=>app.prepareHistoryBackup(JSON.stringify({...pack,version:99})),/backup JSON/);
  const legacy=app.prepareHistoryBackup(JSON.stringify([{payload}]));
  assert.equal(legacy.analyses.length,1);
  assert.equal(legacy.profile,null);
  assert.equal(app.prepareHistoryBackup(JSON.stringify({...pack,profile:null})).profile,null);
});
test('Migração • registros inválidos não são apagados',()=>{
  const payload=JSON.stringify(fixture()),raw=JSON.stringify([{id:101,payload},{id:102,payload:"nada"}]);
  const storage={"capivarovisk-history-v1":raw};
  const x=load(storage),result=x.historyLegacyRows();
  assert.equal(result.entries.length,1);
  assert.equal(result.entries[0].legacyId,101);
  assert.deepEqual([...result.invalid],[1]);
  assert.equal(storage["capivarovisk-history-v1"],raw);
});
test('Perfil • foto/nomes/rating são validados sem autenticação',()=>{
  assert.equal(app.normalizeHistoryProfile({name:"  Nome  ",rating:"1900",chesscom:"n-123"}).name,"Nome");
  assert.throws(()=>app.normalizeHistoryProfile({rating:5000}),/rating/);
  assert.throws(()=>app.normalizeHistoryProfile({chesscom:"nome com espaços"}),/nomes de usuário/);
  assert.throws(()=>app.normalizeHistoryProfile({avatar:"data:image/svg+xml;base64,abc"}),/foto/);
});
test('Evolução • contabiliza apenas o próprio lado, usa a revisão mais recente e distingue plataformas',()=>{
  const first=item(fixture(),"2026-12-20T12:00:00Z");
  const revised=item(fixture({accuracy:{w:80,b:99}}),"2026-12-20T13:00:00Z");
  assert.equal(first.gameKey,revised.gameKey);
  assert.notEqual(first.signature,revised.signature);
  const black=item(fixture({headers:{...fixture().headers,White:"Adversário",Black:"Nazareno",Date:"2026.12.21"},
    white:"Adversário",black:"Nazareno",accuracy:{w:99,b:90},result:"0-1"}));
  const alien=item(fixture({headers:{...fixture().headers,Site:"https://www.chess.com/game/live/1"}}));
  const data=app.historyPlayerStats([{...first,id:1},{...revised,id:2},{...black,id:3},{...alien,id:4}],{lichess:"nazareno",chesscom:"outro"});
  assert.equal(data.saved,4);
  assert.equal(data.matched,2);
  assert.equal(data.average,85);
  assert.equal(data.white,80);
  assert.equal(data.black,90);
  assert.equal(data.wins,2);
  assert.equal(data.trend.length,2);
  assert.equal(data.counts.blunder??0,(revised.insights.w.counts.blunder??0)+(black.insights.b.counts.blunder??0));
});
test('Evolução • evita dupla identificação e não conta a partida de demonstração',()=>{
  const row=item(fixture());
  assert.equal(app.historyPlayerSide({...row,source:"",white:"A",black:"B"},{chesscom:"a",lichess:"b"}),null);
  assert.equal(app.historyPlayerStats([{...row,mode:"Demonstração"}],{lichess:"Nazareno"}).matched,0);
  assert.equal(app.historyPlayerStats([row],{lichess:"outro"}).average,null);
});
