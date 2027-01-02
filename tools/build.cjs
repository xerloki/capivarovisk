// Compila a página portátil, sem instalar pacotes nem fazer requisições.
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const modules = require('../src/modules.json');
const Chess = vm.runInNewContext(read('src/vendor/chess.js')+';oA', {I:()=>null,fB:()=>null});

function buildBook(){
  const positions = Object.create(null);
  const codes = new Set();
  const edges = new Map();
  let longest=0;
  const lines=read('data/eco.tsv').trimEnd().split(/\r?\n/).slice(1);
  const start=new Chess().fen();
  for(const row of lines){
    const [code,name,pgn]=row.split('\t');
    if(!/^[A-E]\d\d$/.test(code)||!name||!pgn) throw Error(row);
    codes.add(code);
    const moves=pgn.replace(/\d+\.\s*/g,'').trim().split(/\s+/);
    longest=Math.max(longest,moves.length);
    let fen=start;
    for(const san of moves){
      const edge=fen+' '+san;
      if(!edges.has(edge)){
        const board=new Chess(fen);
        board.move(san);
        edges.set(edge,board.fen().split(' ').slice(0,4).join(' ')+' 0 1');
      }
      fen=edges.get(edge);
      positions[fen.slice(0,-4)]??=0;
    }
    positions[fen.slice(0,-4)]=[code,name];
  }
  const count=Object.keys(positions).length;
  console.log(`${lines.length} linhas ECO, ${codes.size} códigos, ${count} posições, até ${longest} meios-lances.`);
  return {positions,longest,lines:lines.length,codes:codes.size};
}
const book=JSON.stringify(buildBook()).replaceAll('<','\\u003c');
const parts=modules.map(name=>'// src/'+name+'.js\n'+read('src/'+name+'.js'));
const noticeFiles=['LICENSE.md','licenses/README.md',...fs.readdirSync(path.join(root,'licenses')).filter(file=>file.endsWith('.txt')).sort().map(file=>'licenses/'+file),'data/CC0.txt'];
const notices=JSON.stringify(Object.fromEntries(noticeFiles.map(file=>[file,read(file)]))).replaceAll('<','\\u003c');
const script='(()=>{\nconst openingData='+book+';\nconst thirdPartyNotices='+notices+';\n'+parts.join('\n;\n')+'\n})();';
new vm.Script(script);
if(/<\/script\s*>/i.test(script))throw Error('Fechamento de script dentro do código');
const html=read('src/page.html').replace('@@STYLES@@',()=>read('src/styles.css')).replace('@@APP@@',()=>script);
if (process.argv.includes('--check')){
  if(html!==read('index.html'))throw Error('Rode node tools/build.cjs e inclua index.html atualizado.');
}else fs.writeFileSync(path.join(root,'index.html'),html);
