var BC = ["brilliant", "great", "best", "excellent", "good", "book", "inaccuracy", "mistake", "miss", "blunder"],
  gC = "Capivarovisk",
  categories = {
    brilliant: {
      label: "Brilhante",
      symbol: "!!",
      color: "#26c2a3"
    },
    great: {
      label: "Excelente",
      symbol: "!",
      color: "#749bbf"
    },
    best: {
      label: "Melhor",
      symbol: "★",
      color: "#81b64c"
    },
    excellent: {
      label: "Ótimo",
      symbol: "",
      color: "#81b64c"
    },
    good: {
      label: "Bom",
      symbol: "✓",
      color: "#a3c585"
    },
    book: {
      label: "Livro",
      symbol: "",
      color: "#c9a27e"
    },
    inaccuracy: {
      label: "Imprecisão",
      symbol: "?!",
      color: "#f7c631"
    },
    mistake: {
      label: "Erro",
      symbol: "?",
      color: "#e58f2a"
    },
    miss: {
      label: "Chance Perdida",
      symbol: "✕",
      color: "#e03c31"
    },
    blunder: {
      label: "Capivarada",
      symbol: "??",
      color: "#ca3431"
    }
  },
  SC = {
    fast: {
      label: "Rápida",
      movetimeMs: 350,
      multiPv: 3,
      hint: "~0,35 s por posição"
    },
    balanced: {
      label: "Equilibrada",
      movetimeMs: 900,
      multiPv: 3,
      hint: "~0,9 s por posição"
    },
    deep: {
      label: "Profunda",
      movetimeMs: 2200,
      multiPv: 3,
      hint: "~2,2 s por posição"
    }
  };

// Análises salvas antes da 1.6.6 podem trazer a categoria removida; exibem como Bom.
categories.tricky = categories.good;
