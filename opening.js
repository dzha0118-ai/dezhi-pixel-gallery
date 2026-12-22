// 画外一滴水 · The long edge of the source painting is always 1536 units.
function playOverture() {
  'use strict';
  const root = document.documentElement;
  if (root.dataset.overture !== 'loading') return;
  const button = document.getElementById('overture');
  const canvas = button.querySelector('canvas');
  const skip = button.querySelector('span');
  const extended = root.dataset.overtureWait === 'extended';
  const ctx = canvas.getContext('2d');
  const stage = document.querySelector('.hero-stage');
  const pool = stage.querySelector('.water-fx');
  const mast = document.querySelector('.mast');
  const copy = document.querySelector('.hero-copy');
  const figure = document.querySelector('.figure');
  const scrollCue = document.querySelector('.shoreline');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const listeners = [];
  const plate = new Image();
  const dry=document.createElement('canvas'),floor=document.createElement('canvas');
  const end = 2460, handoff = 1860;
  const {sin,cos,PI,min,max} = Math;
  const mix = (a,b,t) => a+(b-a)*t;
  const clamp = t => min(1,max(0,t));
  const ramp = (a,b,t) => clamp((t-a)/(b-a));
  function ease(a,b,t) {
    const v = ramp(a,b,t);
    return v*v*(3-2*v);
  }
  // Zero velocity and acceleration at both ends.
  function smooth(a,b,t) {
    const v=ramp(a,b,t);
    return v*v*v*(10+v*(6*v-15));
  }
  let w,h,dpr,scale,fx,fy,matchScale,frame,started,watchdog,finished=false,presented=false;
  const listen = (el,event,handler,options={}) => {
    el.addEventListener(event,handler,options);
    listeners.push(() => el.removeEventListener(event,handler,options));
  };

  function finish(){
    if(finished)return;
    finished=true;
    listeners.forEach(remove => remove());
    cancelAnimationFrame(frame);
    clearTimeout(watchdog);
    delete root.dataset.overture;
    delete root.dataset.overtureWait;
    button.hidden=true;
    for(const el of [mast,copy,figure,scrollCue]){
      el.style.removeProperty('opacity');
      el.style.removeProperty('translate');
    }
    stage.style.removeProperty('transform');
    stage.style.removeProperty('--fountain');
    canvas.width=canvas.height=1;
    dry.width=floor.width=1;
    if(presented)try {sessionStorage.setItem('dz:threshold','seen')} catch {}
  }
  if(!ctx || reduced.matches || location.hash || window.scrollY>3){finish();return}
  button.hidden=false;
  if(extended)skip.textContent='加载开场中 · 点击跳过';
  listen(button,'click',finish);
  listen(window,'keydown',e=>{
    if(button.hidden)return;
    if(['Escape','Enter',' ','PageDown','ArrowDown'].includes(e.key)){
      e.preventDefault();e.stopPropagation();
    }
    finish();
  },{capture:true});
  listen(window,'wheel',e=>{
    if(button.hidden||e.ctrlKey||!e.deltaY)return;
    e.preventDefault();
    e.stopPropagation();
    finish();
    // Swallow the rest of this trackpad gesture, not a second deliberate scroll.
    let tail;
    const release=()=>window.removeEventListener('wheel',coast,true);
    function coast(event){
      if(event.ctrlKey)return;
      event.preventDefault();event.stopPropagation();
      clearTimeout(tail);tail=setTimeout(release,150);
    }
    tail=setTimeout(release,150);
    window.addEventListener('wheel',coast,{capture:true,passive:false});
  },{capture:true,passive:false});
  listen(button,'touchmove',e=>{
    if(e.touches.length!==1)return;
    if(e.cancelable)e.preventDefault();
    e.stopPropagation();
    finish();
  },{passive:false});
  listen(window,'hashchange',finish);
  listen(window,'pagehide',finish);
  if(reduced.addEventListener)listen(reduced,'change',finish);
  else if(reduced.addListener){reduced.addListener(finish);listeners.push(()=>reduced.removeListener(finish))}

  function size(){
    if(button.hidden)return;
    stage.style.removeProperty('transform');
    w=button.clientWidth;h=button.clientHeight;
    // Bound the cost on high-DPI / 4K screens. No readback, including on file://.
    dpr=min(2,window.devicePixelRatio||1,Math.sqrt(2350000/(w*h)));
    canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
    scale=min(max(w/1536,h/960),w/900);
    prepareFloor();
    const box=pool.getBoundingClientRect();
    fx=box.left+box.width*650/1008;fy=box.top+box.height*455/576;
    // At the cut, the dome and basin must be the same distance apart on both plates.
    matchScale=max(scale*1.25,box.height*.52/285);
    stage.style.setProperty('--fountain',fx+'px '+fy+'px');
  }
  listen(window,'resize',size);

  // Cover the spill with adjoining dry moulding and wall until it reaches the floor.
  function prepare(){
    dry.width=384;dry.height=332;
    const g=dry.getContext('2d');
    for(let x=0;x<384;x++){
      const sx=x<192?548+x*.32:922+(x-192)*.32;
      g.drawImage(plate,sx,598,1,332,x,0,1,332);
    }
    g.globalCompositeOperation='destination-in';
    const fade=g.createLinearGradient(0,0,384,0);
    for(const [offset,value] of [[0,0],[.26,1],[.74,1],[1,0]])
      fade.addColorStop(offset,'rgba(0,0,0,'+value+')');
    g.fillStyle=fade;g.fillRect(0,0,384,332);
    const base=g.createLinearGradient(0,0,0,332);
    base.addColorStop(0,'transparent');base.addColorStop(.055,'black');
    base.addColorStop(.62,'black');base.addColorStop(1,'transparent');
    g.fillStyle=base;g.fillRect(0,0,384,332);
  }

  // Composite light in picture coordinates so the lamps never slip during the push.
  function light(x,y,rx,ry,rgb,opacity){
    if(opacity<.002)return;
    ctx.save();ctx.translate(x,y);ctx.scale(rx,ry);
    const gradient=ctx.createRadialGradient(0,0,0,0,0,1);
    gradient.addColorStop(0,'rgba('+rgb+','+opacity+')');
    gradient.addColorStop(.4,'rgba('+rgb+','+opacity*.38+')');
    gradient.addColorStop(1,'rgba('+rgb+',0)');
    ctx.fillStyle=gradient;ctx.fillRect(-1,-1,2,2);
    ctx.restore();
  }

  // Composite the portrait overscan once at half resolution. Only the small
  // caustics in the fountain need to change while the camera is moving.
  let extra=0;
  function prepareFloor(){
    extra=Math.ceil(max(0,(h/scale-960)*.5));
    if(!extra){floor.width=floor.height=1;return}
    const height=extra+3;
    floor.width=768;floor.height=Math.ceil(height/2);
    const g=floor.getContext('2d');
    g.scale(.5,floor.height/height);
    for(let i=0;i<height;i+=4){
      const src=958-Math.abs(48-((i+48)%96));
      const wave=sin(i*.22)*min(i*.19,7);
      g.drawImage(plate,0,src,1536,2,wave, i,1536,4);
    }
    const veil=g.createLinearGradient(0,0,0,height);
    veil.addColorStop(0,'rgba(5,9,24,0)');
    veil.addColorStop(.64,'rgba(5,9,24,.87)');
    veil.addColorStop(1,'#06091b');
    g.fillStyle=veil;g.fillRect(0,0,1536,height);
  }

  function gallery(t){
    if(extra){
      ctx.drawImage(plate,0,0,1536,12,0,-extra-2,1536,extra+3);
      ctx.drawImage(floor,0,959,1536,extra+3);
    }
    ctx.drawImage(plate,0,0);
    const flow=ease(380,780,t);
    if(flow<1){
      ctx.save();
      const cut=flow*294;
      ctx.beginPath();ctx.rect(576,598+cut,384,332);ctx.clip();
      ctx.globalAlpha=1-ease(670,756,t);
      ctx.drawImage(dry,576,598);
      ctx.restore();
    }
    const left=ease(-30,305,t),right=ease(70,390,t),center=ease(150,575,t);
    // Side paintings register a fraction of a second before the main spotlight.
    if(t<575){
      const dim=ctx.createLinearGradient(0,0,1536,0);
      for(const [x,p] of [[0,left],[.12,left],[.28,center],[.72,center],[.88,right],[1,right]])
        dim.addColorStop(x,'rgba(3,5,17,'+(.87*(1-p))+')');
      ctx.fillStyle=dim;ctx.fillRect(0,-extra,1536,960+2*extra);
    }
    ctx.globalCompositeOperation='lighter';
    light(86,228,325,420,'255,177,76',.23*left*(1-ease(240,680,t)));
    light(1470,241,282,455,'255,184,96',.23*right*(1-ease(345,745,t)));
    light(768,62,132,88,'255,184,86',.56*center*(1-ease(470,850,t)));
    light(768,198,376,258,'255,170,77',.12*center*(1-ease(510,850,t)));
    for(let i=0;i<34;i++){
      const x=770+108*sin(i*144.8+t*.00078), y=68+((i*33+t*.026)%131);
      ctx.globalAlpha=(.28+.22*cos(t*.005+i))*center;
      ctx.fillStyle='#ffdc92';ctx.fillRect(x,y,2,2);
    }
    ctx.globalAlpha=1;
    ctx.globalCompositeOperation='source-over';
  }

  function fountain(t){
    if(t<370)return;
    ctx.globalCompositeOperation='lighter';
    const jet=ease(370,630,t),impact=ease(654,755,t);
    light(777,591,84,48,'255,221,136',jet*.28);
    light(775,792,148,19,'157,224,255',impact*(.23+.085*sin(t*.022)));
    for(let i=0;i<195;i++){
      const phase=(i*.618+t*(.0011+i%9*.000039))%1;
      const falling=i>=72;
      const y=falling?576+phase*phase*220:562-sin(phase*PI)*(35+i%44);
      if(falling&&y>580+ease(415,752,t)*226)continue;
      const x=775+(falling?26+phase*68:6+phase*16)*sin(i*3.732)*cos(i*13.08);
      const n=1+i%3;
      ctx.globalAlpha=jet*(.19+.57*sin(phase*PI));
      ctx.fillStyle=i%4?'#b8efff':'#ffe19b';
      ctx.fillRect(x,y,n,falling?n+phase*5:n);
    }
    if(impact){
      for(let i=0;i<66;i++){
        const f=((t-654)*.002+i*.791)%1;
        const x=774+sin(i*37)*(22+f*128);
        const y=794-sin(f*PI)*(8+i%32)+f*9;
        ctx.globalAlpha=impact*(1-f);
        ctx.fillRect(x,y,2+i%3,2+i%3);
      }
    }
    ctx.globalAlpha=1;
    ctx.globalCompositeOperation='source-over';
  }

  // A falling droplet becomes an aperture onto the live hero. Reveal the
  // registered landing scene only once; never cross-fade two different domes.
  function bead(t,x,y){
    if(t<800)return;
    const flight=smooth(800,1460,t),open=smooth(1140,1900,t);
    const short=min(w,h);
    const bx=mix(x,mix(w*.5,fx,.78),flight)+short*.073*sin(PI*flight);
    const by=mix(y,mix(h*.5,fy,.34),flight)-short*.115*sin(PI*flight);
    const r=short*(.004+.034*flight*flight)+Math.hypot(w,h)*.74*open*(.32+.68*open);
    const opacity=ease(800,920,t);
    ctx.save();ctx.translate(bx,by);ctx.scale(r,r);
    ctx.globalAlpha=opacity;
    const cut=ctx.createRadialGradient(0,0,.62,0,0,1.04);
    cut.addColorStop(0,'black');
    cut.addColorStop(.71,'rgba(0,0,0,.99)');
    cut.addColorStop(1,'transparent');
    ctx.globalCompositeOperation='destination-out';
    ctx.fillStyle=cut;ctx.fillRect(-1.05,-1.05,2.1,2.1);
    ctx.globalCompositeOperation='source-over';
    const rim=ctx.createRadialGradient(0,0,.26,0,0,1.07);
    rim.addColorStop(0,'rgba(132,201,246,.015)');
    rim.addColorStop(.78,'rgba(121,208,253,.1)');
    rim.addColorStop(.87,'rgba(203,246,255,.45)');
    rim.addColorStop(.90,'rgba(255,243,210,.76)');
    rim.addColorStop(1,'transparent');
    ctx.fillStyle=rim;ctx.fillRect(-1.1,-1.1,2.2,2.2);
    ctx.globalCompositeOperation='lighter';
    light(-.41,-.54,.35,.23,'255,252,205',.96*(1-open));
    light(.43,.64,.41,.27,'114,230,255',.84*(1-open));
    light(-.44,-.58,2,.08,'255,218,122',.55*(1-open));
    ctx.restore();
  }

  // All distances use one continuous dolly. Match the fountain before the
  // aperture reaches the dome, and coast into the existing parallax layer.
  function draw(t){
    const push=smooth(650,1760,t);
    const lead=.044*smooth(-150,1270,t);
    const z=scale*(1+lead)+(matchScale-scale*1.044)*push;
    const x=mix(w*.5+7*scale,fx,push);
    const y=mix(h*.5+92*scale,fy,push);
    const tx=x-775*z,ty=y-572*z;
    if(t<handoff){
      ctx.setTransform(dpr,0,0,dpr,0,0);
      if(extra || tx>0 || ty>0 || tx+1536*z<w || ty+960*z<h){
        ctx.fillStyle='#06091b';ctx.fillRect(0,0,w,h);
      }
      ctx.save();
      ctx.translate(tx,ty);ctx.scale(z,z);
      gallery(t);fountain(t);
      ctx.restore();
      ctx.globalCompositeOperation='lighter';
      light(x,y,h*1.22,h*.84,'255,217,162',.12*ease(1340,1640,t)*(1-ease(1640,handoff,t)));
      ctx.globalCompositeOperation='source-over';
      bead(t,x,y+98*z);
      if(t>handoff-170)canvas.style.opacity=String(1-smooth(handoff-170,handoff,t));
      if(t>1040)skip.style.opacity=String(.72*(1-ease(1040,1450,t)));
    }else if(!button.hidden){
      button.hidden=true;
    }
    if(t<800)return;
    // Keep the real fountain under the projected one as the lens grows.
    // Following the same camera path prevents the scenery shifting inside the bead.
    const settle=smooth(1430,end,t);
    const k=1+.034*(1-settle);
    stage.style.transform='translate3d('+(x-fx)+'px,'+(y-fy)+'px,0) scale('+k+')';
    reveal(figure,1730,2250,t);
    reveal(mast,1840,2340,t);
    reveal(copy,1840,2380,t,13);
    reveal(scrollCue,2000,end,t);
  }

  function reveal(el,from,until,t,lift){
    if(t<from)return;
    const p=ease(from,until,t);
    el.style.opacity=String(p);
    if(lift)el.style.translate='0 '+(1-p)*lift+'px';
  }

  // rAF supplies the display clock. Ease over a single missed refresh rather
  // than teleporting the camera across a large slice of the painting.
  let progress=0;
  function tick(now){
    if(finished)return;
    started??=now;
    progress+=min(now-started-progress,38);
    if(progress>=end){finish();return}
    draw(progress);
    frame=requestAnimationFrame(tick);
  }

  function start(){
    if(finished)return;
    if(!root.dataset.overture || location.hash || scrollY>3 || reduced.matches){
      finish();return;
    }
    if(document.hidden)return;
    clearTimeout(watchdog);
    watchdog=setTimeout(finish,end+450);
    prepare();size();
    draw(0);
    skip.textContent='跳过';
    presented=true;
    root.dataset.overture='playing';
    frame=requestAnimationFrame(tick);
  }
  listen(document,'visibilitychange',()=>{
    if(document.hidden && started!==undefined)finish();
    else if(!document.hidden && ready && !frame)start();
  });
  let ready=false;
  watchdog=setTimeout(finish,extended ? 10000 : 2300);
  const campus=new Image();
  function loadImage(image,src){
    return new Promise((resolve,reject)=>{
      image.onload=()=>resolve();
      image.onerror=reject;
      image.src=src;
      if(image.complete&&image.naturalWidth)resolve();
    });
  }
  Promise.all([loadImage(plate,'./assets/fast/opening.webp'),loadImage(campus,'./assets/fast/campus.webp')]).then(()=>{
    ready=true;start();
  }).catch(finish);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',playOverture,{once:true});
else playOverture();
