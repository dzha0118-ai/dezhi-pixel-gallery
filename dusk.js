// All lights and water are drawn in the 1008 × 576 campus illustration's coordinates.
window.lightCampus=function(canvas,sky,reduced){
  const c=canvas.getContext('2d'), {sin,cos,PI,round}=Math;
  const plate=new Image();
  const url=getComputedStyle(sky).backgroundImage.match(/^url\(["']?(.+?)["']?\)$/);
  if(url)plate.src=url[1];
  c.imageSmoothingEnabled=false;
  function glow(color){
    const tile=document.createElement('canvas');
    tile.width=tile.height=160;
    const g=tile.getContext('2d'), grad=g.createRadialGradient(80,80,0,80,80,80);
    for(const [p,a] of [[0,'ff'],[.18,'b8'],[.43,'63'],[.74,'19'],[1,'00']])grad.addColorStop(p,color+a);
    g.fillStyle=grad;g.fillRect(0,0,160,160);
    return (x,y,w,h,opacity)=>{
      c.globalAlpha=opacity;c.drawImage(tile,x-w,y-h,w*2,h*2);
    };
  }
  const amber=glow('#ff962d'),peach=glow('#ff8264'),ice=glow('#77dbea');
  function fleck(x,y,size,alpha,color){
    c.globalAlpha=alpha;c.fillStyle=color;
    x=round(x);y=round(y);
    c.fillRect(x,y,size,size);
    if(alpha>.81){
      c.globalAlpha=alpha*.48;
      c.fillRect(x-size,y,size*3,1);c.fillRect(x,y-size,1,size*3);
    }
  }
  function lights(t){
    c.globalCompositeOperation='screen';
    const breath=.5+.5*sin(t*.73);
    peach(565,263,183,120,.27+.09*breath);
    amber(598,262,76,45,.38+.08*breath);
    peach(781,142,107,100,.15+.04*sin(t*.6));
    amber(942,361,46,49,.55+.05*sin(t*2.7));
    amber(942,361,16,19,.68);
    amber(944,466,50,12,.14);
    for(const x of [569,625,680,736,796]){
      for(const y of [334,378,434]){
        if(y===434&&x===625)continue;
        const a=.21+.055*sin(t*.88+x+y);
        amber(x,y,20,23,a);amber(x,y,8,12,a+.13);
      }
    }
    // Break the window and sky reflection at the paving joints.
    peach(607,532,152,25,.19+.04*breath);
    for(let i=0;i<16;i++){
      const y=525+(i*7)%21;
      c.globalAlpha=.07+.05*sin(t*1.6+i);
      c.fillStyle='#ffae57';c.fillRect(500+i*13,y,8+i%6,1);
    }
    for(let i=0;i<37;i++){
      const x=88+i*313%908+9*sin(i+t*.42),y=455+i*79%55+6*cos(t*.77+i);
      const a=Math.max(0,sin(.75*t+i*3.71))**3;
      if(a<.03||(x>464&&x<830))continue;
      amber(x,y,6,6,a*.5);
      fleck(x,y,i%3?1:2,a*.94,'#ffe690');
    }
    for(const [x,y,j] of [[684,80,1],[453,89,6],[586,132,7],[921,124,3],[690,175,4]]){
      const a=Math.max(0,cos(t*1.05+j))**8;
      if(a>.04)fleck(x,y,2,a,'#fffada');
    }
  }
  function fountain(t){
    c.globalCompositeOperation='source-over';
    // Refract short, staggered strips of the real pool, staying inside its elliptical rim.
    if(plate.naturalWidth){
      c.globalAlpha=.67;
      for(let y=490;y<509;y+=2){
        const half=round(160*Math.sqrt(1-((y-499)/12)**2));
        for(const x of [650-half,678]){
          const dx=round(2.45*sin(t*3.8+y*.98+x));
          c.drawImage(plate,x,y,half-28,2,x+dx,y,half-28,2);
        }
      }
    }
    c.globalCompositeOperation='screen';
    ice(649,498,154,17,.24);ice(652,432,26,70,.24);
    amber(650,455,39,14,.32);
    for(let i=0;i<104;i++){
      const p=(i*.618+t*(.74+.11*(i%4)))%1;
      const x=651+sin(i*17.4)*(2+p*(9+i%13));
      const y=461-(1-p*p)*(70+25*(.5+.5*sin(i*7.42)))+2*sin(t*2+i);
      c.globalAlpha=.28+.44*p;c.fillStyle=i%3?'#ffeecc':'#ade6ff';
      c.fillRect(round(x),round(y),i%4?1:2,1+round(p*3));
    }
    for(const x of [573,612,715,762]){
      for(let j=0;j<3;j++){
        const p=(t*.68+j/3+x*.39)%1;
        c.globalAlpha=(1-p)*.67;c.strokeStyle='#c9faff';
        c.beginPath();c.ellipse(x,500,2+17*p,1+3*p,0,0,2*PI);c.stroke();
      }
    }
    for(let i=0;i<94;i++){
      const x=650+145*sin(i*6.79),y=499+cos(i*3.7)*(9-Math.abs(x-650)*.035);
      const b=(.5+.5*sin(t*3+i*8))**3;
      c.fillStyle=i%3?'#a6ebfb':'#ffce87';c.globalAlpha=.05+b*.56;
      c.fillRect(round(x+sin(i+t*2)*3),round(y),2+i%8,1);
    }
    for(let i=0;i<12;i++){
      fleck(651+sin(i*31.7+t*.62)*18,388+(i*23+t*33)%73,1,(.5+.5*sin(i+t*4))**3,'#fffbe6');
    }
    c.globalAlpha=1;c.globalCompositeOperation='source-over';
  }
  // Move the plate and its water together. The smallest horizontal bleed is 10px.
  const touch=matchMedia('(pointer: coarse), (hover: none)');
  const hero=sky.closest('.hero');
  const water=canvas.parentElement;
  let visible=false,timer,drift;
  // Portrait crops the panorama. Keep the full fountain geometry for the
  // opening camera, but allocate water pixels only inside the sky's clip.
  function fitWater(){
    const width=parseFloat(water.style.width),left=parseFloat(water.style.left);
    if(!width)return;
    const scale=1008/width;
    const start=touch.matches ? Math.max(0,Math.floor(-left*scale)-1) : 0;
    const end=touch.matches ? Math.min(1008,Math.ceil((sky.clientWidth-left)*scale)+1) : 1008;
    canvas.width=end-start;
    canvas.style.left=start/1008*100+'%';
    canvas.style.width=canvas.width/1008*100+'%';
    c.setTransform(1,0,0,1,-start,0);
    c.imageSmoothingEnabled=false;
    update();
  }
  plate.onload=()=>{if(visible)update()};
  function update(){
    clearTimeout(timer);
    const shown=visible&&!document.hidden&&!document.documentElement.dataset.overture&&!document.querySelector('dialog[open]');
    hero.toggleAttribute('data-campus-paused',!shown);
    if(!touch.matches||reduced.matches){
      drift?.cancel();drift=null;
    }else if(!shown){
      drift?.pause();
    }else if(!drift){
      drift=sky.animate([{transform:'translateX(-8px)'},{transform:'translateX(8px)'}],
        {duration:6400,delay:-3200,direction:'alternate',easing:'ease-in-out',iterations:Infinity});
    }else if(drift.playState==='paused')drift.play();
    if(!shown)return;
    draw();
  }
  function draw(){
    const t=reduced.matches?0:performance.now()/1000;
    c.clearRect(0,0,1008,576);
    lights(t);fountain(t);
    if(!reduced.matches)timer=setTimeout(draw,1000/(touch.matches?14:18));
  }
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;update()}).observe(sky);
  const dialogs=new MutationObserver(update);
  dialogs.observe(document.documentElement,{attributeFilter:['data-overture']});
  document.querySelectorAll('dialog').forEach(el=>dialogs.observe(el,{attributeFilter:['open']}));
  document.addEventListener('visibilitychange',update);
  new ResizeObserver(fitWater).observe(sky);
  touch.addEventListener('change',fitWater);
  reduced.addEventListener('change',update);
};
