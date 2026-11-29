(() => {
  const track = document.querySelector('#entry-track'), hero = track.querySelector('#home');
  const video = hero.querySelector('video'), canvas = hero.querySelector('.entry-film');
  const header = document.querySelector('.header');
  const phone = matchMedia('(pointer:coarse) and (max-width:640px), (pointer:coarse) and (orientation:landscape) and (max-width:1000px) and (max-height:540px)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let stop = () => {};
  function setup() {
    stop(); stop = () => {};
    track.className = phone.matches ? 'phone-entry' : '';
    track.removeAttribute('data-door');
    track.style.removeProperty('--entry-copy');
    if (!phone.matches) {
      video.muted = true; video.src = 'assets/hero-desktop-nov17.mp4';
      const play = () => video.play().catch(() => {});
      play(); window.addEventListener('pageshow', play);
      stop = () => { window.removeEventListener('pageshow', play); video.pause(); video.removeAttribute('src'); video.load(); };
      return;
    }
    const viewport = window.visualViewport;
    const content = hero.querySelector('.hero-content');
    const discover = document.getElementById('discoverProducts');
    let edge;
    function measure() {
      if (viewport && viewport.scale !== 1) return;
      track.style.setProperty('--visible',(viewport ? viewport.height : innerHeight)+'px');
      track.style.setProperty('--pin',header.offsetHeight+'px');
      edge?.resize();
    }
    measure();
    const connection = navigator.connection || {};
    const lite = connection.saveData || /(^|-)2g|3g/.test(connection.effectiveType || '') ||
      (navigator.deviceMemory && navigator.deviceMemory <= 3) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4);
    if(!lite)track.classList.add('retina-entry');
    edge=edgeColours(hero,lite);
    const ctx = canvas.getContext('2d');
    if (!ctx || reduced.matches) {
      window.addEventListener('resize',measure); viewport?.addEventListener('resize',measure);
      stop=()=>{edge.dispose();window.removeEventListener('resize',measure);viewport?.removeEventListener('resize',measure)};
      return;
    }
    track.classList.add('scrolling');
    const width = lite ? 360 : 600, height = lite ? 480 : 800, last = lite ? 60 : 120;
    canvas.width = width; canvas.height = height;
    const sheets = new Map(), bad = new Set();
    let requested = 0, drawn = -1, direction = 1, pending = 0, raf = 0, active = true;
    const detail = lite ? null : detailFilm(hero,canvas,queue,edge.frame);
    function queue() { if (active && !raf) raf = requestAnimationFrame(paint); }
    function fetchSheet(i) {
      if (i < 0 || i > Math.floor(last/6) || sheets.has(i) || bad.has(i) || pending >= 2) return;
      const img = new Image(), item = {img, ready:false}; sheets.set(i,item); pending++;
      img.decoding='async';
      img.onload = () => { item.ready=true; pending--; queue(); };
      img.onerror = () => { bad.add(i); sheets.delete(i); pending--; queue(); };
      img.src='assets/entry/'+(lite?'lite':'full')+'-'+String(i).padStart(2,'0')+'.webp';
    }
    function paint() {
      raf=0;
      const r=track.getBoundingClientRect(), pin=header.offsetHeight;
      if (r.bottom<0 || r.top>innerHeight) return;
      const p=Math.min(1,Math.max(0,(pin-r.top)/Math.max(1,track.offsetHeight-hero.offsetHeight)));
      const target=Math.round(p*last), group=Math.floor(target/6);
      direction=Math.sign(target-requested)||direction; requested=target;
      track.style.setProperty('--entry-copy',String(Math.max(0,1-p*3)));
      content.toggleAttribute('data-faded',p>=1/3);
      track.toggleAttribute('data-door',target===0);
      if(target===0)edge.door();
      // Keep the sharp first still until the gesture actually advances.
      // Once a video frame is ready, don't also stream sprite sheets.
      if ((detail && detail.at(target)) || target===0) return;
      fetchSheet(group); fetchSheet(group+direction); fetchSheet(group+2*direction);
      for (const [key,item] of sheets) if (item.ready && Math.abs(key-group)>2) sheets.delete(key);
      const item=sheets.get(group);
      if (item && item.ready && drawn!==target) {
        const n=target%6;ctx.drawImage(item.img,(n%3)*width,Math.floor(n/3)*height,width,height,0,0,width,height);drawn=target;edge.frame(canvas);
      }
    }
    function size() { measure(); queue(); }
    let ride=0, previousBehavior='';
    const root=document.documentElement, products=document.getElementById('products');
    function cancelRide(){
      if(!ride)return;
      cancelAnimationFrame(ride); ride=0;root.style.scrollBehavior=previousBehavior;
    }
    function enterShop(e){
      if(e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)return;
      e.preventDefault(); cancelRide();
      const from=scrollY;let started;
      previousBehavior=root.style.scrollBehavior; root.style.scrollBehavior='auto';
      function tick(now){
        if(started===undefined)started=now;
        const t=Math.min(1,(now-started)/2100);
        const end=scrollY+products.getBoundingClientRect().top-header.offsetHeight;
        window.scrollTo(0,from+(end-from)*(t*t*(3-2*t)));
        if(t<1)ride=requestAnimationFrame(tick);
        else {cancelRide();products.focus({preventScroll:true});}
      }
      ride=requestAnimationFrame(tick);
    }
    const interrupts=['touchstart','wheel','keydown','pointerdown'];
    interrupts.forEach(name=>window.addEventListener(name,cancelRide,{passive:true}));
    discover.addEventListener('click',enterShop);
    size(); window.addEventListener('scroll',queue,{passive:true}); window.addEventListener('resize',size);viewport?.addEventListener('resize',size);
    stop=()=>{ active=false;detail?.dispose();edge.dispose();cancelRide();cancelAnimationFrame(raf);interrupts.forEach(name=>window.removeEventListener(name,cancelRide));discover.removeEventListener('click',enterShop);window.removeEventListener('scroll',queue);window.removeEventListener('resize',size);viewport?.removeEventListener('resize',size);content.removeAttribute('data-faded');sheets.clear();canvas.width=1; };
  }
  // The full picture sits above this tiny colour wash. Extend edge colours only
  // into the unused space; do not zoom, mirror the shop, or decode a second film.
  function edgeColours(hero,lite){
    const rim=hero.querySelector('.entry-edge'),ctx=rim.getContext('2d');
    const poster=new Image();let latest=null,tall=true;
    function paint(){
      const s=latest || poster, w=s.naturalWidth || s.width,h=s.naturalHeight || s.height;
      if(!ctx || !w || !h)return;
      const W=rim.width,H=rim.height;
      if(tall)ctx.drawImage(s,0,h-2,w,2,0,0,W,H);
      else{
        ctx.drawImage(s,0,0,2,h,0,0,W/2,H);
        ctx.drawImage(s,w-2,0,2,h,W/2,0,W/2,H);
      }
    }
    function resize(){tall=hero.clientWidth*4/3<=hero.clientHeight;paint();}
    poster.onload=()=>{if(!latest)paint();};
    poster.src='assets/entry/'+(lite?'door.webp':'door-retina.webp');
    resize();
    return {resize,frame(s){if(!track.hasAttribute('data-door')){latest=s;paint();}},
      door(){if(latest){latest=null;paint();}},dispose(){poster.onload=null;latest=null;}};
  }
  // Decode one frame at a time into a canvas. No player or gesture-based
  // autoplay is involved. Coalesce rapid swipes to the newest wanted frame.
  function detailFilm(hero,base,wake,onFrame) {
    const layer=document.createElement('canvas');
    const context=layer.getContext('2d',{alpha:false});
    if(!context)return null;
    layer.className='entry-film entry-detail';layer.hidden=true;layer.setAttribute('aria-hidden','true');base.after(layer);
    const dpr=window.devicePixelRatio||1;
    let live=true, media=null, tier='', wanted=0, sent=-1, shown=-1, timer=0, slow=0, since=0;
    function release(){
      clearTimeout(timer);
      if(media){const v=media;media=null;v.onloadeddata=v.onseeked=v.onerror=null;v.removeAttribute('src');v.load();}
      layer.hidden=true;sent=shown=-1;slow=0;
    }
    function fail(){
      const retry=tier==='uhd';release();
      if(live && retry)start('hd');
      wake();
    }
    function draw(){
      if(!media || media.readyState<2 || media.seeking)return;
      clearTimeout(timer);
      // Both encodes contain the full 3:4 frame. UHD's coded 9:16 raster
      // uses non-square pixels; draw to display aspect, never crop the sides.
      const pixelH=Math.min(tier==='uhd'?3840:1728,Math.ceil(Math.max(hero.clientHeight,hero.clientWidth*4/3)*dpr));
      const pixelW=Math.round(pixelH*.75);
      if(layer.width!==pixelW || layer.height!==pixelH){layer.width=pixelW;layer.height=pixelH;}
      try{context.drawImage(media,0,0,pixelW,pixelH);}catch{fail();return;}
      layer.hidden=false;shown=Math.round(media.currentTime*24);onFrame(layer);
      if(sent>=0 && since){slow=performance.now()-since>220 ? slow+1 : 0;since=0;if(slow>=3){fail();return;}}
      if(wanted!==shown)seek();
      wake();
    }
    function seek(){
      if(!media || media.readyState<1 || media.seeking || sent===wanted || shown===wanted)return;
      sent=wanted;since=performance.now();
      try{media.currentTime=(wanted+.1)/24;}catch{fail();return;}
      clearTimeout(timer);timer=setTimeout(fail,3000);
    }
    function start(kind){
      if(!live)return;
      tier=kind;media=document.createElement('video');media.muted=true;media.playsInline=true;media.preload='auto';
      media.onloadeddata=draw;media.onseeked=draw;media.onerror=fail;
      media.src='assets/entry/entry-'+kind+'.mp4';
      timer=setTimeout(fail,9000);media.load();
    }
    async function choose(){
      const caps=navigator.mediaCapabilities;
      if(caps?.decodingInfo && Math.max(hero.clientHeight,hero.clientWidth*4/3)*dpr>=1650){
        try{
          const info=await caps.decodingInfo({type:'file',video:{contentType:'video/mp4; codecs="avc1.640033"',width:2160,height:3840,bitrate:20000000,framerate:24}});
          if(info.supported && info.smooth && info.powerEfficient){start('uhd');return;}
        }catch{}
      }
      start('hd');
    }
    choose();
    return {at(frame){wanted=frame;seek();return !!media && !layer.hidden;},dispose(){live=false;release();layer.remove();}};
  }
  phone.addListener(setup); reduced.addListener(setup); setup();
})();
