// Testes do transporte e da privacidade sem atingir a conta real.
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const source=fs.readFileSync(path.join(__dirname,'../src/analytics.js'),'utf8');
const create=vm.runInNewContext(source.slice(0,source.lastIndexOf('const usageAnalytics ='))+';createUsageAnalytics',{URL,URLSearchParams});
function fixture(opts={}){
  const requests=[],listeners=new Set();
  const document={
    visibilityState:'visible',referrer:'https://example.org/partida?nome=privado#resultado',
    addEventListener(type,fn){if(type==='visibilitychange')listeners.add(fn)},
    removeEventListener(type,fn){if(type==='visibilitychange')listeners.delete(fn)}
  };
  const env={
    document,navigator:{onLine:true},location:{origin:'https://xerloki.github.io',pathname:'/capivarovisk/',search:'?pgn=privado',hash:'#dados-secretos'},
    screen:{width:393},fetch(url,options){requests.push({url:new URL(url),options});return Promise.resolve({})},
    ...opts
  };
  env.top=env;
  const tracking=create('capivarovisk',env);
  return {tracking,requests,env,document,listeners,show(){document.visibilityState='visible';for(const fn of [...listeners])fn()}};
}
test('Analytics • uma visita por documento, somente campos permitidos e sem credenciais',()=>{
  const {tracking,requests}=fixture();
  tracking.setEnabled(true);tracking.setEnabled(true);
  tracking.setEnabled(false);tracking.setEnabled(true);
  assert.equal(requests.length,1);
  const {url,options}=requests[0];
  assert.equal(url.origin,'https://capivarovisk.goatcounter.com');
  assert.equal(url.pathname,'/count');
  assert.deepEqual(Object.fromEntries(url.searchParams),{p:'/capivarovisk/',t:'Capivarovisk',r:'https://example.org',s:'400'});
  assert.deepEqual({...options},{method:'GET',mode:'no-cors',credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store',keepalive:true});
});
test('Analytics • eventos fixos, repetidos de propósito e sem dados das partidas',()=>{
  const {tracking,requests}=fixture();
  tracking.setEnabled(true);
  for(const name of ['analise-concluida','analise-concluida','analise-reaberta','importacao-chesscom','importacao-lichess','compartilhamento','exportacao-compartilhavel','pgn=privado','constructor','__proto__'])tracking.track(name);
  assert.equal(requests.length,8);
  for(const {url} of requests.slice(1)){
    assert.equal(url.searchParams.get('e'),'true'); assert.equal(url.searchParams.get('ns'),'true');
    assert.deepEqual([...url.searchParams.keys()].sort(),['e','ns','p','s','t']);
    assert.doesNotMatch(url.toString(),/privado|secretos|example\.org/);
  }
  assert.equal(requests[1].url.searchParams.get('p'),'analise-concluida');
  assert.equal(requests[2].url.searchParams.get('p'),'analise-concluida');
});
test('Analytics • DNT/GPC, offline, file, localhost, testes automáticos e outros domínios ficam fora',()=>{
  for(const opts of [{navigator:{onLine:false}},{navigator:{doNotTrack:'1'}},{navigator:{globalPrivacyControl:true}},{navigator:{webdriver:true}},{doNotTrack:'yes'},{location:{origin:'null',pathname:'/capivarovisk/'}},{location:{origin:'http://localhost:8000',pathname:'/capivarovisk/'}},{location:{origin:'https://xerloki.github.io',pathname:'/outro/'}},{location:{origin:'https://example.org',pathname:'/capivarovisk/'}}]){
    const {tracking,requests}=fixture(opts);tracking.setEnabled(true);tracking.track('analise-concluida');assert.equal(requests.length,0,JSON.stringify(opts));
  }
  const f=fixture();f.env.top={};f.tracking.setEnabled(true);f.tracking.track('analise-concluida');assert.equal(f.requests.length,0);
  const local=fixture();for(const bad of ['', 'https://evil.test/count','a/b','-abc']){const t=create(bad,local.env);t.setEnabled(true);t.track('analise-concluida')}
  assert.equal(local.requests.length,0);
});
test('Analytics • ativação, desativação e visibilidade antes de registrar acesso',()=>{
  const f=fixture();f.document.visibilityState='hidden';
  f.tracking.track('analise-concluida');f.tracking.setEnabled(true);f.tracking.setEnabled(true);
  assert.equal(f.requests.length,0);assert.equal(f.listeners.size,1);
  f.tracking.setEnabled(false);assert.equal(f.listeners.size,0);f.show();assert.equal(f.requests.length,0);
  f.tracking.setEnabled(true);assert.equal(f.requests.length,1);
  f.tracking.setEnabled(false);f.tracking.track('analise-concluida');assert.equal(f.requests.length,1);
});
test('Analytics • bloqueio ou falha de rede não interrompe a aplicação nem cria reenvios',async()=>{
  let calls=0;
  const f=fixture({fetch(){calls++;return Promise.reject(Error('offline'))}});
  assert.doesNotThrow(()=>{f.tracking.setEnabled(true);f.tracking.track('analise-concluida')});
  await new Promise(resolve=>setImmediate(resolve));assert.equal(calls,2);
  f.tracking.setEnabled(true);assert.equal(calls,2);
  const g=fixture({fetch(){throw Error('blocked')}});assert.doesNotThrow(()=>g.tracking.setEnabled(true));assert.doesNotThrow(()=>g.tracking.track('analise-concluida'));
});
test('Analytics • sessão offline não envia depois; novas ações online podem contar',()=>{
  const f=fixture({navigator:{onLine:false}});f.tracking.setEnabled(true);f.tracking.track('analise-concluida');
  assert.equal(f.requests.length,0);f.env.navigator.onLine=true;f.tracking.setEnabled(true);
  assert.equal(f.requests.length,0);f.tracking.track('analise-concluida');assert.equal(f.requests.length,1);
});
