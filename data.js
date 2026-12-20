// Оба интерфейса используют одни и те же записи и номера уроков.
let overrides=[];
async function rowsFrom(request){
  const {data,error}=await request;
  if(error)throw error;
  return data;
}
async function one(request){
  return rowsFrom(request.select().single());
}
async function yearRows(table,column,order){
  const records=[];
  const size=500;
  for(;;){
    const query=db.from(table).select('*').gte(column,first).lte(column,last)
      .order(column).order(order).range(records.length,records.length+size-1);
    const block=await rowsFrom(query);
    records.push(...block);
    if(block.length<size)return records;
  }
}
function indexOverrides(){
  changes.clear();
  for(const row of overrides){
    const key=row.override_date;
    if(!changes.has(key))changes.set(key,[...base(key)]);
    const day=changes.get(key);
    while(day.length<row.lesson_number)day.push('');
    day[row.lesson_number-1]=row.is_cancelled?'':(row.subject||'').trim();
  }
}
function asTask(row){
  return {id:row.id,date:row.due_date,name:row.subject.trim(),text:row.task,done:row.is_completed===true,lesson:row.lesson_number};
}
async function loadData(){
  const [plan,exceptions,homeworkRows]=await Promise.all([
    rowsFrom(db.from('schedule').select('*')),
    yearRows('schedule_overrides','override_date','lesson_number'),
    yearRows('homework','due_date','id')
  ]);
  week.forEach(day=>day.length=0);
  for(const row of plan){
    const day=week[row.day_of_week-1];
    if(!day||row.lesson_number<1||row.lesson_number>9)continue;
    while(day.length<row.lesson_number)day.push('');
    day[row.lesson_number-1]=(row.subject||'').trim();
  }
  overrides=exceptions;
  indexOverrides();
  tasks.splice(0,tasks.length,...homeworkRows.map(asTask));
}
function belongsTo(task,rows,i){
  const slot=task.lesson-1;
  return (rows[slot]===task.name?slot:rows.indexOf(task.name))===i;
}
function lessonNumber(date,name,preferred){
  const day=lessons(date);
  return day[preferred-1]===name?preferred:day.indexOf(name)+1||null;
}
async function saveRequest(work){
  if(busy||!ready)return false;
  busy=true;
  document.body.classList.add('saving');
  modal.querySelector('.save-error')?.remove();
  const active=modal.open?modal:null;
  const controls=active?[...active.querySelectorAll('input,textarea,select,button')].filter(el=>!el.disabled):[];
  controls.forEach(el=>el.disabled=true);
  try{
    await work();
    return true;
  }catch(error){
    console.error(error);
    const msg='Не удалось сохранить изменения. Проверь подключение и повтори попытку.';
    if(active?.open){
      const p=document.createElement('p');
      p.className='save-error';
      p.role='alert';
      p.textContent=msg;
      active.append(p);
      p.scrollIntoView({block:'nearest'});
    }else notify(msg);
    return false;
  }finally{
    controls.forEach(el=>el.disabled=false);
    document.body.classList.remove('saving');
    busy=false;
  }
}
async function persistTask({name,date,text},task){
  return saveRequest(async()=>{
    const data={subject:name,due_date:date,task:text,lesson_number:lessonNumber(date,name,task?.lesson)};
    const table=db.from('homework');
    const row=await one(task?table.update(data).eq('id',task.id):table.insert([data]));
    if(task)Object.assign(task,asTask(row));
    else tasks.push(asTask(row));
  });
}
async function savePlan(values){
  const day=editDay;
  const payload=Array.from({length:9},(_,i)=>({
    day_of_week:day+1,lesson_number:i+1,subject:values[i]||''
  }));
  const saved=await saveRequest(async()=>{
    await rowsFrom(db.from('schedule').upsert(payload,{onConflict:'day_of_week,lesson_number'}));
    week[day]=payload.map(s=>s.subject);
    indexOverrides();
  });
  if(saved){render();notify('Расписание сохранено')}
}
// Меняем только отредактированные позиции. Нет массового удаления замен.
async function changeSlot(date,n,subject){
  const current=overrides.find(o=>o.override_date===date&&o.lesson_number===n);
  const normal=base(date)[n-1]||'';
  const table=db.from('schedule_overrides');
  const atSlot=q=>q.eq('override_date',date).eq('lesson_number',n);
  if(subject===normal){
    if(!current)return;
    await one(atSlot(table.delete()));
    overrides.splice(overrides.indexOf(current),1);
  }else{
    const data={override_date:date,lesson_number:n,subject:subject||normal,is_cancelled:!subject};
    const saved=await one(current?atSlot(table.update(data)):table.insert([data]));
    if(current)Object.assign(current,saved);
    else overrides.push(saved);
  }
  indexOverrides();
}
async function saveChanges(values){
  const date=selected;
  const day=values||base(date);
  const before=lessons(date);
  const displaced=homework(date).filter(t=>before.includes(t.name)&&!day.includes(t.name));
  const affected=new Set();
  let moved=0;
  const ok=await saveRequest(async()=>{
    for(let i=0;i<9;i++){
      if(values&&(before[i]||'')===(day[i]||''))continue;
      await changeSlot(date,i+1,day[i]||'');
    }
    for(const task of displaced){
      const next=nextLesson(task.name,date);
      if(!next)continue;
      try{
        const updated=await one(db.from('homework').update({
          due_date:next,lesson_number:lessonNumber(next,task.name)
        }).eq('id',task.id));
        Object.assign(task,asTask(updated));
        moved++;
      }catch(error){
        console.error(error);
        affected.add(task.name);
      }
    }
  });
  render();
  if(!ok)return;
  modal.close();
  if(affected.size)notify('Не удалось перенести ДЗ: '+[...affected].join(', '));
  else notify(moved?'Перенесено заданий: '+moved:'Расписание обновлено');
}
