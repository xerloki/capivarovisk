// Estatísticas agregadas da instância oficial. Não carrega scripts de terceiros.
// O endereço /count é público; não inserir chaves API nem credenciais aqui.
const USAGE_ACCOUNT = "capivarovisk";
const usageEvents = Object.freeze({
  "analise-concluida": "Análise concluída (Stockfish)",
  "analise-reaberta": "Análise reutilizada do histórico",
  "importacao-chesscom": "Partida selecionada do Chess.com",
  "importacao-lichess": "Partida selecionada do Lichess",
  "compartilhamento": "Compartilhamento pelo sistema",
  "exportacao-compartilhavel": "Resumo ou cartão copiado/baixado"
});
function createUsageAnalytics(account, env) {
  const endpoint = typeof account === "string" && /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(account)
    ? `https://${account}.goatcounter.com/count` : null;
  let enabled = false, pageAttempted = false, waiting = false;
  const doc = env.document, nav = env.navigator;
  function eligible() {
    return !!endpoint && enabled && env.location?.origin === "https://xerloki.github.io" &&
      /^\/capivarovisk\/(?:index\.html)?$/.test(env.location.pathname) && env.top === env &&
      nav.onLine !== false && nav.webdriver !== true && nav.globalPrivacyControl !== true &&
      ![nav.doNotTrack,env.doNotTrack,nav.msDoNotTrack].some(value => /^(1|yes)$/i.test(String(value))) &&
      doc.visibilityState !== "prerender";
  }
  function transmit(path, title, event) {
    if (!eligible()) return false;
    try {
      // Contrato do pixel /count: p, t, e, ns, s. Sem query atual, hash,
      // referer completo, PGN, nomes, rating, FEN, identificadores ou cookies.
      const params = new URLSearchParams({p:path,t:title});
      if (event) { params.set("e","true"); params.set("ns","true"); }
      else {
        // Somente o domínio de origem; não repassa caminhos, parâmetros ou fragmentos.
        try {
          const ref = new URL(doc.referrer);
          if (/^https?:$/.test(ref.protocol) && ref.origin !== env.location.origin) params.set("r",ref.origin);
        } catch {}
      }
      const width = Number(env.screen?.width);
      if (Number.isFinite(width) && width >= 200 && width <= 10000) params.set("s",String(Math.round(width/100)*100));
      // Sem credenciais, sem referrer HTTP, sem dependência de CORS ou resposta.
      // Não aguardamos a requisição, nem repetimos/armazenamos eventos offline.
      Promise.resolve(env.fetch(`${endpoint}?${params}`, {
        method:"GET",mode:"no-cors",credentials:"omit",referrerPolicy:"no-referrer",cache:"no-store",keepalive:true
      })).catch(()=>{});
      return true;
    } catch { return false; }
  }
  function visit() {
    if (pageAttempted || !enabled || doc.visibilityState === "hidden" || doc.visibilityState === "prerender") return;
    // Uma tentativa por documento, inclusive quando React monta efeitos duas vezes.
    pageAttempted = true;
    transmit("/capivarovisk/","Capivarovisk",false);
  }
  function onVisibility() {
    if (doc.visibilityState !== "visible") return;
    doc.removeEventListener("visibilitychange",onVisibility); waiting = false;
    visit();
  }
  return {
    setEnabled(value) {
      enabled = value === true;
      if (!enabled) {
        if (waiting) doc.removeEventListener("visibilitychange",onVisibility);
        waiting = false; return;
      }
      if (pageAttempted) return;
      if (["hidden","prerender"].includes(doc.visibilityState)) {
        if (!waiting) {doc.addEventListener("visibilitychange",onVisibility); waiting = true;}
      } else visit();
    },
    track(name) {
      if (Object.prototype.hasOwnProperty.call(usageEvents,name)) transmit(name,usageEvents[name],true);
    }
  };
}
const usageAnalytics = typeof window === "undefined" ? {setEnabled(){},track(){}} : createUsageAnalytics(USAGE_ACCOUNT,window);
