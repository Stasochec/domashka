// Изоляция исходных классов Tailwind от стилей нового интерфейса.
const classicRoot=document.querySelector('#classic').attachShadow({mode:'open'});
classicRoot.innerHTML=classicTemplate;
const old=selector=>classicRoot.querySelector(selector);
const oldTabs={view:'day','full-week':'week',schedule:'plan',add:'add'};
let oldAdding=false;
function classicTheme(key,name){
  old('.legacy').dataset.theme=key;
  old('#theme-btn-label').textContent=name;
}
function oldIndicator(){
  if(!classicMode)return;
  const active=old('.tab-button.ui-accent-text');
  if(!active)return;
  const line=old('#tab-indicator');
  line.style.width=active.offsetWidth+'px';
  line.style.transform='translateX('+active.offsetLeft+'px)';
}
window.addEventListener('resize',oldIndicator);
function classicDay(){
  old('#date-picker').value=selected;
  old('#target-date-heading').textContent=dayName(selected);
  old('#target-date-sub').textContent=format(selected,{day:'numeric',month:'long',year:'numeric'});
  old('#target-is-today-badge').classList.toggle('hidden',selected!==start);
  const rows=[...lessons(selected)];
  const list=homework(selected);
  list.forEach(t=>{if(!rows.includes(t.name))rows.push(t.name)});
  old('#tomorrow-lessons-container').innerHTML=rows.map((name,i)=>{
    const original=base(selected)[i];
    if(!name&&!original)return '';
    const items=list.filter(t=>belongsTo(t,rows,i));
    return `<div class="ui-surface p-2.5 sm:p-3 rounded-2xl flex flex-col gap-2 shadow-sm">
      <div class="flex items-center gap-2.5"><span class="w-7 h-7 sm:w-8 sm:h-8 rounded-xl ui-surface-elevated font-mono-custom text-xs font-bold flex items-center justify-center border ui-border flex-shrink-0">${i+1}</span>
      <h3 class="text-xs sm:text-sm font-bold">${escapeText(name||original)}</h3>
      <span class="ui-accent-text text-xs">${!name?'Отменён':name===original?'':'Замена'}</span></div>
      ${items.length?`<div class="space-y-1.5 mt-0.5 sm:pl-10">${items.map(t=>`<div class="flex items-start justify-between gap-2.5 ui-surface-elevated p-2.5 rounded-xl border ui-border">
       <label class="flex items-start gap-2.5 cursor-pointer flex-1 min-w-0"><input type="checkbox" class="mt-0.5 w-4 h-4 flex-shrink-0" data-toggle="${tasks.indexOf(t)}" ${t.done?'checked':''}>
       <span class="text-xs sm:text-sm font-medium leading-relaxed ${t.done?'line-through ui-text-muted opacity-60':''}">${escapeText(t.text)}</span></label>
       <button data-remove="${tasks.indexOf(t)}" title="Удалить ДЗ" class="ui-text-muted hover:text-rose-500 p-0.5">${icon('trash',16)}</button></div>`).join('')}</div>`:''}</div>`;
  }).join('')||'<div class="ui-surface p-8 rounded-2xl text-center ui-text-muted text-sm">Уроков нет</div>';
}
function classicWeek(){
  old('#full-week-container').innerHTML=week.map((items,i)=>`<section class="ui-surface p-3 rounded-2xl flex flex-col gap-2 shadow-sm">
    <h3 class="text-sm font-extrabold ui-accent-text border-b ui-border pb-1.5">${dayName(move(start,i-weekday(start)))}</h3>
    ${items.map((s,j)=>s?`<div class="flex items-center gap-2 text-sm font-semibold"><span class="w-6 h-6 rounded-lg ui-surface-elevated text-xs flex items-center justify-center">${j+1}</span>${escapeText(s)}</div>`:'').join('')||'Нет уроков'}</section>`).join('');
}
function classicPlan(){
  old('#selected-day-heading').textContent=dayName(move(start,editDay-weekday(start)));
  classicRoot.querySelectorAll('.day-tab-btn').forEach((b,i)=>b.className='day-tab-btn flex-1 py-1.5 text-xs font-bold rounded-lg transition '+(i===editDay?'ui-accent-bg text-white':'ui-text-muted'));
  old('#schedule-inputs-container').innerHTML=Array.from({length:9},(_,i)=>`<div class="flex items-center gap-2"><span class="w-7 h-7 rounded-lg ui-surface-elevated text-xs font-bold flex items-center justify-center border ui-border">${i+1}</span>
    <input name="lesson" maxlength="48" aria-label="Урок ${i+1}" class="ui-surface-elevated flex-1 border ui-border text-xs sm:text-sm font-semibold rounded-xl px-3 py-2" placeholder="Название предмета" value="${escapeText(week[editDay][i]||'')}"></div>`).join('');
}
function renderClassic(){
  const page=oldAdding?'add':tab;
  Object.entries(oldTabs).forEach(([id,value])=>{
    old('#tab-'+id).classList.toggle('hidden',page!==value);
    const b=old('#tab-btn-'+id);
    b.classList.toggle('ui-accent-text',page===value);
    b.classList.toggle('ui-text-muted',page!==value);
  });
  if(page==='day')classicDay();
  if(page==='week')classicWeek();
  if(page==='plan')classicPlan();
  if(page==='add'){
    old('#custom-subject-list').innerHTML=[...new Set([...week.flat(),...[...changes.values()].flat()].filter(Boolean))].sort().map(s=>`<button data-choose>${escapeText(s)}</button>`).join('');
  }
  oldIndicator();
}
function closeSubjects(){
  old('#custom-subject-dropdown').classList.remove('open');
  old('#custom-subject-chevron').classList.remove('flipped');
}
old('#schedule-form').onsubmit=e=>{
  e.preventDefault();
  savePlan(new FormData(e.target).getAll('lesson').map(s=>s.trim()));
};
old('#date-picker').onchange=e=>{if(e.target.value)selectDay(e.target.value)};
old('#add-hw-date').oninput=()=>old('#smart-date-helper').textContent='';
async function legacyAdd(){
  const name=old('#add-hw-subject').value,date=old('#add-hw-date').value,text=old('#add-hw-task').value.trim();
  if(!name||!date||date<first||date>last||!text)return notify('Заполни предмет, дату и задание');
  if(!await persistTask({date,name,text}))return;
  old('#add-hw-task').value='';
  oldAdding=false;selectDay(date);notify('Задание добавлено');
}
classicRoot.addEventListener('click',e=>{
  if(!ready||busy)return;
  const b=e.target.closest('button');
  if(!e.target.closest('#custom-subject-dropdown-wrap'))closeSubjects();
  if(!b)return;
  const op=b.dataset.old;
  if(b.dataset.action==='design'){
    changeDesign();
    return;
  }
  if(b.hasAttribute('data-remove'))return confirmRemove(Number(b.dataset.remove));
  if(b.id.startsWith('tab-btn-')){
    const value=oldTabs[b.id.slice(8)];
    oldAdding=value==='add';
    if(!oldAdding)tab=value;
    render();window.scrollTo(0,0);return;
  }
  if(b.classList.contains('day-tab-btn')){
    editDay=[...classicRoot.querySelectorAll('.day-tab-btn')].indexOf(b);
    render();return;
  }
  if(b.hasAttribute('data-choose')){
    const name=b.textContent;
    old('#add-hw-subject').value=name;
    old('#selected-subject-label').textContent=name;
    const next=nextLesson(name,today);
    old('#add-hw-date').value=next||selected;
    old('#smart-date-helper').textContent=next?'Следующий урок: '+format(next):'Выбери дату вручную';
    closeSubjects();return;
  }
  const handlers={
    'cycleTheme()':chooseTheme,'logout()':actions.lock,'copyHomeworkText()':copyDay,
    'openOverrideModal()':swap,'resetToTomorrow()':actions.home,
    'shiftDay(-1)':actions.prev,'shiftDay(1)':actions.next,'saveSmartHW()':legacyAdd,
    'toggleSubjectDropdown()':()=>{
      old('#custom-subject-dropdown').classList.toggle('open');
      old('#custom-subject-chevron').classList.toggle('flipped');
    }
  };
  handlers[op]?.();
});
classicRoot.addEventListener('change',e=>{
  if(e.target.hasAttribute('data-toggle'))toggleTask(e.target);
});
function restoreEntry(){
  editTask(old('#add-hw-subject').value);
  $('#due').value=old('#add-hw-date').value||selected;
  $('#taskText').value=old('#add-hw-task').value;
  $('#hint').textContent=old('#smart-date-helper').textContent;
}


function switchOldTab(n){
  if(!ready||busy)return;
  const tabs=[...classicRoot.querySelectorAll('.tab-button')];
  tabs[tabs.findIndex(b=>b.classList.contains('ui-accent-text'))+n]?.click();
}
let oldTouch;
classicRoot.addEventListener('touchstart',e=>{
  oldTouch=e.target.closest('input,textarea,select')?null:e.touches[0];
},{passive:true});
classicRoot.addEventListener('touchend',e=>{
  if(!oldTouch)return;
  const dx=e.changedTouches[0].clientX-oldTouch.clientX;
  if(Math.abs(dx)>60&&Math.abs(e.changedTouches[0].clientY-oldTouch.clientY)<45)switchOldTab(dx<0?1:-1);
  oldTouch=null;
},{passive:true});
