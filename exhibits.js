(() => {
  const num=n=>String(n).padStart(2,'0');
  const overlay=document.querySelector('#zoomed');
  let data=[],pick=0;
  const asset=a=>a.src||'assets/collection/'+a.id+'.webp';
  function enlarge(i) {
    pick=(i+data.length)%data.length;
    const item=data[pick],img=overlay.querySelector('img');
    overlay.querySelectorAll('.lightbox-controls button').forEach(b=>b.hidden=data.length===1);
    img.src=asset(item);img.alt=item.title;
    overlay.querySelector('#zoom-title').textContent=item.kind+' / '+item.title;
    overlay.querySelector('#zoom-count').textContent=num(pick+1)+' / '+data.length;
    if(!overlay.open)overlay.showModal();
    const close=document.querySelector('#zoom-close');close.focus({preventScroll:true});
  }
  document.querySelector('#zoom-close').onclick=()=>overlay.close();
  document.querySelector('#zoom-prev').onclick=()=>enlarge(pick-1);
  document.querySelector('#zoom-next').onclick=()=>enlarge(pick+1);
  overlay.addEventListener('keydown',e=>{
    if(e.key==='ArrowLeft')enlarge(pick-1);
    if(e.key==='ArrowRight')enlarge(pick+1);
  });
  overlay.addEventListener('click',e=>{if(e.target.classList.contains('lightbox-stage'))overlay.close()});
  function board(parent,list) {
    const wall=document.createElement('div');
    wall.className='salon';
    wall.setAttribute('role','group');
    wall.setAttribute('aria-label','小 m 视觉作品精选，点击作品查看大图');
    list.forEach((item,i)=>{
      const button=document.createElement('button');
      button.className='salon-piece';
      button.type='button';
      button.setAttribute('aria-label','放大查看：'+item.title+'，'+item.kind);
      const mount=document.createElement('span'), image=new Image();
      mount.className='salon-mount';
      image.src=asset(item);
      image.alt=item.title+' · '+item.kind;
      image.draggable=false;
      mount.append(image);
      const plaque=document.createElement('span');
      plaque.className='salon-plaque';
      plaque.textContent=item.kind;
      button.append(mount,plaque);
      button.onclick=()=>{data=list;enlarge(i)};
      wall.append(button);
    });
    parent.replaceChildren(wall);
    return ()=>{if(overlay.open)overlay.close()};
  }
  function honors(parent,items) {
    const wall=document.createElement('div');
    wall.className='salon honors';
    wall.setAttribute('role','group');
    wall.setAttribute('aria-label','荣誉墙，点击证书查看大图');
    const years=items.map(i=>parseInt(i.year,10)).filter(Number.isFinite);
    const legend=document.createElement('div');
    legend.className='honor-legend';
    legend.innerHTML='<span class="mono"><i aria-hidden="true"></i> HONORS WALL / 荣誉陈列</span><span class="mono">'+num(items.length)+' CERTIFIED'+(years.length?' · '+Math.min(...years)+'—'+Math.max(...years):'')+'</span>';
    wall.append(legend);
    items.forEach((item,i)=>{
      const button=document.createElement('button');
      button.className='salon-piece'+(i?'':' head');
      button.type='button';
      button.style.setProperty('--i',i);
      const mount=document.createElement('span');mount.className='salon-mount';
      const image=new Image();image.src=item.src;image.alt=item.title;image.draggable=false;
      mount.append(image);
      const plaque=document.createElement('span');plaque.className='salon-plaque';
      plaque.textContent=item.kind+(item.year?' · '+item.year:'');
      button.append(mount,plaque);
      if(!i){const star=document.createElement('i');star.className='honor-star';star.setAttribute('aria-hidden','true');button.append(star)}
      button.onclick=()=>{data=items;enlarge(i)};
      wall.append(button);
    });
    parent.replaceChildren(wall);
    return ()=>{if(overlay.open)overlay.close()};
  }
  const player=document.querySelector('#player'), playerStage=player.querySelector('.player-stage');
  const playerTitle=player.querySelector('#player-title'), playerMeta=player.querySelector('#player-meta');
  const playerOriginal=player.querySelector('#player-original');
  const playerClose=player.querySelector('#player-close');
  let activeFilm=null;
  function closePlayer(){
    if(!player.open)return;
    player.querySelector('video')?.pause();
    player.close();
  }
  function play(i,play=false){
    const f=activeFilm?.[i];if(!f)return;
    playerStage.querySelector('video')?.pause();
    playerStage.innerHTML=`<video controls playsinline preload="metadata" aria-label="${f.title}" poster="${f.poster}" src="${f.src}"></video>`;
    playerTitle.textContent=f.title;
    playerMeta.textContent=[f.version,f.duration].filter(Boolean).join(' · ');
    playerOriginal.href=f.src;
    const video=playerStage.querySelector('video');
    const start=()=>video.play().catch(()=>video.focus());
    if(!player.open)player.showModal();
    playerClose.focus({preventScroll:true});
    if(play)start();
  }
  playerClose.onclick=closePlayer;
  player.addEventListener('cancel',e=>{e.preventDefault();closePlayer()});
  player.addEventListener('click',e=>{if(e.target===player)closePlayer()});
  function movies(parent,films){
    activeFilm=films;
    parent.innerHTML='<div class="reel-wall">'+
      '<div class="reel-head"><div><div class="mono reel-eyebrow"><i aria-hidden="true"></i> FILM ARCHIVE</div><h3>影像目录</h3></div><span class="mono reel-count">共 '+films.length+' 部成片</span></div>'+
      '<div class="reel-list">'+films.map((f,i)=>`<button class="reel-item" type="button" data-film="${i}" style="--reel-i:${i}" aria-label="播放影片：${f.title}"><span class="reel-index mono">${num(i+1)}</span><span class="reel-thumb"><img src="${f.poster}" alt="" loading="lazy"><i class="reel-play" aria-hidden="true"></i></span><span class="reel-copy"><small class="mono">FILM ${num(i+1)}</small><b>${f.title}</b><small class="reel-meta">${[f.version,f.duration].filter(Boolean).join(' · ')}</small></span><span class="reel-arrow" aria-hidden="true">↗</span></button>`).join('')+'</div>'+
      '<p class="reel-foot mono">MOMENTA / ONBOARDING CONTENT / 2026</p></div>';
    parent.querySelectorAll('[data-film]').forEach(b=>b.onclick=()=>{play(+b.dataset.film,true)});
    return closePlayer;
  }
  function photos(parent,project) {
    const main=parent.querySelector('.cover-print');
    // The lightbox uses the same sequence as the page, including a separately
    // curated cover. Only skip a photo when it actually is that cover.
    const cover=main?.getAttribute('src');
    const photos=project.photos.filter(p=>p.src!==cover);
    if(main)photos.unshift({src:cover,caption:project.caption,kind:project.coverKind});
    if(!photos.length)return;
    const list=photos.map((p,i)=>({...p,kind:p.kind||'照片',title:p.caption||project.title+' · '+num(i+1)}));
    const show=i=>{parent.querySelector('video')?.pause();data=list;enlarge(i)};
    if(main){
      main.alt=project.caption||project.title;
      main.tabIndex=0;main.setAttribute('role','button');
      main.setAttribute('aria-label','放大查看原图');main.classList.add('viewable');
      main.onclick=()=>show(0);
      main.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();show(0)}};
    }
    const group=parent.querySelector('.photo-set');
    const first=main?1:0;
    list.slice(first).forEach((pic,i)=>{
      const btn=document.createElement('button'),image=new Image(),caption=document.createElement('span');
      const mat=document.createElement('span');
      mat.className='photo-mat'+(pic.fit==='contain'?' full-art':'');
      btn.type='button';btn.setAttribute('aria-haspopup','dialog');
      image.src=pic.src;image.alt='';image.loading='lazy';
      mat.append(image);caption.className='photo-caption';caption.dataset.no=num(i+1);
      caption.textContent=pic.title;btn.append(mat,caption);btn.onclick=()=>show(i+first);
      group.append(btn);
    });
  }
  window.exhibit={board,movies,photos,honors};
})();
