var PF=I(wB());
const profileButton="rounded-xl bg-[#3d3a37] px-4 py-2 font-bold disabled:opacity-50";
const profileInput="mt-1 w-full rounded-xl border border-white/10 bg-[#21201d] px-3 py-2 text-white";
function ProfileView({onHistory,onImportGames}){
  const query=lQ();
  const stored=Co({queryKey:["local-profile"],queryFn:historyProfile,retry:false});
  const history=Co({queryKey:["analyses"],queryFn:()=>Kg.listAnalyses(),retry:false});
  const migration=Co({queryKey:["history-migration"],queryFn:historyMigrationStatus,retry:false});
  const [draft,setDraft]=DA.useState(historyEmptyProfile),[notice,setNotice]=DA.useState(null),
    [busy,setBusy]=DA.useState(false),[backup,setBackup]=DA.useState(null),[restore,setRestore]=DA.useState(false),
    [persist,setPersist]=DA.useState("");
  const photo=DA.useRef(null),file=DA.useRef(null);
  DA.useEffect(()=>{if(stored.data)setDraft(stored.data);},[stored.data]);
  const notify=(message,error=false)=>setNotice({message,error});
  const refresh=()=>Promise.all([
    query.invalidateQueries({queryKey:["local-profile"]}),query.invalidateQueries({queryKey:["analyses"]}),
    query.invalidateQueries({queryKey:["history-migration"]})]);
  const perform=async work=>{
    if(busy)return;setBusy(true);setNotice(null);
    try{await work()}catch(error){notify(error?.message??"Não foi possível concluir.",true)}
    finally{setBusy(false)}
  };
  const save=()=>perform(async()=>{
    const next=await historySaveProfile(draft);setDraft(next);await refresh();notify("Perfil salvo neste navegador.");
  });
  const exportBackup=()=>perform(async()=>{
    const data=await historyExport();
    downloadHistoryJSON(data,"capivarovisk-backup-"+new Date().toISOString().slice(0,10)+".json");
    notify(data.analyses.length+" análises e o perfil incluídos no backup. Guarde o arquivo em outro local.");
  });
  const importBackup=()=>perform(async()=>{
    if(!backup)throw Error("Escolha um arquivo de backup.");
    const result=await historyImport(await backup.text(),{restoreProfile:restore});
    if(result.profile)setDraft(result.profile);
    setBackup(null);if(file.current)file.current.value="";
    await refresh();notify(result.added+" análises importadas · "+result.duplicates+" já existiam. As análises anteriores foram preservadas.");
  });
  const uploadPhoto=async selected=>{
    if(!selected)return;
    if(selected.size>500*1024||!["image/png","image/jpeg","image/webp"].includes(selected.type)){
      notify("Escolha uma imagem PNG, JPEG ou WebP de até 500 KB.",true);return;
    }
    try{
      const data=await new Promise((resolve,reject)=>{
        const reader=new FileReader();
        reader.onload=()=>resolve(reader.result);reader.onerror=()=>reject(Error("Não consegui ler a imagem."));
        reader.readAsDataURL(selected);
      });
      const image=new Image();
      await new Promise((resolve,reject)=>{image.onload=resolve;image.onerror=()=>reject(Error("Imagem inválida."));image.src=data;});
      if(image.naturalWidth*image.naturalHeight>16000000)throw Error("Imagem muito grande em pixels; reduza-a e tente novamente.");
      setDraft(value=>({...value,avatar:data}));notify("Foto selecionada. Salve o perfil para aplicar.");
    }catch(error){notify(error.message,true)}
  };
  const legacyBackup=()=>{
    try{
      const raw=localStorage.getItem(historyLegacyKey);
      if(!raw)throw Error("Não existe uma cópia antiga neste navegador.");
      downloadHistoryJSON(raw,"capivarovisk-historico-legado.json");notify("Cópia original do histórico antigo baixada.");
    }catch(error){notify(error.message,true)}
  };
  const requestPersistence=()=>perform(async()=>{
    if(!navigator.storage?.persist){setPersist("O navegador não oferece esta opção. Continue fazendo backups.");return;}
    const granted=await navigator.storage.persist();
    setPersist(granted?"Armazenamento persistente autorizado. Ainda recomendamos backup externo.":"O navegador não concedeu persistência. Continue fazendo backups.");
  });
  const current=stored.data??historyEmptyProfile(),stats=historyPlayerStats(history.data?.analyses??[],current);
  const field=(key,label,type="text",placeholder="")=>PF.jsxs("label",{className:"block text-sm font-bold",children:[
    label,PF.jsx("input",{className:profileInput,type,value:draft[key]??"",placeholder,disabled:busy||stored.isPending,
      ...(type==="number"?{min:100,max:4000,step:1}:{maxLength:key==="name"?60:40}),
      onChange:e=>setDraft(old=>({...old,[key]:e.target.value}))})
  ]},key);
  const percent=value=>value==null?"—":kB(value)+"%";
  const metrics=[
    ["Partidas suas",stats.matched],["Precisão média",percent(stats.average)],
    ["Com brancas",percent(stats.white)],["Com pretas",percent(stats.black)],
    ["Brilhantes",stats.counts.brilliant??0],["Capivaradas",stats.counts.blunder??0],
    ["Erros",stats.counts.mistake??0],["Vitórias / empates / derrotas",stats.wins+" / "+stats.draws+" / "+stats.losses]
  ];
  return PF.jsxs("main",{className:"cap-profile mx-auto w-full max-w-2xl px-4 pb-16",children:[
    PF.jsxs("div",{className:"cap-profile-heading",children:[PF.jsx("h2",{className:"text-2xl font-black",children:"Meu perfil"}),
      PF.jsx("button",{type:"button",onClick:onHistory,className:profileButton,children:"Histórico"})]}),
    PF.jsxs("section",{className:"cap-profile-card",children:[
      PF.jsxs("div",{className:"cap-profile-identity",children:[
        draft.avatar?PF.jsx("img",{src:draft.avatar,alt:"Sua foto",className:"cap-profile-avatar"}):
          PF.jsx("span",{className:"cap-profile-avatar",children:(draft.name.trim()[0]||"?").toUpperCase()}),
        PF.jsxs("div",{children:[PF.jsx("strong",{children:draft.name||"Seu perfil local"}),
          PF.jsx("p",{className:"text-xs text-[var(--dim)]",children:"Sem conta ou senha. Dados neste navegador."}),
          PF.jsxs("div",{className:"cap-profile-actions",children:[
            PF.jsx("button",{type:"button",className:profileButton,disabled:busy,onClick:()=>photo.current?.click(),children:"Escolher foto"}),
            draft.avatar&&PF.jsx("button",{type:"button",className:profileButton,disabled:busy,
              onClick:()=>setDraft(value=>({...value,avatar:""})),children:"Remover foto"}),
            PF.jsx("input",{ref:photo,type:"file",accept:"image/png,image/jpeg,image/webp",className:"hidden",
              "aria-label":"Selecionar foto do perfil",onChange:e=>{const selected=e.target.files?.[0];e.target.value="";void uploadPhoto(selected)}})
          ]})
        ]})
      ]}),
      PF.jsxs("div",{className:"cap-profile-fields",children:[
        field("name","Nome","text","Seu nome"),field("rating","Rating informado","number","Opcional"),
        field("chesscom","Usuário Chess.com","text","Nome público"),field("lichess","Usuário Lichess","text","Nome público")
      ]}),
      PF.jsx("p",{className:"text-xs text-[var(--dim)]",children:"Os nomes públicos identificam seu lado nas partidas. Não são contas autenticadas. O rating informado é apenas do perfil; o rating usado na análise continua nas configurações."}),
      PF.jsx("button",{type:"button",className:"rounded-xl bg-[var(--accent)] px-4 py-3 font-bold disabled:opacity-50",disabled:busy||stored.isPending||!!stored.error,onClick:save,children:busy?"Aguarde…":"Salvar perfil"}),
      (current.chesscom||current.lichess)&&PF.jsxs("div",{className:"cap-profile-actions",children:[
        current.chesscom&&PF.jsx("button",{type:"button",className:profileButton,onClick:()=>onImportGames("chesscom",current.chesscom),children:"Importar do Chess.com"}),
        current.lichess&&PF.jsx("button",{type:"button",className:profileButton,onClick:()=>onImportGames("lichess",current.lichess),children:"Importar do Lichess"})
      ]}),
      stored.error&&PF.jsx("p",{role:"alert",className:"text-red-300",children:historyStorageError(stored.error)})
    ]}),
    PF.jsxs("section",{className:"cap-profile-card",children:[
      PF.jsx("h3",{className:"text-lg font-black",children:"Minha evolução"}),
      history.isPending?PF.jsx("p",{children:"Carregando histórico…"}):history.error?PF.jsx("p",{role:"alert",className:"text-red-300",children:"Não foi possível carregar as estatísticas."}):PF.jsxs(PF.Fragment,{children:[
        PF.jsx("p",{className:"text-sm text-[var(--dim)]",children:stats.saved+" análises salvas · "+stats.matched+" partidas únicas identificadas como suas."}),
        stats.matched===0?PF.jsx("p",{className:"text-sm",children:"Salve seus nomes públicos e analise suas partidas. As estatísticas contam apenas seu lado, não os lances do adversário."}):PF.jsxs(PF.Fragment,{children:[
          PF.jsx("div",{className:"cap-profile-metrics",children:metrics.map(([label,value])=>PF.jsxs("div",{children:[PF.jsx("span",{children:label}),PF.jsx("strong",{children:value})]},label))}),
          stats.opening&&PF.jsxs("p",{className:"text-sm",children:[PF.jsx("strong",{children:"Abertura mais jogada: "}),stats.opening[0]," · ",stats.opening[1]," partidas"]}),
          stats.weakness&&PF.jsxs("p",{className:"text-sm",children:[PF.jsx("strong",{children:"Maior proporção de erros graves: "}),kv[stats.weakness[0]]??stats.weakness[0]," · ",stats.weakness[1].errors," de ",stats.weakness[1].moves," decisões."]}),
          PF.jsx("h4",{className:"font-bold",children:"Últimas partidas · precisão"}),
          PF.jsx("ol",{className:"cap-profile-trend","aria-label":"Evolução da precisão, da partida mais antiga à mais recente",children:stats.trend.map(item=>
            PF.jsxs("li",{children:[
              PF.jsxs("div",{className:"cap-profile-trend-label",children:[PF.jsx("span",{title:item.title,children:item.date.split("-").reverse().join("/")+" · "+item.title}),PF.jsx("strong",{children:percent(item.accuracy)})]}),
              PF.jsx("div",{className:"cap-profile-track",children:PF.jsx("div",{style:{width:Math.max(0,Math.min(100,item.accuracy??0))+"%"}})})
            ]},item.id))}),
          PF.jsx("p",{className:"text-xs text-[var(--dim)]",children:"Média por partida, usando a análise mais recente de cada jogo. Revisões de versões diferentes podem empregar metodologias diferentes."})
        ]})
      ]})
    ]}),
    PF.jsxs("section",{className:"cap-profile-card",children:[
      PF.jsx("h3",{className:"text-lg font-black",children:"Backup e restauração"}),
      PF.jsx("p",{className:"text-sm text-[var(--dim)]",children:"O navegador pode perder dados ao limpar o armazenamento ou trocar de aparelho. Exporte o perfil, a foto e as avaliações completas para um arquivo JSON. O backup não inclui temas, sons ou cache da engine."}),
      migration.data?.migrated>0&&PF.jsx("p",{className:"text-sm text-green-300",children:migration.data.migrated+" análises antigas migradas para o novo histórico."}),
      migration.data?.skipped>0&&PF.jsx("p",{role:"alert",className:"text-amber-200",children:migration.data.skipped+" registros antigos não puderam ser convertidos. Baixe a cópia original para preservá-los."}),
      PF.jsxs("div",{className:"cap-profile-actions",children:[
        PF.jsx("button",{type:"button",disabled:busy,className:profileButton,onClick:exportBackup,children:"Exportar backup JSON"}),
        PF.jsx("button",{type:"button",disabled:busy,className:profileButton,onClick:()=>file.current?.click(),children:"Selecionar backup"}),
        PF.jsx("input",{ref:file,type:"file",accept:".json,application/json",className:"hidden","aria-label":"Selecionar backup JSON",
          onChange:e=>{const selected=e.target.files?.[0];if(!selected)return;
            if(selected.size>160*1024*1024){notify("Arquivo maior que 160 MB.",true);e.target.value="";return;}setBackup(selected);}})
      ]}),
      backup&&PF.jsxs("div",{className:"cap-profile-import",children:[
        PF.jsx("p",{className:"text-sm font-bold",children:backup.name}),
        PF.jsxs("label",{className:"flex items-center gap-2 text-sm",children:[PF.jsx("input",{type:"checkbox",checked:restore,onChange:e=>setRestore(e.target.checked)})," Restaurar também o perfil do arquivo"]}),
        PF.jsx("p",{className:"text-xs text-[var(--dim)]",children:"O conteúdo será mesclado. Avaliações iguais não serão duplicadas; nenhuma análise atual será substituída."}),
        PF.jsx("button",{type:"button",className:profileButton,disabled:busy,onClick:importBackup,children:"Importar e mesclar"})
      ]}),
      PF.jsx("button",{type:"button",className:profileButton,disabled:busy,onClick:requestPersistence,children:"Solicitar armazenamento persistente"}),
      persist&&PF.jsx("p",{role:"status",className:"text-xs text-[var(--dim)]",children:persist}),
      (()=>{try{return localStorage.getItem(historyLegacyKey)?PF.jsx("button",{type:"button",className:profileButton,onClick:legacyBackup,children:"Baixar cópia original (histórico antigo)"}):null}catch{return null}})()
    ]}),
    notice&&PF.jsx("p",{role:notice.error?"alert":"status",className:notice.error?"cap-profile-notice text-red-300":"cap-profile-notice text-green-300",children:notice.message})
  ]});
}
