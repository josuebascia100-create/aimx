/* AIMX KINETIC — single visibility-aware motion controller. */
(()=>{
 'use strict';
 const reduced=matchMedia('(prefers-reduced-motion: reduce)'), fine=matchMedia('(hover: hover) and (pointer: fine)');
 const root=document.documentElement, $=(s,p=document)=>p.querySelector(s), $$=(s,p=document)=>[...p.querySelectorAll(s)];
 const make=(tag,cls,parent)=>{const e=document.createElement(tag);e.className=cls;e.setAttribute('aria-hidden','true');parent?.append(e);return e;};
 const variable=(el,k,v)=>el.style.setProperty(k,v);
 const hero=$('.hero'), core=$('.instrument-core'), stage=$('.stage'), video=$('#presentationVideo');
 // Move the existing live status tags into a real layout row, never over the app.
 if(stage){const dock=make('div','stage-tag-dock');dock.removeAttribute('aria-hidden');stage.insertBefore(dock,$('.tilt',stage));$$('.floating-tag',stage).forEach(tag=>dock.append(tag));}
 if(hero){const ambient=make('div','kin-ambient kin-loop',hero);[[15,-6],[53,3],[75,30]].forEach(([x,y],i)=>{const a=make('i','',ambient);variable(a,'--x',`${x}%`);variable(a,'--y',`${y}%`);variable(a,'--d',`${-i*4}s`);});}
 if(core){const field=make('div','kin-starfield kin-loop',core);for(let i=0;i<20;i++){const p=make('i','',field);variable(p,'--x',`${(i*37+9)%94}%`);variable(p,'--y',`${(i*59+12)%92}%`);variable(p,'--d',`${-(i%8)*.6}s`);}const radar=make('div','kin-radar',core);make('div','kin-radar-beam kin-loop',radar);for(let i=0;i<3;i++){const p=make('i','kin-radar-wave kin-loop',radar);variable(p,'--d',`${-i*1.5}s`);}[[24,32],[68,24],[75,63],[35,76]].forEach(([x,y],i)=>{const p=make('i','kin-radar-point kin-loop',radar);variable(p,'--x',`${x}%`);variable(p,'--y',`${y}%`);variable(p,'--d',`${-i*.7}s`);});const meter=make('div','kin-instrument-meter kin-loop',$('.hero-instrument'));for(let i=0;i<12;i++)variable(make('i','',meter),'--d',`${-i*.14}s`);}
 const zones=$$('.hero,.hero-inner,.hero-instrument,.stage,.tickers,.stats,.presentation,.video-frame,.features,.bento-card,.lab-grid,.download-box,.owner-card,.footer');
 const visibility=new IntersectionObserver(entries=>entries.forEach(e=>{e.target.classList.toggle('kin-inview',e.isIntersecting);e.target.classList.toggle('motion-visible',e.isIntersecting);if(e.isIntersecting)e.target.classList.add('kin-entered');}),{rootMargin:'45px',threshold:0});
 zones.forEach(el=>{el.classList.add('kin-zone','motion-scope');visibility.observe(el);});
 // Individual sections reveal their typography and details independently.
 $$('.presentation,.features,.download,.owner-section').forEach(section=>{section.classList.add('kin-section');const l=make('div','kin-section-line kin-loop',section);make('i','',l);if(!zones.includes(section)){section.classList.add('kin-zone');visibility.observe(section);}});
 $$('.sec-head h2>span,.sec-head h2>em,.lab-head h2>span,.lab-head h2>em').forEach((el,i)=>{el.classList.add('kin-head-part');variable(el,'--d',`${(i%2)*110}ms`);});
 $$('.bento-card').forEach((el,i)=>{make('div','kin-spot',el);const edge=make('div','kin-edge kin-loop',el);variable(edge,'--d',`${-i*1.1}s`);const spark=make('div','kin-spark kin-loop',el);for(let n=0;n<2;n++){const s=make('i','',spark);variable(s,'--d',`${-i*.7-n*2.5}s`);}});
 [$('.video-frame'),$('.download-box'),$('.owner-card')].filter(Boolean).forEach((el,i)=>{const edge=make('div','kin-edge kin-loop',el);variable(edge,'--d',`${-i*1.7}s`);});
 if($('.footer-word')){const line=make('div','kin-footer-line kin-loop');$('.footer-word').after(line);}
 const top=$('.topbar-inner');if(top)make('div','kin-top-sweep kin-loop',top);
 const nav=$('.navlinks'),links=$$('.navlinks a'),indicator=nav?make('i','kin-nav-indicator',nav):null;
 const progress=make('i','kin-progress-dot',document.body),rail=make('div','kin-rail',document.body);
 const anchors=['top','presentazione','features','preview','download','owner'].map(id=>document.getElementById(id)).filter(Boolean);
 const railDots=anchors.map(()=>make('i','',rail));let navFrame=0;
 function navUpdate(){navFrame=0;const max=document.documentElement.scrollHeight-innerHeight;variable(progress,'--progress-x',`${Math.max(0,Math.min(innerWidth-5,max>0?scrollY/max*(innerWidth-5):0))}px`);let current=0;anchors.forEach((s,i)=>{if(s.getBoundingClientRect().top<=innerHeight*.42)current=i;});railDots.forEach((dot,i)=>dot.classList.toggle('active',i===current));const active=links.find(a=>a.getAttribute('href')==='#'+anchors[current]?.id);if(indicator){indicator.style.opacity=active?'1':'0';if(active){indicator.style.width=`${active.offsetWidth}px`;indicator.style.translate=`${active.offsetLeft}px 0`;}}}
 function queueNav(){if(!navFrame)navFrame=requestAnimationFrame(navUpdate);}
 addEventListener('scroll',queueNav,{passive:true});addEventListener('resize',queueNav,{passive:true});navUpdate();
 // Delegated pointer engine: one RAF, frame-rate independent easing, no layout work when idle.
 const state={el:null,rect:null,x:0,y:0,tx:0,ty:0,cx:0,cy:0,raf:0,last:0};
 function clearPointer(){if(state.el){state.el.classList.remove('kin-hover');state.el.style.removeProperty('translate');}state.el=null;state.rect=null;state.tx=state.ty=state.cx=state.cy=0;cancelAnimationFrame(state.raf);state.raf=0;state.last=0;}
 function pointerLoop(now){state.raf=0;if(!state.el||reduced.matches||document.hidden){clearPointer();return;}const dt=state.last?Math.min(now-state.last,40):16;state.last=now;const a=1-Math.exp(-dt/95);state.cx+=(state.tx-state.cx)*a;state.cy+=(state.ty-state.cy)*a;const e=state.el;if(e.matches('.btn')){e.style.translate=`${state.cx.toFixed(2)}px ${state.cy.toFixed(2)}px`;}else{variable(e,'--light-x',`${state.x}px`);variable(e,'--light-y',`${state.y}px`);}if(Math.abs(state.tx-state.cx)+Math.abs(state.ty-state.cy)>.04)state.raf=requestAnimationFrame(pointerLoop);}
 document.addEventListener('pointermove',e=>{if(reduced.matches||!fine.matches||e.pointerType==='touch')return;const el=e.target.closest('.btn,.bento-card');if(!el){clearPointer();return;}if(el!==state.el){clearPointer();state.el=el;state.rect=el.getBoundingClientRect();el.classList.add('kin-hover');}const r=state.rect;state.x=e.clientX-r.left;state.y=e.clientY-r.top;state.tx=(state.x/r.width-.5)*5;state.ty=(state.y/r.height-.5)*4;if(!state.raf)state.raf=requestAnimationFrame(pointerLoop);},{passive:true});
 document.addEventListener('pointerout',e=>{if(!e.relatedTarget)clearPointer();},{passive:true});addEventListener('scroll',clearPointer,{passive:true});
 const clickAnimations=new WeakMap();
 document.addEventListener('click',e=>{if(reduced.matches)return;const el=e.target.closest('.btn,.ax-tab,.ax-nav,.ax-card,.ax-pill,.keycap,.lib-tile,.color-swatch');if(!el)return;clickAnimations.get(el)?.cancel();const a=el.animate([{scale:'1'},{scale:'.96',offset:.27},{scale:'1'}],{duration:380,easing:'cubic-bezier(.16,1,.3,1)'});clickAnimations.set(el,a);if(el.matches('.btn')&&e.detail){const r=el.getBoundingClientRect(),wave=make('span','kin-ripple',el);variable(wave,'--x',`${e.clientX-r.left}px`);variable(wave,'--y',`${e.clientY-r.top}px`);wave.addEventListener('animationend',()=>wave.remove(),{once:true});setTimeout(()=>wave.remove(),800);}},true);
 $$('.btn > span[aria-hidden],.btn > svg').forEach(el=>el.classList.add('kin-button-icon'));
 if(core){const sweep=make('div','velocity-sweep kin-loop',core);const marks=make('div','velocity-marks',core);for(let n=0;n<4;n++)make('i','',marks);}
 $$('.bento-card,.legacy-download,.stage-tag-dock .floating-tag').forEach(el=>{make('i','velocity-glint',el);});
 if(video){const frame=video.closest('.video-frame'),track=make('div','kin-video-track',frame),bar=make('i','',track);const update=()=>{bar.style.transform=`scaleX(${video.duration>0&&Number.isFinite(video.duration)?video.currentTime/video.duration:0})`;};['timeupdate','durationchange','seeking','ended'].forEach(event=>video.addEventListener(event,update));['play','pause','ended'].forEach(event=>video.addEventListener(event,()=>frame.classList.toggle('kin-playing',!video.paused&&!video.ended)));}
 function syncMotion(){root.classList.toggle('kin-motion-paused',document.hidden||reduced.matches);root.classList.toggle('page-hidden',document.hidden);if(document.hidden||reduced.matches)clearPointer();}
 document.addEventListener('visibilitychange',syncMotion);reduced.addEventListener('change',syncMotion);syncMotion();root.classList.add('kin-ready');
})();
