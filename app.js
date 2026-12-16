const $=s=>document.querySelector(s),cats=[...new Set(works.map(x=>x.cat))],colors=['#e6cc96','#a5c9bf','#abc3ed','#ed9578','#dcb3c4','#e8c16b','#a8c4a6','#9cbeca','#bdb0d8']
let page=-1,deck=false,filter='',opened=false,z=1,dx=0,dy=0
const active=()=>works[page],pool=()=>works.filter(x=>!filter||x.sub===filter),wrap=(i,n)=>(i%n+n)%n
function home(){deck=false;filter='';page=-1;render()}
function jump(id){deck=false;filter='';page=works.findIndex(x=>x.id===id);render()}
function group(i){if(['Vibe Coding','校园设计项目','摄影','视频剪辑'].includes(cats[i]))deck=false;filter='';page=works.findIndex(x=>x.cat===cats[i]);render()}
function toggle(){if(page<0)page=0;deck=!deck;render()}
function choose(s){filter=s;if(s)page=works.findIndex(x=>x.sub===s);render()}
function step(n){
 if(opened)return detailMove(n)
 const list=pool()
 if(deck||filter)page=works.indexOf(list[wrap(list.indexOf(active())+n,list.length)])
 else page=Math.max(-2,Math.min(works.length-1,page+n))
 render(n)
}
function media(x){return x.video?'<video controls playsinline preload="none" '+(x.cat==='动画'?'loop ':'')+'poster="media/'+x.id+'.webp" src="media/'+x.id+'.mp4"></video>':'<img draggable="false" src="media/'+x.id+'.webp" alt="'+x.title+'">'}
function render(dir=1){
 const x=active(),list=pool(),idx=list.indexOf(x),n=list.length
 tabs.innerHTML=['简历','Vibe Coding','校园','音乐','活动','餐饮','摄影','视频','动画'].map((a,i)=>'<button title="'+(cats[i-1]||a)+'" style="--tab:'+colors[i]+'" class="'+((i?x?.cat===cats[i-1]:!x)?'on':'')+'" onclick="'+(i?'group('+(i-1)+')':'home()')+'">'+a+'</button>').join('')
 mode.textContent=deck?'▤　翻书模式':'▥　选片模式'
 prev.disabled=page===-2;next.disabled=!deck&&!filter&&page===works.length-1
 counter.textContent=page===-2?'封面':page===-1?'个人简历':(idx+1)+' / '+n
 cover.hidden=page!==-2;pages.hidden=page===-2
 if(!x){pages.innerHTML=resume.innerHTML;return}
 const types=[...new Set(works.filter(a=>a.cat===x.cat).map(a=>a.sub))]
 const menu='<select aria-label="二级分类" onchange="choose(this.value)"><option value="">全部作品</option>'+types.map(t=>'<option '+(t===filter?'selected':'')+'>'+t+'</option>').join('')+'</select>'
 if(deck){
 if(!$('#deck'))pages.innerHTML='<div id="deck"><h2></h2><div id="options"></div><div id="cards"></div><button class="caption" onclick="view()"></button></div>'
 $('#deck h2').textContent=x.cat+' · '+x.sub
 $('#options').innerHTML=menu
 $('.caption').textContent=x.title+'　↗'
 const keep=new Set()
 for(let d=-Math.min(4,Math.floor((n-1)/2));d<=Math.min(4,Math.floor(n/2));d++){
 const w=list[wrap(idx+d,n)];keep.add(w.id)
 let b=$('#card'+w.id)
 if(!b){b=document.createElement('button');b.id='card'+w.id;b.innerHTML='<img draggable="false" src="media/'+w.id+'s.webp" alt="'+w.title+'">';$('#cards').append(b)}
 b.className='card'+(d?'':' focus');b.style.transform='rotate('+d*(innerWidth>innerHeight?9:14)+'deg) translateY('+(d?4:-2)+'%)';b.style.zIndex=8-Math.abs(d)
 b.onclick=()=>{if(d){page=works.indexOf(w);render()}else view()}
 }
 for(const b of document.querySelectorAll('.card'))if(!keep.has(b.id.slice(4)))b.remove()
 return
 }
 const series=works.filter(a=>a.cat===x.cat&&a.sub===x.sub)
 const special=['Vibe Coding','校园设计项目','摄影','视频剪辑'].includes(x.cat)
 const listNav=x.cat==='摄影'?'<button class="'+(!filter?'chosen':'')+'" onclick="choose(\'\')">全部 '+works.filter(a=>a.cat===x.cat).length+'</button>'+types.map(t=>`<button class="${filter===t?'chosen':''}" onclick="choose('${t}')">${t} <small>${works.filter(a=>a.sub===t).length}</small></button>`).join(''):works.filter(a=>a.cat===x.cat).map(a=>`<button class="${a===x?'chosen':''}" onclick="jump('${a.id}')">${a.summary||('▷　'+a.title)}</button>`).join('')
 pages.innerHTML=`<div class="left paper art">${media(x)}</div><div class="right paper desc ${x.cat==='Vibe Coding'?'coding':''} ${special?"special":""}"><div class="line"><strong>${x.cat}</strong><small>${x.cat==='摄影'?'摄影 · 罗雨轩':x.id.replace('new','')} / ${x.video?'MOTION':'STILL'}</small></div>${special?'<div class="choices '+(x.video||x.summary?'movies':'')+'">'+listNav+'</div>':menu}<h2>${x.title}</h2><div class="meta">${x.summary||x.sub}　·　${series.indexOf(x)+1} / ${series.length}</div><div class="strip">${series.map(w=>'<button class="'+(x===w?'on':'')+'" onclick="page='+works.indexOf(w)+';render()"><img src="media/'+w.id+'s.webp" alt="'+w.title+'"></button>').join('')}</div><div class="actions"><button onclick="toggle()">旋转选片</button><button onclick="view()">${x.video?'放大播放':'放大查看'}　↗</button></div></div>`
 if(!x.video)$('.art').onclick=view
 $('.strip').scrollLeft=$('.strip .on').offsetLeft-$('.strip').clientWidth/2
 if(!matchMedia('(prefers-reduced-motion:reduce)').matches)$(dir>0?'.right':'.left').animate([{transform:'perspective(1300px) rotateY('+dir*88+'deg)',transformOrigin:dir>0?'left':'right',filter:'brightness(.64)'},{transform:'perspective(1300px) rotateY(0deg)',transformOrigin:dir>0?'left':'right'}],{duration:410,easing:'ease-out'})
}
function view(){
 if(page<0)return step(1)
 const v=$('.art video');v?.pause();opened=true;viewer.hidden=false;frame.innerHTML=media(active());resetZoom()
 const player=$('#frame video');if(player){if(v)player.currentTime=v.currentTime;player.play().catch(()=>{})}
}
function closeView(){opened=false;viewer.hidden=true;frame.replaceChildren()}
function detailMove(d){closeView();step(d);if(page>=0)view()}
function back(){if(opened)closeView();else if(deck)toggle();else home()}
function resetZoom(){dx=dy=0;z=1;zoom(0)}
function zoom(n){if(!opened)return;z=Math.min(active()?.summary?10:5,Math.max(1,z+n));let a=frame.firstChild;const clamp=(v,l)=>Math.sign(v)*Math.min(Math.abs(v),l);dx=clamp(dx,a.offsetWidth*(z-1)/2);dy=clamp(dy,a.offsetHeight*(z-1)/2);a.style.transform='translate('+dx+'px,'+dy+'px) scale('+z+')';scale.textContent=Math.round(z*100)+'%'}
frame.onwheel=e=>{e.preventDefault();zoom(-Math.sign(e.deltaY)*.15)}
frame.onclick=e=>{if(e.target===frame)closeView()}
let start,ignore=0
document.addEventListener('pointerdown',e=>{if(e.target.closest('select,video,dialog,aside,header,footer,nav'))return;start=[e.clientX,e.clientY,dx,dy]})
document.addEventListener('pointermove',e=>{if(!start||!opened||z===1)return;dx=start[2]+e.clientX-start[0];dy=start[3]+e.clientY-start[1];zoom(0)})
document.addEventListener('pointercancel',()=>start=null)
document.addEventListener('pointerup',e=>{if(!start)return;const x=e.clientX-start[0],y=e.clientY-start[1];start=null;if(Math.abs(x)>45&&Math.abs(x)>Math.abs(y)&&(!opened||z===1)){ignore=performance.now()+320;step(x<0?1:-1)}})
document.addEventListener('click',e=>{if(performance.now()<ignore)e.stopPropagation()},true)
document.onkeydown=e=>{if(help.open)return;if(e.key==='Escape')return back();if(e.target.matches('select,video'))return;if(e.key==='ArrowLeft')step(-1);if(e.key==='ArrowRight')step(1)}
if(location.hash==='#campus')jump('ED01')
else home()
