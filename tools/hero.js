(() => {
  const $=s=>document.querySelector(s);
  const stage=$('.hero-stage');
  // Hand-lettered display alphabet. The single path per word prevents hairlines.
  const forms = {
    D:['11111100','11111110','11000111','11000011','11000011','11000011','11000011','11000111','11111110','11111100'],
    E:['1111111','1111111','1100000','1100000','1111110','1111110','1100000','1100000','1111111','1111111'],
    Z:['11111111','11111111','00000111','00001110','00011100','00111000','01110000','11100000','11111111','11111111'],
    H:['11000011','11000011','11000011','11000011','11111111','11111111','11000011','11000011','11000011','11000011'],
    I:['111111','111111','001100','001100','001100','001100','001100','001100','111111','111111'],
    A:['00111100','01111110','11100111','11000011','11000011','11111111','11111111','11000011','11000011','11000011'],
    N:['11000011','11100011','11110011','11110011','11011011','11011011','11001111','11001111','11000111','11000011'],
    G:['01111110','11111111','11000011','11000000','11001111','11001111','11000011','11000011','11111111','01111110']
  };
  document.querySelectorAll('#name span').forEach(el=>{
    let x=0,path='';
    for(const letter of el.textContent) {
      const block=forms[letter];
      block.forEach((row,y)=>{
        for(const run of row.matchAll(/1+/g)) path+='M'+(x+run.index)+' '+y+'h'+run[0].length+'v1h-'+run[0].length+'z';
      });
      x+=block[0].length+1;
    }
    el.setAttribute('aria-hidden','true');
    el.innerHTML='<svg viewBox="0 0 '+(x-1)+' 10" shape-rendering="crispEdges"><path d="'+path+'" fill="currentColor"/></svg>';
  });
  // All droplets and ripples live in the same coordinates as the campus plate.
  const sky=$('.sky'),fx=$('.water-fx');
  function registerWater(){
    const bw=sky.clientWidth,bh=sky.clientHeight;
    const css=getComputedStyle(sky),fit=css.backgroundSize==='cover';
    const stretch=css.backgroundSize==='100% 116%'?1.16:1;
    const scale=Math.max(bw/1008,bh/576);
    const w=fit?1008*scale:bw*(css.backgroundSize.startsWith('126%')?1.26:1);
    const h=fit?576*scale:bh*stretch;
    const px=parseFloat(css.backgroundPositionX)/100,py=parseFloat(css.backgroundPositionY)/100;
    Object.assign(fx.style,{width:w+'px',height:h+'px',left:(bw-w)*px+'px',top:(bh-h)*py+'px'});
    // Right shoe on the pavement. The rear sole is 13 artwork pixels higher.
    const sole=sky.offsetTop+(bh-h)*py+h*.956;
    const bottom=Math.max(12,stage.clientHeight-sole);
    $('.figure').style.bottom=bottom+'px';
  }
  if(window.ResizeObserver)new ResizeObserver(registerWater).observe(sky);
  else window.addEventListener('resize',registerWater);
  registerWater();
  // A visitor may skip the opening while the rest of the document is in flight.
  const remember=()=>{
    document.documentElement.dataset.enterTour='yes';
    const cta=$('.hero-cta');
    cta.setAttribute('aria-busy','true');
    cta.lastChild.textContent='正在进入…';
  };
  const buttons=document.querySelectorAll('.hero .tour-button');
  buttons.forEach(b=>b.addEventListener('click',remember));
  document.addEventListener('DOMContentLoaded',()=>buttons.forEach(b=>b.removeEventListener('click',remember)),{once:true});
})();
