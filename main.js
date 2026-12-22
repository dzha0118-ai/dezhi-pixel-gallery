(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const items = window.PORTFOLIO;
  const projects = items.filter(c => c.id !== 'profile');
  // One download per cover for the index and both walls. Keep the embedded
  // image in place until the browser has decoded its higher resolution copy.
  const previews = JSON.parse(document.getElementById('gallery-covers')?.textContent || '{}');
  const downloads = new Map();
  const covers = new Map();
  function whenNear(element, callback, margin = 0) {
    if (!window.IntersectionObserver) { callback(); return }
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        observer.disconnect();
        callback();
      }
    }, { rootMargin: margin + 'px' });
    observer.observe(element);
  }
  function loadCover(src) {
    return new Promise((resolve,reject) => {
      const image = new Image();
      image.onload = async () => {
        try { await image.decode?.() } catch { /* onload already confirmed usable pixels */ }
        resolve(src);
      };
      image.onerror = reject;
      image.src = src;
    });
  }
  function setCover(img, project) {
    const src = project.poster, entry = previews[src];
    if (!entry) { img.src = src; return }
    img.src = entry.preview;
    if (!covers.has(src)) covers.set(src, []);
    covers.get(src).push(img);
  }
  function upgradeCover(project) {
    const src=project.poster, entry=previews[src];
    if (!entry || downloads.has(src)) return;
    const job=loadCover(entry.file).catch(()=>loadCover(src)).then(url=>{
      for(const img of covers.get(src)||[]) img.src=url;
    }).catch(()=>downloads.delete(src));
    downloads.set(src,job);
  }
  function upgradeGallery() {
    if(!gallery.open) return;
    const visible=Array.from(viewport.querySelectorAll('.frame:not([hidden])'),el=>items[+el.dataset.idx]);
    upgradeCover(items[current]);
    visible.forEach(upgradeCover);
  }
  // Also cover a failed original in a detail view, or a failed cache revalidation.
  document.addEventListener('error', e => {
    const img = e.target;
    if (!(img instanceof HTMLImageElement)) return;
    const src = img.getAttribute('src');
    if (!src || src.startsWith('data:')) return;
    const entry = previews[src] || Object.values(previews).find(c => c.file === src);
    if (entry) img.src = entry.preview;
  }, true);
  const number = n => String(n).padStart(2,'0');
  const details = $('#case'), gallery = $('#gallery'), viewport = $('#tour-viewport');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const stage = $('.hero-stage'), content = $('#case-content');
  const voyage=window.createVoyage(details,reduced);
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
  // Short original chip notes. Nothing plays until the visitor opts in.
  let audio, sound=false;
  function chime(pitches) {
    if(!sound || !audio || document.hidden) return;
    pitches.forEach((pitch,i)=>{
      const start=audio.currentTime+i*.071, osc=audio.createOscillator(), gain=audio.createGain();
      osc.type='triangle'; osc.frequency.value=pitch;
      gain.gain.setValueAtTime(.0001,start);
      gain.gain.exponentialRampToValueAtTime(.086,start+.008);
      gain.gain.exponentialRampToValueAtTime(.0001,start+.27);
      osc.connect(gain).connect(audio.destination);osc.start(start);osc.stop(start+.30);
    });
  }
  $('#sound').onclick=async()=>{
    if(!window.AudioContext) return;
    audio ??= new AudioContext();
    if(audio.state==='suspended') await audio.resume();
    sound=!sound;
    $('#sound').setAttribute('aria-pressed',String(sound));
    $('#sound .mono').textContent=sound?'SOUND ON':'SOUND OFF';
    chime([392,493.88,587.33,783.99]);
  };
  if(!window.AudioContext) $('#sound').hidden=true;
  function parallax(x,y) {
    stage.style.setProperty('--dx',x*9+'px');
    stage.style.setProperty('--dy',y*4+'px');
    $('.figure').style.setProperty('--ground-y',y*4+'px');
  }
  $('.hero').addEventListener('pointermove',e=>{
    if(!reduced.matches&&e.pointerType!=='touch') parallax(e.clientX/innerWidth*2-1,e.clientY/innerHeight*2-1);
  });
  $('.hero').addEventListener('pointerleave',()=>parallax(0,0));
  reduced.addEventListener('change',()=>parallax(0,0));
  document.querySelectorAll('.twinkles').forEach(el=>{
    for(let i=0;i<21;i++){
      const star=document.createElement('i');
      star.style.cssText='left:'+((i*37+7)%93)+'%;top:'+((i*47+3)%41)+'%;animation-delay:-'+(i*.73)+'s';
      el.append(star);
    }
  });
  const projectLink=c=>c.website
    ? `href="${c.website}" data-portal="${c.id}" rel="noreferrer"`
    : `href="#case/${c.id}"`;
  $('#work-grid').innerHTML = projects.map((c,i) => `
    <a class="work-card" ${projectLink(c)}>
      <span class="serial mono">${number(i+1)}</span>
      <span class="cover-wrap"><img alt="">
       ${c.films?'<span class="film"><i class="play"></i></span>':''}
      </span>
      <span class="card-meta"><span class="mono">${c.website?'LIVE SITE / 访问网站':c.kicker.split(' / ')[1]}</span>
        <b>${c.title}</b><span class="card-desc">${c.teaser||c.summary}</span>
      </span><span class="jump" aria-hidden="true">↗</span>
    </a>`).join('');
  document.querySelectorAll('#work-grid .cover-wrap img').forEach((img,i) => {
    setCover(img,projects[i]);
    whenNear(img,()=>upgradeCover(projects[i]));
  });

  // 关于区：3D 荣誉档案轮播。自动巡展，悬停/聚焦暂停，可手动切换并展开完整荣誉墙。
  const profileItem=items.find(c=>c.id==='profile');
  const honorStage=$('#honor-stage');
  if(honorStage&&profileItem?.honors?.length){
    const honors=profileItem.honors,showcase=$('#honor-showcase'),caption=$('.honor-caption');
    const nameEl=$('#honor-name'),kindEl=$('#honor-kind'),idxEl=$('#honor-index'),dots=$('#honor-dots'),toggle=$('#honor-toggle');
    const slides=honors.map((item,i)=>{
      const slide=document.createElement('button'),card=document.createElement('span'),img=new Image();
      slide.type='button';slide.className='honor-slide';slide.dataset.index=i;
      slide.setAttribute('aria-label','荣誉档案 '+(i+1)+' / '+honors.length+'：'+item.title+'，'+item.kind+(item.year?'，'+item.year:''));
      card.className='honor-card';img.alt=item.title;img.draggable=false;
      card.append(img);slide.append(card);honorStage.append(slide);return slide;
    });
    honors.forEach(()=>dots.append(document.createElement('i')));
    let active=0,timer=0,hold=false,playing=!reduced.matches,inView=false;
    const DWELL=3600;
    function updateToggle(){
      toggle.hidden=reduced.matches;
      toggle.setAttribute('aria-pressed',String(playing));
      toggle.setAttribute('aria-label',playing?'暂停自动轮播':'继续自动轮播');
      toggle.classList.toggle('is-paused',!playing);
    }
    function schedule(){
      clearTimeout(timer);
      if(inView&&playing&&!hold&&!document.hidden&&!details.open&&!gallery.open) timer=setTimeout(()=>{active=(active+1)%honors.length;render()},DWELL);
    }
    function render(){
      const n=honors.length;
      slides.forEach((slide,i)=>{
        let d=(i-active+n)%n;if(d>n/2)d-=n;
        const a=Math.abs(d);
        if(inView&&a<=2){
          const img=slide.querySelector('img');
          if(!img.hasAttribute('src'))exhibit.thumbnail(img,honors[i].src);
        }
        slide.style.setProperty('--tx',(d*46)+'%');
        slide.style.setProperty('--tz',(-a*118)+'px');
        slide.style.setProperty('--ry',(d*-27)+'deg');
        slide.style.setProperty('--sc',(1-Math.min(a,4)*.045).toFixed(3));
        slide.style.setProperty('--z',String(20-a));
        slide.style.setProperty('--op',a>2?'0':a===2?'.52':'1');
        slide.style.pointerEvents=a>2?'none':'auto';
        slide.tabIndex=a>1?-1:0;
        slide.classList.toggle('is-active',i===active);
        if(i===active)slide.setAttribute('aria-current','true');else slide.removeAttribute('aria-current');
      });
      const item=honors[active];
      nameEl.textContent=item.short||item.title;
      kindEl.textContent=(item.short===item.kind?item.title:item.kind)+(item.year?' · '+item.year:'');
      idxEl.textContent=number(active+1);
      [...dots.children].forEach((dot,i)=>dot.classList.toggle('is-on',i===active));
      caption.setAttribute('aria-live',playing?'off':'polite');
      schedule();
    }
    function browse(step){
      playing=false;updateToggle();active=(active+step+honors.length)%honors.length;render();chime([659.25]);
    }
    slides.forEach((slide,i)=>slide.addEventListener('click',()=>{
      if(i===active){jumpToHonors=true;location.hash='case/profile';return}
      playing=false;updateToggle();active=i;render();chime([659.25]);
    }));
    $('#honor-prev').onclick=()=>browse(-1);
    $('#honor-next').onclick=()=>browse(1);
    toggle.onclick=()=>{
      if(reduced.matches)return;
      playing=!playing;if(playing){hold=false;chime([523.25,659.25])}
      updateToggle();render();
    };
    showcase.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){hold=true;clearTimeout(timer)}});
    showcase.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'){hold=false;schedule()}});
    showcase.addEventListener('focusin',()=>{hold=true;clearTimeout(timer)});
    showcase.addEventListener('focusout',e=>{if(!showcase.contains(e.relatedTarget)){hold=false;schedule()}});
    document.addEventListener('visibilitychange',schedule);
    reduced.addEventListener('change',()=>{if(reduced.matches)playing=false;updateToggle();render()});
    new IntersectionObserver(([entry])=>{
      inView=entry.isIntersecting;
      render();
    },{rootMargin:'120px'}).observe(showcase);
    updateToggle();render();
  }

  let current=0,currentCase=-1,lastVisit=0,cleanup=null,origin=null,fly=null,jumpToHonors=false;
  const title='张德智 · 像素环廊';
  function cue(i) {
    if(current!==i&&gallery.open&&!details.open)chime([392,523.25]);
    current=i;if(gallery.open)lastVisit=i;
    $('#tour-number').textContent=number(i+1)+' / '+number(items.length);
    $('#tour-title').textContent=items[i].title;
    $('#open-work span').textContent=items[i].website?'访问网站':'查看项目';
    if(gallery.open)upgradeCover(items[i]);
  }
  const tour=window.createTour(viewport,{select:cue,open:showFromGallery,setCover});
  let ignoreScrollUntil=0;
  function enterTour(i=lastVisit){
    if(gallery.open||details.open||portal.open)return;
    gallery.showModal();
    viewport.focus({preventScroll:true});cue(i);tour.resume(i);
    requestAnimationFrame(upgradeGallery);
    chime([261.63,392,523.25]);
    if(!reduced.matches)gallery.animate([{opacity:0,transform:'translateY(11vh) scale(.97)'},{opacity:1,transform:'none'}],{duration:575,easing:'cubic-bezier(.2,.75,.21,1)'});
  }
  function showFromGallery(i=current){
    if(!gallery.open||details.open)return;
    if(items[i].website)return openPortal(items[i],tour.rect());
    origin=tour.rect();
    location.hash='case/'+items[i].id;
  }
  function leave(toIndex=false) {
    tour.pause();gallery.close();ignoreScrollUntil=performance.now()+750;
    if(toIndex)location.hash='work';
    if(toIndex)$('#work').scrollIntoView();
  }
  const first=()=>!gallery.open&&!details.open&&!portal.open&&scrollY<=3&&performance.now()>=ignoreScrollUntil;
  let dist=0, lastWheel=0;
  window.addEventListener('wheel',e=>{
    if(!first()||e.deltaY<=0||e.ctrlKey||Math.abs(e.deltaX)>Math.abs(e.deltaY))return;
    e.preventDefault();
    if(performance.now()-lastWheel>230)dist=0;
    lastWheel=performance.now();dist+=e.deltaY*(e.deltaMode?36:1);
    if(dist>12){dist=0;enterTour()}
  },{passive:false});
  let start=null;
  window.addEventListener('touchstart',e=>{
    start=first()&&e.touches.length===1?[e.touches[0].clientX,e.touches[0].clientY]:null;
  },{passive:true});
  window.addEventListener('touchmove',e=>{
    if(!start||e.touches.length!==1||!first())return;
    const dy=start[1]-e.touches[0].clientY,dx=start[0]-e.touches[0].clientX;
    if(dy<=0||Math.abs(dx)>dy)return;
    if(e.cancelable)e.preventDefault();
    if(dy>30){start=null;enterTour()}
  },{passive:false});
  window.addEventListener('keydown',e=>{
    if(first()&&['ArrowDown','PageDown',' '].includes(e.key)&&!e.target.closest('a,button,input')&&!e.ctrlKey&&!e.altKey){
      e.preventDefault();enterTour();
    }
  });
  document.querySelectorAll('.tour-button').forEach(b=>b.addEventListener('click',()=>enterTour()));
  $('#prev').onclick=()=>tour.step(-1);$('#next').onclick=()=>tour.step(1);
  $('#open-work').onclick=tour.open;
  $('#close-tour').onclick=()=>leave();
  $('#go-index').onclick=()=>leave(true);
  gallery.addEventListener('cancel',e=>{e.preventDefault();if(!tour.back())leave()});
  gallery.addEventListener('keydown',e=>{
    if(details.open||e.altKey||e.ctrlKey||e.metaKey)return;
    if(['ArrowRight','ArrowDown','ArrowLeft','ArrowUp'].includes(e.key)){
      e.preventDefault();tour.step(['ArrowRight','ArrowDown'].includes(e.key)?1:-1);
    } else if(e.key==='Enter'&&e.target===viewport)tour.open();
  });
  document.addEventListener('click',e=>{
    const external=e.target.closest('a[data-portal]');
    if(external){
      if(e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
      e.preventDefault();
      const rect=external.querySelector('img')?.getBoundingClientRect();
      openPortal(items.find(c=>c.id===external.dataset.portal),rect?.width?rect:external.getBoundingClientRect());
      return;
    }
    const a=e.target.closest('a[href^="#case/"]');if(!a)return;
    jumpToHonors=a.classList.contains('honor-cta');
    const from=a.querySelector('img')||a;
    if(!details.open)origin=from.getBoundingClientRect();
    if(a.classList.contains('next-case')){origin=from.getBoundingClientRect();e.preventDefault();history.replaceState(null,'',a.hash);route()}
  });
  function unfold(c,from) {
    fly?.cancel();
    if(reduced.matches)return;
    const target=content.querySelector('.salon-piece img, .screen video, .exhibit-media>figure>img, .reel-item .reel-thumb');
    if(!target)return;
    const dest=target.getBoundingClientRect();
    const good=from&&from.width>16&&from.height>16&&from.bottom>0&&from.top<innerHeight;
    const w=good?from.width:dest.width*.7,h=good?from.height:dest.height*.7;
    const x=good?from.left:dest.x+(dest.width-w)/2,y=good?from.top:dest.y+(dest.height-h)/2;
    const frame=document.createElement('div');frame.className='flyer';
    const poster=covers.get(c.poster)?.[0]?.src||c.poster;
    frame.style.cssText='left:'+dest.x+'px;top:'+dest.y+'px;width:'+dest.width+'px;height:'+dest.height+'px;background-image:url("'+poster+'")';
    details.append(frame);
    const start='translate3d('+(x-dest.left)+'px,'+(y-dest.top)+'px,0) scale('+w/dest.width+','+h/dest.height+')';
    fly=frame.animate([{transform:start,opacity:1},{transform:'none',opacity:1,offset:.68},{transform:'none',opacity:0}],{duration:610,easing:'cubic-bezier(.23,.68,.27,1)',fill:'both'});
    fly.onfinish=fly.oncancel=()=>frame.remove();
    details.animate([{backgroundColor:'transparent'},{backgroundColor:'#0c1436'}],{duration:380});
    content.animate([{opacity:0,transform:'translateY(15px)'},{opacity:1,transform:'none'}],{duration:365,delay:230,fill:'backwards'});
  }
  const stopVideo=()=>content.querySelector('video')?.pause();
  const portal=$('#portal'), print=portal.querySelector('.portal-print');
  let flight=null;
  function dismissPortal(restore=true){
    if(!portal.open)return;
    flight?.cancel();flight=null;
    portal.classList.remove('waiting');
    portal.close();
    if(restore&&gallery.open&&!details.open)tour.resume(current,true);
  }
  portal.addEventListener('cancel',e=>{
    e.preventDefault();dismissPortal();
    if(items.some(c=>c.website&&location.hash==='#case/'+c.id))location.hash='work';
  });
  async function openPortal(item,from,replace=false){
    if(portal.open||!item?.website)return;
    tour.pause();stopVideo();
    const img=print.querySelector('img'),link=portal.querySelector('a');
    img.src=covers.get(item.poster)?.[0]?.src||item.poster;img.alt=item.title;
    link.href=item.website;link.textContent='进入 '+item.title+' ↗';
    portal.showModal();
    const dest=print.getBoundingClientRect();
    const cx=dest.x+dest.width/2,cy=dest.y+dest.height/2;
    const dx=from?from.left+from.width/2-cx:0,dy=from?from.top+from.height/2-cy:0;
    const sx=from?from.width/dest.width:.72,sy=from?from.height/dest.height:.72;
    const duration=reduced.matches?100:from&&gallery.open&&!details.open?590:890;
    const finish=Math.min(1.38,Math.max(innerWidth/dest.width,innerHeight/dest.height)*1.04);
    chime([392,523.25,783.99]);
    const anim=flight=print.animate(reduced.matches?[{opacity:.7},{opacity:1}]:[
      {transform:`translate(${dx}px,${dy}px) scale(${sx},${sy})`,easing:'cubic-bezier(.16,.68,.26,1)'},
      {transform:'none',offset:.57,easing:'cubic-bezier(.55,.02,.56,1)'},
      {transform:'scale('+finish+')',boxShadow:'0 0 0 transparent'}
    ],{duration,fill:'forwards'});
    try {await anim.finished}catch{return}
    if(flight!==anim||!portal.open)return;
    portal.classList.add('waiting');
    if(gallery.open&&!details.open&&!replace){
      history.replaceState({...history.state,returnToExhibit:item.id},'');
    }
    if(replace)location.replace(item.website);
    else location.assign(item.website);
  }
  // Restore both normal navigations and browsers that revive the page from bfcache.
  window.addEventListener('pagehide',()=>dismissPortal(false));
  window.addEventListener('pageshow',()=>{
    const {returnToExhibit,...rest}=history.state||{};
    if(!returnToExhibit)return;
    history.replaceState(rest,'');
    const i=items.findIndex(c=>c.id===returnToExhibit);
    if(i<0||details.open)return;
    if(gallery.open)tour.resume(i,true);else enterTour(i);
  });
  function workHistory(roles){
    return `<section class="internships" aria-labelledby="intern-heading">
      <div class="career-head">
        <h3 id="intern-heading">实习经历</h3>
        <span class="mono">INTERNSHIPS</span>
        <button type="button" class="wall-jump" aria-controls="credentials">荣誉墙 ↓</button>
      </div>
      <ol>${roles.map(job=>`<li>
        <div class="career-row"><h4>${job.role}</h4><span class="mono">${job.period}</span></div>
        <div class="career-company">${job.company}</div><p>${job.description}</p>
        ${job.description2?`<p class="career-extra">${job.description2}</p>`:''}
        ${job.metrics?.length?`<div class="career-metrics">${job.metrics.map(([value,label])=>`<div><b>${value}</b><span>${label}</span></div>`).join('')}</div>`:''}
        ${job.project?`<a class="career-project" href="#case/${job.project}">查看完整项目：Momenta 视觉资产体系 <span>↗</span></a>`:''}
      </li>`).join('')}</ol>
    </section>`;
  }
  function renderCase(i){
    const c=items[i];if(!c||currentCase===i&&details.open)return;
    cleanup?.();cleanup=null;stopVideo();tour.pause();currentCase=i;
    if(!c.films)chime([523.25,659.25]);
    if(gallery.open)tour.sync(i);cue(i);
    const next=items[(i+1)%items.length];
    const special=c.collection||c.films||c.honors;
    const part=number(i+1);
    details.dataset.art=c.id;
    $('.dialog-bar .mono').innerHTML='<i class="spark"></i> D·Z &nbsp; / &nbsp; EXHIBIT '+part+' — '+number(items.length);
    const image=c.print||c.poster;
    details.className='case-dialog '+(c.collection?'board-case':c.films?'film-case':c.honors?'honors-case':'print-case');
    const schools=c.id==='profile'?$('.education').outerHTML:'';
    content.innerHTML=`
      <div class="case-spread">
        <header class="case-intro"><div class="mono section-label">${c.kicker.split(' / ').pop()}</div>
          <h2 id="case-heading">${c.title}</h2>
          ${c.collection?'<p class="case-summary">'+c.summary+'</p>':'<div class="case-role">'+c.role+'</div>'}
          ${special?'':'<p class="case-summary">'+c.summary+'</p><div class="mono focus-line">'+c.meta+'</div>'}
        </header>
        ${c.internships?`<div class="profile-columns">${workHistory(c.internships)}
          <div id="credentials" tabindex="-1" aria-label="荣誉墙和教育背景">
            <div class="exhibit-media"></div>${schools}
          </div></div>`:`<div class="exhibit-media ${c.collection?'artboard':c.films?'cinema':''}"></div>`}
      </div>
      <div class="photo-set"></div>
      ${c.stats?'<div class="case-stats">'+c.stats.map(([n,t])=>`<div class="case-stat"><b>${n}</b><span>${t}</span></div>`).join('')+'</div>':''}
      ${c.accordion?.length?`<div class="case-notes">${c.accordion.map(([k,t],idx)=>`<section><span class="mono section-no">${number(idx+1)}</span><h3>${k}</h3><p>${t}</p></section>`).join('')}</div>`:''}
      <div class="case-foot"><button type="button" class="pill" id="see-room">${gallery.open?'返回环廊':'在展厅查看'} ↗</button>
      <a class="next-case" ${projectLink(next)}><img loading="lazy" src="${previews[next.poster]?.file||next.poster}" alt=""><span><small class="mono">NEXT / ${next.website?'访问网站':'下一件'}</small><b>${next.title}</b></span><em>${next.website?'↗':'→'}</em></a></div>`;
    if(!details.open)details.showModal();
    details.scrollTop=0;
    voyage.mount(details.querySelector('.case-atmosphere canvas'));
    const media=content.querySelector('.exhibit-media');
    if(c.collection)cleanup=exhibit.board(media,c.collection);
    else if(c.honors){
      cleanup=exhibit.honors(media,c.honors);
      const wall=content.querySelector('#credentials');
      const showWall=instant=>{
        const bar=details.querySelector('.dialog-bar');
        const top=details.scrollTop+wall.getBoundingClientRect().top-bar.getBoundingClientRect().bottom-12;
        details.scrollTo({top,behavior:instant||reduced.matches?'instant':'smooth'});
        wall.focus({preventScroll:true});
      };
      const jump=content.querySelector('.wall-jump');
      if(jump)jump.onclick=()=>showWall(false);
      if(jumpToHonors&&jump?.offsetWidth)showWall(true);
      jumpToHonors=false;
    }
    else if(c.films)cleanup=exhibit.movies(media,c.films);
    else media.innerHTML=`<figure class="case-poster ${c.id}"><img class="cover-print" data-original="${image}" src="${previews[image]?.file||image}" alt="${c.title}" width="1024" height="640"><figcaption>${c.caption}</figcaption></figure>`;
    if(c.id==='international'&&window.PRACTICE_WEBSITE) {
      const site=document.createElement('a');
      site.href=window.PRACTICE_WEBSITE;site.target='_blank';site.rel='noopener';site.className='line-link site-link';
      site.innerHTML='<span class="site-link-icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="12" r="9"/><path d="M3.2 9.2h17.6M3.2 14.8h17.6M12 3c3.2 3.1 3.2 14.9 0 18M12 3c-3.2 3.1-3.2 14.9 0 18"/></svg></span><span class="site-link-copy"><small class="mono">VIEW THE FIELD SITE</small><b>查看至善故事专题网页</b></span><span class="site-link-arrow" aria-hidden="true">↗</span>';
      content.querySelector('.case-intro .case-role').insertAdjacentElement('afterend',site);
    }
    const coverPhoto=c.photos.find(p=>p.src===image);
    if(coverPhoto?.source&&media.querySelector('figcaption')) {
      const source=document.createElement('a');
      source.href=coverPhoto.source;source.target='_blank';source.rel='noopener';source.textContent='　来源 ↗';
      media.querySelector('figcaption').append(source);
    }
    const stopPhotos=exhibit.photos(content,c);
    if(stopPhotos){
      const stopMedia=cleanup;
      cleanup=()=>{stopPhotos();stopMedia?.()};
    }
    $('#see-room').onclick=()=>{const entered=gallery.open;closeDetails();if(!entered)enterTour(i)};
    if(document.activeElement!==content.querySelector('#credentials')){
      const heading=$('#case-heading');
      heading.tabIndex=-1;
      heading.focus({preventScroll:true});
    }
    unfold(c,origin);origin=null;document.title=c.title+' · 张德智';
  }
  let returnHash=/^#case\//.test(location.hash)?'#work':location.hash;
  function closeDetails(clearHash=true){
    if(!details.open)return;
    stopVideo();cleanup?.();cleanup=null;fly?.cancel();fly=null;
    if($('#zoomed').open)$('#zoomed').close();
    voyage.unmount();
    currentCase=-1;details.close();content.replaceChildren();
    if(clearHash)history.replaceState(null,'',location.pathname+location.search+returnHash);
    document.title=title;
    if(gallery.open)tour.resume(current,true);
    ignoreScrollUntil=performance.now()+380;
  }
  function route(){
    const idx=items.findIndex(c=>'#case/'+c.id===location.hash);
    // Older shared links to a standalone product should still reach the live site.
    if(items[idx]?.website){openPortal(items[idx],null,true);return}
    if(idx>=0)renderCase(idx);else{returnHash=location.hash;closeDetails(false)}
  }
  $('#close-case').onclick=()=>closeDetails();
  details.addEventListener('cancel',e=>{e.preventDefault();closeDetails()});
  details.addEventListener('click',e=>{
    if(e.target!==details)return;
    const r=details.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeDetails();
  });
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){stopVideo();tour.pause()}
    else if(gallery.open&&!details.open&&!portal.open)tour.resume(current);
  });
  window.addEventListener('hashchange',route);route();
  // All droplets and ripples live in the same coordinates as the campus plate.
  const sky=$('.sky'),fx=$('.water-fx'),water=fx.querySelector('canvas');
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
  new ResizeObserver(registerWater).observe(sky);registerWater();
  window.lightCampus(water,sky,reduced);
})();
