(() => {
  const num=n=>String(n).padStart(2,'0');
  const overlay=document.querySelector('#zoomed');
  let data=[],pick=0,zoomRequest=0;
  const asset=a=>a.src||'assets/collection/'+a.id+'.webp';
  // Previews and the first scene arrive with the HTML. All network images
  // are upgrades, so a timeout can never clear a frame or a photo.
  const covers=JSON.parse(document.getElementById('gallery-covers').textContent);
  const previews=JSON.parse(document.getElementById('photo-previews').textContent);
  const backupBase={
    'dzha0118-ai.github.io':'https://dzha0118-dezhi-pixel-gallery.static.hf.space/',
    'dzha0118-dezhi-pixel-gallery.static.hf.space':'https://dzha0118-ai.github.io/dezhi-pixel-gallery/'
  }[location.hostname];
  const smallPhoto=src=>src.replace(/^(\.\/)?assets\/(collection|practice|honors)\/(.+)\.webp$/, 'assets/fast/$2/$3.jpg?v=2');
  const embedded=src=>covers[src]?.preview||previews[src];
  const pending=new Map(), loaded=new Map();
  function readImage(url,priority,timeout){
    return new Promise((resolve,reject)=>{
      const image=new Image();
      image.fetchPriority=priority;
      const fail=()=>{
        clearTimeout(timer);
        image.onload=image.onerror=null;
        image.removeAttribute('src');
        reject();
      };
      const timer=setTimeout(fail,timeout);
      image.onerror=fail;
      image.onload=async()=>{
        try { await image.decode?.() } catch { /* naturalWidth still confirms a usable image. */ }
        if(!image.naturalWidth){fail();return}
        clearTimeout(timer);
        image.onload=image.onerror=null;
        resolve(image);
      };
      image.src=url;
    });
  }
  function requestImage(src,priority='auto'){
    if(loaded.has(src))return Promise.resolve(loaded.get(src));
    if(pending.has(src))return pending.get(src);
    const job=(async()=>{
      if(!navigator.onLine&&location.protocol!=='file:')return null;
      const paths=[src];
      if(backupBase&&/^(\.\/)?assets\//.test(src))paths.push(new URL(src,backupBase).href);
      if(priority!=='low'||paths.length===1)paths.push(src);
      for(const path of paths){
        try{
          const img=await readImage(path,priority,priority==='high'?12000:6500);
          // Hold only display-size files. Full prints are released by the lightbox.
          if(/^assets\/(gallery|fast)\//.test(src))loaded.set(src,img);
          return img;
        }catch{}
      }
      return null;
    })().finally(()=>pending.delete(src));
    pending.set(src,job);
    return job;
  }
  function preview(img,src){
    img.decoding='async';
    const fallback=embedded(src);
    img.onerror=()=>{
      img.onerror=null;
      if(fallback)img.src=fallback;
    };
    img.src=fallback||src;
  }
  function upgrade(img,src){
    requestImage(src).then(image=>{
      if(!img.isConnected)return;
      if(image){delete img.dataset.pendingUpgrade;img.src=image.src}
      else img.dataset.pendingUpgrade=src;
    });
  }
  function thumbnail(img,src){
    preview(img,src);
    upgrade(img,smallPhoto(src));
  }
  function cover(img,src){
    preview(img,src);
    upgrade(img,covers[src]?.file||src);
  }
  // Keep bandwidth available for the active project and pause prefetch while
  // video is open. A direct visit to a project never waits behind this queue.
  const warmList=[...Object.values(covers).map(entry=>entry.file),...Object.keys(previews).map(smallPhoto)];
  let warming=0, paused=false;
  function warm(){
    if(paused||document.hidden||document.querySelector('dialog[open]'))return;
    const slow=navigator.connection?.saveData||/2g|3g/.test(navigator.connection?.effectiveType);
    const limit=slow?1:2;
    while(warming<limit&&warmList.length){
      if(slow&&!warmList[0].startsWith('assets/gallery/'))return;
      const src=warmList.shift();
      if(loaded.has(src)||pending.has(src))continue;
      warming++;
      requestImage(src,'low').then(image=>{if(!image)paused=true}).finally(()=>{warming--;warm()});
    }
  }
  window.addEventListener('online',()=>{
    paused=false;
    document.querySelectorAll('img[data-pending-upgrade]').forEach(img=>upgrade(img,img.dataset.pendingUpgrade));
    if(overlay.open)enlarge(pick);
    warm();
  });
  window.addEventListener('load',warm,{once:true});
  document.addEventListener('visibilitychange',warm);
  document.addEventListener('close',warm,true);
  function enlarge(i) {
    pick=(i+data.length)%data.length;
    const item=data[pick],img=overlay.querySelector('img');
    overlay.querySelectorAll('.lightbox-controls button').forEach(b=>b.hidden=data.length===1);
    const src=asset(item), ticket=++zoomRequest;
    const previewURL=loaded.get(smallPhoto(src))?.src||loaded.get(covers[src]?.file)?.src||item.preview||embedded(src);
    img.alt=item.title;
    img.onerror=()=>{img.onerror=null;if(embedded(src))img.src=embedded(src)};
    img.src=previewURL||src;
    requestImage(src,'high').then(hd=>{
      if(hd&&overlay.open&&ticket===zoomRequest)img.src=hd.src;
    });
    overlay.querySelector('#zoom-title').textContent=item.kind+' / '+item.title;
    overlay.querySelector('#zoom-count').textContent=num(pick+1)+' / '+data.length;
    if(!overlay.open)overlay.showModal();
    const close=document.querySelector('#zoom-close');close.focus({preventScroll:true});
  }
  document.querySelector('#zoom-close').onclick=()=>overlay.close();
  overlay.addEventListener('close',()=>{zoomRequest++;overlay.querySelector('img').removeAttribute('src')});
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
      thumbnail(image,asset(item));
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
      const image=new Image();thumbnail(image,item.src);image.alt=item.title;image.draggable=false;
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
  const quality=player.querySelector('#player-quality'), status=player.querySelector('#player-status');
  const retry=player.querySelector('#player-retry');
  let release=null;
  function closePlayer(){
    release?.();release=null;
    if(player.open)player.close();
  }
  function play(f){
    release?.();
    playerTitle.textContent=f.title;
    playerMeta.textContent=[f.version,f.duration].filter(Boolean).join(' · ');
    playerOriginal.href=f.src;
    const compact=matchMedia('(pointer:coarse), (max-width:900px)').matches ||
      navigator.connection?.saveData || /2g|3g/.test(navigator.connection?.effectiveType);
    quality.hidden=!(f.mobile&&f.hd);
    quality.querySelector('[value=standard]').hidden=!f.standard;
    let video, timer, position=0, manual=false, preparedURL, switching;
    function cancelSwitch(){
      switching?.abort();switching=null;
    }
    function dispose(){
      clearTimeout(timer);
      if(!video)return;
      const old=video;
      video=null;
      if(old.readyState>=1||old.currentTime>0)position=old.currentTime;
      old.pause();old.removeAttribute('src');old.load();old.remove();
      if(preparedURL){URL.revokeObjectURL(preparedURL);preparedURL=null}
    }
    function load(level, resume=true, attempt=0, file=null){
      cancelSwitch();dispose();
      quality.value=level;
      status.textContent='加载中…';
      retry.hidden=true;
      const v=video=document.createElement('video');
      v.dataset.level=level;
      v.controls=true;v.playsInline=true;v.preload='auto';v.poster=loaded.get(covers[f.poster]?.file)?.src||embedded(f.poster)||f.poster;
      v.setAttribute('aria-label',f.title);
      function failed(timeout=false){
        if(video!==v)return;
        clearTimeout(timer);
        const other=level==='mobile'?(f.standard?'standard':'hd'):'mobile';
        // An unresponsive host may block both encodes. Try the other public
        // copy once, keeping the playhead and preferring the lighter stream.
        const shouldPlay=v.error?resume:!v.paused;
        if(!attempt&&backupBase&&f.mobile&&level!=='src')return load(manual?level:'mobile',shouldPlay,1);
        if(attempt===1&&f.mobile)return load('mobile',shouldPlay,2);
        if(attempt<3&&f[other]&&(!timeout||level==='hd'))return load(other,shouldPlay,3);
        waitingSince=null;
        status.textContent=timeout?'正在缓冲':'加载失败';
        retry.hidden=false;
      }
      // The metadata request and the seek to the saved position are
      // independent downloads. Only switch hosts when progress stops.
      let waitingSince=null, bufferedEnd=-1;
      function arm(){
        clearTimeout(timer);
        timer=setTimeout(()=>failed(true),Math.min(8500,Math.max(0,30000-(performance.now()-waitingSince))));
      }
      function waiting(){
        if(video!==v)return;
        waitingSince=performance.now();bufferedEnd=-1;
        status.textContent='缓冲中…';
        arm();
      }
      function ready(){
        if(video!==v)return;
        waitingSince=null;
        clearTimeout(timer);if(!switching)status.textContent='';retry.hidden=true;
      }
      v.onprogress=()=>{
        if(video!==v||waitingSince===null||!v.buffered.length)return;
        const end=v.buffered.end(v.buffered.length-1);
        if(end>bufferedEnd){bufferedEnd=end;arm()}
      };
      v.onloadedmetadata=()=>{
        if(video!==v)return;
        waiting();
        if(position>0)v.currentTime=Math.min(position,v.duration);
      };
      v.onseeking=v.onwaiting=waiting;
      v.onseeked=()=>{if(v.readyState>=3)ready()};
      v.oncanplay=v.onplaying=ready;
      v.onerror=()=>failed();
      playerStage.append(v);
      if(file)preparedURL=URL.createObjectURL(file);
      v.src=preparedURL||(attempt===1?new URL(f[level],backupBase).href:f[level]);
      waiting();
      if(resume)v.play().catch(e=>{
        if(video===v&&e.name==='NotAllowedError'){ready();status.textContent='轻触播放'}
      });
    }
    // A manual quality change should never discard working playback while a
    // second range request is stalled. Only one decoder runs. The selected
    // short encode (at most 7.61 MB) is released on the next change or close.
    async function changeQuality(){
      cancelSwitch();manual=true;
      const level=quality.value, current=video;
      if(current.error||current.readyState<2||location.protocol==='file:'||!window.AbortController){
        load(level,!current.paused||!!current.error);return;
      }
      if(level===current.dataset.level){status.textContent='';return}
      const qualityName=quality.selectedOptions[0].textContent;
      status.textContent='正在准备'+qualityName+'…';
      const paths=[f[level]];
      if(backupBase)paths.push(new URL(f[level],backupBase).href);
      for(const src of paths){
        const task=switching=new AbortController();
        const deadline=setTimeout(()=>task.abort(),level==='hd'?60000:35000);
        try{
          const response=await fetch(src,{signal:task.signal,priority:'low'});
          if(!response.ok||!response.headers.get('Content-Type')?.includes('video/mp4'))continue;
          const file=await response.blob();
          if(switching!==task||current!==video)return;
          if(!file.size)continue;
          switching=null;
          load(level,!current.paused,0,file);
          return;
        }catch{
          if(switching!==task||current!==video)return;
        }finally{clearTimeout(deadline)}
      }
      switching=null;quality.value=current.dataset.level;
      status.textContent='未能切换，保留当前画质';
    }
    function reconnect(){
      if(video&&(video.error||video.readyState<3))load(quality.value||'src',!!video.error||!video.paused);
    }
    window.addEventListener('online',reconnect);
    release=()=>{window.removeEventListener('online',reconnect);cancelSwitch();dispose();quality.onchange=retry.onclick=null};
    quality.onchange=changeQuality;
    retry.onclick=()=>load(quality.value||'src');
    if(!player.open)player.showModal();
    playerClose.focus({preventScroll:true});
    load(compact&&f.mobile?'mobile':f.hd?'hd':f.mobile?'mobile':'src');
  }
  playerClose.onclick=closePlayer;
  player.addEventListener('cancel',e=>{e.preventDefault();closePlayer()});
  player.addEventListener('click',e=>{if(e.target===player)closePlayer()});
  function movies(parent,films){
    parent.innerHTML='<div class="reel-wall">'+
      '<div class="reel-head"><div><div class="mono reel-eyebrow"><i aria-hidden="true"></i> FILM ARCHIVE</div><h3>影像目录</h3></div><span class="mono reel-count">共 '+films.length+' 部成片</span></div>'+
      '<div class="reel-list">'+films.map((f,i)=>`<button class="reel-item" type="button" data-film="${i}" style="--reel-i:${i}" aria-label="播放影片：${f.title}"><span class="reel-index mono">${num(i+1)}</span><span class="reel-thumb"><img alt=""><i class="reel-play" aria-hidden="true"></i></span><span class="reel-copy"><small class="mono">FILM ${num(i+1)}</small><b>${f.title}</b><small class="reel-meta">${[f.version,f.duration].filter(Boolean).join(' · ')}</small></span><span class="reel-arrow" aria-hidden="true">↗</span></button>`).join('')+'</div>'+
      '<p class="reel-foot mono">MOMENTA / ONBOARDING CONTENT / 2026</p></div>';
    parent.querySelectorAll('[data-film]').forEach(b=>{
      const film=films[+b.dataset.film];
      cover(b.querySelector('img'),film.poster);
      b.onclick=()=>play(film);
    });
    return closePlayer;
  }
  function photos(parent,project) {
    const main=parent.querySelector('.cover-print');
    // The lightbox uses the same sequence as the page, including a separately
    // curated cover. Only skip a photo when it actually is that cover.
    const cover=main?.dataset.original||main?.getAttribute('src');
    const photos=project.photos.filter(p=>p.src!==cover);
    if(main)photos.unshift({src:cover,preview:main.src,caption:project.caption,kind:project.coverKind});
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
    if(list.length<=first)return;
    const photoObserver=new IntersectionObserver(entries=>{
      for(const {target,isIntersecting} of entries)if(isIntersecting){
        photoObserver.unobserve(target);
        upgrade(target.querySelector('img'),smallPhoto(target.dataset.photo));
      }
    },{root:parent.closest('dialog'),rootMargin:'240px'});
    list.slice(first).forEach((pic,i)=>{
      const btn=document.createElement('button'),image=new Image(),caption=document.createElement('span');
      const mat=document.createElement('span');
      mat.className='photo-mat'+(pic.fit==='contain'?' full-art':'');
      btn.type='button';btn.setAttribute('aria-haspopup','dialog');
      btn.dataset.photo=pic.src;image.alt='';preview(image,pic.src);
      mat.append(image);caption.className='photo-caption';caption.dataset.no=num(i+1);
      caption.textContent=pic.title;btn.append(mat,caption);btn.onclick=()=>show(i+first);
      group.append(btn);
      photoObserver.observe(btn);
    });
    return ()=>photoObserver.disconnect();
  }
  window.exhibit={board,movies,photos,honors,thumbnail,cover,preview,covers,requestImage};
})();
