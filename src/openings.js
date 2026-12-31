var oj = [[/St\. George Defense/i, "Defesa São Jorge"], [/Sicilian Defense: Najdorf/i, "Siciliana Najdorf"], [/Sicilian Defense: Dragon/i, "Siciliana Dragão"], [/Sicilian Defense/i, "Defesa Siciliana"], [/French Defense/i, "Defesa Francesa"], [/Caro-Kann/i, "Defesa Caro-Kann"], [/Pirc Defense/i, "Defesa Pirc"], [/Modern Defense/i, "Defesa Moderna"], [/Scandinavian Defense/i, "Defesa Escandinava"], [/Alekhine Defense/i, "Defesa Alekhine"], [/Ruy Lopez/i, "Ruy López"], [/Italian Game/i, "Abertura Italiana"], [/King's Gambit/i, "Gambito do Rei"], [/Vienna Game/i, "Abertura Vienense"], [/Philidor Defense/i, "Defesa Philidor"], [/Petrov/i, "Defesa Petrov"], [/Queen's Gambit Declined/i, "Gambito da Dama Recusado"], [/Queen's Gambit Accepted/i, "Gambito da Dama Aceito"], [/Queen's Gambit/i, "Gambito da Dama"], [/Slav Defense/i, "Defesa Eslava"], [/Nimzo-Indian/i, "Defesa Nimzo-Índia"], [/King's Indian/i, "Índia do Rei"], [/Queen's Indian/i, "Índia da Dama"], [/Dutch Defense/i, "Defesa Holandesa"], [/English Opening/i, "Abertura Inglesa"], [/Réti Opening/i, "Abertura Réti"], [/London System/i, "Sistema Londres"], [/Catalan/i, "Abertura Catalã"], [/Grünfeld/i, "Defesa Grünfeld"], [/Benoni/i, "Defesa Benoni"], [/King's Pawn Game/i, "Abertura do Peão do Rei"], [/Queen's Pawn Game/i, "Abertura do Peão da Dama"]];
function openingNamePt(A) {
  for (let [B, g] of oj) if (B.test(A)) return g;
  return A;
}

// As quatro primeiras partes da FEN distinguem turno, roque e en passant.
// Uma entrada 0 representa uma posição intermediária, ainda sem nome próprio.
function localOpening(game) {
  const seen = new Set([positionKey(game.startFen)]);
  const bookPlies = new Set();
  const book = {eco:"", name:"Abertura", variation:"", bookPlies, noveltyPly:null, theoryMoveAtNovelty:null};
  if(!seen.has(positionKey(new oA().fen()))) return book;
  for(const [i,move] of game.moves.slice(0,openingData.longest+1).entries()){
    const key=positionKey(move.fenAfter);
    if(seen.has(key)) break;
    seen.add(key);
    const entry=openingData.positions[key];
    if(entry){
      book.eco=entry[0];
      book.name=openingNamePt(entry[1]);
      book.variation=entry[1]===book.name?"":entry[1];
    }
    if(book.noveltyPly===null){
      if(entry===undefined)book.noveltyPly=i;
      else bookPlies.add(i);
    }
  }
  return book;
}
