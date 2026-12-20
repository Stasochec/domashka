const preferences = {
  get(key, fallback) {
    try { return localStorage.getItem('planner.look.' + key) || fallback; }
    catch { return fallback; }
  },
  set(key,value) {
    try { localStorage.setItem('planner.look.' + key, value); } catch {}
  }
};
let classicMode = preferences.get('layout','modern') === 'classic';
const lightThemes = {
  mint: ['Мята','#126948','#daf3e3','#f7f8f5','#143f30','#219660'],
  sky: ['Небо','#2364ae','#dcedff','#f4f8fe','#143c69','#388cea'],
  lilac: ['Сирень','#7146b5','#ebe2ff','#f8f6fe','#40236f','#9463dd'],
  rose: ['Сакура','#ad3860','#ffe2ec','#fff6f9','#712445','#dd5c89'],
  citrus: ['Мандарин','#ad491c','#ffe5cc','#fff8f1','#70361a','#ec773e'],
  honey: ['Мёд','#8f5908','#fff0b9','#fffaf0','#5a390b','#cc8b14'],
  light: ['Классика','#4f46e5','#e6e9ff','#f1f3f7','#252660','#6366f1']
};
const darkThemes = {
  forest: ['Хвоя','#70d9a6','#204b3c','#101917','#1a2623','#163327'],
  midnight: ['Полночь','#75c5ff','#163659','#060913','#0e1526','#102e47'],
  iris: ['Аметист','#c29aff','#412965','#181323','#271e36','#321758'],
  cherry: ['Вишня','#ff92b5','#60213f','#210f19','#321b27','#55132e'],
  ember: ['Закат','#ffb088','#613523','#201613','#32231d','#512614'],
  dark: ['Графит','#a5afff','#303453','#0c0d10','#17181d','#222651'],
  emerald: ['Изумруд','#4fdaac','#104739','#05100c','#0a1e17','#05382b']
};
const themes={...lightThemes,...darkThemes};
function getTheme(){
  const fallback=classicMode?(['light','dark','midnight','emerald'].includes(localStorage.getItem('app_theme'))?localStorage.getItem('app_theme'):'dark'):'mint';
  const choice=preferences.get(classicMode?'classic':'modern',fallback);
  return Object.hasOwn(themes,choice)?choice:fallback;
}
let themeId=getTheme();
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
function animateIn(node,from,duration=300,delay=0){
  if(!node||reduced.matches)return;
  node.animate([from,{opacity:1,transform:'none'}],{duration,delay,easing:'cubic-bezier(.2,.72,.22,1)',fill:'backwards'});
}
function updateAppearance(){
  const [name,main,hero,bg,shade,detail]=themes[themeId];
  const dark=Object.hasOwn(darkThemes,themeId);
  const body=document.body;
  body.classList.toggle('dark',dark);
  body.classList.toggle('is-classic',classicMode);
  $('#modern').hidden=classicMode;
  $('#classic').hidden=!classicMode;
  const vars={
    main,hero,bg,accent:main,paper:dark?shade:'#fff',white:dark?detail:'#fff',
    heroink:dark?'#fff':shade,fill:dark?main:detail,
    ink:dark?'#f5f6fa':'#222830',
    muted:dark?'#c1c5d2':'#606774',faint:dark?'#a7aaba':'#737c87',
    soft:'color-mix(in srgb,var(--main) 10%,var(--paper))',
    line:'color-mix(in srgb,var(--ink) 12%,var(--paper))',
    check:'color-mix(in srgb,var(--ink) 30%,var(--paper))',
    grid:'color-mix(in srgb,var(--main) 7%,transparent)'
  };
  for(const [k,v] of Object.entries(vars))body.style.setProperty('--'+k,v);
  const palette=$('[data-action="theme"]');
  palette.title='Цветовая тема · '+name;
  palette.innerHTML=icon('palette',22);
  classicTheme(themeId,name);
}
function chooseTheme(){
  const group=(label,list,symbol)=>`<h3 class="family">${icon(symbol,17)}${label}</h3><div class="swatches">${Object.entries(list).map(([key,[name,main,hero,bg]])=>
    `<button data-color="${key}" aria-pressed="${key===themeId}" style="--sample:${main};--wash:${hero};--base:${bg}">
      <span class="sample"><b></b><i>${icon('check',15)}</i></span>${name}</button>`).join('')}</div>`;
  show('Цветовая тема',group('Светлые',lightThemes,'sun')+group('Тёмные',darkThemes,'moon')+
    '<button class="primary confirm" data-action="close">Готово</button>');
  modal.querySelectorAll('[data-color]').forEach((el,i)=>{
    animateIn(el,{opacity:0,transform:'translateY(6px)'},230,i*16);
    el.onclick=()=>{
      themeId=el.dataset.color;
      preferences.set(classicMode?'classic':'modern',themeId);
      updateAppearance();
      modal.querySelectorAll('[data-color]').forEach(b=>b.setAttribute('aria-pressed',b===el));
    };
  });
}
function changeDesign(){
  const resumeModern=classicMode&&oldAdding;
  const resumeClassic=!classicMode&&modal.open&&!!$('#entry');
  if(resumeClassic){
    old('#add-hw-subject').value=$('#subject').value;
    old('#selected-subject-label').textContent=$('#subject').value||'Выберите предмет из списка...';
    old('#add-hw-date').value=$('#due').value;
    old('#add-hw-task').value=$('#taskText').value;
    old('#smart-date-helper').textContent=$('#hint').textContent;
    modal.close();
  }
  const draft=tab==='plan'&&!resumeModern?Array.from((classicMode?classicRoot:document).querySelectorAll('input[name="lesson"]'),e=>e.value):null;
  const change=()=>{
    oldAdding=resumeClassic;
    classicMode=!classicMode;
    preferences.set('layout',classicMode?'classic':'modern');
    themeId=getTheme();
    updateAppearance();
    render();
    const root=classicMode?classicRoot:document;
    if(draft)root.querySelectorAll('input[name="lesson"]').forEach((e,i)=>e.value=draft[i]??'');
    root.querySelector('[data-action="design"]').focus({preventScroll:true});
    window.scrollTo(0,0);
    if(resumeModern)restoreEntry();
  };
  if(document.startViewTransition&&!reduced.matches)document.startViewTransition(change);
  else {change();animateIn($(classicMode?'#classic':'#modern'),{opacity:0,transform:'translateY(8px)'})}
}
