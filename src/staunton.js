// Peças originais do Capivarovisk, desenhadas em uma grade de 100 unidades.
function tournamentSet() {
  const shapes = {
    p: ['M28 78Q39 69 41 49C26 38 34 17 50 17S74 38 59 49Q61 69 72 78Z',
        'M38 49Q50 52 62 49M36 54H64'],
    r: ['M24 78L30 69 33 41 23 33 21 14H34V23H43V14H57V23H66V14H79L77 33 67 41 70 69 76 78Z',
        'M24 33H76M32 41H68M30 69H70'],
    n: ['M21 78Q26 67 39 60C48 55 53 47 51 41L39 51 31 52 23 60Q14 61 12 51L14 45 33 21 32 10 44 17 52 9 55 17C79 26 84 45 79 77Z',
        'M54 24C71 36 72 52 67 66M34 33L40 30M19 50L21 48M26 76H76'],
    b: ['M22 78Q41 70 40 57C16 41 45 23 50 14C55 23 84 41 60 57Q59 70 78 78Z',
        'M36 56Q50 60 64 56M35 62H65M59 25L47 40'],
    q: ['M27 77L30 63 14 28 35 46 32 20 45 42 50 12 55 42 68 20 65 46 86 28 70 63 73 77Z',
        'M29 61Q50 56 71 61M29 68Q50 63 71 68'],
    k: ['M26 78L29 61C7 47 12 25 32 28L46 33V23H38V15H46V7H54V15H62V23H54V33L68 28C88 25 93 47 71 61L74 78Z',
        'M29 61Q50 55 71 61M28 68Q50 62 72 68M50 34V50M33 38Q41 41 42 50M67 38Q59 41 58 50']
  };
  const result={};
  for (const color of ['w','b']) for(const [kind,[body,detail]] of Object.entries(shapes)){
    const white=color==='w', edge=white?'#34322e':'#171614', ink=white?'#494640':'#a8a6a0';
    const balls=kind==='q'?[[14,26],[32,19],[50,12],[68,19],[86,26]]:kind==='b'?[[50,13]]:[];
    const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100">
      <defs><linearGradient id="a" x2="0.88" y2="0.4"><stop stop-color="${white?'#fff':'#53534f'}"/><stop offset=".6" stop-color="${white?'#fffcf4':'#302f2d'}"/><stop offset="1" stop-color="${white?'#e8e3d9':'#222120'}"/></linearGradient></defs>
      <ellipse cx="50" cy="89" rx="35" ry="5" opacity=".15"/>
      <g stroke="${edge}" stroke-width="3.6" stroke-linejoin="round" stroke-linecap="round" fill="url(#a)">
      <path d="${body}"/><path d="${detail}" fill="none" stroke="${ink}" stroke-width="3.2"/>
      ${balls.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="4.7" stroke-width="2.8"/>`).join('')}
      <path d="M18 88Q18 76 28 76H72Q82 76 82 88Z"/>
      <path d="M26 81H74" stroke="${white?'#fff':'#615f59'}" stroke-width="2"/>
      </g></svg>`;
    result[color+kind]='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
  }
  return result;
}
