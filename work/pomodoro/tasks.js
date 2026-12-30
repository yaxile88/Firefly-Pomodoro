// Keep a stable task id so renaming a task never rewrites previous log entries.
const taskList=(()=>{
  const MAX_TASKS=500, validId=/^[a-zA-Z0-9_-]{1,64}$/;
  const tomato='<svg class="tkFruit" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke-linejoin="round" stroke-linecap="round"><path d="M12 7C-1 1-2 23 12 22 26 23 25 1 12 7Z" stroke="#a96058" fill="#ff9e8f" stroke-width="1.6"/><path d="M11 6 7 3l1 3-4 2 6-.1 2 3 2-3 5 .2L16 6l1-3-4 2 1-3" fill="#8cd7aa" stroke="#508576" stroke-width="1.4"/><path d="M6 11q-1 1-1 3" stroke="#ffe8d9" stroke-width="2.2"/></svg>';
  const name=s=>typeof s==='string'?s.replace(/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/g,' ').trim().slice(0,60).replace(/[\uD800-\uDBFF]$/,'').trim():'';
  function newId(items){
    const base='t'+Date.now().toString(36)+'_'+Math.random().toString(36).slice(2,9);
    let id=base, i=0;
    while(items.some(t=>t.id===id))id=base+'_'+(++i);
    return id
  }
  function select(d,item){
    if(d.taskId!==item?.id)d.planId='';
    d.taskId=item?.id||'';
    d.task=item?.title||''
  }
  function normalize(d){
    const items=[], ids=new Set();
    if(Array.isArray(d.tasks)){
      for(const raw of d.tasks.slice(0,MAX_TASKS)){
        const title=name(raw?.title);
        if(!title)continue;
        const id=typeof raw.id==='string'&&validId.test(raw.id)&&!ids.has(raw.id)?raw.id:newId(items);
        ids.add(id);
        const estimate=Number.isInteger(raw.estimate)?Math.max(1,Math.min(99,raw.estimate)):1;
        const count=Number.isInteger(raw.count)?Math.max(0,Math.min(999999,raw.count)):0;
        items.push({id,title,estimate,count,done:raw.done===true})
      }
    }
    const legacy=name(d.task);
    let active=items.find(t=>t.id===d.taskId&&!t.done);
    if(!d.taskId&&legacy){
      active=items.find(t=>t.title===legacy&&!t.done);
      if(!active&&!items.length){
        active={id:newId(items),title:legacy,estimate:1,count:0,done:false};
        items.push(active)
      }
    }
    d.tasks=items;
    select(d,active);
    return d
  }
  function credit(log){
    const item=data.tasks.find(t=>t.id===(log.taskId??data.taskId));
    if(!item)return;
    item.count=Math.min(999999,item.count+1);
    log.taskId=item.id
  }

  let completed=false;
  function taskRow(t){
    const title=escapeHTML(t.title), selected=t.id===data.taskId;
    const status=t.done?'重新打开':'标记完成';
    const tag=selected?'<span class="tkCurrent">当前</span>':'';
    const command=t.done?'taskEdit':'taskSelect';
    const percent=Math.min(100,Math.round(100*t.count/t.estimate));
    return '<div class="tkRow'+(selected?' tkSelected':'')+(t.done?' tkDone':'')+'">'+
      '<button class="tkCheck" data-act="taskToggle" data-value="'+t.id+'" title="'+status+'" aria-label="'+status+' '+title+'" aria-pressed="'+t.done+'"><span></span></button>'+
      '<button class="tkBody" data-act="'+command+'" data-value="'+t.id+'" aria-label="'+(t.done?'编辑':'选用')+' '+title+'，已完成 '+t.count+' 个番茄，预计 '+t.estimate+' 个">'+
        '<span class="tkTitle">'+tag+'<bdi>'+title+'</bdi></span>'+
        '<span class="tkProgress">'+tomato+t.count+' / '+t.estimate+'<span class="tkBar"><span style="width:'+percent+'%"></span></span></span>'+
      '</button>'+
      '<button class="tkEdit" data-act="taskEdit" data-value="'+t.id+'" aria-label="编辑 '+title+'" title="编辑或删除">'+icon('pencil')+'</button>'+
    '</div>'
  }
  function open(){
    if(run&&!run.rest)return;
    completed=false;
    if(!data.tasks.length){edit();return}
    list()
  }
  function list(){
    const todo=data.tasks.filter(t=>!t.done).length;
    const shown=data.tasks.filter(t=>t.done===completed);
    const active=shown.findIndex(t=>t.id===data.taskId);
    if(active>0)shown.unshift(...shown.splice(active,1));
    const tabs=['待办 '+todo,'已完成 '+(data.tasks.length-todo)].map((label,i)=>
      '<button data-act="taskTab" data-value="'+i+'" aria-pressed="'+(completed===!!i)+'">'+label+'</button>').join('');
    const hint=completed?'点勾号可移回待办。':'点任务选用，点圆圈标记完成。';
    const empty=completed?'完成一项任务后，会在这里留下记录。':'待办已清空，可以歇一会儿啦。';
    const clear=!completed&&data.taskId?btn('taskClear','取消选用','tkClear'):'';
    dialog('tasks','任务清单','book',
      '<div class="tkTabs">'+tabs+'</div>'+
      (shown.length?'<div class="tkIntro"><p>'+hint+'</p>'+clear+'</div><div class="tkItems">'+shown.map(taskRow).join('')+'</div>':'<p class="tkEmpty">'+empty+'</p>')+
      (data.tasks.length>=MAX_TASKS?'<p class="error">任务清单已满，删除旧任务后可继续添加。</p>':''),
      cancel('返回')+(data.tasks.length>=MAX_TASKS?'':btn('taskNew',icon('plus')+'新建任务')))
  }
  function edit(item){
    const hasTasks=data.tasks.length>0;
    const title=item?'编辑任务':hasTasks?'新建任务':'任务清单';
    const action=item?'保存修改':'添加并选用';
    const back=hasTasks?btn('taskList','返回清单','secondary'):cancel();
    dialog('taskEdit',title,'pencil',
      '<label for="task">这次专注想完成什么？</label>'+
      '<input id="task" type="text" maxlength="60" autocomplete="off" enterkeyhint="done" placeholder="例如，读完第三章" value="'+escapeHTML(item?.title||'')+'">'+
      '<div class="tkEstimate"><label for="tkCount">'+tomato+'预计番茄数</label>'+
        '<div class="tkStepper"><button data-act="taskStep" data-value="-1" aria-label="减少一个番茄">−</button>'+
        '<input type="number" min="1" max="99" step="1" inputmode="numeric" id="tkCount" value="'+(item?.estimate||1)+'">'+
        '<button data-act="taskStep" data-value="1" aria-label="增加一个番茄">+</button></div></div>'+
      '<p class="error" id="tkError" role="alert" hidden></p>'+
      '<div class="tkNote"><output id="tkPlan" for="tkCount"></output><p>'+(data.duration?'每完成一次专注倒计时就记一个番茄。':'正计时只记录时长，完成倒计时才计入番茄。')+'做完后请在清单里勾选。</p></div>'+
      (item?btn('taskAsk','删除任务','tkDelete',item.id):''),
      back+btn('taskSave',action,'primary',item?.id||''));
    const count=$('#tkCount'),field=$('#task');
    function estimate(){
      const value=count.valueAsNumber;
      const valid=Number.isInteger(value)&&value>=1&&value<=99;
      const total=valid&&data.duration?'预计专注 '+(data.duration*value)+' 分钟':'';
      const earned=item?'已完成 '+item.count+' 个番茄':'';
      $('#tkPlan').textContent=[total,earned].filter(Boolean).join(' · ');
      $('#tkError').hidden=true;
      $('[data-act="taskStep"][data-value="-1"]').disabled=valid&&value===1;
      $('[data-act="taskStep"][data-value="1"]').disabled=valid&&value===99
    }
    estimate();
    count.addEventListener('input',estimate);
    field.addEventListener('input',()=>{$('#tkError').hidden=true});
    for(const input of [field,count]){
      input.addEventListener('keydown',event=>{
        if(event.key==='Enter'&&!event.isComposing&&!event.repeat){
          event.preventDefault();event.stopPropagation();
          act('taskSave',item?.id||'')
        }
      })
    }
  }
  function commit(){save();render()}
  function submit(item){
    const title=name($('#task').value), estimate=$('#tkCount').valueAsNumber;
    const titleMissing=!title;
    if(titleMissing||!Number.isInteger(estimate)||estimate<1||estimate>99){
      const error=$('#tkError');
      error.textContent=titleMissing?'先写下要做的事。':'请输入 1 到 99 之间的整数。';
      error.hidden=false;
      (titleMissing?$('#task'):$('#tkCount')).focus();
      return
    }
    if(item){
      Object.assign(item,{title,estimate});
      if(item.id===data.taskId)select(data,item);
      commit();list()
    }else if(data.tasks.length<MAX_TASKS){
      const added={id:newId(data.tasks),title,estimate,count:0,done:false};
      data.tasks.unshift(added);
      select(data,added);
      commit();hide()
    }
  }
  function action(a,v){
    if(!a.startsWith('task'))return false;
    if(run&&!run.rest)return true;
    const item=data.tasks.find(t=>t.id===v);
    switch(a){
      case 'tasks': open();break;
      case 'taskList': list();break;
      case 'taskTab': completed=v==='1';list();break;
      case 'taskNew': if(data.tasks.length<MAX_TASKS)edit();break;
      case 'taskEdit': if(item)edit(item);break;
      case 'taskStep':{
        if(page!=='taskEdit')break;
        const el=$('#tkCount');
        el.value=Math.min(99,Math.max(1,Math.round(el.valueAsNumber||0)+Number(v)));
        el.dispatchEvent(new Event('input'));
        break
      }
      case 'taskSave': if(page==='taskEdit'&&(!v||item))submit(item);break;
      case 'taskToggle':
        if(item){
          const area=box.querySelector('.content'),pos=area.scrollTop;
          item.done=!item.done;
          notebook.mark(item);
          if(item.id===data.taskId)select(data,null);
          commit();list();box.querySelector('.content').scrollTop=pos
        }
        break;
      case 'taskSelect':
        if(item&&!item.done){select(data,item);commit();hide()}
        break;
      case 'taskClear': select(data,null);commit();hide();break;
      case 'taskAsk':
        if(item)dialog('taskRemove','删除这项任务？','book',
          '<p class="tkConfirm">将从清单中移除「'+escapeHTML(item.title)+'」。已保存的专注日志和统计会保留。</p>',
          btn('taskEdit','取消','secondary',item.id)+btn('taskRemove','确认删除','primary tkDanger',item.id));
        break;
      case 'taskRemove':
        if(page==='taskRemove'&&item){
          data.tasks=data.tasks.filter(t=>t.id!==item.id);
          if(item.id===data.taskId)select(data,null);
          commit();list()
        }
        break;
      default:return false
    }
    return true
  }
  return {open,action,credit,normalize}
})();
