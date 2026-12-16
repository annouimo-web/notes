const total=25*60;
const tasks=[{start:0,end:300,label:'备菜'},{start:300,end:1500,label:'炖汤'},{start:1020,end:1500,label:'炒菜'}];
export function timerState(elapsed){
 const seconds=Math.max(0,Math.min(total,Math.floor(elapsed)));
 const remaining=total-seconds;
 const active=tasks.filter(t=>seconds>=t.start&&seconds<t.end);
 return {seconds,time:String(Math.floor(remaining/60)).padStart(2,'0')+':'+String(remaining%60).padStart(2,'0'),stage:remaining===0?'两道菜同时出锅':active.map(t=>t.label).join('、')+'中',done:remaining===0};
}
export function curvePath(a){
 return Array.from({length:101},(_,i)=>{const x=-2+i*.04;return (i===0?'M':'L')+(170+65*x).toFixed(2)+' '+(180-20*a*x*x).toFixed(2);}).join(' ');
}
class WorkExamples extends HTMLElement{
 connectedCallback(){
  this.abort=new AbortController(); const opt={signal:this.abort.signal};
  const q=s=>this.querySelector(s);
  const tabs=Array.from(this.querySelectorAll('[role="tab"]'));
  const panels=Array.from(this.querySelectorAll('[role="tabpanel"]'));
  const select=(index,focus=false)=>{
   tabs.forEach((tab,i)=>{tab.setAttribute('aria-selected',String(i===index));tab.tabIndex=i===index?0:-1;});
   panels.forEach((panel,i)=>{const active=i===index;panel.dataset.active=String(active);panel.inert=!active;panel.setAttribute('aria-hidden',String(!active));});
   if(focus)tabs[index].focus();
  };
  tabs.forEach((tab,i)=>{
   tab.addEventListener('click',()=>select(i),opt);
   tab.addEventListener('keydown',event=>{
    const next=({ArrowDown:(i+1)%tabs.length,ArrowRight:(i+1)%tabs.length,ArrowUp:(i+tabs.length-1)%tabs.length,ArrowLeft:(i+tabs.length-1)%tabs.length,Home:0,End:tabs.length-1})[event.key];
    if(next!==undefined){event.preventDefault();select(next,true);}
   },opt);
  });
  const orientation=()=>q('.tabs').setAttribute('aria-orientation',getComputedStyle(q('.tabs')).display==='grid'?'horizontal':'vertical');
  this.layoutObserver=new ResizeObserver(orientation);
  this.layoutObserver.observe(this);
  orientation();select(0);
  const time=q('[data-time]'),stage=q('[data-stage]'),button=q('[data-start]'),slider=q('[data-slider]');
  let elapsed=0,started=null,interval=null;
  const stop=()=>{clearInterval(interval);interval=null;started=null;};
  const draw=(running=false)=>{
   const current=timerState(elapsed+(started===null?0:(performance.now()-started)/1000));
   time.textContent=current.time;
   const message=current.done?current.stage:running?current.stage:current.seconds===0?'准备开始':'已暂停 · '+current.stage;
   if(stage.textContent!==message)stage.textContent=message;
   q('[data-cursor]').setAttribute('d','M'+(50+270*current.seconds/total)+' 20V99');
   this.querySelectorAll('[data-task]').forEach((bar,i)=>{bar.classList.toggle('active',running&&current.seconds>=tasks[i].start&&current.seconds<tasks[i].end);bar.classList.toggle('done',current.seconds>=tasks[i].end);});
   if(current.done){elapsed=total;stop();}
   button.textContent=current.done?'重新开始':started!==null?'暂停':current.seconds===0?'开始':'继续';
  };
  button.addEventListener('click',()=>{
   if(started!==null){elapsed+= (performance.now()-started)/1000;stop();draw();return;}
   if(elapsed>=total)elapsed=0;
   started=performance.now();draw(true);interval=setInterval(()=>draw(true),200);
  },opt);
  q('[data-reset]').addEventListener('click',()=>{stop();elapsed=0;draw();},opt);
  this.cleanup=stop;
  const plot=()=>{q('[data-a]').textContent=Number(slider.value).toFixed(1);q('[data-curve]').setAttribute('d',curvePath(Number(slider.value)));};
  slider.addEventListener('input',plot,opt);plot();draw();
  const checkbox=q('[data-extension]'),toggle=()=>this.querySelectorAll('[data-unit]').forEach(x=>x.hidden=!checkbox.checked);
  checkbox.addEventListener('change',toggle,opt);toggle();
 }
 disconnectedCallback(){this.abort?.abort();this.layoutObserver?.disconnect();this.cleanup?.();}
}
if(!customElements.get('ai-work-examples'))customElements.define('ai-work-examples',WorkExamples);
