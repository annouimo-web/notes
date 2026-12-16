
const NS='http://www.w3.org/2000/svg';
const add=(svg,tag,attrs,txt)=>{
 const el=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))el.setAttribute(k,String(v));if(txt!==undefined)el.textContent=txt;svg.appendChild(el);return el;
};
function mount(root){
 if(root.dataset.kind==='field'){
  const svg=root.querySelector('[data-plot]');
  const fields={
   constant:{fn:(x,y)=>[1.2,.3],result:'恒定场 F=(1.2,0.3)：散度为 0，旋度为 0。所有位置的箭头都相同，方框两侧的通量和环量分别抵消。'},
   source:{fn:(x,y)=>[x,y],result:'向外扩张 F=(x,y)：散度为 2，旋度为 0。小方框有净流出，但没有净环量。'},
   rotation:{fn:(x,y)=>[-y,x],result:'绕中心转动 F=(−y,x)：散度为 0，旋度为 2。小方框有逆时针净环量，但没有净流出。'},
   both:{fn:(x,y)=>[x-y,x+y],result:'同时扩张与旋转 F=(x−y,x+y)：散度为 2，旋度为 2。局部净通量与逆时针环量可以同时非零。'},
   saddle:{fn:(x,y)=>[x,-y],result:'一边伸一边缩 F=(x,−y)：散度为 0，旋度为 0。两者都为零，场仍在变化。'}
  };
  const draw=(kind)=>{
   svg.replaceChildren();const field=fields[kind].fn;
   for(let i=-3;i<=3;i++)for(let j=-2;j<=2;j++){
    const x=i*.52,y=j*.52;const [u,v]=field(x,y);const a=Math.hypot(u,v),scale=a?15/(1+a*.35):0;
    const X=260+x*86,Y=145-y*86,ex=X+u*scale,ey=Y-v*scale;
    add(svg,'line',{x1:X,y1:Y,x2:ex,y2:ey,stroke:'var(--curve)','stroke-width':1.7,'stroke-linecap':'round'});
    if(a>.05){const ang=Math.atan2(-(v*scale),u*scale),len=5;add(svg,'path',{d:`M ${ex-len*Math.cos(ang-.55)} ${ey-len*Math.sin(ang-.55)} L ${ex} ${ey} L ${ex-len*Math.cos(ang+.55)} ${ey-len*Math.sin(ang+.55)}`,stroke:'var(--curve)','stroke-width':1.7,fill:'none'});}
   }
   add(svg,'rect',{x:207,y:93,width:106,height:104,fill:'var(--box)',stroke:'var(--green)','stroke-width':2,'stroke-dasharray':'6 3'});
   add(svg,'text',{x:260,y:216,'text-anchor':'middle','font-size':12,fill:'var(--muted)'},'固定观察方框');
   root.querySelector('[data-result]').textContent=fields[kind].result;
   root.querySelectorAll('[data-field]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.field===kind)));
  };
  root.querySelectorAll('[data-field]').forEach(b=>b.addEventListener('click',()=>draw(b.dataset.field)));draw('source');
 }
 if(root.dataset.kind==='capacitor'){
  root.querySelectorAll('[data-surface]').forEach(b=>b.addEventListener('click',()=>{
   const two=b.dataset.surface==='two';
   root.querySelector('[data-s1]').setAttribute('style',two?'display:none':'');
   root.querySelector('[data-s2]').setAttribute('style',two?'':'display:none');
   root.querySelectorAll('[data-surface]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
   root.querySelector('[data-result]').textContent=two?'S₂ 避开导线进入极板间：传导电流为 0；变化电通量对应位移电流 I。':'S₁ 穿过导线：传导电流为 I；位移电流贡献在理想模型下取 0。';
  }));
 }
 if(root.dataset.kind==='wave'){
  const svg=root.querySelector('[data-wave]'), slider=root.querySelector('[data-phase]');
  const draw=(phase)=>{
   svg.replaceChildren();
   // 三维视图采用固定的轴测投影：x 向右，y 向上，z 向左下。
   const base=(t)=>({x:120+455*t,y:235+37*t});
   add(svg,'path',{d:'M120 154L575 191L575 351L120 314Z',fill:'var(--curve)','fill-opacity':'.045',stroke:'none'});
   add(svg,'path',{d:'M60 277L180 193L635 230L515 314Z',fill:'var(--green)','fill-opacity':'.055',stroke:'none'});
   add(svg,'path',{d:'M120 235L597 274M120 235V64M120 235L38 309',stroke:'var(--muted)','stroke-width':1.8,fill:'none'});
   add(svg,'text',{x:606,y:280,'font-size':15,fill:'var(--fg)'},'x（传播）');
   add(svg,'text',{x:112,y:56,'font-size':15,fill:'var(--curve)'},'y：E');
   add(svg,'text',{x:18,y:325,'font-size':15,fill:'var(--green)'},'z：B');
   add(svg,'circle',{cx:120,cy:235,r:4,fill:'var(--fg)'});
   const tPoints=Array.from({length:321},(_,i)=>i/320);
   const dE=tPoints.map((t,i)=>{const b=base(t),s=Math.sin(t*4*Math.PI-phase);return (i?'L':'M')+b.x.toFixed(1)+','+(b.y-76*s).toFixed(1)}).join(' ');
   const dB=tPoints.map((t,i)=>{const b=base(t),s=Math.sin(t*4*Math.PI-phase);return (i?'L':'M')+(b.x-61*s).toFixed(1)+','+(b.y+43*s).toFixed(1)}).join(' ');
   for(let i=0;i<=16;i++){
     const t=i/16,b=base(t),s=Math.sin(t*4*Math.PI-phase);
     if(Math.abs(s)<.025)continue;
     add(svg,'line',{x1:b.x,y1:b.y,x2:b.x,y2:b.y-76*s,stroke:'var(--curve)','stroke-width':1.7,opacity:.73});
     add(svg,'line',{x1:b.x,y1:b.y,x2:b.x-61*s,y2:b.y+43*s,stroke:'var(--green)','stroke-width':1.7,opacity:.75});
   }
   add(svg,'path',{d:dE,fill:'none',stroke:'var(--curve)','stroke-width':3.3,'stroke-linejoin':'round'});
   add(svg,'path',{d:dB,fill:'none',stroke:'var(--green)','stroke-width':3.3,'stroke-linejoin':'round'});
   add(svg,'path',{d:'M414 58H440',stroke:'var(--curve)','stroke-width':3});
   add(svg,'text',{x:448,y:63,'font-size':13,fill:'var(--fg)'},'E_y（沿 y 方向）');
   add(svg,'path',{d:'M414 86H440',stroke:'var(--green)','stroke-width':3});
   add(svg,'text',{x:448,y:91,'font-size':13,fill:'var(--fg)'},'cB_z（沿 z 方向）');
   add(svg,'text',{x:120,y:366,'font-size':12,fill:'var(--muted)'},'半透明平面显示各向量所在的振荡方向；彩色细线连接向量端点。');
   root.querySelector('[data-time]').textContent=phase.toFixed(2);
  };
  slider.addEventListener('input',()=>draw(Number(slider.value)));
  root.querySelector('[data-wave-reset]').addEventListener('click',()=>{slider.value='0';draw(0);});draw(0);
 }
}

// A local component works in a standalone document or a shadow root.
class MaxwellExperiment extends HTMLElement {
 connectedCallback(){if(this.initialized)return;this.initialized=true;mount(this);}
}
if(!customElements.get('maxwell-experiment'))customElements.define('maxwell-experiment',MaxwellExperiment);
