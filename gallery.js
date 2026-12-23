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
  const lensButtons=host.parentNode.querySelectorAll('#tour-lens button');
  let closeView=false;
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
    // During a walk only the wall fittings and prints move. The floor and the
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
  const smooth=t=>{const u=clamp(t,0,1);return u*u*(3-2*u)};
  let wallLight,floorLight;
  function bakeLight(floor){
    const tile=document.createElement('canvas');
    tile.width=128;tile.height=128;
    const g=tile.getContext('2d'), half=tile.width*.5;
    for(let y=0;y<tile.height;y++){
      const t=y/(tile.height-1);
      const w=half*(floor?.94:.27+.70*Math.sqrt(t));
      const fade=smooth(t/(floor?.11:.085))*(1-t)**(floor?2.3:1.35);
      const color=g.createLinearGradient(half-w,0,half+w,0);
      color.addColorStop(0,'#ffb56200');color.addColorStop(.23,'#ffc17a5e');
      color.addColorStop(.5,floor?'#efb168':'#ffe1a7');
      color.addColorStop(.77,'#ffc17a5e');color.addColorStop(1,'#ffb56200');
      g.fillStyle=color;g.globalAlpha=fade*(floor?.23:.84);g.fillRect(0,y,tile.width,1);
    }
    return tile;
  }
  // Copy a single cached soft light. Its axis and angular tangent are taken
  // from the room, never from the selected print or from the cursor.
  function paintLight(tile,a,head,tail,halfWidth,edge){
    const z=head[2],k=tail[2];
    const alpha=edge*smooth((Math.min(z,k)-.75)/1.45);
    if(!alpha)return;
    const x=head[0]/z,y=head[1]/z;
    const tangent=-Math.cos(a)*cy-Math.sin(a)*sy;
    const dZ=tangent*cp, dX=(Math.cos(a)*sy-Math.sin(a)*cy)*F,dY=tangent*sp*F;
    const hw=(dX-x*dZ)/z*halfWidth,hh=(dY-y*dZ)/z*halfWidth;
    const vx=tail[0]/k-x,vy=tail[1]/k-y;
    const tx=W*.5+x,ty=H*.5+y;
    // Cull using the entire projected patch, not its center. An on-screen
    // light can only disappear after it fades or its last pixel leaves the view.
    if(tx+Math.min(0,vx)-Math.abs(hw)>=W||tx+Math.max(0,vx)+Math.abs(hw)<=0||
       ty+Math.min(0,vy)-Math.abs(hh)>=H||ty+Math.max(0,vy)+Math.abs(hh)<=0)return;
    ctx.save();ctx.globalAlpha=alpha;
    ctx.transform(2*hw/tile.width,2*hh/tile.width,vx/tile.height,vy/tile.height,tx,ty);
    ctx.drawImage(tile,-tile.width*.5,0);
    ctx.restore();
  }
  function eachBay(side,start,end,drawBay){
    const phase=mod(-pose.th-shift(side),step);
    const last=Math.floor((phase-end+.18)/step);
    for(let i=Math.ceil((phase-start-.18)/step);i<=last;i++)drawBay(phase-i*step);
  }
  function interior(onlyFittings=false){
    const h=H/2+F*pose.pitch;
    const detail=clamp(Math.ceil(W/11),54,104);
    const band=(a,b,y,c)=>strip(a,y,b,y,.55,-1.95,Math.min(94,detail),c);
    ctx.clearRect(0,0,W,H);
    if(!onlyFittings) {
    // Use a continuous wash on the curved shell, so the floor and wall
    // exposure doesn't depend on which discrete fixtures are visible.
    ctx.fillStyle=ramp(h,H,'#52536b','#33384f','#1b2841','#0c142c');ctx.fillRect(0,h,W,H-h);
    // Floor inlays, the carpet border, and the curved ceiling share the same axis.
    band(12.2,13.26,0,'#8187a136');band(16.94,18,0,'#8187a136');
    for(let r of [13.30,13.395,16.75,16.85]) band(r,r+.014,0,'#d4b180ad');
    for(let r of [12.7,14.1,15.1,16.1,17.43])band(r,r+.009,0,'#090d2a70');
    }


    // Skylight reveals the campus evening through the ring.
    const roof=5.78;
    if(!onlyFittings) {
    band(12.18,13.38,roof,'#151d36');band(16.93,18.04,roof,'#151d36');
    for(let r of [13.36,16.93]){
      band(r-.055,r+.082,roof,'#ffbd6322');
      band(r,r+.028,roof,'#ffe1a4');
    }
    for(let r of [14.23,16.08])band(r,r+.03,roof,'#11172cb8');
    for(let r of [12.61,13.25,17.08,17.62])band(r,r+.038,roof,'#050916c9');
    }
    const tangentAngle=Math.acos(12.2/pose.r);
    if(ctx!==fixed){
      // A much weaker spill beside the outside wall. Clip it to the floor,
      // so it cannot wash across a frame or create a white foreground patch.
      ctx.save();
      band(12.21,17.99,0,null);
      eachBay(1,.55,-1.95,a=>{
        const edge=smooth(Math.min((.55-a)/.16,(a+1.95)/.16));
        if(edge)paintLight(floorLight,a,project(17.98,a,0),project(16.22,a,0),1.25,edge);
      });
      ctx.restore();
    }
    for(let side of [1,-1]) {
      const r=side>0?18:12.2;
      const start=side>0?1.2:tangentAngle,end=side>0?-1.84:-tangentAngle;
      const trim=(y1,y2,color)=>strip(r,y1,r,y2,start,end,side>0?detail:Math.min(70,detail),color);
      if(!onlyFittings){
      trim(0,roof,side>0?ramp(0,H,'#171a2e','#3e3945','#464b5a','#2b3448','#121a32'):
        ramp(0,H,'#14182b','#323141','#3c4156','#232e42','#10152d'));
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
      eachBay(side,start,end,a=>{
        const line=a-step/2;
        if(line>end&&line<start)strip(r,.22,r,roof-.35,line,line+.001,1,'#080e252e');
        const edge=smooth(Math.min((start-a)/.17,(a-end)/.17));
        if(!edge)return;
        const head=project(r,a,3.94);
        paintLight(wallLight,a,head,project(r,a,.30),side>0?1.41:1.18,edge);
        ctx.globalAlpha=edge*smooth((head[2]-.75)/1.45);
        strip(r,3.94,r,4.035,a-.47/r,a+.47/r,2,'#1c2033');
        strip(r,3.929,r,3.956,a-.40/r,a+.40/r,2,'#ffd8a5ce');
        ctx.globalAlpha=1;
      });
      ctx.restore();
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
      // Hide the near inner print before it becomes a cropped duplicate.
      // Keep the print itself opaque everywhere else; distance is conveyed by perspective.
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
      const opacity=edge===1?'':String(Math.round(edge*1000)/1000);
      if(node.style.opacity!==opacity)node.style.opacity=opacity;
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
  function update(i){if(i!==selected){selected=i;api.select(i);}}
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
    sync(idx){if(idx!==selected){selected=idx;focus=nearest(idx);pose=front(focus);target=pose.th;walkOrigin=pose.th+offset;draw()}},
    pause(){active=false;drag=null;cancelAnimationFrame(raf);raf=0;host.classList.remove('dragging');},
    resume(idx,returning=false){
      wallLight??=bakeLight(false);floorLight??=bakeLight(true);
      active=true;measure();selected=idx;glide=null;last=performance.now();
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


