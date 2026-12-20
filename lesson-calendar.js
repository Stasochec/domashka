// Общий календарь для обоих вариантов формы. lessons() уже учитывает замены.
const lessonCalendar = $('#lesson-calendar');
const pickerDays = lessonCalendar.querySelector('.days');
const pickerTitle = lessonCalendar.querySelector('.month h2');
const nearestButton = $('#picker-nearest');
let pickerMonth, pickerField, pickerSubject, pickerHint;

function hasLesson(name, key) {
  return !!name && !!key && key >= first && key <= last && lessons(key).includes(name);
}

function nearestLesson(name) {
  if (!name) return '';
  const now = keyOf(new Date());
  for (let d = now < first ? first : move(now, 1); d <= last; d = move(d, 1)) {
    if (hasLesson(name, d)) return d;
  }
  return '';
}

function setLessonDate(subject, field, hint, preferred) {
  const name = subject.value;
  const next = nearestLesson(name);
  const date = hasLesson(name, preferred) ? preferred : preferred ? '' : next;
  field.value = date;
  field.disabled = !name;
  const label = date
    ? cap(format(date, {weekday:'long', day:'numeric', month:'long', year:'numeric'}))
    : name ? 'Выбери дату урока' : 'Сначала выбери предмет';
  field.innerHTML = icon('week',19) + '<span>' + label + '</span>' + icon('right',17);
  field.setAttribute('aria-label', 'Дата урока, ' + label);
  hint.setAttribute('aria-live','polite');
  if (!name) hint.textContent = 'Дата ближайшего урока подставится автоматически.';
  else if (date) {
    const number = lessonNumber(date,name);
    const status = date === next ? 'Ближайший урок' : 'Выбрано';
    hint.textContent = status + ' · ' + number + '-й урок' + (base(date)[number-1] !== name ? ' · Замена' : '');
  } else if (preferred) hint.textContent = 'В этот день урока нет. Выбери другую дату.';
  else hint.textContent = 'До конца учебного года новых уроков нет. Можно выбрать прошедший урок.';
  const submit = field.closest('form')?.querySelector('.primary') || old('[data-old="saveSmartHW()"]');
  submit.disabled = !date;
}

function bindLessonField(subject,field,hint,preferred) {
  setLessonDate(subject,field,hint,preferred);
  field.onclick = () => {
    if (!subject.value) return;
    pickerField = field;
    pickerSubject = subject;
    pickerHint = hint;
    const next = nearestLesson(subject.value);
    pickerMonth = (field.value || next || selected).slice(0,7);
    lessonCalendar.querySelector('.picker-heading').innerHTML = tile(subject.value) +
      '<div><small>Дата урока</small><h2 id="lesson-name">' + escapeText(subject.value) + '</h2></div>';
    nearestButton.hidden = !next;
    nearestButton.value = next;
    if (next) nearestButton.textContent = 'Ближайший · ' + format(next);
    drawPicker();
    lessonCalendar.showModal();
    const focus = pickerDays.querySelector('.selected') || pickerDays.querySelector(':enabled');
    focus?.focus({preventScroll:true});
  };
}

function drawPicker(direction = 0) {
  const begin = pickerMonth + '-01';
  const offset = weekday(begin);
  const end = asDate(begin);
  end.setMonth(end.getMonth()+1,0);
  const count = end.getDate();
  const now = keyOf(new Date());
  pickerTitle.textContent = cap(format(begin,{month:'long'})) + ' ' + pickerMonth.slice(0,4);
  $('#picker-prev').disabled = begin <= first;
  $('#picker-next').disabled = pickerMonth >= last.slice(0,7);
  let html = short.map(s=>'<b>'+s+'</b>').join('');
  let available = 0;
  for(let i=0; i<Math.ceil((offset+count)/7)*7; i++){
    const n = i-offset+1;
    if(n<1 || n>count){html+='<span></span>';continue}
    const key = move(begin,n-1);
    const enabled = hasLesson(pickerSubject.value,key);
    const active = pickerField.value === key;
    const label = format(key,{weekday:'long',day:'numeric',month:'long'}) +
      (enabled ? ', '+lessonNumber(key,pickerSubject.value)+'-й урок' : ', урока нет');
    if(enabled)available++;
    html += `<button type="button" class="date ${active?'selected':''} ${key===now?'today':''}"
      data-lesson-date="${key}" aria-pressed="${active}" title="${label}" aria-label="${label}"
      ${enabled?'':'disabled'}>${n}</button>`;
  }
  pickerDays.innerHTML=html;
  lessonCalendar.querySelector('.picker-status').textContent=available?'Дни с уроком':'В этом месяце уроков нет';
  if(direction)animateIn(pickerDays,{opacity:.35,transform:'translateX('+direction*16+'px)'},230);
}
function flipMonth(direction) {
  const monthKey = move(pickerMonth+'-01',direction>0?31:-1).slice(0,7);
  if(monthKey<first.slice(0,7)||monthKey>last.slice(0,7))return;
  pickerMonth=monthKey;
  drawPicker(direction);
}
function selectLessonDate(date) {
  if(!hasLesson(pickerSubject.value,date))return;
  setLessonDate(pickerSubject,pickerField,pickerHint,date);
  lessonCalendar.close();
}
pickerDays.onclick=e=>{
  const btn=e.target.closest('[data-lesson-date]');
  if(btn&&!btn.disabled)selectLessonDate(btn.dataset.lessonDate);
};
nearestButton.onclick=()=>selectLessonDate(nearestButton.value);
$('#picker-prev').innerHTML=icon('left');
$('#picker-next').innerHTML=icon('right');
$('#picker-close').innerHTML=icon('close');
$('#picker-prev').onclick=()=>flipMonth(-1);
$('#picker-next').onclick=()=>flipMonth(1);
$('#picker-close').onclick=()=>lessonCalendar.close();
lessonCalendar.onkeydown=e=>{
  if(['ArrowLeft','ArrowRight','PageDown','PageUp'].includes(e.key)){
    e.preventDefault();
    flipMonth(['ArrowRight','PageDown'].includes(e.key)?1:-1);
    (pickerDays.querySelector(':enabled')||$('#picker-close')).focus({preventScroll:true});
  }
};
let pickerTouch;
pickerDays.addEventListener('touchstart',e=>pickerTouch=e.touches[0],{passive:true});
pickerDays.addEventListener('touchend',e=>{
  if(!pickerTouch)return;
  const dx=e.changedTouches[0].clientX-pickerTouch.clientX;
  const dy=e.changedTouches[0].clientY-pickerTouch.clientY;
  if(Math.abs(dx)>48&&Math.abs(dx)>Math.abs(dy)*1.5)flipMonth(dx<0?1:-1);
  pickerTouch=null;
},{passive:true});

function setClassicDate(preferred){
  setLessonDate(old('#add-hw-subject'),old('#add-hw-date'),old('#smart-date-helper'),preferred);
}
const originalField=old('#add-hw-date');
const classicField=document.createElement('button');
classicField.type='button';
classicField.id=originalField.id;
classicField.className='ui-surface-elevated w-full border ui-border text-xs sm:text-sm rounded-xl px-3 py-2.5 font-bold';
classicField.style.cssText='display:flex;align-items:center;gap:10px;text-align:left';
classicField.setAttribute('aria-haspopup','dialog');
originalField.replaceWith(classicField);
const fieldStyles=document.createElement('style');
fieldStyles.textContent='#add-hw-date span{flex:1}#add-hw-date svg{color:var(--accent)}#add-hw-date:disabled,[data-old="saveSmartHW()"]:disabled{opacity:.55;cursor:default}';
classicRoot.append(fieldStyles);
bindLessonField(old('#add-hw-subject'),classicField,old('#smart-date-helper'));
