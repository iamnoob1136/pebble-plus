(() => {
  const $ = (s, root=document) => root.querySelector(s);
  const $$ = (s, root=document) => [...root.querySelectorAll(s)];
  const todayKey = [new Date().getFullYear(),String(new Date().getMonth()+1).padStart(2,"0"),String(new Date().getDate()).padStart(2,"0")].join("-");
  const seed = {
    profile:{role:"Medical intern",examGoal:"INI-CET · May 2027",studyTarget:"4–5 hours on study days",primarySubject:"Microbiology",otherFocus:"Preclinical and paraclinical revision",fitness:"Badminton and home workouts",weeklyReset:"Sunday · 8:30 AM wake-up target"},
    tasks:[
      {id:1,title:"Microbiology — focused study block",priority:"high",time:"",done:false},
      {id:2,title:"Microbiology — active recall and revision",priority:"high",time:"",done:false},
      {id:3,title:"Practice INI-CET / NEET PG MCQs",priority:"high",time:"",done:false},
      {id:4,title:"Revise one preclinical or paraclinical weak area",priority:"medium",time:"",done:false},
      {id:5,title:"Internship — note one clinical learning point",priority:"medium",time:"",done:false},
      {id:6,title:"Movement — badminton or a home workout",priority:"medium",time:"",done:false},
      {id:7,title:"Plan tomorrow and leave room to unwind",priority:"low",time:"",done:false}
    ],
    habits:[
      {id:1,name:"Microbiology study / active recall",emoji:"🦠",done:false},
      {id:2,name:"MCQ practice",emoji:"📝",done:false},
      {id:3,name:"Record one clinical learning point",emoji:"🩺",done:false},
      {id:4,name:"Move — badminton or home workout",emoji:"🏸",done:false},
      {id:5,name:"Intentional downtime; limit scrolling",emoji:"🌿",done:false}
    ],
    events:[
      {id:1,time:"Flexible",title:"Internship / clinical learning",detail:"Fit around the current hospital posting and duty roster."},
      {id:2,time:"Flexible",title:"Microbiology deep-work block",detail:"Primary INI-CET subject; focused study and active recall."},
      {id:3,time:"Flexible",title:"MCQs and weak-subject revision",detail:"Practice questions, then revise preclinical or paraclinical gaps."},
      {id:4,time:"Flexible",title:"Badminton or home workout",detail:"Choose based on energy and the day's duty."},
      {id:5,time:"Flexible",title:"Personal time and wind-down",detail:"Social time, rest and a short plan for tomorrow."}
    ],
    notes:[
      {id:1,title:"My current priorities",body:"1. INI-CET May 2027 preparation.\n2. Microbiology first; strengthen preclinical and paraclinical subjects.\n3. Learn actively during internship.\n4. Stay consistent with badminton / home workouts.\n5. Build discipline without giving up social life and proper relaxation.\n\nKeep the plan flexible around the actual duty roster. Sunday wake-up target: 8:30 AM.",date:todayKey},
      {id:2,title:"Weekly reset",body:"Review Microbiology progress, plan study blocks, organise internship learning, schedule movement and make space for personal life. Prefer the room for difficult new topics; use a park for revision or active recall when helpful.",date:todayKey}
    ],
    goals:[
      {id:1,title:"Prepare for INI-CET · May 2027",detail:"Build consistent coverage, active recall and MCQ practice. Microbiology is the current primary subject.",progress:0},
      {id:2,title:"Become more confident during internship",detail:"Turn postings into regular clinical learning and concise notes.",progress:0},
      {id:3,title:"Build a sustainable fitness routine",detail:"Keep badminton and home workouts consistent without crowding out study or recovery.",progress:0},
      {id:4,title:"Create a more intentional routine",detail:"Reduce unplanned scrolling while protecting social time and relaxation.",progress:0}
    ]
  };
  function load(){
    try {
      const saved = JSON.parse(localStorage.getItem("pebble-plus-data") || "null");
      if (!saved) return structuredClone(seed);
      const merged = {...structuredClone(seed),...saved};
      if (!localStorage.getItem("pebble-plus-personalized-v1")) {
        const hasDemo = (saved.tasks || []).some(t => t.title === "Plan the week ahead");
        if (hasDemo) {
          ["tasks","habits","events","notes","goals"].forEach(k => merged[k] = structuredClone(seed[k]));
        } else {
          ["tasks","habits","events","notes","goals"].forEach(k => {
            const existing = saved[k] || [];
            const offset = Math.max(0,...existing.map(x => Number(x.id)||0));
            merged[k] = [...structuredClone(seed[k]).map((x,i)=>({...x,id:offset+i+1})),...existing];
          });
        }
        merged.profile = structuredClone(seed.profile);
        localStorage.setItem("pebble-plus-personalized-v1","1");
        localStorage.setItem("pebble-plus-data",JSON.stringify(merged));
      }
      return merged;
    } catch { return structuredClone(seed); }
  }
  let data=load(), activeView="home", taskFilter="all", focusMinutes=25, remaining=1500, timer=null, focusTotal=Number(localStorage.getItem("pebble-plus-focus")||0);
  const persist=()=>localStorage.setItem("pebble-plus-data",JSON.stringify(data));
  const esc=(v)=>String(v).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const fmtDate=(d)=>d.toLocaleDateString(undefined,{weekday:"long",month:"long",day:"numeric"});
  $("#today-date").textContent=fmtDate(new Date()); $("#planner-date").textContent=fmtDate(new Date());
  $("#today-label").textContent=new Date().toLocaleDateString(undefined,{weekday:"long"}).toUpperCase()+" · YOUR PERSONAL SPACE";
  const nextId=(arr)=>Math.max(0,...arr.map(x=>x.id||0))+1;
  function toast(msg){const el=$("#toast");el.textContent=msg;el.classList.add("show");setTimeout(()=>el.classList.remove("show"),2300);}
  function go(view){
    activeView=view;
    $$(".content").forEach(x=>x.classList.add("hidden"));
    $("#view-"+view).classList.remove("hidden");
    $$(".nav-item").forEach(x=>x.classList.toggle("active",x.dataset.view===view));
    $("#crumb-current").textContent=({home:"Today",planner:"My day",calendar:"Calendar",smartplan:"Plan",library:"Library",momentum:"Get unstuck",tasks:"Tasks",habits:"Habits",focus:"Focus",notes:"Notes",goals:"Goals"})[view];
    $("#sidebar").classList.remove("open"); render();
    if(view==="calendar"){try{renderCalendar();}catch(error){console.error("Pebble calendar render failed:",error);toast("Calendar could not render: "+error.message);}}
  }
  $$("[data-view]").forEach(b=>b.addEventListener("click",()=>go(b.dataset.view)));
  $$("[data-go]").forEach(b=>b.addEventListener("click",()=>go(b.dataset.go)));
  $("#mobile-menu").addEventListener("click",()=>$("#sidebar").classList.toggle("open"));
  $("#theme-toggle").addEventListener("click",()=>{document.body.classList.toggle("dark");localStorage.setItem("pebble-plus-dark",document.body.classList.contains("dark")?"1":"0");});
  // Dark is the first-visit default; thereafter respect the user's saved theme.
  if(localStorage.getItem("pebble-plus-dark")===null){
    localStorage.setItem("pebble-plus-dark","1");
  }
  document.body.classList.toggle("dark",localStorage.getItem("pebble-plus-dark")==="1");

  function render(){
    const done=data.tasks.filter(t=>t.done).length, total=data.tasks.length;
    $("#task-count").textContent=total-done;
    $("#stat-tasks").innerHTML=done+'<span> / '+total+'</span>';
    $("#task-progress").style.width=(total?done/total*100:0)+"%";
    $("#task-progress-text").textContent=total?Math.round(done/total*100)+"% completed":"A fresh start";
    const hd=data.habits.filter(h=>h.done).length, ht=data.habits.length;
    $("#stat-habits").innerHTML=hd+'<span> / '+ht+'</span>';
    $("#habit-progress").style.width=(ht?hd/ht*100:0)+"%";
    $("#habit-progress-text").textContent=ht?Math.round(hd/ht*100)+"% of your habits":"Small steps add up";
    $("#stat-focus").innerHTML=focusTotal+'<span> min</span>';
    $("#home-task-list").innerHTML=data.tasks.slice(0,5).map(taskHTML).join("")||empty("Nothing on your list yet","Add one small thing to get started.");
    $("#home-habit-list").innerHTML=data.habits.slice(0,5).map(habitHTML).join("")||empty("No habits yet","Add a habit you'd like to nurture.");
    $("#all-task-list").innerHTML=(data.tasks.filter(t=>taskFilter==="all"||(taskFilter==="done"?t.done:!t.done)).map(taskHTML).join(""))||empty("A clear little space","There are no tasks in this view.");
    const localTimeline=data.events.slice().sort((a,b)=>a.time.localeCompare(b.time)).map(e=>'<div class="timeline-row" draggable="true" data-timeline-kind="local" data-timeline-id="'+e.id+'"><div class="timeline-time">'+esc(e.time)+'</div><div class="timeline-event"><strong>'+esc(e.title)+'</strong><p>'+esc(e.detail||"")+'</p></div></div>').join("");
    const todaysGoogle=googleEvents.filter(e=>googleEventDate(e)===localDateKey(new Date())).map(e=>'<div class="timeline-row" draggable="true" data-timeline-kind="google" data-timeline-id="'+esc(e.id)+'"><div class="timeline-time">'+esc(googleEventTime(e))+'</div><div class="timeline-event google-timeline-event"><strong>'+esc(e.summary||"(No title)")+'</strong><p>Google Calendar</p></div></div>').join("");
    $("#timeline").innerHTML=localTimeline+todaysGoogle||empty("No plans just yet","Add an event to shape your day.");
    bindTimelineDrag();
    $("#habit-cards").innerHTML=data.habits.map(h=>'<div class="habit-card"><span class="habit-emoji">'+esc(h.emoji)+'</span><div class="habit-card-main"><strong>'+esc(h.name)+'</strong><small>'+(h.done?"Completed today · lovely work":"A little progress, today")+'</small></div><button class="check-button '+(h.done?"checked":"")+'" data-habit="'+h.id+'">'+(h.done?"✓":"")+'</button></div>').join("")||empty("Start with one habit","Choose something small and meaningful.");
    $("#habit-summary-count").textContent=hd+" of "+ht;
    $("#habit-summary-progress").style.width=(ht?hd/ht*100:0)+"%";
    $("#habit-summary-message").textContent=hd===ht&&ht?"All done for today. Beautifully done.":"Every small step counts.";
    $("#notes-grid").innerHTML=data.notes.map(n=>'<article class="note-card"><h3>'+esc(n.title)+'</h3><p>'+esc(n.body)+'</p><small>'+esc(n.date||"")+'</small></article>').join("")||empty("A blank page","Save a thought, reminder or idea.");
    $("#goals-grid").innerHTML=data.goals.map(g=>'<article class="goal-card"><div class="eyebrow">A THING THAT MATTERS</div><h3>'+esc(g.title)+'</h3><p>'+esc(g.detail||"")+'</p><strong>'+(g.progress==null?"Not tracked yet":Number(g.progress)+"%")+'</strong><div class="goal-progress"><i style="width:'+Math.max(0,Math.min(100,Number(g.progress||0)))+'%"></i></div></article>').join("")||empty("Dream a little","Add a goal to give your next steps direction.");
    bindChecks();
    renderMomentum();
    renderSmartPlan();
  }
  function bindTimelineDrag(){
    const rows=$$("#timeline [data-timeline-id]");
    rows.forEach(row=>{
      row.addEventListener("dragstart",e=>{e.dataTransfer.setData("text/plain",row.dataset.timelineKind+":"+row.dataset.timelineId);e.dataTransfer.effectAllowed="move";row.classList.add("timeline-dragging");});
      row.addEventListener("dragend",()=>row.classList.remove("timeline-dragging"));
      row.addEventListener("dragover",e=>{e.preventDefault();row.classList.add("timeline-drop-target");});
      row.addEventListener("dragleave",()=>row.classList.remove("timeline-drop-target"));
      row.addEventListener("drop",async e=>{
        e.preventDefault();row.classList.remove("timeline-drop-target");
        const [kind,...idParts]=e.dataTransfer.getData("text/plain").split(":");const id=idParts.join(":");
        const targetKind=row.dataset.timelineKind,targetId=row.dataset.timelineId;
        if(!id||id===targetId&&kind===targetKind)return;
        const sourceTime=rows.find(x=>x.dataset.timelineKind===kind&&x.dataset.timelineId===id)?.querySelector(".timeline-time")?.textContent;
        const targetTime=row.querySelector(".timeline-time")?.textContent;
        if(!sourceTime||!targetTime)return;
        try{
          if(kind==="local"&&targetKind==="local"){
            const a=data.events.find(x=>String(x.id)===id),b=data.events.find(x=>String(x.id)===targetId);if(!a||!b)return;
            [a.time,b.time]=[b.time,a.time];persist();render();
          }else if(kind==="local"){
            const a=data.events.find(x=>String(x.id)===id);if(!a)return;a.time=targetTime;persist();render();
          }else{
            const ev=googleEvents.find(x=>x.id===id);if(!ev)return;
            const current=new Date(ev.start.dateTime),parts=targetTime.match(/(\d{1,2}):(\d{2})\s*(AM|PM)?/i);
            if(!parts){toast("Couldn't read that time.");return;}
            let hour=Number(parts[1]),minute=Number(parts[2]);if(parts[3])hour=hour%12+(parts[3].toUpperCase()==="PM"?12:0);
            const oldDuration=new Date(ev.end.dateTime)-current,nextStart=new Date(current);nextStart.setHours(hour,minute,0,0);
            const nextEnd=new Date(nextStart.getTime()+oldDuration),tz=Intl.DateTimeFormat().resolvedOptions().timeZone||"UTC";
            await googleApi("calendars/primary/events/"+encodeURIComponent(id),"PATCH",{start:{dateTime:nextStart.toISOString(),timeZone:tz},end:{dateTime:nextEnd.toISOString(),timeZone:tz}});
            await syncGoogleCalendar();render();toast("Event rescheduled.");
          }
        }catch(error){toast("Couldn't move this event: "+error.message);}
      });
    });
  }
  function empty(title,desc){return '<div class="empty-state"><strong>'+title+'</strong>'+desc+'</div>';}
  function taskHTML(t){const due=t.dueDate?new Date(t.dueDate+"T12:00:00").toLocaleDateString(undefined,{day:"numeric",month:"short"}):"";return '<div class="task-row"><button class="check-button '+(t.done?"checked":"") +'" data-task="'+t.id+'" aria-label="Toggle task">'+(t.done?"✓":"") +'</button><span class="task-title '+(t.done?"completed":"") +'">'+esc(t.title)+'</span><span class="task-meta">'+esc(due?"Due "+due:(t.time||""))+'</span><i class="priority-dot '+esc(t.priority||"medium")+'"></i><span class="task-actions"><button class="task-action" data-edit-task="'+t.id+'" aria-label="Edit task">Edit</button><button class="task-action" data-delete-task="'+t.id+'" aria-label="Delete task">×</button></span></div>';}
  function habitHTML(h){return '<div class="habit-row"><span class="habit-emoji">'+esc(h.emoji)+'</span><span class="habit-name">'+esc(h.name)+'</span><button class="check-button '+(h.done?"checked":"")+'" data-habit="'+h.id+'">'+(h.done?"✓":"")+'</button></div>';}
  function bindChecks(){
    $$("[data-task]").forEach(b=>b.onclick=()=>{const t=data.tasks.find(x=>x.id===Number(b.dataset.task));if(t){t.done=!t.done;persist();render();}});
    $$("[data-habit]").forEach(b=>b.onclick=()=>{const h=data.habits.find(x=>x.id===Number(b.dataset.habit));if(h){h.done=!h.done;persist();render();}});
    $$("[data-delete-task]").forEach(b=>b.onclick=()=>{const t=data.tasks.find(x=>x.id===Number(b.dataset.deleteTask));if(t&&confirm('Delete "'+t.title+'"?')){data.tasks=data.tasks.filter(x=>x.id!==t.id);persist();render();toast("Task deleted.");}});
    $$("[data-edit-task]").forEach(b=>b.onclick=()=>{const t=data.tasks.find(x=>x.id===Number(b.dataset.editTask));if(!t)return;const title=prompt("Edit task",t.title);if(title===null)return;if(!title.trim()){toast("Task title cannot be empty.");return;}t.title=title.trim();persist();render();toast("Task updated.");});
  }
  $$(".filter-chip").forEach(b=>b.onclick=()=>{$$(".filter-chip").forEach(x=>x.classList.remove("selected"));b.classList.add("selected");taskFilter=b.dataset.filter;render();});

  const backdrop=$("#modal-backdrop"), fields=$("#modal-fields");
  function openModal(type){
    const configs={
      task:{eyebrow:"MAKE A LITTLE SPACE",title:"Add a task",fields:[["title","What needs doing?","text","A small, doable step"],["time","Fixed time (optional)","time",""],["dueDate","Deadline","date",""],["duration","Estimated minutes","number","30"],["timeMap","Preferred time","select",["Any time","Deep work","Admin","Personal"]],["priority","Priority","select",["low","medium","high"]]],save:v=>{data.tasks.unshift({id:nextId(data.tasks),title:v.title,time:v.time,priority:v.priority,dueDate:v.dueDate||"",duration:Math.max(15,Number(v.duration)||30),timeMap:v.timeMap||"Any time",done:false});}},
      event:{eyebrow:"SHAPE YOUR DAY",title:"Add an event",fields:[["title","What is happening?","text","Give it a name"],["time","Time","time",""],["detail","A little detail","text","Optional note"]],save:v=>{data.events.push({id:nextId(data.events),...v});}},
      habit:{eyebrow:"SHOW UP FOR YOURSELF",title:"Add a habit",fields:[["name","What would you like to practice?","text","e.g. Stretch for 5 minutes"],["emoji","Choose an emoji","text","🌱"]],save:v=>{data.habits.push({id:nextId(data.habits),name:v.name,emoji:v.emoji||"🌱",done:false});}},
      note:{eyebrow:"SAVE THAT THOUGHT",title:"New note",fields:[["title","Title","text","A thought to keep"],["body","Your note","textarea","Write anything..."]],save:v=>{data.notes.unshift({id:nextId(data.notes),...v,date:todayKey});}},
      goal:{eyebrow:"KEEP YOUR WHY CLOSE",title:"New goal",fields:[["title","What matters to you?","text","Name your goal"],["detail","A few details","textarea","Why does this matter?"] ,["progress","Progress (%)","number","0"]],save:v=>{data.goals.push({id:nextId(data.goals),title:v.title,detail:v.detail,progress:Number(v.progress)||0});}}
    };
    const c=configs[type];$("#modal-eyebrow").textContent=c.eyebrow;$("#modal-title").textContent=c.title;fields.innerHTML=c.fields.map(([name,label,kind,placeholder])=>'<div class="modal-field"><label for="field-'+name+'">'+label+'</label>'+(kind==="select"?'<select id="field-'+name+'" name="'+name+'">'+placeholder.map(o=>'<option value="'+o+'">'+o[0].toUpperCase()+o.slice(1)+'</option>').join("")+'</select>':kind==="textarea"?'<textarea id="field-'+name+'" name="'+name+'" placeholder="'+placeholder+'"></textarea>':'<input id="field-'+name+'" name="'+name+'" type="'+kind+'" placeholder="'+placeholder+'" '+(name==="progress"?'min="0" max="100"':'')+' '+(name==="title"||name==="name"?'required':'')+' />')+'</div>').join("");
    backdrop.classList.remove("hidden");
    $("#modal-form").onsubmit=e=>{e.preventDefault();const values=Object.fromEntries(new FormData(e.currentTarget));if((values.title||values.name||"").trim()===""){toast("Give it a name first.");return;}c.save(values);persist();closeModal();render();toast("Saved to your space.");};
    setTimeout(()=>fields.querySelector("input,textarea,select")?.focus(),50);
  }
  function closeModal(){backdrop.classList.add("hidden");}
  $("#modal-close").onclick=closeModal;$("#modal-cancel").onclick=closeModal;backdrop.addEventListener("click",e=>{if(e.target===backdrop)closeModal();});
  $("#quick-add").onclick=()=>openModal("task");$("#add-task-inline").onclick=()=>openModal("task");$("#tasks-add").onclick=()=>openModal("task");$("#planner-add").onclick=()=>openModal("event");$("#habit-add").onclick=()=>openModal("habit");$("#note-add").onclick=()=>openModal("note");$("#goal-add").onclick=()=>openModal("goal");



  // SkedPal-inspired local scheduler: time maps, priorities, daily budgets and adaptive slots.
  const planStoreKey="pebble-plus-smartplan-v1";
  const planDefaults={start:"09:00",end:"21:00",dailyBudget:6,maps:{deep:{start:"09:00",end:"12:00"},admin:{start:"12:00",end:"17:00"},personal:{start:"17:00",end:"21:00"}},assignments:[],generatedAt:""};
  let planSettings={...planDefaults};
  try{const savedPlan=JSON.parse(localStorage.getItem(planStoreKey)||"{}");planSettings={...planDefaults,...savedPlan,maps:{...planDefaults.maps,...(savedPlan.maps||{})}};}catch{}
  const savePlanSettings=()=>localStorage.setItem(planStoreKey,JSON.stringify(planSettings));
  const planToday=()=>{const d=new Date();return new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,10);};
  const toMinutes=t=>{const [h,m]=String(t||"0:0").split(":").map(Number);return h*60+m;};
  const fromMinutes=m=>String(Math.floor(m/60)).padStart(2,"0")+":"+String(m%60).padStart(2,"0");
  const plusDays=(iso,n)=>{const d=new Date(iso+"T12:00:00");d.setDate(d.getDate()+n);return d.toISOString().slice(0,10);};
  const mapKey=name=>({"Deep work":"deep","Admin":"admin","Personal":"personal"}[name]||"");
  function hydratePlanSettings(){
    $("#plan-day-start").value=planSettings.start;$("#plan-day-end").value=planSettings.end;$("#plan-daily-budget").value=planSettings.dailyBudget;
    Object.entries(planSettings.maps).forEach(([key,v])=>{$("#map-"+key+"-start").value=v.start;$("#map-"+key+"-end").value=v.end;});
  }
  function collectPlanSettings(){
    planSettings.start=$("#plan-day-start").value||"09:00";planSettings.end=$("#plan-day-end").value||"21:00";planSettings.dailyBudget=Math.min(12,Math.max(1,Number($("#plan-daily-budget").value)||6));
    Object.keys(planSettings.maps).forEach(key=>{planSettings.maps[key]={start:$("#map-"+key+"-start").value||planSettings.start,end:$("#map-"+key+"-end").value||planSettings.end};});
    savePlanSettings();
  }
  function getBusyBlocks(day){
    const busy=[];
    googleEvents.forEach(ev=>{const start=ev.start?.dateTime,end=ev.end?.dateTime;if(!start||!end||start.slice(0,10)!==day)return;const a=new Date(start),b=new Date(end);busy.push([a.getHours()*60+a.getMinutes(),b.getHours()*60+b.getMinutes()]);});
    return busy;
  }
  function overlaps(a,b,blocks){return blocks.some(([x,y])=>a<y&&b>x);}
  function generateSmartSchedule(){
    collectPlanSettings();
    const start=toMinutes(planSettings.start),end=toMinutes(planSettings.end);
    if(end<=start){toast("Your planning window must end after it starts.");return;}
    const open=data.tasks.filter(t=>!t.done).map(t=>({...t,duration:Math.min(240,Math.max(15,Number(t.duration)||30))}));
    const rank={high:0,medium:1,low:2};
    open.sort((a,b)=>{const pa=rank[a.priority]??1,pb=rank[b.priority]??1;if(pa!==pb)return pa-pb;const da=a.dueDate||"9999-12-31",db=b.dueDate||"9999-12-31";return da.localeCompare(db);});
    const scheduled=[],unscheduled=[],dailyUsed={};
    for(const task of open){
      const deadline=task.dueDate||plusDays(planToday(),6);
      let placed=false;
      for(let offset=0;offset<7&&!placed;offset++){
        const day=plusDays(planToday(),offset);if(day>deadline)break;
        const used=dailyUsed[day]||0;if(used+task.duration>planSettings.dailyBudget*60)continue;
        const busy=getBusyBlocks(day);
        scheduled.filter(x=>x.date===day).forEach(x=>busy.push([x.startMin,x.endMin]));
        const key=mapKey(task.timeMap),window=key?planSettings.maps[key]:{start:planSettings.start,end:planSettings.end};
        const winStart=Math.max(start,toMinutes(window.start)),winEnd=Math.min(end,toMinutes(window.end));
        for(let slot=winStart;slot+task.duration<=winEnd;slot+=15){
          if(!overlaps(slot,slot+task.duration,busy)){
            scheduled.push({taskId:task.id,title:task.title,date:day,startMin:slot,endMin:slot+task.duration,priority:task.priority||"medium",timeMap:task.timeMap||"Any time"});
            dailyUsed[day]=used+task.duration;placed=true;break;
          }
        }
      }
      if(!placed)unscheduled.push(task);
    }
    planSettings.assignments=scheduled;planSettings.generatedAt=new Date().toISOString();savePlanSettings();
    renderSmartPlan(unscheduled);
  }
  function renderSmartPlan(unscheduledOverride){
    const tasksById=new Map(data.tasks.map(t=>[t.id,t]));
    const assignments=planSettings.assignments||[];
    const today=planToday();
    const grouped={};assignments.forEach(a=>(grouped[a.date]??=[]).push(a));
    const totalMins=assignments.reduce((n,a)=>n+(a.endMin-a.startMin),0);
    const doneIds=new Set(data.tasks.filter(t=>t.done).map(t=>t.id));
    const completedBlocks=assignments.filter(a=>doneIds.has(a.taskId)).length;
    const schedule=$("#smartplan-schedule");
    if(schedule){
      const days=Array.from({length:7},(_,i)=>plusDays(today,i));
      schedule.innerHTML=days.map(day=>{const items=(grouped[day]||[]).sort((a,b)=>a.startMin-b.startMin);return '<section class="smartplan-day"><div class="smartplan-day-head"><strong>'+new Date(day+"T12:00:00").toLocaleDateString(undefined,{weekday:"long",day:"numeric",month:"short"})+'</strong><span>'+items.length+' block(s)</span></div>'+(items.length?items.map(a=>'<div class="smartplan-block priority-'+esc(a.priority)+'"><span class="smartplan-block-time">'+fromMinutes(a.startMin)+'–'+fromMinutes(a.endMin)+'</span><span class="smartplan-block-copy"><strong>'+esc(a.title)+'</strong><small>'+esc(a.timeMap||"Any time")+'</small></span></div>').join(""):'<p class="smartplan-empty">Open space · nothing scheduled</p>')+'</section>';}).join("");
    }
    const summary=$("#smartplan-summary");
    if(summary){const unscheduled=unscheduledOverride||data.tasks.filter(t=>!t.done&&!assignments.some(a=>a.taskId===t.id));summary.innerHTML='<div><strong>'+assignments.length+' tasks placed · '+(totalMins/60).toFixed(1)+' hours planned</strong><span>'+(unscheduled.length?unscheduled.length+' task(s) need more time or a later deadline. ':'')+(completedBlocks?' '+completedBlocks+' scheduled task(s) completed.':'Review your week and adjust whenever duty or life changes.')+'</span></div><span class="smartplan-summary-mark">✳</span>';}
    const board=$("#smartplan-board");
    if(board){
      const groups=[["high","Do first"],["medium","Next"],["low","When there's room"]];
      board.innerHTML=groups.map(([priority,label])=>{
        const laneTasks=data.tasks.filter(t=>!t.done&&(t.priority||"medium")===priority);
        const cards=laneTasks.map(t=>'<div class="priority-task"><strong>'+esc(t.title)+'</strong><small>'+esc(t.dueDate?"Due "+new Date(t.dueDate+"T12:00:00").toLocaleDateString(undefined,{day:"numeric",month:"short"}):"Flexible deadline")+'</small><select data-priority-task="'+t.id+'" aria-label="Change priority"><option value="high" '+(priority==="high"?"selected":"")+'>High</option><option value="medium" '+(priority==="medium"?"selected":"")+'>Medium</option><option value="low" '+(priority==="low"?"selected":"")+'>Low</option></select></div>').join("");
        return '<section class="priority-lane"><div class="priority-lane-head"><strong>'+label+'</strong><span>'+laneTasks.length+'</span></div>'+(cards||'<p class="smartplan-empty">Nothing here.</p>')+'</section>';
      }).join("");
      board.querySelectorAll("[data-priority-task]").forEach(sel=>sel.addEventListener("change",()=>{const task=data.tasks.find(t=>t.id===Number(sel.dataset.priorityTask));if(task){task.priority=sel.value;persist();renderSmartPlan();}}));
    }
  }
  hydratePlanSettings();
  $("#smartplan-run").addEventListener("click",generateSmartSchedule);
  ["plan-day-start","plan-day-end","plan-daily-budget","map-deep-start","map-deep-end","map-admin-start","map-admin-end","map-personal-start","map-personal-end"].forEach(id=>$("#"+id).addEventListener("change",()=>{collectPlanSettings();}));
  renderSmartPlan();

  // Voice-first capture: browser speech recognition plus local, review-before-save suggestions.
  let pendingVoiceItems=[];
  const voiceInput=$("#voice-command"),voicePreview=$("#voice-preview"),voiceStatus=$("#voice-status");
  const localISODate=(date)=>{const d=new Date(date.getTime()-date.getTimezoneOffset()*60000);return d.toISOString().slice(0,10);};
  const addDays=(date,days)=>{const d=new Date(date+"T12:00:00");d.setDate(d.getDate()+days);return localISODate(d);};
  const numberWords={one:"1",two:"2",three:"3",four:"4",five:"5",six:"6",seven:"7",eight:"8",nine:"9",ten:"10",eleven:"11",twelve:"12",fifteen:"15",twenty:"20",thirty:"30"};
  function cleanVoiceText(value){return value.toLowerCase().replace(/[.,!?]/g," ").replace(/\b(one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|fifteen|twenty|thirty)\b/g,w=>numberWords[w]).replace(/\s+/g," ").trim();}
  function makeVoiceSuggestions(raw){
    const text=cleanVoiceText(raw),today=localISODate(new Date());
    if(!text)return [];
    const painting=/paint|painting|watercolou?r|acrylic/.test(text);
    const learning=/learn|start|begin|try|take up|thinking of/.test(text);
    if(painting&&learning){
      const steps=[
        ["Choose a medium and a beginner-friendly subject",0],
        ["Gather basic supplies: paper or canvas, paints, brushes and water cup",1],
        ["Set up a small, comfortable painting space",2],
        ["Follow one beginner tutorial and practise basic strokes",3],
        ["Finish one small painting and note what to try next",6]
      ];
      return steps.map(([title,offset])=>({title,dueDate:addDays(today,offset),priority:offset===0?"high":"medium"}));
    }
    const qty=text.match(/\b(\d+)\s*(pages?|chapters?|minutes?|mins?|hours?|questions?|mcqs?|words?|items?|sets?)\b/);
    if(qty){
      const unit=qty[2].replace(/s$/,"");
      let action=text.replace(/^(i want to |i need to |i should |please |can you add |add |remind me to |i will |i'll )/,"");
      action=action.replace(/\b(today|tonight|this evening|before bed|please)\b/g,"").trim();
      action=action.charAt(0).toUpperCase()+action.slice(1);
      return [{title:action,dueDate:today,priority:"medium"}];
    }
    let action=text.replace(/^(i want to |i need to |i should |please |can you add |add |remind me to |i will |i'll |today i want to )/,"").replace(/\b(today|tonight|please)\b/g,"").trim();
    if(action.length>2)return [{title:action.charAt(0).toUpperCase()+action.slice(1),dueDate:today,priority:"medium"}];
    return [];
  }
  function renderVoicePreview(){
    if(!pendingVoiceItems.length){voicePreview.classList.add("hidden");voicePreview.innerHTML="";return;}
    const isPlan=pendingVoiceItems.length>1;
    voicePreview.classList.remove("hidden");
    voicePreview.innerHTML=`<div class="voice-preview-head"><div><strong>${isPlan?"Suggested starter plan":"Suggested task"}</strong><p>${isPlan?"Review the steps and target dates. Nothing is saved until you confirm.":"Check the wording and due date before adding it."}</p></div><span class="voice-review-tag">REVIEW</span></div><div class="voice-step-list">${pendingVoiceItems.map((item,i)=>`<label class="voice-step"><input type="checkbox" data-voice-item="${i}" checked><span><strong>${i+1}. ${esc(item.title)}</strong><small>Due ${new Date(item.dueDate+"T12:00:00").toLocaleDateString(undefined,{weekday:"short",day:"numeric",month:"short"})}</small></span></label>`).join("")}</div><div class="voice-preview-actions"><button class="cancel-button" id="voice-discard" type="button">Discard</button><button class="new-button" id="voice-confirm" type="button">Add ${isPlan?"steps":"task"} to Tasks</button></div>`;
    voicePreview.querySelectorAll("[data-voice-item]").forEach(box=>box.addEventListener("change",()=>{pendingVoiceItems[Number(box.dataset.voiceItem)].include=box.checked;}));
    $("#voice-discard").onclick=()=>{pendingVoiceItems=[];renderVoicePreview();voiceStatus.textContent="No changes made.";};
    $("#voice-confirm").onclick=()=>{
      const chosen=pendingVoiceItems.filter(item=>item.include!==false);
      if(!chosen.length){toast("Select at least one step.");return;}
      chosen.forEach(item=>data.tasks.unshift({id:nextId(data.tasks),title:item.title,priority:item.priority||"medium",time:"",dueDate:item.dueDate,done:false}));
      persist();pendingVoiceItems=[];renderVoicePreview();render();voiceStatus.textContent=chosen.length+" item(s) added. You can edit them in Tasks.";toast(chosen.length+" item(s) added to Tasks.");
    };
  }
  $("#voice-build").addEventListener("click",()=>{
    const raw=voiceInput.value.trim();
    if(!raw){voiceStatus.textContent="Type a thought or use the microphone first.";voiceInput.focus();return;}
    pendingVoiceItems=makeVoiceSuggestions(raw).map(item=>({...item,include:true}));
    if(!pendingVoiceItems.length){voiceStatus.textContent="I could not turn that into a clear task yet. Try saying what you want to do and how much.";return;}
    renderVoicePreview();voiceStatus.textContent="Review the suggestion below. Nothing has been saved yet.";
  });
  const SpeechRecognition=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(SpeechRecognition){
    const recognition=new SpeechRecognition();recognition.lang="en-IN";recognition.interimResults=false;recognition.maxAlternatives=1;
    recognition.onstart=()=>{voiceStatus.textContent="Listening… speak naturally.";$("#voice-mic").classList.add("is-listening");};
    recognition.onresult=e=>{voiceInput.value=e.results[0][0].transcript;voiceStatus.textContent="Got it. Review the words, then choose Make a plan.";};
    recognition.onerror=e=>{voiceStatus.textContent=e.error==="not-allowed"?"Microphone permission was blocked. Allow microphone access or type instead.":"Voice input stopped. You can type your thought instead.";};
    recognition.onend=()=>$("#voice-mic").classList.remove("is-listening");
    $("#voice-mic").addEventListener("click",()=>{try{recognition.start();}catch{voiceStatus.textContent="The microphone is already listening."; }});
  }else{
    $("#voice-mic").disabled=true;voiceStatus.textContent="Voice recognition is not supported in this browser. Type your thought instead, then choose Make a plan.";
  }

  function updateTimer(){const m=Math.floor(remaining/60),s=remaining%60;$("#timer-display").textContent=String(m).padStart(2,"0")+":"+String(s).padStart(2,"0");}
  $$(".preset").forEach(b=>b.onclick=()=>{if(timer)return;$$(".preset").forEach(x=>x.classList.remove("active"));b.classList.add("active");focusMinutes=Number(b.dataset.minutes);remaining=focusMinutes*60;updateTimer();});
  $("#timer-start").onclick=()=>{if(timer){clearInterval(timer);timer=null;$("#timer-start").textContent="Resume focus";$("#timer-state").textContent="PAUSED";return;}$("#timer-start").textContent="Pause session";$("#timer-state").textContent="YOU'RE IN YOUR FLOW";timer=setInterval(()=>{remaining--;updateTimer();if(remaining<=0){clearInterval(timer);timer=null;focusTotal+=focusMinutes;localStorage.setItem("pebble-plus-focus",focusTotal);$("#timer-start").textContent="Start again";$("#timer-state").textContent="SESSION COMPLETE";render();toast("Lovely work. Take a little break.");}},1000);};
  $("#timer-reset").onclick=()=>{if(timer)clearInterval(timer);timer=null;remaining=focusMinutes*60;updateTimer();$("#timer-start").textContent="Start focus";$("#timer-state").textContent="READY WHEN YOU ARE";};
  updateTimer();
  $("#search-open").onclick=()=>{const q=prompt("Search your tasks and notes");if(!q)return;const term=q.toLowerCase();const found=[...data.tasks.filter(x=>x.title.toLowerCase().includes(term)),...data.notes.filter(x=>(x.title+" "+x.body).toLowerCase().includes(term))];toast(found.length?found.length+" matching item(s) found":"No matches yet.");};
  $("#add-task-inline").setAttribute("title","Create a new task");

  // Google Calendar integration. OAuth access tokens stay in memory only.
  let googleAccessToken=null,googleEvents=[],calendarMonth=new Date(new Date().getFullYear(),new Date().getMonth(),1);
  const localDateKey=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-");
  let selectedCalendarDate=localDateKey(new Date());
  const googleClientInput=$("#google-client-id");
  googleClientInput.value=localStorage.getItem("pebble-plus-google-client-id")||"";
  const googleEventDate=e=>(e.start?.dateTime||e.start?.date||"").slice(0,10);
  const googleEventTime=e=>e.start?.dateTime?new Date(e.start.dateTime).toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"}):"All day";
  const googleEventEnd=e=>e.end?.dateTime?new Date(e.end.dateTime).toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"}):"";
  function calendarStatus(title,message,connected=false){
    $("#calendar-connection-title").textContent=title;
    $("#calendar-connection-status").textContent=message;
    $("#google-connect").textContent=connected?"Reconnect / refresh":"Connect Google";
  }
  async function googleApi(path,method="GET",body){
    if(!googleAccessToken)throw new Error("Connect Google Calendar first.");
    const response=await fetch("https://www.googleapis.com/calendar/v3/"+path,{
      method,headers:{"Authorization":"Bearer "+googleAccessToken,"Content-Type":"application/json"},
      ...(body?{body:JSON.stringify(body)}:{})
    });
    if(response.status===204)return null;
    const result=await response.json();
    if(!response.ok)throw new Error(result.error?.message||"Google Calendar request failed ("+response.status+").");
    return result;
  }
  let calendarView="month";
  function calendarRange(){
    const first=new Date(calendarMonth.getFullYear(),calendarMonth.getMonth(),1);
    const start=new Date(first);start.setDate(start.getDate()-start.getDay());
    const end=new Date(start);end.setDate(end.getDate()+42);
    return{start:start.toISOString(),end:end.toISOString()};
  }
  function calendarAddDays(date,days){const d=new Date(date+"T12:00:00");d.setDate(d.getDate()+days);return localDateKey(d);}
  function calendarEventEndDate(e){const raw=e.end?.date||e.end?.dateTime||googleEventDate(e);if(e.end?.date)return calendarAddDays(raw,-1);return raw.slice(0,10);}
  function calendarEventColor(e){
    const text=(e.summary||"").toLowerCase();
    if(/study|revision|micro|mcq|read|exam|lecture/.test(text))return "study";
    if(/intern|hospital|clinic|ward|duty|work|meeting/.test(text))return "work";
    if(/gym|workout|badminton|run|walk|fitness|yoga/.test(text))return "fitness";
    if(/personal|family|friend|birthday|dinner|break/.test(text))return "personal";
    return "google";
  }
  function calendarBoardItems(){
    const items=[];
    if($("#calendar-filter-google")?.checked!==false)googleEvents.forEach(e=>items.push({id:e.id,title:e.summary||"(No title)",start:googleEventDate(e),end:calendarEventEndDate(e),time:googleEventTime(e),kind:"google",color:calendarEventColor(e),event:e}));
    if($("#calendar-filter-pebble")?.checked!==false)data.tasks.filter(t=>!t.done&&t.dueDate).forEach(t=>items.push({id:"task-"+t.id,title:t.title,start:t.dueDate,end:t.dueDate,time:"All day",kind:"task",color:"pebble"}));
    return items;
  }
  async function syncGoogleCalendar(){
    if(!googleAccessToken)return;
    try{
      const range=calendarRange();
      const result=await googleApi("calendars/primary/events?"+new URLSearchParams({timeMin:range.start,timeMax:range.end,singleEvents:"true",orderBy:"startTime",maxResults:"2500"}));
      googleEvents=result.items||[];
      calendarStatus("Google Calendar connected","Synced just now · "+googleEvents.length+" events loaded.",true);
      renderCalendar();renderHomeCalendar();render();
    }catch(error){toast(error.message);calendarStatus("Calendar needs attention",error.message,false);}
  }
  function connectGoogle(){
    const clientId=googleClientInput.value.trim();
    if(!clientId){toast("Paste your Google OAuth Client ID first.");googleClientInput.focus();return;}
    if(!clientId.endsWith(".apps.googleusercontent.com")){toast("That doesn't look like a Google OAuth Client ID.");return;}
    localStorage.setItem("pebble-plus-google-client-id",clientId);
    if(!window.google?.accounts?.oauth2){toast("Google sign-in is still loading. Try again in a moment.");return;}
    const tokenClient=google.accounts.oauth2.initTokenClient({
      client_id:clientId,scope:"https://www.googleapis.com/auth/calendar.events",
      callback:async response=>{
        if(response.error){toast(response.error_description||response.error);return;}
        googleAccessToken=response.access_token;await syncGoogleCalendar();
      },
      error_callback:error=>toast(error.message||"Google sign-in was cancelled.")
    });
    tokenClient.requestAccessToken({prompt:googleAccessToken?"":"consent"});
  }
  async function moveCalendarItem(kind,id,newDate){
    if(kind==="task"){
      const task=data.tasks.find(t=>String(t.id)===String(id).replace(/^task-/,""));if(!task)return;
      task.dueDate=newDate;persist();renderCalendar();render();toast("Task moved.");return;
    }
    const event=googleEvents.find(e=>e.id===id);if(!event)return;
    const oldStart=googleEventDate(event),oldEnd=calendarEventEndDate(event);
    const duration=Math.max(0,Math.round((new Date(oldEnd+"T12:00:00")-new Date(oldStart+"T12:00:00"))/86400000));
    try{
      let payload;
      if(event.start?.date){
        payload={start:{date:newDate},end:{date:calendarAddDays(newDate,duration+1)}};
      }else{
        const shift=new Date(newDate+"T12:00:00")-new Date(oldStart+"T12:00:00");
        payload={start:{dateTime:new Date(new Date(event.start.dateTime).getTime()+shift).toISOString(),timeZone:event.start.timeZone||Intl.DateTimeFormat().resolvedOptions().timeZone},end:{dateTime:new Date(new Date(event.end.dateTime).getTime()+shift).toISOString(),timeZone:event.end.timeZone||Intl.DateTimeFormat().resolvedOptions().timeZone}};
      }
      await googleApi("calendars/primary/events/"+encodeURIComponent(id),"PATCH",payload);
      selectedCalendarDate=newDate;await syncGoogleCalendar();renderCalendar();toast("Event moved.");
    }catch(error){toast("Couldn't move event: "+error.message);}
  }
  function renderCalendar(){
    const board=$("#calendar-grid");if(!board)return;
    const year=calendarMonth.getFullYear(),month=calendarMonth.getMonth();
    $("#calendar-month-label").textContent=calendarMonth.toLocaleDateString(undefined,{month:"long",year:"numeric"});
    $("#calendar-mini-label").textContent=calendarMonth.toLocaleDateString(undefined,{month:"long",year:"numeric"});
    $("#calendar-selected-label").textContent=new Date(selectedCalendarDate+"T12:00:00").toLocaleDateString(undefined,{weekday:"long",month:"long",day:"numeric"});
    const today=localDateKey(new Date()),first=new Date(year,month,1),boardStart=new Date(first);boardStart.setDate(boardStart.getDate()-boardStart.getDay());
    const rows=calendarView==="4weeks"?4:6,items=calendarBoardItems();
    const miniOffset=first.getDay(),miniDays=new Date(year,month+1,0).getDate();
    $("#calendar-mini-grid").innerHTML=Array.from({length:42},(_,i)=>{const day=i-miniOffset+1,d=new Date(year,month,day),key=localDateKey(d),inside=day>0&&day<=miniDays;return '<button class="teamup-mini-day '+(inside?"":"outside")+' '+(key===selectedCalendarDate?"selected":"")+' '+(key===today?"today":"")+'" data-mini-date="'+key+'">'+d.getDate()+'</button>';}).join("");
    $("#calendar-mini-grid").querySelectorAll("[data-mini-date]").forEach(b=>b.onclick=()=>{selectedCalendarDate=b.dataset.miniDate;calendarMonth=new Date(selectedCalendarDate+"T12:00:00");renderCalendar();});
    const rowsHtml=[];
    for(let week=0;week<rows;week++){
      const weekStart=new Date(boardStart);weekStart.setDate(weekStart.getDate()+week*7);
      const weekKey=localDateKey(weekStart);
      const dates=Array.from({length:7},(_,i)=>calendarAddDays(weekKey,i));
      const weekItems=items.filter(e=>e.start<=dates[6]&&e.end>=dates[0]).sort((a,b)=>a.start.localeCompare(b.start)||b.end.localeCompare(a.end));
      const lanes=[];
      const bars=weekItems.map(e=>{
        const startIndex=Math.max(0,dates.indexOf(e.start)>=0?dates.indexOf(e.start):e.start<dates[0]?0:6);
        const endIndex=Math.min(6,dates.indexOf(e.end)>=0?dates.indexOf(e.end):e.end>dates[6]?6:0);
        let lane=0;while(lanes[lane]!==undefined&&lanes[lane]>=startIndex)lane++;
        lanes[lane]=endIndex;
        const label=(e.start<dates[0]?"‹ ":"")+(e.title||"")+(e.end>dates[6]?" ›":"");
        return '<button draggable="true" class="teamup-event-bar '+e.color+'" style="grid-column:'+(startIndex+1)+'/'+(Math.max(startIndex+1,endIndex+2))+';grid-row:'+(lane+2)+'" data-board-event="'+esc(e.id)+'" data-board-kind="'+e.kind+'" title="'+esc(e.title)+'">'+esc(label)+'</button>';
      }).join("");
      const dayButtons=dates.map(key=>{const d=new Date(key+"T12:00:00"),inMonth=d.getMonth()===month;return '<button class="teamup-date-cell '+(inMonth?"":"outside")+' '+(key===today?"today":"")+' '+(key===selectedCalendarDate?"selected":"")+'" data-calendar-day="'+key+'"><span>'+d.getDate()+'</span></button>';}).join("");
      rowsHtml.push('<div class="teamup-week-row"><div class="teamup-week-content" style="--event-lanes:'+Math.max(1,lanes.length)+'">'+dayButtons+bars+'</div></div>');
    }
    board.innerHTML=rowsHtml.join("");
    board.classList.toggle("agenda-view",calendarView==="agenda");
    board.classList.toggle("four-week-view",calendarView==="4weeks");
    board.closest(".teamup-main")?.classList.toggle("is-agenda-view",calendarView==="agenda");
    board.querySelectorAll("[data-calendar-day]").forEach(b=>{
      b.onclick=()=>{selectedCalendarDate=b.dataset.calendarDay;renderCalendar();};
      b.ondragover=e=>{e.preventDefault();b.classList.add("drop-target");};
      b.ondragleave=()=>b.classList.remove("drop-target");
      b.ondrop=e=>{e.preventDefault();b.classList.remove("drop-target");const raw=e.dataTransfer.getData("text/plain");if(!raw)return;const parts=raw.split(":");moveCalendarItem(parts[0],parts.slice(1).join(":"),b.dataset.calendarDay);};
    });
    board.querySelectorAll("[data-board-event]").forEach(b=>{
      b.ondragstart=e=>{e.dataTransfer.setData("text/plain",b.dataset.boardKind+":"+b.dataset.boardEvent);e.dataTransfer.effectAllowed="move";b.classList.add("dragging");};
      b.ondragend=()=>b.classList.remove("dragging");
    });
    board.querySelectorAll("[data-board-event]").forEach(b=>b.onclick=()=>{if(b.dataset.boardKind==="google")editGoogleEvent(b.dataset.boardEvent);else go("tasks");});
    $$(".teamup-view-switch [data-calendar-view]").forEach(b=>b.classList.toggle("selected",b.dataset.calendarView===calendarView));
    const events=googleEvents.filter(e=>googleEventDate(e)===selectedCalendarDate).sort((a,b)=>(a.start?.dateTime||a.start?.date||"").localeCompare(b.start?.dateTime||b.start?.date||""));
    const tasks=data.tasks.filter(t=>!t.done&&t.dueDate===selectedCalendarDate);
    $("#calendar-event-count").textContent=(events.length+tasks.length)+" ITEMS";
    $("#calendar-agenda").innerHTML=[...events.map(e=>'<article class="calendar-event-item"><div class="calendar-event-time">'+esc(googleEventTime(e))+(googleEventEnd(e)?" – "+esc(googleEventEnd(e)):"")+'</div><div class="calendar-event-info"><strong>'+esc(e.summary||"(No title)")+'</strong><p>'+esc(e.description||e.location||"Google Calendar event")+'</p></div><div class="calendar-event-actions"><button class="task-action" data-calendar-edit="'+esc(e.id)+'">Edit</button><button class="task-action" data-calendar-delete="'+esc(e.id)+'">×</button></div></article>'),...tasks.map(t=>'<article class="calendar-event-item"><div class="calendar-event-time">Due today</div><div class="calendar-event-info"><strong>'+esc(t.title)+'</strong><p>Pebble+ task · '+esc(t.priority||"medium")+' priority</p></div></article>')].join("")||'<div class="empty-state"><strong>No events on this day</strong>'+(googleAccessToken?"A little open space in your calendar.":"Connect Google Calendar to load your events.")+'</div>';
    $("#calendar-agenda").querySelectorAll("[data-calendar-edit]").forEach(b=>b.onclick=()=>editGoogleEvent(b.dataset.calendarEdit));
    $("#calendar-agenda").querySelectorAll("[data-calendar-delete]").forEach(b=>b.onclick=()=>deleteGoogleEvent(b.dataset.calendarDelete));
  }
  function renderHomeCalendar(){
    const host=$("#home-calendar-events");if(!host)return;
    const today=localDateKey(new Date()),upcoming=googleEvents.filter(e=>googleEventDate(e)>=today).slice(0,3);
    host.innerHTML='<div class="panel-heading"><div><div class="eyebrow">YOUR SCHEDULE</div><h3>Coming up</h3></div><button class="subtle-button" data-go="calendar">Open calendar ↗</button></div>'+
      (upcoming.length?upcoming.map(e=>'<div class="home-calendar-event"><span>'+esc(new Date(googleEventDate(e)+"T12:00:00").toLocaleDateString(undefined,{month:"short",day:"numeric"}))+'</span><strong>'+esc(e.summary||"(No title)")+'</strong><small>'+esc(googleEventTime(e))+'</small></div>').join(""):'<p class="muted">'+(googleAccessToken?"No upcoming events in this month.":"Connect Google Calendar to see your schedule here.")+'</p>');
    host.querySelector("[data-go=calendar]")?.addEventListener("click",()=>go("calendar"));
  }
  function clockInputValue(value,fallback){
    if(!value)return fallback;
    return new Date(value).toLocaleTimeString([],{hour:"numeric",minute:"2-digit",hour12:true});
  }
  function parseClock(value){
    const raw=String(value||"").trim().toUpperCase().replace(/\s+/g,"");
    const m=raw.match(/^(\d{1,2})(?::(\d{2}))?(AM|PM)?$/);
    if(!m)return null;
    let hour=Number(m[1]),minute=Number(m[2]||0);
    if(minute>59)return null;
    if(m[3]){if(hour<1||hour>12)return null;hour=hour%12+(m[3]==="PM"?12:0);}
    else if(hour>23)return null;
    return{hour,minute};
  }
  function dateTimeValue(date,time){
    const t=parseClock(time);if(!t)return null;
    const d=new Date(date+"T00:00:00");d.setHours(t.hour,t.minute,0,0);return d;
  }
  function showCalendarForm(event=null){
    if(!googleAccessToken){toast("Connect Google Calendar before adding events.");return;}
    const form=$("#calendar-event-form");
    const startDate=event?(event.start?.date||googleEventDate(event)):selectedCalendarDate;
    const endExclusive=event?.end?.date||null;
    form.elements.summary.value=event?.summary||"";
    form.elements.date.value=startDate;
    form.elements.endDate.value=endExclusive?calendarAddDays(endExclusive,-1):(event?.end?.dateTime?googleEventDate({start:event.end}):startDate);
    form.elements.start.value=clockInputValue(event?.start?.dateTime,"9:00 AM");
    form.elements.end.value=clockInputValue(event?.end?.dateTime,"10:00 AM");
    form.elements.description.value=event?.description||"";
    form.elements.eventId.value=event?.id||"";
    $("#calendar-form-title").textContent=event?"Edit calendar event":"New calendar event";
    form.classList.remove("hidden");form.scrollIntoView({behavior:"smooth",block:"center"});
  }
  function editGoogleEvent(id){const event=googleEvents.find(e=>e.id===id);if(event)showCalendarForm(event);}
  async function deleteGoogleEvent(id){
    const event=googleEvents.find(e=>e.id===id);if(!event||!confirm('Delete "'+(event.summary||"this event")+'" from Google Calendar?'))return;
    try{await googleApi("calendars/primary/events/"+encodeURIComponent(id),"DELETE");googleEvents=googleEvents.filter(e=>e.id!==id);renderCalendar();renderHomeCalendar();toast("Event deleted from Google Calendar.");}
    catch(error){toast(error.message);}
  }
  $("#google-connect").addEventListener("click",connectGoogle);
  $("#calendar-sync").addEventListener("click",connectGoogle);

  $("#calendar-mini-prev").addEventListener("click",()=>{calendarMonth=new Date(calendarMonth.getFullYear(),calendarMonth.getMonth()-1,1);renderCalendar();if(googleAccessToken)syncGoogleCalendar();});
  $("#calendar-mini-next").addEventListener("click",()=>{calendarMonth=new Date(calendarMonth.getFullYear(),calendarMonth.getMonth()+1,1);renderCalendar();if(googleAccessToken)syncGoogleCalendar();});
  $$(".teamup-view-switch [data-calendar-view]").forEach(b=>b.addEventListener("click",()=>{calendarView=b.dataset.calendarView;renderCalendar();}));
  ["calendar-filter-google","calendar-filter-pebble"].forEach(id=>$("#"+id).addEventListener("change",renderCalendar));
  $("#calendar-prev").addEventListener("click",()=>{calendarMonth=new Date(calendarMonth.getFullYear(),calendarMonth.getMonth()-1,1);renderCalendar();if(googleAccessToken)syncGoogleCalendar();});
  $("#calendar-next").addEventListener("click",()=>{calendarMonth=new Date(calendarMonth.getFullYear(),calendarMonth.getMonth()+1,1);renderCalendar();if(googleAccessToken)syncGoogleCalendar();});
  $("#calendar-today").addEventListener("click",()=>{calendarMonth=new Date(new Date().getFullYear(),new Date().getMonth(),1);selectedCalendarDate=localDateKey(new Date());renderCalendar();});
  $("#calendar-add").addEventListener("click",()=>showCalendarForm());
  $("#calendar-form-close").addEventListener("click",()=>$("#calendar-event-form").classList.add("hidden"));
  $("#calendar-form-cancel").addEventListener("click",()=>$("#calendar-event-form").classList.add("hidden"));
  $("#calendar-event-form").addEventListener("submit",async e=>{
    e.preventDefault();if(!googleAccessToken){toast("Reconnect Google Calendar first.");return;}
    const form=e.currentTarget,v=Object.fromEntries(new FormData(form));
    const startAt=dateTimeValue(v.date,v.start),endAt=dateTimeValue(v.endDate,v.end);
    if(!startAt||!endAt){toast("Enter a valid time, e.g. 9:30 AM or 14:30.");return;}
    if(endAt<=startAt){toast("End date and time must be after the start.");return;}
    const tz=Intl.DateTimeFormat().resolvedOptions().timeZone||"UTC";
    const payload={summary:v.summary.trim(),description:v.description,start:{dateTime:startAt.toISOString(),timeZone:tz},end:{dateTime:endAt.toISOString(),timeZone:tz}};
    try{
      if(v.eventId)await googleApi("calendars/primary/events/"+encodeURIComponent(v.eventId),"PATCH",payload);
      else await googleApi("calendars/primary/events","POST",payload);
      form.classList.add("hidden");selectedCalendarDate=v.date;calendarMonth=new Date(v.date+"T12:00:00");await syncGoogleCalendar();toast(v.eventId?"Google Calendar event updated.":"Event added to Google Calendar.");
    }catch(error){toast(error.message);}
  });
  renderCalendar();renderHomeCalendar();


  // ADHD-friendly Momentum tools use their own localStorage key, leaving existing Pebble+ data untouched.
  const momentumStoreKey="pebble-plus-momentum-v1";
  let momentumData={top3:["","",""],brainDump:[],distractions:[],breakdownTitle:"",steps:[]};
  try{momentumData={...momentumData,...JSON.parse(localStorage.getItem(momentumStoreKey)||"{}")};}catch{}
  const saveMomentum=()=>localStorage.setItem(momentumStoreKey,JSON.stringify(momentumData));
  let momentumSeconds=300,momentumTimer=null,momentumPreset=5;
  const momentumClock=$("#momentum-clock");
  function fmtMomentumTime(seconds){return String(Math.floor(seconds/60)).padStart(2,"0")+":"+String(seconds%60).padStart(2,"0");}
  function renderMomentum(){
    if(!$("#momentum-top-1"))return;
    momentumData.top3.forEach((v,i)=>$("#momentum-top-"+(i+1)).value=v||"");
    $("#momentum-dump-list").innerHTML=momentumData.brainDump.map((v,i)=>'<div class="momentum-list-row"><span>'+esc(v)+'</span><div><button class="task-action" data-dump-task="'+i+'">Make task</button><button class="task-action" data-dump-delete="'+i+'">×</button></div></div>').join("")||'<p class="momentum-empty">Nothing to capture right now.</p>';
    $("#momentum-dump-list").querySelectorAll("[data-dump-task]").forEach(b=>b.onclick=()=>{const item=momentumData.brainDump[Number(b.dataset.dumpTask)];if(!item)return;data.tasks.unshift({id:nextId(data.tasks),title:item,priority:"medium",time:"",done:false});momentumData.brainDump.splice(Number(b.dataset.dumpTask),1);persist();saveMomentum();renderMomentum();render();toast("Moved into your task list.");});
    $("#momentum-dump-list").querySelectorAll("[data-dump-delete]").forEach(b=>b.onclick=()=>{momentumData.brainDump.splice(Number(b.dataset.dumpDelete),1);saveMomentum();renderMomentum();});
    $("#momentum-distraction-list").innerHTML=momentumData.distractions.map((v,i)=>'<div class="momentum-list-row"><span>'+esc(v)+'</span><button class="task-action" data-distraction-delete="'+i+'">Done ×</button></div>').join("")||'<p class="momentum-empty">Your mind can leave this empty.</p>';
    $("#momentum-distraction-list").querySelectorAll("[data-distraction-delete]").forEach(b=>b.onclick=()=>{momentumData.distractions.splice(Number(b.dataset.distractionDelete),1);saveMomentum();renderMomentum();});
    $("#momentum-break-input").value=momentumData.breakdownTitle||"";
    $("#momentum-break-workspace").innerHTML=momentumData.breakdownTitle?'<strong class="momentum-break-title">'+esc(momentumData.breakdownTitle)+'</strong><form id="momentum-step-form" class="momentum-inline-form"><input id="momentum-step-input" maxlength="140" placeholder="What is the very next action?" required><button class="new-button" type="submit">Add step</button></form><div class="momentum-steps">'+momentumData.steps.map((s,i)=>'<label class="momentum-step '+(s.done?"is-done":"")+'"><input type="checkbox" data-step="'+i+'" '+(s.done?"checked":"")+'><span>'+esc(s.text)+'</span><button type="button" class="task-action" data-step-task="'+i+'">Make task</button></label>').join("")+'</div>':'<p class="muted">Start with the outcome. Then add the very next physical action.</p>';
    $("#momentum-break-workspace").querySelector("#momentum-step-form")?.addEventListener("submit",e=>{e.preventDefault();const input=$("#momentum-step-input");if(!input.value.trim())return;momentumData.steps.push({text:input.value.trim(),done:false});saveMomentum();renderMomentum();});
    $("#momentum-break-workspace").querySelectorAll("[data-step]").forEach(b=>b.onchange=()=>{momentumData.steps[Number(b.dataset.step)].done=b.checked;saveMomentum();renderMomentum();});
    $("#momentum-break-workspace").querySelectorAll("[data-step-task]").forEach(b=>b.onclick=()=>{const s=momentumData.steps[Number(b.dataset.step)];if(!s)return;data.tasks.unshift({id:nextId(data.tasks),title:s.text,priority:"medium",time:"",done:false});persist();s.done=true;saveMomentum();renderMomentum();render();toast("Next action added to Tasks.");});
    const home=$("#momentum-home-list");
    if(home)home.innerHTML=momentumData.top3.some(v=>v.trim())?momentumData.top3.map((v,i)=>v.trim()?'<div class="momentum-home-item"><span>'+(i+1)+'</span>'+esc(v)+'</div>':'').join(""):'<p class="muted">Choose up to three priorities, not twenty.</p>';
    if(momentumClock)momentumClock.textContent=fmtMomentumTime(momentumSeconds);
  }
  $("#momentum-save-top").addEventListener("click",()=>{momentumData.top3=[1,2,3].map(i=>$("#momentum-top-"+i).value.trim());saveMomentum();$("#momentum-top-status").textContent="Saved. That's enough to focus on for now.";renderMomentum();});
  $("#momentum-dump-form").addEventListener("submit",e=>{e.preventDefault();const input=$("#momentum-dump-input"),value=input.value.trim();if(!value)return;momentumData.brainDump.unshift(value);input.value="";saveMomentum();renderMomentum();});
  $("#momentum-break-form").addEventListener("submit",e=>{e.preventDefault();const title=$("#momentum-break-input").value.trim();if(!title)return;momentumData.breakdownTitle=title;momentumData.steps=[];saveMomentum();renderMomentum();});
  $("#momentum-distraction-form").addEventListener("submit",e=>{e.preventDefault();const input=$("#momentum-distraction-input"),value=input.value.trim();if(!value)return;momentumData.distractions.unshift(value);input.value="";saveMomentum();renderMomentum();});
  function stopMomentumTimer(){if(momentumTimer){clearInterval(momentumTimer);momentumTimer=null;}}
  function updateMomentumTimer(){momentumClock.textContent=fmtMomentumTime(momentumSeconds);}
  function startMomentumTimer(){
    if(momentumTimer){stopMomentumTimer();$("#momentum-timer-start").textContent="Resume";$("#momentum-timer-status").textContent="Paused. Pick it up when you're ready.";$("#momentum-timer-pause").disabled=true;return;}
    $("#momentum-timer-start").textContent="Pause";
    $("#momentum-timer-pause").disabled=false;
    $("#momentum-timer-status").textContent="One thing at a time. You're underway.";
    momentumTimer=setInterval(()=>{momentumSeconds=Math.max(0,momentumSeconds-1);updateMomentumTimer();if(momentumSeconds===0){stopMomentumTimer();$("#momentum-timer-start").textContent="Start again";$("#momentum-timer-pause").disabled=true;$("#momentum-timer-status").textContent="You showed up. That's a win.";toast("Momentum block complete. Take a short break if you need one.");}},1000);
  }
  $("#momentum-timer-start").addEventListener("click",startMomentumTimer);
  $("#momentum-timer-pause").addEventListener("click",()=>{if(!momentumTimer)return;stopMomentumTimer();$("#momentum-timer-start").textContent="Resume";$("#momentum-timer-pause").disabled=true;$("#momentum-timer-status").textContent="Paused. No rush.";});
  $("#momentum-timer-reset").addEventListener("click",()=>{stopMomentumTimer();momentumSeconds=momentumPreset*60;updateMomentumTimer();$("#momentum-timer-start").textContent="Start "+momentumPreset+" minutes";$("#momentum-timer-pause").disabled=true;$("#momentum-timer-status").textContent="Ready when you are.";});
  $$(".momentum-timer-presets button").forEach(b=>b.addEventListener("click",()=>{stopMomentumTimer();momentumPreset=Number(b.dataset.momentumMinutes);momentumSeconds=momentumPreset*60;updateMomentumTimer();$("#momentum-timer-start").textContent="Start "+momentumPreset+" minutes";$("#momentum-timer-pause").disabled=true;$("#momentum-timer-status").textContent="A fresh little block."; }));
  $("#momentum-restart-add").addEventListener("click",()=>{const input=$("#momentum-restart-input"),value=input.value.trim();if(!value){input.focus();toast("Write just one tiny next action.");return;}data.tasks.unshift({id:nextId(data.tasks),title:value,priority:"medium",time:"",done:false});persist();input.value="";render();toast("A fresh start. Your next step is in Tasks.");});
  renderMomentum();

  render();
})();