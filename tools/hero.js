(() => {
  const $=s=>document.querySelector(s);
  const stage=$('.hero-stage');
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
