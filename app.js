import {authors} from './authors.js?v=heads-1';
import {collection,stamp} from './collection.js?v=howl-quote-2';
const app=document.querySelector('#app'),locationLabel=document.querySelector('#location'),announce=document.querySelector('#announcement');
const names=['Junji Ito','Hayao Miyazaki'];
const asset=a=>a.background||`assets/${a.hash}.webp`;
const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const states=collection.map(()=>[{x:0,y:0},{x:0,y:0}]);
const collagePositions=[];
let pairIndex=0,screen='intro',cleanup=[],topLayer=5;
function clear(){document.body.classList.remove('viewing-pair','viewing-end','viewing-intro');cleanup.forEach(fn=>fn());cleanup=[];app.replaceChildren();}
function announceText(t){announce.textContent=t;}
function imageTag(a,x,y){return `<image href="${asset(a)}" x="${x}" y="${y}" width="${a.rect.width}" height="${a.rect.height}" preserveAspectRatio="none"/>`;}
function shape(a){return a.path||stamp;}
function fragmentMarkup(a,id){if(a.cutout)return `<image href="${a.cutout}" x="0" y="0" width="${a.hole.width}" height="${a.hole.height}" preserveAspectRatio="none"/>`;return `<defs><clipPath id="${id}"><path d="${shape(a)}"/></clipPath></defs><g clip-path="url(#${id})">${imageTag(a,a.rect.x-a.hole.x,a.rect.y-a.hole.y)}</g>`;}
function originalMarkup(a,id){
 const h=a.hole,q=a.quoteRect||{x:h.x+14,y:h.y+14,width:h.width-28,height:h.height-28};
 const quote=a.bakedQuote?'':`<foreignObject x="${q.x}" y="${q.y}" width="${q.width}" height="${q.height}"><div xmlns="http://www.w3.org/1999/xhtml" class="quote-box">${escape(a.quote)}</div></foreignObject>`;
 const image=a.background?imageTag(a,a.rect.x,a.rect.y):`<defs><mask id="hole-${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="528" height="340"><rect width="528" height="340" fill="white"/><path d="${shape(a)}" transform="translate(${h.x} ${h.y})" fill="black"/></mask></defs><g mask="url(#hole-${id})">${imageTag(a,a.rect.x,a.rect.y)}</g>`;
 return `<svg class="artwork" viewBox="${a.rect.x} ${a.rect.y} ${a.rect.width} ${a.rect.height}" aria-label="${escape(a.title)} by ${names[id.endsWith('-0')?0:1]}${a.bakedQuote?'. '+escape(a.quote):''}" role="img">${quote}${image}</svg>`;
}
function intro(){clear();screen='intro';document.body.classList.add('viewing-intro');app.innerHTML=`<section class="intro minimal-intro"><h1>Out of Character</h1><div class="portraits">${authors.map((a,i)=>{const [x,y,r,b]=a.box;return `<figure class="portrait head-portrait"><div class="author-scene" style="aspect-ratio:${a.width}/${a.height}"><img src="${a.background}" alt="Portrait of ${a.name}" width="${a.width}" height="${a.height}"><svg class="author-head piece" data-author="${i}" viewBox="0 0 ${r-x} ${b-y}" style="left:${x/a.width*100}%;top:${y/a.height*100}%;width:${(r-x)/a.width*100}%;height:${(b-y)/a.height*100}%" role="button" tabindex="0" aria-label="Move ${a.name}’s head to reveal their name. Drag or use arrow keys; Escape returns it."><image href="${a.head}" width="${r-x}" height="${b-y}"/><path class="hit" d="${a.path}" fill="transparent"/><path class="boundary" d="${a.path}"/></svg></div></figure>`;}).join('')}</div><footer class="intro-bottom"><p>Pull away a head to reveal the name.</p><button class="button primary" id="begin">Enter →</button></footer></section>`;
 document.querySelectorAll('.author-head').forEach(el=>{let x=0,y=0,drag=null;const draw=()=>{el.style.transform=`translate(${x}px,${y}px)`;el.classList.toggle('detached',Math.hypot(x,y)>5);};el.addEventListener('pointerdown',e=>{if(e.button!==0)return;e.preventDefault();el.focus({preventScroll:true});el.style.zIndex=String(++topLayer);drag={id:e.pointerId,x:e.clientX,y:e.clientY,ox:x,oy:y};el.setPointerCapture(e.pointerId);});el.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;x=drag.ox+e.clientX-drag.x;y=drag.oy+e.clientY-drag.y;draw();});const release=()=>{drag=null;if(Math.hypot(x,y)<15){x=y=0;draw();}};el.addEventListener('pointerup',release);el.addEventListener('pointercancel',release);el.addEventListener('lostpointercapture',release);el.addEventListener('keydown',e=>{if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Escape','Enter',' '].includes(e.key))return;e.preventDefault();const step=e.shiftKey?30:12;if(e.key==='Escape')x=y=0;else if(e.key==='Enter'||e.key===' ')y+=el.getBoundingClientRect().height;else{x+=e.key==='ArrowRight'?step:e.key==='ArrowLeft'?-step:0;y+=e.key==='ArrowDown'?step:e.key==='ArrowUp'?-step:0;}el.style.zIndex=String(++topLayer);draw();});});
 document.querySelector('#begin').onclick=()=>showPair(0);collection[0].forEach(a=>{const im=new Image();im.src=asset(a);});}

function showPair(index){clear();document.body.classList.add('viewing-pair');screen='pair';pairIndex=index;locationLabel.textContent=`${String(index+1).padStart(2,'0')} / ${String(collection.length).padStart(2,'0')}`;
 app.innerHTML=`<section class="experience"><div class="pair"></div><footer class="experience-footer"><p class="hint sr-only" id="hint">Hold an outlined piece and pull it away.</p><div class="footer-controls"><button class="button" id="previous">${index===0?'Introduction':'Previous pair'}</button><button class="button primary" id="next" disabled>${index===collection.length-1?'Finish':'Next pair'}</button></div></footer></section>`;
 document.querySelector('.pair').classList.add([0,2,4].includes(index)?'stacked':index===1?'side-bottom':'side-top');
 collection[index].forEach((a,side)=>createWorld(a,side,index));
 document.querySelector('#previous').onclick=()=>index===0?intro():showPair(index-1);
 document.querySelector('#next').onclick=()=>index===collection.length-1?ending():showPair(index+1);
 updateProgress();window.scrollTo({top:0,behavior:'instant'});
 if(index+1<collection.length)collection[index+1].forEach(a=>{const im=new Image();im.src=asset(a);});
}
function placeCaptions(){
 const pair=document.querySelector('.pair');if(!pair)return;
 const area=pair.getBoundingClientRect(),images=[...pair.querySelectorAll('.scene')].map(e=>{const b=e.getBoundingClientRect();return {x:b.left-area.left,y:b.top-area.top,w:b.width,h:b.height};});
 const gap=16,pad=12;
 const overlaps=(a,b)=>a.x<b.x+b.w+4&&a.x+a.w>b.x-4&&a.y<b.y+b.h+4&&a.y+a.h>b.y-4;
 const placed=[...document.querySelectorAll('.footer-controls button')].map(e=>{const b=e.getBoundingClientRect();return {x:b.left-area.left,y:b.top-area.top,w:b.width,h:b.height};});
 pair.querySelectorAll('.image-meta').forEach(el=>{
  const side=Number(el.dataset.side),b=images[side];if(!b)return;
  el.style.visibility='hidden';const w=el.offsetWidth,h=el.offsetHeight;
  const leftTop={x:b.x-gap-w,y:b.y+pad},rightBottom={x:b.x+b.w+gap,y:b.y+b.h-pad-h},rightTop={x:b.x+b.w+gap,y:b.y+pad},above={x:b.x+b.w-w-pad,y:b.y-gap-h},below={x:b.x+b.w-w-pad,y:b.y+b.h+gap};
  const stacked=pair.classList.contains('stacked')||area.width<700;
  const candidates=stacked?(side===0?[leftTop,rightTop,above,below]:[rightBottom,leftTop,below,above]):pair.classList.contains('side-bottom')?(side===0?[rightTop,above,below]:[above,below,rightBottom]):(side===0?[rightBottom,rightTop,below]:[below,above,rightBottom]);
  const candidate=candidates.find(p=>p.x>=pad&&p.y>=8&&p.x+w<=area.width-pad&&p.y+h<=area.height-8&&!images.some(im=>overlaps({...p,w,h},im))&&!placed.some(im=>overlaps({...p,w,h},im)));
  if(candidate){el.style.left=candidate.x+'px';el.style.top=candidate.y+'px';el.style.visibility='visible';placed.push({...candidate,w,h});}
 });
}
function createWorld(a,side,index){const h=a.hole,path=shape(a),id=`${index}-${side}`;const world=document.createElement('section');world.className='world';world.innerHTML=`<div class="scene"><p class="image-meta">${escape(a.title)} (${a.year})</p>${originalMarkup(a,id)}<svg class="piece${a.cutout?' custom':''}" viewBox="0 0 ${h.width} ${h.height}" style="left:${(h.x-a.rect.x)/a.rect.width*100}%;top:${(h.y-a.rect.y)/a.rect.height*100}%;width:${h.width/a.rect.width*100}%;height:${h.height/a.rect.height*100}%" tabindex="0" role="button" aria-label="Drag the fragment from ${escape(a.title)}. Use arrow keys to move it, Enter to lift, or Escape to put back.">${fragmentMarkup(a,`clip-${id}`)}<path class="hit" d="${path}" fill="transparent"/><path class="boundary" d="${path}"/></svg></div>`;
 document.querySelector('.pair').append(world);const caption=world.querySelector('.image-meta');caption.dataset.side=side;document.querySelector('.pair').append(caption);const scene=world.querySelector('.scene'),piece=world.querySelector('.piece'),position=states[index][side];let drag=null;let scale=scene.getBoundingClientRect().width/a.rect.width;
 const distance=()=>Math.hypot(position.x,position.y);
 const draw=()=>{piece.style.transform=`translate3d(${position.x*scale}px,${position.y*scale}px,0)`;piece.classList.toggle('detached',distance()>8);};
 const reset=()=>{drag=null;piece.classList.remove('dragging');piece.classList.add('returning');position.x=position.y=0;draw();updateProgress();announceText(`${names[side]}’s fragment is back in place.`);};
 const fit=()=>{const area=document.querySelector('.pair').getBoundingClientRect();const ratios=collection[index].map(a=>a.rect.width/a.rect.height);let width,height;if([0,2,4].includes(index)||area.width<700){width=Math.min(area.width,area.height/(1/ratios[0]+1/ratios[1]));height=width/ratios[side];}else{const leftWidth=Math.min(area.height*ratios[0],area.width*.6);width=side===0?leftWidth:area.width-leftWidth;height=Math.min(area.height,width/ratios[side]);width=height*ratios[side];document.querySelector('.pair').style.gridTemplateColumns=leftWidth+'px 1fr';}scene.style.width=width+'px';scene.style.height=height+'px';placeCaptions();};fit();
 const resize=new ResizeObserver(()=>{fit();scale=scene.getBoundingClientRect().width/a.rect.width;draw();});resize.observe(document.querySelector('.pair'));cleanup.push(()=>resize.disconnect());
 piece.addEventListener('pointerdown',event=>{if(event.button!==0||drag)return;event.preventDefault();piece.classList.remove('returning');piece.style.zIndex=String(++topLayer);const b=scene.getBoundingClientRect();drag={id:event.pointerId,cx:event.clientX,cy:event.clientY,x:position.x,y:position.y,baseX:b.left+(h.x-a.rect.x)*scale,baseY:b.top+(h.y-a.rect.y)*scale};piece.setPointerCapture(event.pointerId);piece.classList.add('dragging');piece.focus({preventScroll:true});});
 piece.addEventListener('pointermove',event=>{if(!drag||drag.id!==event.pointerId)return;event.preventDefault();let x=drag.x+(event.clientX-drag.cx)/scale,y=drag.y+(event.clientY-drag.cy)/scale;const size=h.width*scale;x=Math.max((24-size-drag.baseX)/scale,Math.min((innerWidth-24-drag.baseX)/scale,x));y=Math.max((24-h.height*scale-drag.baseY)/scale,Math.min((innerHeight-24-drag.baseY)/scale,y));position.x=x;position.y=y;draw();updateProgress();});
 const release=event=>{if(!drag||drag.id!==event.pointerId)return;drag=null;piece.classList.remove('dragging');if(piece.hasPointerCapture(event.pointerId))piece.releasePointerCapture(event.pointerId);if(distance()<35){reset();return;}draw();updateProgress();announceText(`${names[side]}’s fragment moved. ${a.quote}`);};
 piece.addEventListener('pointerup',release);piece.addEventListener('pointercancel',event=>{if(drag)release(event);});piece.addEventListener('lostpointercapture',()=>{drag=null;piece.classList.remove('dragging');});piece.addEventListener('dblclick',reset);
 piece.addEventListener('keydown',event=>{const step=event.shiftKey?30:12;let handled=true;piece.classList.remove('returning');switch(event.key){case 'ArrowLeft':position.x-=step;break;case 'ArrowRight':position.x+=step;break;case 'ArrowUp':position.y-=step;break;case 'ArrowDown':position.y+=step;break;case 'Enter':case ' ':position.y=distance()>60?0:a.rect.height-(h.y-a.rect.y)+15;position.x=0;break;case 'Escape':event.preventDefault();reset();return;default:handled=false;}if(handled){event.preventDefault();event.stopPropagation();piece.style.zIndex=String(++topLayer);draw();updateProgress();}});draw();}
function updateProgress(){if(screen!=='pair')return;const removed=states[pairIndex].filter(p=>Math.hypot(p.x,p.y)>110).length;document.querySelector('#next').disabled=removed!==2;document.querySelector('#hint').textContent=removed===2?'Two imagined worlds. Two everyday outlooks.':removed===1?'Pull away the other fragment to continue.':'Hold an outlined piece and pull it away.';}
function ending(){
 clear();screen='end';document.body.classList.add('viewing-end');
 const pieces=[...collection.flat(),...authors.map(a=>({title:a.name,cutout:a.head,path:a.path,hole:{width:a.box[2]-a.box[0],height:a.box[3]-a.box[1]},authorHead:true}))];
 app.innerHTML=`<section class="collection-canvas" aria-label="Arrange your collected fragments"><div class="collage-board"></div><footer class="collage-footer"><button class="button" id="last">Previous pair</button><p>Arrange what you’ve collected.</p></footer></section>`;
 const board=document.querySelector('.collage-board');
 pieces.forEach((a,i)=>{
  const el=document.createElementNS('http://www.w3.org/2000/svg','svg');
  el.classList.add('collage-piece');el.setAttribute('viewBox',`0 0 ${a.hole.width} ${a.hole.height}`);el.setAttribute('tabindex','0');el.setAttribute('role','button');el.setAttribute('aria-label',a.authorHead?`Move ${a.title}’s head. Drag or use arrow keys.`:`Move collected fragment ${i+1} from ${a.title} by ${names[i%2]}. Drag or use arrow keys.`);
  el.innerHTML=fragmentMarkup(a,`collage-${i}`)+`<path class="collage-hit" d="${shape(a)}" fill="transparent"/>`;
  board.append(el);
  const columns=board.clientWidth<700?3:6,rows=Math.ceil(pieces.length/columns);
  const pos=collagePositions[i]||(collagePositions[i]={x:(i%columns+.5)/columns,y:(Math.floor(i/columns)+.5)/rows});
  let w=0,h=0,drag=null;
  const draw=()=>{const b=board.getBoundingClientRect();w=Math.min(b.width/columns*.85,b.height/rows*.78);h=w*a.hole.height/a.hole.width;if(h>b.height/rows*.85){h=b.height/rows*.85;w=h*a.hole.width/a.hole.height;}el.style.width=w+'px';el.style.height=h+'px';el.style.left=Math.max(0,Math.min(b.width-w,pos.x*b.width-w/2))+'px';el.style.top=Math.max(0,Math.min(b.height-h,pos.y*b.height-h/2))+'px';};
  const raise=()=>el.style.zIndex=String(++topLayer);
  el.addEventListener('pointerdown',e=>{if(e.button!==0)return;e.preventDefault();raise();el.focus({preventScroll:true});drag={id:e.pointerId,x:e.clientX,y:e.clientY,px:pos.x,py:pos.y};el.setPointerCapture(e.pointerId);el.classList.add('dragging');});
  el.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;const b=board.getBoundingClientRect();pos.x=Math.max(w/2/b.width,Math.min(1-w/2/b.width,drag.px+(e.clientX-drag.x)/b.width));pos.y=Math.max(h/2/b.height,Math.min(1-h/2/b.height,drag.py+(e.clientY-drag.y)/b.height));draw();});
  const release=e=>{if(!drag||drag.id!==e.pointerId)return;drag=null;el.classList.remove('dragging');if(el.hasPointerCapture(e.pointerId))el.releasePointerCapture(e.pointerId);};
  el.addEventListener('pointerup',release);el.addEventListener('pointercancel',release);el.addEventListener('lostpointercapture',()=>{drag=null;el.classList.remove('dragging');});
  el.addEventListener('keydown',e=>{const b=board.getBoundingClientRect(),step=e.shiftKey?30:10;if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;e.preventDefault();raise();pos.x=Math.max(w/2/b.width,Math.min(1-w/2/b.width,pos.x+(e.key==='ArrowRight'?step:e.key==='ArrowLeft'?-step:0)/b.width));pos.y=Math.max(h/2/b.height,Math.min(1-h/2/b.height,pos.y+(e.key==='ArrowDown'?step:e.key==='ArrowUp'?-step:0)/b.height));draw();});
  const resize=new ResizeObserver(draw);resize.observe(board);cleanup.push(()=>resize.disconnect());draw();
 });
 document.querySelector('#last').onclick=()=>showPair(collection.length-1);window.scrollTo({top:0,behavior:'instant'});
}

intro();
