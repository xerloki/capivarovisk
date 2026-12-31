// As pontuações internas são da perspectiva das brancas. Compare as alternativas
// na mesma raiz, para não confundir uma mudança de profundidade com perda real.
function equivalentMove(lines, uci) {
  const best=lines?.[0], candidate=lines?.find(line=>line.pv?.[0]===uci);
  if(!candidate || !best || candidate.terminal || best.terminal) return false;
  if(candidate.mate!=null || best.mate!=null)
    return candidate.mate!=null && candidate.mate===best.mate && candidate.mate!==0;
  return Number.isFinite(candidate.cp) && Number.isFinite(best.cp) &&
    Math.abs(best.cp-candidate.cp)<=10 && Math.abs(best.depth-candidate.depth)<=1;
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
  const source=score.source==="tablebase"?"Base de finais":score.source==="cloud"?"Nuvem":"Stockfish";
  return N.jsxs("details",{className:"cap-lines",children:[
    N.jsx("summary",{children:source+" · "+variations.length+(variations.length===1?" linha":" linhas")+
      (score.depth && score.source!=="tablebase"?" · prof. "+score.depth:"")}),
    ...variations.map((line,index)=>N.jsxs("div",{className:"cap-line",children:[
      N.jsx("b",{children:formatEval(line)}),N.jsx("span",{children:variationSan(move.fenBefore,line.pv,6).join(" ")})
    ]},index)),
    N.jsx("p",{className:"cap-note",children:"Posição antes do lance. Valores positivos favorecem as brancas."}),
    text&&N.jsx("p",{className:"cap-note",children:text})
  ]},move.ply);
}
