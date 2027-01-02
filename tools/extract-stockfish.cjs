// Extrai a distribuição de Stockfish realmente embutida no Capivarovisk.
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const crypto=require('node:crypto');
function engineFiles(){
  const {z5,W5}=vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../src/vendor/stockfish.js'),'utf8')+';({z5,W5})');
  return {'stockfish-19-lite-single.js':Buffer.from(z5),'stockfish-19-lite-single.wasm':Buffer.from(W5.split(',')[1],'base64')};
}
function sha256(data){return crypto.createHash('sha256').update(data).digest('hex');}
if(require.main===module){
  const target=process.argv[2];
  if(!target)throw Error('Uso: node tools/extract-stockfish.cjs <pasta>');
  fs.mkdirSync(target,{recursive:true});
  for(const [name,data] of Object.entries(engineFiles())){
    fs.writeFileSync(path.join(target,name), data);
    console.log(sha256(data)+'  '+name);
  }
}
module.exports={engineFiles,sha256};
