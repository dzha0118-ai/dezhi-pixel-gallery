// A single shared halftone current, registered to the dialog viewport.
// Artwork and controls stay in normal flow; only the light behind them moves.
window.createVoyage = function createVoyage(dialog, reduced) {
  const toggle=dialog.querySelector('#sky-toggle');
  const touch=matchMedia('(pointer: coarse), (hover: none)');
  const {sin,cos,PI}=Math;
  const clamp=x=>Math.min(1,Math.max(0,x));
  const ease=x=>{x=clamp(x);return x*x*(3-2*x)};
  const palette=['#7898fe','#b9abff','#ffcb86'];
  const cursor={x:0,y:0,tx:0,ty:0,energy:0,target:0};
  let canvas,ctx,ink,w,h,step,pitch,frame=0,clock=0,time=0,paused=false;
  const bins=Array.from({length:24},()=>[]);
  let columns=[],lastScroll=0,active=false,mobile=false;
  const source=new Image();
  source.onload=()=>{
    const surface=document.createElement('canvas');
    surface.width=256;surface.height=144;
    const g=surface.getContext('2d');
    g.drawImage(source,0,0);
    try {ink=g.getImageData(0,0,256,144).data}
    catch(error){if(error.name!=='SecurityError')throw error}
    if(ctx)paint();
  };

  function measure(){
    if(!canvas||!dialog.open)return;
    w=dialog.clientWidth;h=dialog.clientHeight;
    if(!w||!h)return;
    // A coarser print reads better on a phone and costs fewer samples per frame.
    mobile=touch.matches;
    const density=Math.min(mobile?1.25:1.6,window.devicePixelRatio||1,Math.sqrt((mobile?900000:1800000)/(w*h)));
    canvas.style.height=h+'px';
    const width=Math.round(w*density),height=Math.round(h*density);
    if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height}
    ctx=canvas.getContext('2d');
    ctx.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);
    pitch=Math.max(mobile?10:7,Math.min(14,w/94));
    step=pitch*(mobile ? .61 : .55);
    const box=canvas.getBoundingClientRect();
    // Quiet the screen print where there is type. Keep the gutters luminous.
    const quiet=[];
    const range=document.createRange();
    const text=dialog.querySelectorAll('.case-intro > *,.case-stat,.case-notes h3,.case-notes p,.internships li,.career-head,.education-row,.photo-caption,figcaption,.case-foot,.reel-head');
    for(const node of text){
      range.selectNodeContents(node);
      const r=range.getBoundingClientRect();
      if(!r.width||!r.height)continue;
      quiet.push({x1:r.left-box.left,x2:r.right-box.left,
        y1:r.top-box.top+dialog.scrollTop,y2:r.bottom-box.top+dialog.scrollTop});
    }
    // Text spans follow layout, not the animation clock.
    columns=[];
    for(let x=0;x<w+step;x+=step){
      const spans=quiet.filter(q=>x>q.x1-36&&x<q.x2+36)
        .map(q=>({dx2:Math.max(0,q.x1-x,x-q.x2)**2,y1:q.y1,y2:q.y2}));
      columns.push({x,u:x/w,phi:x/w*7.4,spans});
    }
    paint();
  }

  function paint(){
    if(!ctx)return;
    const t=time*(mobile ? .78 : .64),reach=Math.min(158,w*.31);
    // Keep the crests visible in the gaps between the title and full-width prints.
    const quietArea=mobile ? 17*17 : 36*36;
    for(const bin of bins)bin.length=0;
    lastScroll=dialog.scrollTop;
    ctx.clearRect(0,0,w,h);
    // Two slow crests of one current, refracted through the cover's luminance.
    for(const {x,u,phi,spans} of columns){
      const rise=sin(phi-t),fall=cos(phi*1.27+t*.76);
      const y1=h*((mobile ? .196 : .23)+.114*rise+.04*fall);
      const y2=h*((mobile ? .75 : .79)+.124*fall-.046*rise);
      const band=Math.min(h*.23,154)*(1+.19*sin(phi*2+t));
      const px=(x-cursor.x)/reach;
      const toneX=Math.floor(255*clamp(.5+.45*cos(u*4.8+t*.27)));
      for(let y=pitch*.45;y<h+pitch;y+=pitch){
        const py=(y-cursor.y)/reach;
        const proximity=clamp(1-px*px-py*py);
        const field=cursor.energy*proximity*proximity;
        const delta1=(y-y1)/band,delta2=(y-y2)/band;
        const d=Math.abs(delta1)<Math.abs(delta2)?delta1:delta2;
        if(Math.abs(d)>1.38&&field<.022)continue;
        const fold=sin(phi*1.8+t*1.24+d*3.5);
        const a=clamp(1-Math.abs(d+.17*fold));
        const b=clamp(1-3.6*Math.abs(d-.52+.26*fold));
        const light=Math.max(a*a,b*.62,field*.9);
        if(light<.014)continue;
        const toneY=Math.floor(143*clamp(.5+d*.42));
        const tone=ink?ink[(toneY*256+toneX)*4]/255:.48;
        let space=1;
        for(const q of spans){
          const dy=Math.max(0,q.y1-y-lastScroll,y+lastScroll-q.y2);
          space=Math.min(space,(q.dx2+dy*dy)/quietArea);
          if(!space)break;
        }
        const room=ease(space);
        const glow=clamp(light*(.64+.52*tone)+field*.41);
        const radius=step*(.09+.33*glow)*(mobile ? .5+.5*room : .68+.32*room);
        const alpha=clamp((.15+glow*.68+field*.19)*(.19+room*.81)*ease(light*4));
        if(alpha<.035)continue;
        const hue=sin(phi*1.27+t*1.15+d*1.8)+tone*.72+field*.75;
        const color=hue>1.37?2:hue>.65?1:0;
        const drift=sin(t*1.7+phi*.85+y*.019);
        const xx=x+drift*(mobile?4.2:1.25)+field*px*50;
        const yy=y+fold*(mobile?2.5:1.3)+drift*(mobile?7:2)+field*(py*44-15+6*fold);
        bins[color*8+Math.min(7,Math.floor(alpha*8))].push(xx,yy,radius);
      }
    }
    for(let i=0;i<bins.length;i++){
      const points=bins[i];if(!points.length)continue;
      ctx.beginPath();ctx.fillStyle=palette[Math.floor(i/8)];ctx.globalAlpha=(i%8+.57)/8;
      for(let k=0;k<points.length;k+=3){
        const x=points[k],y=points[k+1],r=points[k+2];
        ctx.moveTo(x+r,y);ctx.arc(x,y,r,0,PI*2);
      }
      ctx.fill();
    }
  }

  function tick(now){
    frame=requestAnimationFrame(tick);
    const dt=(now-clock)/1000;
    // A touch never requests the faster mouse cadence. Allow for rAF rounding.
    const interval=mobile ? .049 : (cursor.energy>.01||cursor.target ? 1/44 : 1/25);
    if(dt<interval)return;
    time+=Math.min(mobile ? .1 : .06,dt);
    const inertia=1-Math.exp(-dt*(mobile?3.4:11));
    cursor.energy+=(cursor.target-cursor.energy)*inertia;
    cursor.x+=(cursor.tx-cursor.x)*inertia;
    cursor.y+=(cursor.ty-cursor.y)*inertia;
    clock=now;paint();
  }
  function update(){
    cancelAnimationFrame(frame);
    const still=paused||reduced.matches;
    toggle.hidden=reduced.matches;
    toggle.dataset.paused=String(still);
    toggle.title=still?'播放背景动画':'暂停背景动画';
    toggle.setAttribute('aria-label',toggle.title);
    active=!!canvas&&!still&&dialog.open&&!document.hidden&&
      !document.querySelector('#player[open],#zoomed[open],#portal[open]');
    if(!active)return;
    clock=performance.now();frame=requestAnimationFrame(tick);
  }
  function point(e){
    if(!active)return;
    const r=canvas.getBoundingClientRect();
    cursor.tx=e.clientX-r.left;cursor.ty=e.clientY-r.top;
    if(e.pointerType==='touch'){
      // One impulse, decaying on the existing clock. Leave scrolling to the browser.
      cursor.x=cursor.tx;cursor.y=cursor.ty;cursor.energy=.78;cursor.target=0;
      return;
    }
    if(cursor.energy<.01){cursor.x=cursor.tx;cursor.y=cursor.ty}
    cursor.target=1;
  }
  const size=new ResizeObserver(measure);
  const layers=new MutationObserver(update);
  document.querySelectorAll('dialog').forEach(el=>layers.observe(el,{attributeFilter:['open']}));
  document.addEventListener('visibilitychange',update);
  reduced.addEventListener('change',()=>{
    if(reduced.matches){
      cursor.energy=cursor.target=0;
      paint();
    }
    update();
  });
  touch.addEventListener('change',measure);
  dialog.addEventListener('pointerdown',e=>{
    if(e.pointerType==='touch'&&e.isPrimary&&!e.target.closest('button,a,video'))point(e);
  },{passive:true});
  dialog.addEventListener('pointermove',e=>{if(e.pointerType!=='touch')point(e)},{passive:true});
  dialog.addEventListener('pointerleave',()=>{cursor.target=0});
  dialog.addEventListener('scroll',()=>{if(!active&&ctx&&lastScroll!==dialog.scrollTop)paint()},{passive:true});
  toggle.onclick=()=>{paused=!paused;update()};
  function unmount(){
    cancelAnimationFrame(frame);size.disconnect();
    canvas=ctx=null;columns=[];active=false;
    cursor.energy=cursor.target=0;
  }
  return {unmount,mount(el){
    if(!source.src)source.src='./assets/print-tones.webp';
    unmount();canvas=el;
    size.observe(dialog);size.observe(dialog.querySelector('#case-content'));
    measure();update();
  }};
};
