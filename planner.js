const $ = selector => document.querySelector(selector);
const icons = {
  layout:'<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M3 10h18M10 10v10"/>',
  palette:'<path d="M12 2a10 10 0 1 0 0 20c3 0 1.8-2.8 1.4-4-.5-1.5.7-2.9 2.4-2.9h2C26 15 21 2 12 2Z"/><path stroke-width="3" d="M7 14h.01M8 9h.01M12 6.8h.01M16.5 9h.01"/>',
  day:'<rect x="4" y="5" width="16" height="16" rx="3"/><path d="M8 3v4m8-4v4M4 10h16m-11 5 2 2 4-4"/>',
  week:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M8 3v4m8-4v4M3 10h18m-13 4h.1m4 0h.1m4 0h.1M8 17h.1m4 0h.1"/>',
  plan:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M3 15h18M9 4v16"/>',
  moon:'<path d="M21 13A9 9 0 1 1 11 3a7 7 0 0 0 10 10Z"/>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1"/>',
  lock:'<rect x="5" y="10" width="14" height="11" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 5v2"/>',
  plus:'<path d="M12 4v16M4 12h16"/>',
  pin:'<path d="m13 3 8 8-2 1-2-1-4 5v4L4 11h4l5-4-1-2zM8 16l-5 5"/>',
  edit:'<path d="m4 16 12-12a3 3 0 0 1 4 4L8 20l-5 1Zm10-10 4 4"/>',
  left:'<path d="m15 6-6 6 6 6"/>',right:'<path d="m9 6 6 6-6 6"/>',
  check:'<path stroke-width="2.8" d="m5 12 5 5 9-10"/>',
  copy:'<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M15 5V4q0-1-2-1H5q-2 0-2 2v9q0 2 2 2"/>',
  swap:'<path d="M3 7h17l-4-4m5 14H4l4 4"/>',
  more:'<path stroke-width="3.6" d="M12 5h.01M12 12h.01M12 19h.01"/>',
  close:'<path d="m6 6 12 12M6 18 18 6"/>',
  math:'<path d="M19 7V4H5l8 8-8 8h14v-3"/>',
  book:'<path d="M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1Zm0 0v14"/>',
  atom:'<ellipse rx="11" ry="4" cx="12" cy="12" transform="rotate(45 12 12)"/><ellipse rx="11" ry="4" cx="12" cy="12" transform="rotate(-45 12 12)"/><circle cx="12" cy="12" r="1"/>',
  globe:'<circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4" ry="9.5"/><path d="M3 12h18"/>',
  flask:'<path d="M8 3h8m-6 0v7l-6 9q-1 2 2 2h12q3 0 2-2l-6-9V3M7 14h10"/>',
  history:'<path d="M2 9 12 3l10 6ZM5 12v6m5-6v6m4-6v6m5-6v6M3 21h18"/>',
  pen:'<path d="M5 19 3 9l9-5 8 8-5 9Zm0 0 6-6m0-8 3-3 8 8-3 3"/><circle cx="12" cy="12" r="1.4"/>',
  ball:'<circle cx="12" cy="12" r="9.5"/><path d="m12 7 5 4-2 5H9l-2-5Zm0 0V3m5 8 4-2M7 11 3 9m6 7-2 4m8-4 2 4"/>',
  trash:'<path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15m-9 4v7m4-7v7"/>',
  return:'<path d="M4 10h11a5 5 0 0 1 0 10h-4M9 5l-5 5 5 5"/>'
};
const icon = (name,size=20) => `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">${icons[name]}</svg>`;
const escapeText = text => String(text).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const button = (action, name, title, extra='') => `<button type="button" class="icon ${extra}" data-action="${action}" title="${title}" aria-label="${title}">${icon(name)}</button>`;
document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon));
const subjects = {
  'Алгебра':['violet','math'],'Геометрия':['violet','math'],'Русский язык':['blue','pen'],
  'Литература':['peach','book'],'Английский язык':['mint','globe'],'Физика':['pink','atom'],
  'Химия':['mint','flask'],'История':['gold','history'],'Физкультура':['blue','ball']
};
function tile(name){
  const [color,symbol]=Object.hasOwn(subjects,name)?subjects[name]:['blue','book'];
  return `<i class="subject ${color}">${icon(symbol,26)}</i>`;
}
const week=Array.from({length:5},()=>[]);
const changes=new Map(),tasks=[];
const first='2026-09-01',last='2027-05-31';
const asDate = key => new Date(key+'T12:00:00');
const keyOf = d => [d.getFullYear(), String(d.getMonth()+1).padStart(2,'0'), String(d.getDate()).padStart(2,'0')].join('-');
const move = (key,n) => {const d=asDate(key);d.setDate(d.getDate()+n);return keyOf(d)};
const weekday = key => (asDate(key).getDay()+6)%7;
const format = (key, opts={day:'numeric',month:'long'})=>asDate(key).toLocaleDateString('ru-RU',opts);
const cap = s=>s[0].toUpperCase()+s.slice(1);
const dayName = key => cap(format(key,{weekday:'long'}));
const short = ['Пн','Вт','Ср','Чт','Пт','Сб','Вс'];
const today=keyOf(new Date());
function tomorrow(){
  let date=move(keyOf(new Date()),1);
  while(weekday(date)>4)date=move(date,1);
  return date<first?first:date>last?last:date;
}
const start=tomorrow();
const base = key => week[weekday(key)]||[];
const lessons = key => changes.get(key)||base(key);
const homework = key => tasks.filter(t=>t.date===key);
const modal = $('#modal');
let selected=start, month=start.slice(0,7), tab='day', editDay=0, timer;
function notify(text){
  clearTimeout(timer); $('#toast').textContent=text;
  timer=setTimeout(()=>$('#toast').textContent='',2400);
}
function show(title,body){
  modal.innerHTML=`<div class="flex dialoghead"><h2>${escapeText(title)}</h2>${button('close','close','Закрыть')}</div>${body}`;
  if(!modal.open)modal.showModal();
  modal.scrollTop=0;
}
function selectDay(key){
  if(!ready||busy||key<first||key>last)return;
  selected=key;month=key.slice(0,7);tab='day';modal.close();render();window.scrollTo(0,0);
}
function calendar(){
  const begin=month+'-01', offset=weekday(begin), end=asDate(begin);
  end.setMonth(end.getMonth()+1,0);
  let cells=short.map(s=>`<b>${s}</b>`).join('');
  for(let i=0;i<Math.ceil((offset+end.getDate())/7)*7;i++){
    const key=move(begin,i-offset);
    const css=[key===selected?'selected':'',key===today?'today':'',weekday(key)>4?'we':'',key.slice(0,7)!==month?'off':'',homework(key).length?'dot':''].join(' ');
    cells+=`<button class="date ${css}" data-date="${key}" aria-label="${format(key)}" aria-pressed="${key===selected}" ${key<first||key>last?'disabled':''}>${asDate(key).getDate()}</button>`;
  }
  return `<div class="flex month"><h2>${cap(format(begin,{month:'long'}))} ${month.slice(0,4)}</h2><div class="flex">${button('monthPrev','left','Предыдущий месяц')}${button('monthNext','right','Следующий месяц')}</div></div>
    <div class="days">${cells}</div><div class="calfoot flex"><span>Есть ДЗ</span><button data-action="home">${icon('return',16)}На завтра</button></div>`;
}
function updateCalendar(direction=0){
  $('#calendar').innerHTML=calendar();
  if($('#popupCalendar'))$('#popupCalendar').innerHTML=calendar();
  document.querySelectorAll('[data-action="monthPrev"]').forEach(b=>b.disabled=month===first.slice(0,7));
  document.querySelectorAll('[data-action="monthNext"]').forEach(b=>b.disabled=month===last.slice(0,7));
  if(direction)animateIn($('#popupCalendar .days')||$('#calendar .days'),{opacity:.2,transform:'translateX('+direction*18+'px)'});
}
function renderDay(){
  const list=homework(selected), done=list.filter(t=>t.done).length;
  const percent=list.length?Math.round(100*done/list.length):0;
  const rows=[...lessons(selected)];
  for(const t of list)if(!rows.includes(t.name))rows.push(t.name);
  const label=selected===start?'Завтра':selected===today?'Сегодня':'';
  return `<section class="hero">
    <img src="notebook.svg" alt="">
    <div class="flex stamp">${label?`<span class="tag">${label}</span>`:''}${format(selected,{day:'numeric',month:'long',year:'numeric'}).replace(' г.','')}
      ${button('prev','left','Предыдущий день')}${button('calendar','week','Открыть календарь','mobile')}${button('next','right','Следующий день')}</div>
    <h1>${dayName(selected)}</h1>
    <div class="progress"><div class="flex"><span>${list.length?`Выполнено ${done} из ${list.length}`:'Заданий нет'}</span><span>${list.length?percent+'%':''}</span></div><div class="track"><div style="width:${percent}%"></div></div></div>
    </section>
    <div class="actions flex"><h2>Уроки и ДЗ</h2>
    <button class="text" data-action="swap" title="Замены" aria-label="Замены">${icon('swap')}<span>Замены</span></button>
    <button class="text" data-action="copy" title="Скопировать ДЗ" aria-label="Скопировать ДЗ" ${list.length?'':'disabled'}>${icon('copy')}<span>Скопировать ДЗ</span></button></div>
    <section class="card">${rows.map((name,i)=>{
      const cancelled=!name&&changes.has(selected)&&base(selected)[i];
      if(!name&&!cancelled)return '';
      const items=list.filter(t=>belongsTo(t,rows,i));
      const status=cancelled?'Отменён':i>=lessons(selected).length?'Вне расписания':name!==base(selected)[i]?'Замена':'';
      return `<div class="row"><span class="number">${i+1}</span>${tile(name||cancelled)}
        <div class="details ${items.length===1?'single':''}"><h3>${escapeText(name||cancelled)}${status?`<span class="badge">${status}</span>`:''}</h3>
        ${items.map(t=>`<div class="task ${t.done?'done':''}"><span>${escapeText(t.text)}</span>
          <button class="check" aria-label="Выполнено, ${escapeText(name)}" aria-pressed="${t.done}" data-toggle="${tasks.indexOf(t)}">${t.done?icon('check',16):''}</button></div>`).join('')||(!cancelled?'<p class="empty">Нет задания</p>':'')}</div>
        ${cancelled?button('swap','swap','Замены'):`<button class="icon more" data-subject="${escapeText(name)}" aria-label="Действия, ${escapeText(name)}">${icon('more')}</button>`}</div>`;
    }).join('')||`<div class="emptyday"><h3>${weekday(selected)>4?'Выходной!':'Уроков нет'}</h3><button class="link" data-action="swap">Добавить урок</button></div>`}</section>`;
}
function renderWeek(){
  const monday=move(selected,-weekday(selected));
  return `<div class="flex actions"><h2>Неделя</h2>${button('prev','left','Предыдущая неделя')}${button('calendar','week','Открыть календарь','mobile')}${button('next','right','Следующая неделя')}</div>`+
    Array.from({length:7},(_,i)=>{
      const key=move(monday,i);
      if(key<first||key>last||(i>4&&!lessons(key).some(Boolean)&&!homework(key).length))return '';
      return `<section class="card sheet"><button class="weekday" data-date="${key}">${dayName(key)}<span>${format(key)}</span></button>
      ${lessons(key).map((name,n)=>name?`<div class="period flex"><span class="number">${n+1}</span>${tile(name)}${escapeText(name)}${homework(key).some(t=>t.name===name)?'<span class="count">ДЗ</span>':''}</div>`:'').join('')||'Уроков нет'}</section>`;
    }).join('');
}
function lessonInputs(data){
  return Array.from({length:9},(_,i)=>`<div class="flex editrow"><span class="number">${i+1}</span><input name="lesson" aria-label="Урок ${i+1}" placeholder="Нет урока" maxlength="48" value="${escapeText(data[i]||'')}"></div>`).join('');
}
function renderPlan(){
  return `<section class="card sheet"><h2>Расписание</h2><p class="sub">Постоянные уроки на каждую неделю</p><div class="chips flex">
  ${short.slice(0,5).map((s,i)=>`<button data-weekday="${i}" class="chip ${editDay===i?'active':''}">${s}</button>`).join('')}</div>
  <form id="schedule">${lessonInputs(week[editDay])}<button class="primary">Сохранить расписание</button></form></section>`;
}
let previousDay,previousTab;
function render(){
  const entering=previousTab!==tab;
  const direction=previousDay&&previousDay!==selected?(previousDay<selected?1:-1):0;
  previousTab=tab;
  previousDay=selected;
  if(classicMode){
    renderClassic();
    if(entering||direction)animateIn(old('.tab-content:not(.hidden)'),{opacity:.25,transform:'translate('+direction*22+'px,6px)'});
    return;
  }
  document.querySelectorAll('[data-tab]').forEach(b=>b.dataset.tab===tab?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));
  $('#content').innerHTML=({day:renderDay,week:renderWeek,plan:renderPlan})[tab]();
  updateCalendar();
  if(entering||direction){
    animateIn($('#content'),{opacity:.18,transform:'translate('+direction*24+'px,'+(entering?10:0)+'px)'},320);
    animateIn($('.hero img'),{transform:'translateY(10px) rotate(4deg)'},480);
    document.querySelectorAll('.row,.sheet').forEach((row,i)=>animateIn(row,{opacity:0,transform:'translateY(9px)'},270,35+Math.min(i,7)*32));
  }
}
async function toggleTask(b){
  const t=tasks[b.dataset.toggle];
  if(classicMode)b.checked=t.done;
  if(!await saveRequest(async()=>{
    await one(db.from('homework').update({is_completed:!t.done}).eq('id',t.id));
    t.done=!t.done;
  }))return;
  if(classicMode){
    b.checked=t.done;
    b.nextElementSibling.classList.toggle('line-through',t.done);
    b.nextElementSibling.classList.toggle('ui-text-muted',t.done);
    b.nextElementSibling.classList.toggle('opacity-60',t.done);
  } else {
    b.closest('.task').classList.toggle('done',t.done);
    b.setAttribute('aria-pressed',t.done);
    b.innerHTML=t.done?icon('check',16):'';
    const list=homework(selected),done=list.filter(item=>item.done).length;
    const percent=Math.round(done*100/list.length);
    $('.progress span').textContent='Выполнено '+done+' из '+list.length;
    $('.progress span:last-child').textContent=percent+'%';
    $('.track div').style.width=percent+'%';
    if(done===list.length)animateIn($('.hero img'),{transform:'scale(1.09) rotate(-5deg)'},520);
  }
  if(!reduced.matches)b.animate([{scale:1},{scale:.82,offset:.25},{scale:1.17,offset:.62},{scale:1}],{duration:310});
}
function nextLesson(name,after){
  if(after<first)after=move(first,-1);
  for(let i=1;i<=14;i++){
    const key=move(after,i);
    if(key>last)break;
    if(lessons(key).includes(name))return key;
  }
}
function editTask(name='',task=null){
  const options=[...new Set([...week.flat(),...[...changes.values()].flat(),name].filter(Boolean))].sort((a,b)=>a.localeCompare(b,'ru'));
  show(task?'Изменить задание':'Добавить ДЗ',`<form id="entry"><label>Предмет<select required id="subject"><option value="">Выбери предмет</option>
    ${options.map(item=>`<option ${item===name?'selected':''}>${escapeText(item)}</option>`).join('')}</select></label>
    <label>Дата урока<input required type="date" id="due" min="${first}" max="${last}" value="${task?.date||selected}"></label>
    <p id="hint">${name?'':'При выборе предмета подставится дата ближайшего урока.'}</p>
    <label>Что задали?<textarea id="taskText" rows="4" required placeholder="Страница, номер упражнения…">${escapeText(task?.text||'')}</textarea></label>
    <button class="primary">${task?'Сохранить':'Добавить задание'}</button></form>
    ${task?'':'<button class="link draft-switch" data-action="design">Продолжить в старом дизайне</button>'}`);
  $('#subject').onchange=e=>{
    const key=nextLesson(e.target.value,today);
    $('#due').value=key||selected;
    $('#hint').textContent=key?'Ближайший урок — '+format(key):'Выбери дату вручную.';
  };
  $('#due').oninput=()=>$('#hint').textContent='';
  $('#entry').onsubmit=async e=>{
    e.preventDefault();
    const data={name:$('#subject').value,text:$('#taskText').value.trim(),date:$('#due').value};
    if(!data.text)return $('#taskText').focus();
    if(!await persistTask(data,task))return;
    if(!task)old('#add-hw-task').value='';
    selectDay(data.date);notify(task?'Задание обновлено':'Задание добавлено');
  };
}
function taskMenu(name){
  const list=homework(selected).filter(t=>t.name===name);
  show(name,`${list.map(t=>`<div class="chooser flex"><span>${escapeText(t.text)}</span>${button('edit-'+tasks.indexOf(t),'edit','Изменить')}${button('remove-'+tasks.indexOf(t),'trash','Удалить','danger')}</div>`).join('')}<button class="outline" id="addToSubject">${icon('plus')}Добавить задание</button>`);
  $('#addToSubject').onclick=()=>editTask(name);
}
function swap(){
  show('Замены на '+format(selected),`<p>Впиши другой предмет или очисти поле, чтобы отменить урок. Задание перейдёт на ближайший урок по этому предмету, если он есть в следующие две недели.</p><form id="override">${lessonInputs(lessons(selected))}<button class="primary">Сохранить замены</button></form><button class="outline" data-action="reset">Вернуть обычное расписание</button>`);
}
document.addEventListener('submit',e=>{
  if(!['override','schedule'].includes(e.target.id))return;
  e.preventDefault();
  const values=new FormData(e.target).getAll('lesson').map(s=>s.trim());
  while(values.length&&!values.at(-1))values.pop();
  if(e.target.id==='schedule'){
    savePlan(values);
  }else saveChanges(values);
});
async function copyDay(){
  if(!homework(selected).length)return notify('На этот день заданий нет');
  const plain=[dayName(selected)+', '+format(selected),...homework(selected).map(t=>t.name+': '+t.text)].join('\n');
  try{await navigator.clipboard.writeText(plain);notify('ДЗ скопировано')}
  catch{show('Скопировать ДЗ',`<textarea rows="9" readonly>${escapeText(plain)}</textarea>`);modal.querySelector('textarea').select()}
}
function shift(n){
  if(!ready||busy||tab==='plan'||oldAdding)return;
  let key=move(selected,tab==='week'?7*n:n);
  if(tab==='week')key=key<first?first:key>last?last:key;
  if(key<first||key>last)return notify('Граница учебного года');
  selected=key;month=key.slice(0,7);render();
}
const actions={
  theme:chooseTheme,design:changeDesign,
  home:()=>selectDay(tomorrow()),new:()=>editTask(),note:()=>$('#memo').focus(),
  close:()=>modal.close(),copy:copyDay,swap,reset:()=>{if(confirm('Вернуть обычное расписание на этот день?'))saveChanges(null)},
  prev:()=>shift(-1),next:()=>shift(1),
  calendar(){show('Выбери дату','<div id="popupCalendar"></div>');updateCalendar()},
  monthPrev(){month=move(month+'-01',-1).slice(0,7);updateCalendar(-1)},
  monthNext(){month=move(month+'-01',31).slice(0,7);updateCalendar(1)},
  lock(){localStorage.removeItem('planner_auth');location.reload()}
};
function confirmRemove(i){
  show('Удалить задание?',`<p>${escapeText(tasks[i].text)}</p><button class="outline danger" id="remove">Удалить</button>`);
  $('#remove').onclick=async()=>{
    if(!await saveRequest(()=>one(db.from('homework').delete().eq('id',tasks[i].id))))return;
    tasks.splice(i,1);modal.close();render();notify('Задание удалено')};
}
document.addEventListener('click',e=>{
  if(!ready||busy)return;
  const b=e.target.closest('button');if(!b)return;
  const {action,date,weekday:wd,tab:page,toggle,subject}=b.dataset;
  if(page){
    tab=page;render();window.scrollTo(0,0);
  }else if(date)selectDay(date);
  else if(wd!==undefined){editDay=+wd;render()}
  else if(toggle!==undefined)toggleTask(b);
  else if(subject)taskMenu(subject);
  else if(action?.startsWith('edit-')){const t=tasks[action.split('-')[1]];editTask(t.name,t)}
  else if(action?.startsWith('remove-')){
    confirmRemove(Number(action.split('-')[1]));
  }else if(action)actions[action]();
});
document.addEventListener('keydown',e=>{
  if(!ready||busy||modal.open||e.composedPath()[0].matches('input,textarea,select')||e.altKey||e.ctrlKey)return;
  if(classicMode&&['ArrowLeft','ArrowRight'].includes(e.key))return switchOldTab(e.key==='ArrowRight'?1:-1);
  if(e.key==='ArrowLeft')shift(-1);
  if(e.key==='ArrowRight')shift(1);
});
let touch;
$('#content').addEventListener('touchstart',e=>touch=e.touches[0],{passive:true});
$('#content').addEventListener('touchend',e=>{
  if(!touch)return;
  const dx=e.changedTouches[0].clientX-touch.clientX,dy=e.changedTouches[0].clientY-touch.clientY;
  if(Math.abs(dx)>65&&Math.abs(dy)<45)shift(dx<0?1:-1);
  touch=null;
});
