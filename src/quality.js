// As pontuações internas são da perspectiva das brancas. Compare as alternativas
// na mesma raiz, para não confundir uma mudança de profundidade com perda real.
function sameDepth(a,b) {
  return !!a && !!b && a.depth>0 && a.depth===b.depth &&
    !a.terminal && !b.terminal && [a,b].every(l=>Number.isFinite(l.cp)||Number.isFinite(l.mate));
}
function equivalentMove(lines, uci) {
  const best=lines?.[0], candidate=lines?.find(line=>line.pv?.[0]===uci);
  if(!sameDepth(best,candidate)) return false;
  if(candidate.mate!=null || best.mate!=null)
    return candidate.mate!=null && candidate.mate===best.mate && candidate.mate!==0;
  return Math.abs(best.cp-candidate.cp)<=10;
}
function rootComparison(before,after,move) {
  const best=before?.lines?.[0], next=after?.lines?.[0];
  const candidate=before?.lines?.find(l=>l.pv?.[0]===move.uci);
  const paired=before?.comparison;
  const pairBest=paired?.lines?.find(l=>l.pv?.[0]===best?.pv?.[0]);
  const pairPlayed=paired?.lines?.find(l=>l.pv?.[0]===move.uci);
  if(next?.terminal) return {best,played:next,method:"terminal",confirmed:true};
  if(best?.pv?.[0]===move.uci && before.bestVerified!==false) return {best,played:best,method:"first",confirmed:true};
  if(sameDepth(pairBest,pairPlayed) && !paired.incomplete) {
    if(paired.lines[0]===pairBest)
      return {best:pairBest,played:pairPlayed,method:"paired",confirmed:true};
    // A busca restrita favoreceu o lance jogado, mas não revalidou todas as outras alternativas.
    if(paired.lines[0]===pairPlayed)
      return {best:pairBest,played:pairPlayed,method:"paired-reversed",confirmed:false};
  }
  if(sameDepth(best,candidate) && !before.incomplete) return {best,played:candidate,method:"multipv",confirmed:true};
  return {best,played:next,method:"successor",confirmed:false};
}
function comparisonLabel(comparison) {
  if(!comparison)return "";
  const labels={terminal:"Desfecho confirmado",first:"Primeira opção da busca",paired:"Comparação direcionada na mesma raiz",multipv:"Comparação MultiPV na mesma raiz",successor:"Estimativa provisória entre posições","paired-reversed":"Busca direcionada mudou a ordem; melhor global provisório"};
  return labels[comparison.method]+(comparison.depthBefore?" · prof. "+comparison.depthBefore+(comparison.depthAfter!==comparison.depthBefore?" / "+comparison.depthAfter:""):"")+".";
}
function decisionAccuracy(moves){
  const decisions=moves.filter(move=>!move.forced);
  if(!decisions.length)return moves.length?100:0;
  return decisions.reduce((sum,move)=>sum+move.accuracy,0)/decisions.length;
}
function refinementReport(first,second){
  const a=first.lines[0],b=second.lines[0];
  if(!a || !b)return null;
  const changed=a.pv?.[0]!==b.pv?.[0];
  const volatile=a.mate!==b.mate || Math.abs(a.cp-b.cp)>=70;
  return {from:first.depth,to:second.depth,changed,volatile};
}
function refinementLabel(report){
  if(!report)return "";
  const detail=report.changed?"a primeira escolha mudou":report.volatile?"a avaliação mudou de forma relevante":"a primeira escolha se manteve";
  return `Reanálise · profundidade ${report.from} → ${report.to} · ${detail}.`;
}
// Conservar uma avaliação mais profunda já disponível, inclusive da nuvem.
function preferEvaluation(first,next){
  if(!next.lines.length || next.depth<first.depth || first.source==="tablebase" || first.source==="terminal")return first;
  return {...next,refinement:refinementReport(first,next)};
}
function reviewLines(review, move){
  const score=review.evals[move.ply], variations=score?.lines?.filter(line=>line.pv?.length).slice(0,3);
  if(!variations?.length)return null;
  const text=refinementLabel(score.refinement);
  const compared=score.comparison?.lines?.filter(l=>l.pv?.length);
  const brilliantLines=score.brilliancePair?.lines?.filter(l=>l.pv?.length);
  const source=score.source==="tablebase"?"Base de finais":score.source==="cloud"?"Nuvem":"Stockfish";
  return N.jsxs("div",{className:"cap-engine-lines",children:[
    N.jsx("p",{className:"mt-3 font-bold",children:source+" · "+variations.length+(variations.length===1?" linha":" linhas")+
      (score.depth && score.source!=="tablebase"?" · prof. "+score.depth:"")}),
    ...variations.map((line,index)=>N.jsxs("div",{className:"cap-line",children:[
      N.jsx("b",{children:formatEval(line)}),N.jsx("span",{children:variationSan(move.fenBefore,line.pv,6).join(" ")})
    ]},index)),
    N.jsx("p",{className:"cap-note",children:"Posição antes do lance. Valores positivos favorecem as brancas."}),
    text&&N.jsx("p",{className:"cap-note",children:text}),
    move.comparison&&N.jsx("p",{className:"cap-note",children:comparisonLabel(move.comparison)}),
    move.brilliantEvidence&&N.jsx("p",{className:"cap-note",children:"Brilhante verificado: prof. "+move.brilliantEvidence.depth+" · diferença "+Math.round(move.brilliantEvidence.cpLoss)+" cp."}),
    brilliantLines?.length>=2&&move.brilliantKind&&score.brilliancePair?.depth!==score.comparison?.depth&&N.jsxs("div",{children:[
      N.jsx("p",{className:"cap-note",children:"Busca do brilhante:"}),
      ...brilliantLines.map((line,index)=>N.jsxs("div",{className:"cap-line",children:[
        N.jsx("b",{children:formatEval(line)}),N.jsx("span",{children:variationSan(move.fenBefore,line.pv,6).join(" ")})
      ]},"brilliance-"+index))
    ]}),
    compared?.length>=2&&move.comparison?.method.startsWith("paired")&&N.jsxs("div",{children:[
      N.jsx("p",{className:"cap-note",children:"Busca direcionada:"}),
      ...compared.map((line,index)=>N.jsxs("div",{className:"cap-line",children:[
        N.jsx("b",{children:formatEval(line)}),N.jsx("span",{children:variationSan(move.fenBefore,line.pv,6).join(" ")})
      ]},"paired-"+index))
    ]})
  ]},move.ply);
}
