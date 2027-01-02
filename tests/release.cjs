const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const crypto=require('node:crypto');
const {engineFiles,sha256}=require('../tools/extract-stockfish.cjs');
const root=path.resolve(__dirname,'..');
const read=file=>fs.readFileSync(path.join(root,file),'utf8');
const assets=JSON.parse(read('licenses/assets.json'));

test('Distribuição • apenas os conjuntos ativos e nenhuma referência ao pacote removido',()=>{
  const modules=JSON.parse(read('src/modules.json'));
  assert.ok(!modules.includes('assets/neo'));
  assert.ok(!fs.existsSync(path.join(root,'src/assets/neo.js')));
  for(const mod of modules){
    assert.doesNotMatch(read('src/'+mod+'.js'),/\b(?:neoPieces|defaultMp3)\b/);
  }
  assert.doesNotMatch(read('index.html'),/\b(?:neoPieces|defaultMp3)\b|data:audio\/(?:mpeg|mp3);base64,/i);
  assert.equal((read('src/assets/pieces.js').match(/data:image\/svg\+xml;base64,/g)||[]).length,12);
});

test('Procedência • 24 imagens exatamente iguais aos blobs de origem',()=>{
  const cburnett=vm.runInNewContext(read('src/assets/pieces.js')+';({wK:$b,wQ:A5,wR:B5,wB:g5,wN:Q5,wP:C5,bK:I5,bQ:E5,bR:f5,bB:w5,bN:e5,bP:D5})');
  const chessnut=vm.runInNewContext(read('src/assets/chessnut.js')+';chessnutPieces');
  for(const [name,pack] of Object.entries({cburnett,chessnut})){
    assert.equal(Object.keys(pack).length,12);
    for(const [key,value] of Object.entries(pack)){
      const b=Buffer.from(value.split(',')[1],'base64');
      const sha=crypto.createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');
      assert.equal(sha,assets.svgGitBlobSha1[name][key[0]+key[1].toUpperCase()+'.svg']);
    }
  }
});

test('Motor • binários incorporados preservados e identificados',()=>{
  const files=engineFiles();
  assert.equal(sha256(files['stockfish-19-lite-single.wasm']),assets.stockfish.wasmSha256);
  assert.equal(sha256(files['stockfish-19-lite-single.js']),assets.stockfish.embeddedJsSha256);
});

test('Licenças • avisos completos presentes no HTML offline e versão consistente',()=>{
  const html=read('index.html'),app=read('src/app.js');
  const match=html.match(/const thirdPartyNotices=(.+);\n/);
  assert.ok(match,'Avisos no HTML portátil');
  const notices=JSON.parse(match[1]);
  for(const file of ['LICENSE.md','licenses/README.md','licenses/STOCKFISH-GPL-3.0.txt','licenses/CBURNETT-GPL-2.0.txt','licenses/CBUNNETT-BSD-3.txt','licenses/CHESSNUT-APACHE-2.0.txt','licenses/CHESSNUT-COPYRIGHT.txt','licenses/CHESS-JS-BSD-2-CLAUSE.txt','licenses/REACT-MIT.txt','licenses/TANSTACK-QUERY-MIT.txt','licenses/TAILWIND-MIT.txt','licenses/LUCIDE-ISC.txt','data/CC0.txt']){
    assert.equal(notices[file],read(file),file);
  }
  const version=read('README.md').match(/^# Capivarovisk (\d+\.\d+\.\d+)/m)?.[1];
  assert.ok(version);
  assert.ok(html.includes('<title>Capivarovisk '+version+' —'));
  assert.ok(app.includes('children: "'+version+'"'));
});
