// A perspective camera in a concentric gallery. Walls use curved canvas strips;
// mounted prints are projected DOM planes so local files stay sharp and clickable.
window.createTour = function(host,api) {
  const chapters=window.PORTFOLIO, TAU=Math.PI*2, stops=24, step=TAU/stops;
  const shift=side=>side<0?.058:0;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const touch=matchMedia('(pointer: coarse), (hover: none)');
  const sky=host.querySelector('.panorama');
  const rail=host.querySelector('#rail'), walker=host.querySelector('.wanderer');
  const canvas=host.querySelector('canvas'), base=document.createElement('canvas');
  base.className='fixed-shell';canvas.before(base);
  const dynamic=canvas.getContext('2d'),fixed=base.getContext('2d');let ctx=dynamic;
  const mod=(v,n=chapters.length)=>((v%n)+n)%n, clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
  const nearby=(a,b)=>b+mod(a-b+Math.PI,TAU)-Math.PI;
  const cards=[], sites=[];
  let active=false, raf=0, pose, target, focus=null, drag, selected=0;
  let W,H,F,lens,portrait,offset,cy,sy,cp,sp, last=0, glide, wheelUntil=0, handed=1, dirty=true,walkOrigin=null;
  const signs=host.parentNode.querySelector('#wayfinding');
  const lensButtons=host.parentNode.querySelectorAll('#tour-lens button');
  let closeView=false;
  signs.innerHTML=chapters.map(()=>'<i></i>').join('');
  function sign(n){Array.from(signs.children).forEach((s,i)=>s.classList.toggle('lit',i===n))}
  // Each passage shows both image and label, and wraps indefinitely.
  for(let side of [1,-1]){
    // Keep the inner print one project behind the outer wall at every stop.
    for(let i=0;i<stops;i++){
      const slot={side,a:-i*step-shift(side),idx:mod(i-(side<0?1:0)),r:side>0?17.79:12.34,
        w:side>0?3.42:2.92, h:side>0?2.10:1.825, y:2.33};
      sites.push(slot);
    }
  }
  // Pool DOM nodes, rather than decoding a copy of each file at every turn.
  for(let side of [1,-1]) for(let [idx,c] of chapters.entries()){
    let card=document.createElement('div');
    card.className=c.website?'frame web-frame':'frame';card.dataset.idx=idx;card.dataset.side=side;
    card.hidden=true;
    card.innerHTML='<div class="frame-mat"><img draggable="false" alt="'+c.title+'">'+(c.films?'<span class="movie-play"><i class="play"></i></span>':'')+'</div>'+
      '<div class="plaque"><b>'+c.title+(c.website?' ↗':'')+'</b><small>'+c.kicker+'</small></div>';
    api.setCover(card.querySelector('img'),c);
    rail.append(card);cards.push(card);
  }
  const closeUp=()=>portrait && closeView;
  const walk=th=>({th,r:closeUp()?15.3:15.6,yaw:closeUp()?.133:-.23,y:2.025,pitch:portrait?-.032:-.043,zoom:1});
  function measure(){
    if(!active) return;
    W=host.clientWidth; H=host.clientHeight; if(!W||!H)return;
    const previous=offset;
    portrait=W/H<=.93;
    offset=portrait?(closeView?.372:.314):clamp(.325+(1.6-W/H)*.062,.305,.372);
    if(touch.matches&&!portrait)offset=Math.max(offset,.344);
    const pixelRatio=Math.min(devicePixelRatio||1,1.6,Math.sqrt(2160000/(W*H)));
    const width=Math.round(W*pixelRatio),height=Math.round(H*pixelRatio);
    if(canvas.width!==width||canvas.height!==height){
      canvas.width=base.width=width;canvas.height=base.height=height;
    }
    for(const c of [dynamic,fixed])c.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);
    lens=H/(2*Math.tan((portrait?71:61)*Math.PI/360));
    // Fit both walls by horizontal field of view, independent of phone height.
    lens=Math.min(lens,W*(closeUp()?1.57:.55));
    F=lens;
    if(pose&&!glide) {
      const change=offset-previous;target+=change;
      if(walkOrigin!==null)walkOrigin+=change;
      pose=focus?front(focus):walk(pose.th+change);
    }
    dirty=true;queue();
  }
  lensButtons.forEach((button,i)=>button.addEventListener('click',()=>{
    if(glide||focus||!active||closeView===Boolean(i))return;
    closeView=Boolean(i);
    lensButtons.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)));
    measure();
  }));
  function front(e){
    const needed=Math.max(e.w*lens/(W*(portrait?.84:.74)),e.h*lens/(H*.555));
    const distance=clamp(needed,2.65,5.12);
    // On tall screens widen the lens rather than pushing the camera through the opposite wall.
    const zoom=Math.min(1,distance/needed);
    return {th:nearby(e.a,pose.th), r:e.r-distance*e.side,yaw:e.side*Math.PI*.5,
      y:e.y-.05*H*distance/(lens*zoom),pitch:0,zoom};
  }
  // Project a point in radial / tangential coordinates into camera space.
  function project(r,d,y){
    const tangent=-r*Math.sin(d), radial=r*Math.cos(d)-pose.r;
    const right=radial*cy-tangent*sy, depth=tangent*cy+radial*sy;
    const up=y-pose.y;
    return [right*F,(depth*sp-up*cp)*F,depth*cp+up*sp];
  }
  // Two edges, each sampled at up to 105 points. Reuse the projection
  // buffers for every moulding and clip as we trace the polygon.
  const stripX=new Float64Array(210),stripY=new Float64Array(210),stripZ=new Float64Array(210);
  const clips=new Map();
  function strip(r1,y1,r2,y2,start,end,steps,color){
    // During a walk only the lights and prints move. The floor and the
    // two wall masks stay fixed until the lens or camera pose changes.
    const reuse=color===null&&!glide&&!focus;
    const key=r1===r2?r1:0;
    if(reuse&&clips.has(key)){ctx.clip(clips.get(key));return}
    const count=2*(steps+1), da=(end-start)/steps;
    const dc=Math.cos(da),ds=Math.sin(da);
    let c=Math.cos(start),s=Math.sin(start);
    const shiftX=pose.r*cy,shiftZ=pose.r*sy;
    const a=y1-pose.y,b=y2-pose.y;
    for(let i=0;i<=steps;i++){
      const right=c*cy+s*sy,depth=c*sy-s*cy;
      const z1=r1*depth-shiftZ,z2=r2*depth-shiftZ,j=count-i-1;
      stripX[i]=(r1*right-shiftX)*F;stripY[i]=(z1*sp-a*cp)*F;stripZ[i]=z1*cp+a*sp;
      stripX[j]=(r2*right-shiftX)*F;stripY[j]=(z2*sp-b*cp)*F;stripZ[j]=z2*cp+b*sp;
      const next=c*dc-s*ds;
      s=s*dc+c*ds;c=next;
    }
    const near=.075,mx=W*.5,my=H*.5;
    const path=reuse?new Path2D():ctx;
    if(!reuse)ctx.beginPath();
    let points=0;
    for(let i=0,j=count-1;i<count;j=i++){
      const z=stripZ[i],prev=stripZ[j];
      if((z>near)!==(prev>near)){
        const t=(near-prev)/(z-prev);
        path.lineTo(mx+(stripX[j]+(stripX[i]-stripX[j])*t)/near,my+(stripY[j]+(stripY[i]-stripY[j])*t)/near);
        points++;
      }
      if(z>near){path.lineTo(mx+stripX[i]/z,my+stripY[i]/z);points++}
    }
    if(points<3)return;
    path.closePath();
    if(reuse){clips.set(key,path);ctx.clip(path)}
    else if(color===null)ctx.clip();else{ctx.fillStyle=color;ctx.fill()}
  }
  const ramp=(a,b,...colors)=>{
    const g=ctx.createLinearGradient(0,a,0,b);
    colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c));return g;
  };
  // Paint the light falloff once. World-space tangents below keep each
  // light attached to the curved plaster even when the camera is turning.
  function lightMap(floor=false){
    const tile=document.createElement('canvas');
    tile.width=224;tile.height=256;
    const g=tile.getContext('2d');
    for(let j=0;j<256;j++){
      const t=j/255;
      const w=floor?110:Math.min(111,27+182*t);
      const a=floor?.39*(1-t)**2:Math.min(1,t*32)*(.81*(1-t)**1.48+.12*(1-t));
      const glow=g.createLinearGradient(112-w,0,112+w,0);
      glow.addColorStop(0,'#ffa95c00');glow.addColorStop(.18,'#ffb67052');
      glow.addColorStop(.5,floor?'#ffd099':'#ffebbd');
      glow.addColorStop(.82,'#ffb67052');glow.addColorStop(1,'#ffa95c00');
      g.fillStyle=glow;g.globalAlpha=a;g.fillRect(0,j,224,1);
    }
    return tile;
  }
  let lampMap,poolMap;
  function cast(tile,r,a,side){
    const floor=tile===poolMap;
    const start=floor?0:3.96;
    const width=floor?1.85:2.31;
    const sample=(u,v)=>{
      const p=project(floor?r-v*side*2.35:r,a+u*width/r,floor?0:start*(1-v));
      return p[2]>.25?[W*.5+p[0]/p[2],H*.5+p[1]/p[2]]:null;
    };
    const mid=sample(0,0);
    if(!mid||mid[0]<-W*.65||mid[0]>1.65*W)return;
    const edge=sample(.08,0),bottom=sample(0,1);
    if(!edge||!bottom)return;
    const dx=(edge[0]-mid[0])*12.5,dy=(edge[1]-mid[1])*12.5;
    if(Math.abs(dx)>W*2||Math.abs(bottom[1]-mid[1])>H*3)return;
    ctx.save();
    ctx.transform(2*dx/tile.width,2*dy/tile.width,(bottom[0]-mid[0])/tile.height,
      (bottom[1]-mid[1])/tile.height,mid[0],mid[1]);
    ctx.drawImage(tile,-tile.width/2,0);
    ctx.restore();
  }
  function interior(onlyLights=false){
    const h=H/2+F*pose.pitch;
    const detail=clamp(Math.ceil(W/11),54,104);
    const band=(a,b,y,c)=>strip(a,y,b,y,.55,-1.95,Math.min(94,detail),c);
    ctx.clearRect(0,0,W,H);
    if(!onlyLights) {
    ctx.fillStyle=ramp(h,H,'#49516c','#28344e','#19253e','#0c142c');ctx.fillRect(0,h,W,H-h);
    // Floor inlays, the carpet border, and the curved ceiling share the same axis.
    band(12.2,13.26,0,'#8187a136');band(16.94,18,0,'#8187a136');
    for(let r of [13.30,13.395,16.75,16.85]) band(r,r+.014,0,'#d4b180ad');
    for(let r of [12.7,14.1,15.1,16.1,17.43])band(r,r+.009,0,'#090d2a70');
    }


    // Skylight reveals the campus evening through the ring.
    const roof=5.78;
    if(!onlyLights) {
    band(12.18,13.38,roof,'#151d36');band(16.93,18.04,roof,'#151d36');
    for(let r of [13.36,16.93]){
      band(r-.055,r+.082,roof,'#ffbd6322');
      band(r,r+.028,roof,'#ffe1a4');
    }
    for(let r of [14.23,16.08])band(r,r+.03,roof,'#11172cb8');
    for(let r of [12.61,13.25,17.08,17.62])band(r,r+.038,roof,'#050916c9');
    }
    if(ctx!==fixed){
      ctx.save();
      band(12.21,17.99,0,null);
      for(let side of [1,-1]){
        const r=side>0?18:12.2;
        for(let i=-3;i<=7;i++){
          const a=mod(-pose.th-shift(side),step)-i*step;
          if(side<0&&Math.abs(a)>Math.acos(12.2/pose.r))continue;
          cast(poolMap,r,a,side);
        }
      }
      ctx.restore();
    }
    for(let side of [1,-1]) {
      const r=side>0?18:12.2;
      const tangent=Math.acos(12.2/pose.r);
      const start=side>0?1.2:tangent,end=side>0?-1.84:-tangent;
      const trim=(y1,y2,color)=>strip(r,y1,r,y2,start,end,side>0?detail:Math.min(70,detail),color);
      if(!onlyLights){
      trim(0,roof,side>0?ramp(0,H,'#12172e','#2c3649','#414859','#2a3043','#111931'):
        ramp(0,H,'#11172c','#292f41','#383d52','#22283e','#10142b'));
      // The lower edge and cornice make the bend legible even when stationary.
      trim(0,.19,'#101628');trim(.035,.065,'#db9e68');trim(.17,.20,'#fcd294');
      trim(.20,.28,'#ffb16e21');trim(.28,.43,'#fba3590f');
      trim(roof-.35,roof,'#0e142c');trim(roof-.365,roof-.325,'#ffce87');
      trim(roof-.47,roof-.36,'#ffb86230');trim(roof-.65,roof-.47,'#ffb86212');
      trim(4.90,4.92,'#090d2178');
      }
      if(ctx===fixed)continue;
      ctx.save();
      trim(.20,roof-.36,null);
      for(let i=-4;i<10;i++){
        const a=mod(-pose.th-shift(side),step)-i*step;
        if(a<end-.2||a>start+.2)continue;
        const line=a-step/2;
        if(line>end&&line<start)strip(r,.22,r,roof-.35,line,line+.001,1,'#060d2152');
        if(a<end||a>start)continue;
        const v=project(r,a,3.75);if(v[2]<.45)continue;
        cast(lampMap,r,a,side);
        for (const [low,high,half,color] of [[3.96,4.035,.48,'#121628'],[3.938,3.965,.44,'#ad764f'],[3.916,3.947,.395,'#fff5ce']]){
          strip(r,low,r,high,a-half/r,a+half/r,2,color);
        }
      }
      ctx.restore();
    }
    if(ctx===fixed){
      const g=ctx.createRadialGradient(W*.45,h,0,W*.45,h,H*.25);
      g.addColorStop(0,'#ffdbbb40');g.addColorStop(1,'#ffdfc700');
      ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
    }
  }
  function place(){
    const limit=Math.acos(12.2/pose.r);
    // Keep the next print mounted just beyond either edge during a swipe.
    const margin=touch.matches?Math.min(120,W*.28):2;
    const used=new Set();
    for(const e of sites){
      const d=nearby(e.a,pose.th)-pose.th;
      if(Math.abs(d)>(e.side<0?limit-.045:limit+.74))continue;
      // A print beside the camera can project several screen widths past the
      // left edge. Fade it out before it is magnified into a partial duplicate.
      const edge=e.side<0&&!focus&&!glide?clamp((-d-.17)/.06,0,1):1;
      if(!edge)continue;
      const center=project(e.r,d,e.y);
      if(center[2]<.65)continue;
      // A frame plane is mapped with homogeneous coordinates; image, mat, and
      // label share the same plane, so receding edges have true perspective.
      const along=e.side*e.w/640, up=e.h/400;
      const A=project(e.r,d,e.y+e.h*.5);
      const right=project(e.r,d+.00001,e.y+e.h*.5);
      const ax=A.map((v,i)=>(right[i]-v)*along/(.00001*e.r));
      const down=project(e.r,d,e.y+e.h*.5-up);
      const ay=A.map((v,i)=>down[i]-v);
      const p=A.map((v,i)=>v-ax[i]*320);
      const corners=[[0,0],[640,0],[640,480],[0,480]].map(([x,y])=>p.map((v,k)=>v+x*ax[k]+y*ay[k]));
      if(corners.some(q=>q[2]<.22)) continue;
      const xs=corners.map(q=>q[0]/q[2]+W*.5),ys=corners.map(q=>q[1]/q[2]+H*.5);
      if(Math.max(...xs)<-margin||Math.min(...xs)>W+(center[2]<4?2:margin)||Math.max(...ys)<0||Math.min(...ys)>H)continue;
      const node=cards[e.idx+(e.side>0?0:chapters.length)];
      if(used.has(node))continue;
      used.add(node);node.site=e;if(node.hidden)node.hidden=false;
      const inv=1/p[2];
      node.style.transform='matrix3d('+[ax[0]*inv,ax[1]*inv,0,ax[2]*inv,ay[0]*inv,ay[1]*inv,0,ay[2]*inv,0,0,1,0,p[0]*inv,p[1]*inv,0,1].join(',')+')';
      node.style.zIndex=String(Math.round(3500/center[2]));
      node.style.opacity=String(edge*clamp(1.18-center[2]*.031,.61,1));
      if(!touch.matches)node.firstElementChild.style.setProperty('--glaze',(clamp(center[0]/center[2]/W,-.55,.55)*135).toFixed(1)+'%');
      node.classList.toggle('is-focused',e===focus);
      node.classList.toggle('is-current',!focus&&e.side===1&&e.idx===selected);
    }
    for(const node of cards) if(!node.hidden&&!used.has(node)) {
      node.hidden=true;node.site=null;
      node.classList.remove('is-current','is-focused');
    }
  }
  const queue=()=>{if(active&&!raf)raf=requestAnimationFrame(frame)};
  function draw(){
    F=lens*pose.zoom;
    cy=Math.cos(pose.yaw);sy=Math.sin(pose.yaw);cp=Math.cos(pose.pitch);sp=Math.sin(pose.pitch);
    if(!glide&&!focus){
      if(dirty){
        clips.clear();ctx=fixed;interior();dirty=false;
        base.style.display='block';
      }
      ctx=dynamic;interior(true);
    } else {
      base.style.display='none';
      dirty=true;ctx=dynamic;interior();
    }
    place();
    sky.style.transform='translateX('+(Math.sin(pose.th)*4).toFixed(3)+'%)';
  }
  function update(i){if(i!==selected){selected=i;api.select(i);sign(i);}}
  function frame(now){
    raf=0;if(!active)return;
    const dt=clamp((now-last)*.001,.001,.12);last=now;
    const before=pose.th;
    let settled=null;
    if(glide) {
      const t=reduced.matches?1:clamp((now-glide.start)/glide.duration,0,1);
      for(const key of ['th','r','pitch','y','yaw','zoom']){
        const factor=1-(1-t)**(key==='th'?4:key==='yaw'?2:3);
        pose[key]=glide.from[key]+(glide.to[key]-glide.from[key])*factor;
      }
      if(t>=1){
        settled=glide.open;glide=null;
        if(!focus)update(mod(Math.round((offset-pose.th)/step)));
      }
    } else if(!focus) {
      const diff=target-pose.th;
      const lag = touch.matches ? (drag?.moved ? .06 : .17) : (drag?.moved ? .115 : .36);
      pose.th+=diff*(reduced.matches||Math.abs(diff)<.0003?1:1-Math.exp(-dt/lag));
      update(mod(Math.round((offset-pose.th)/step)));
    }
    const walking=!reduced.matches&&!glide&&!focus&&Math.abs(before-pose.th)>.00014;
    if(walking)handed=pose.th<before?1:-1;
    if(walking)walker.style.setProperty('--side',handed);
    walker.classList.toggle('walking',walking);
    host.classList.toggle('near',!!focus);
    draw();
    if(settled)settled();
    if(glide||(!focus&&Math.abs(target-pose.th)>.000001)||walking)queue();
  }
  function transition(to,open=null){
    glide={from:{...pose},to,start:performance.now(),duration:open?(chapters[focus.idx].website?810:950):760,open};
    queue();
  }
  function back(){
    if(!focus) return false;
    const desired=walkOrigin??(offset-selected*step);
    walkOrigin=null;
    target=nearby(desired,pose.th);
    focus=null;transition(walk(target));return true;
  }
  function choose(e){
    if(!e||!active)return;
    if(focus===e&&glide?.open)return;
    const wasThere=focus===e&&!glide;
    if(!focus)walkOrigin=pose.th;
    focus=e;update(e.idx);target=nearby(e.a,pose.th);
    const open=()=>{if(active&&focus===e)api.open(e.idx)};
    if(wasThere)open();else transition(front(e),open);
  }
  function go(dir){
    if(back()) return;
    if(glide)return;
    glide=null;
    target=offset-(Math.round((offset-target)/step)+dir)*step;
    queue();
  }
  function nearest(i){
    const candidates=sites.filter(e=>e.idx===i&&e.side===1);
    const t=target-offset;
    return candidates.sort((a,b)=>Math.abs(nearby(a.a,t)-t)-Math.abs(nearby(b.a,t)-t))[0];
  }
  function scroll(e){
    if(!active||e.ctrlKey)return;
    e.preventDefault();if(performance.now()<wheelUntil)return;
    if(back()){wheelUntil=performance.now()+540;return;}
    if(glide)return;
    const d=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY;
    target-=clamp(d*(e.deltaMode===1?33:e.deltaMode===2?H:1)*.0016,-.58,.58);queue();
  }
  host.closest('dialog').addEventListener('wheel',scroll,{passive:false});
  host.addEventListener('pointerdown',e=>{
    if(!active||drag||e.button!==0)return;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,base:target,hit:e.target.closest('.frame')?.site,
      touch:e.pointerType==='touch',moved:false};
    host.setPointerCapture(e.pointerId);
  });
  host.addEventListener('pointermove',e=>{
    if(!drag||drag.id!==e.pointerId)return;
    const x=e.clientX-drag.x,y=e.clientY-drag.y;
    if(!drag.moved&&Math.hypot(x,y)>6) {
      drag.moved=true;host.classList.add('dragging');
      drag.retreat=back();
    }
    if(!drag.moved||drag.retreat||glide)return;
    // Lock the gesture axis so a diagonal swipe cannot reverse the camera.
    if(!drag.axis)drag.axis=Math.abs(x)>=Math.abs(y)?'x':'y';
    const distance=drag.axis==='x'?x:y;
    const stride=clamp(W*.41,116,212);
    target=drag.base+distance*(drag.touch?step/stride:(portrait?.0042:.0022));
    queue();
  });
  function end(e){
    if(!drag||drag.id!==e.pointerId)return;
    const d=drag;drag=null;host.classList.remove('dragging');
    if(d.moved&&d.touch&&!d.retreat&&!glide){
      const delta=(target-d.base)/step;
      const count=Math.abs(delta)<.30?0:Math.sign(delta)*Math.max(1,Math.round(Math.abs(delta)));
      target=offset+(Math.round((d.base-offset)/step)+count)*step;
      queue();
    }
    if(e.type!=='pointerup'||d.moved)return;
    if(d.hit)choose(d.hit);else back();
  }
  ['pointerup','pointercancel','lostpointercapture'].forEach(type=>host.addEventListener(type,end));
  window.addEventListener('resize',measure);
  reduced.addEventListener('change',queue);
  return {
    step:go,back,
    open:()=>choose(focus||nearest(selected)),
    rect(){
      const n=cards.find(c=>!c.hidden&&c.site===focus);
      return n?.querySelector('img').getBoundingClientRect();
    },
    sync(idx){if(idx!==selected){selected=idx;sign(idx);focus=nearest(idx);pose=front(focus);target=pose.th;walkOrigin=pose.th+offset;draw()}},
    pause(){active=false;drag=null;cancelAnimationFrame(raf);raf=0;host.classList.remove('dragging');},
    resume(idx,returning=false){
      lampMap??=lightMap();poolMap??=lightMap(true);
      active=true;measure();selected=idx;sign(idx);glide=null;last=performance.now();
      wheelUntil=performance.now()+(returning?160:445);
      if(returning&&focus) {
        if(focus.idx!==idx)focus=nearest(idx);
        pose=front(focus);draw();back();
      } else {
        focus=null;walkOrigin=null;target=offset-idx*step;pose=walk(target+(reduced.matches?0:.095));
      }
      queue();
    }
  };
};


