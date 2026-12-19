'use strict'
let data,category='All',audience='Clients',screenIndex=0,front=0
const picks=new Set()
const printCaptions=['Best night ever!','Team bride!','Off the clock','Just us two','Make a wish!']
const expressions=['Three friends with party props','A bride with her friends','Party guests in oversized glasses','A couple in black and white','Friends celebrating a birthday']
function changePrint(d){
 front=(front+5+d)%5
 const code=i=>(i+front)%5===0?'sample':'q'+((i+front)%5-1)
 $('#front').className='photo '+code(0)
 $('#front').setAttribute('aria-label',expressions[front])
 $$('.film .photo').forEach((p,i)=>p.className='photo '+code(i+1))
 $('#caption').textContent=printCaptions[front]
 $('#slideCount').textContent='0'+(front+1)+' / 05'
}
$('#seal').setAttribute('d',Array.from({length:40},(_,i)=>{
 const a=i*Math.PI/20,r=i%2===0?56:49
 return (i===0?'M':'L')+(60+Math.cos(a)*r)+' '+(60+Math.sin(a)*r)
}).join(' ')+'Z')
$$('[data-shift]').forEach(b=>b.onclick=()=>changePrint(+b.dataset.shift))
function menu(open){
 $('#nav').classList.toggle('show',open)
 $('#hamb').setAttribute('aria-expanded',open)
 $('#hamb').innerHTML=ico(open?'x':'menu')
}
$('#hamb').onclick=()=>menu(!$('#nav').classList.contains('show'))
$('#nav').onclick=()=>menu(false)
document.addEventListener('keydown',e=>{
 if(e.key==='Escape')menu(false)
 if(!modal.open||!modal.classList.contains('media'))return
 if(e.key==='ArrowRight'||e.key==='ArrowLeft')zoom(e.key==='ArrowLeft'?-1:1)
})
document.addEventListener('click',e=>{if(!e.composedPath().includes($('#hamb'))&&!e.target.closest('#nav'))menu(false)})
function buttons(items,el,chosen,run){
 el.innerHTML=items.map((s,i)=>'<button aria-pressed="'+(s===chosen)+'" data-i="'+i+'">'+esc(s)+'</button>').join('')
 el.querySelectorAll('button').forEach(b=>b.onclick=()=>{
  el.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b))
  run(items[b.dataset.i])
 })
}
function choose(id){
 if(picks.has(id))picks.delete(id);else picks.add(id)
 const x=data.features.find(f=>f.id===id)
 notify(x.title+(picks.has(id)?' added to your brief':' removed from your brief'))
 updatePicks()
}
function updatePicks(){
 $$('.count').forEach(n=>{n.hidden=picks.size===0;n.textContent=picks.size})
 $$('[data-pick]').forEach(b=>{
  const on=picks.has(b.dataset.pick)
  b.innerHTML=ico(on?'check':'plus')
  b.title=(on?'Remove from brief':'Add to brief')
  b.setAttribute('aria-pressed',on)
  b.setAttribute('aria-label',b.title+' · '+data.features.find(f=>f.id===b.dataset.pick).title)
 })
}
function renderCards(){
 $('#cards').innerHTML=data.features.filter(x=>category==='All'||x.group===category).map(f=>{
  const guide=data.guides.find(g=>g.id===f.guide)
  return '<article class="card">'+(f.image?'<img class="thumb" loading="lazy" alt="" src="'+esc(f.image)+'">':'')+
   '<div class="cardHead"><div class="tile">'+ico(f.icon)+'</div><button class="round" data-pick="'+esc(f.id)+'"></button></div><h3>'+esc(f.title)+'</h3><p>'+esc(f.description)+'</p><div class="output"><b>What you get</b>'+esc(f.output)+'</div>'+
   (guide?'<button class="textBtn" data-play="'+esc(guide.id)+'">'+ico('circle-play')+'Watch guide</button>':'')+'</article>'
 }).join('')
 $$('[data-pick]').forEach(b=>b.onclick=()=>choose(b.dataset.pick))
 updatePicks()
}
function selectScreen(i){
 screenIndex=i
 const s=data.screens[i]
 $('#shot').src=s.image;$('#screen').setAttribute('aria-label','Enlarge '+s.title);$('#shot').alt=s.title+'. '+s.description
 $$('#shotTabs button').forEach((b,j)=>{
  b.setAttribute('aria-pressed',i===j);b.querySelector('p').hidden=i!==j
 })
}
function zoom(d){
 selectScreen((screenIndex+d+data.screens.length)%data.screens.length)
 const s=data.screens[screenIndex]
 show(s.title,'<img src="'+esc(s.image)+'" alt="'+esc(s.description)+'"><div class="row"><button class="round" aria-label="Previous screenshot" id="prev">'+ico('chevron-left')+'</button><button class="round" aria-label="Next screenshot" id="next">'+ico('chevron-right')+'</button><span class="fine">'+esc(s.description)+'</span></div>','media')
 $('#prev').onclick=()=>zoom(-1);$('#next').onclick=()=>zoom(1)
 if(d)$(d===1?'#next':'#prev').focus({preventScroll:true})
}
function renderVideos(){
 const q=$('#query').value.trim().toLowerCase()
 const rows=data.guides.filter(g=>g.group===audience&&[g.title,g.description,...(g.steps||[]).flat()].join(' ').toLowerCase().includes(q))
 $('#guideInfo').textContent=audience==='Clients'?'For guests and hosts, from countdown to saved photos.':'For operators, from camera setup to rehearsal.'
 $('#videos').innerHTML=rows.map(g=>'<button class="videoCard" data-play="'+esc(g.id)+'"><span class="poster">'+(g.image?'<img loading="lazy" alt="" src="'+esc(g.image)+'">':'')+'<span>'+ico('play')+'</span>'+(g.duration?'<em>'+clock(g.duration)+'</em>':'')+'</span><strong>'+esc(g.title)+'</strong></button>').join('')||'<p class="copy">No matching guides. Try a different search.</p>'
}
function play(g){
 const details=g.steps?.length&&!g.drive?'<details class="chapters"><summary>Chapters &amp; transcript '+ico('plus')+'</summary>'+g.steps.map(([sec,label,text])=>'<button data-time="'+sec+'"><b>'+clock(sec)+' · '+esc(label)+'</b>'+esc(text)+'</button>').join('')+'</details>':''
 show(g.title,videoFrame(g.drive,g.title,g.local,g.image)+(g.description?'<p class="copy">'+esc(g.description)+'</p>':'')+details+(g.steps?.length&&!g.drive?'<p class="fine">Flashroom 0.42.22 · Demo camera · Silent screen recording</p>':''),'wide')
 $$('#modal [data-time]').forEach(b=>b.onclick=()=>{const v=$('#modal video');v.currentTime=Number(b.dataset.time);v.play().catch(()=>{});v.scrollIntoView({block:'nearest'})})
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-play]')
 if(b)play(data.guides.find(g=>g.id===b.dataset.play))
})
$$('[data-demo]').forEach(b=>b.onclick=()=>{
 const demo=data?.guides.find(g=>g.id==='session')||data?.guides[0]
 if(data?.settings.demo)play({title:'A Flashroom guest session',drive:data.settings.demo})
 else if(demo)play(demo)
 else notify('No guide available yet.')
})
$('#privacy').onclick=()=>show('Privacy','<div class="copy">Event briefs are prepared in your browser. You decide whether to save a copy or send it through your email app. Videos on this page use sample media. Public release information may be requested from GitHub.</div>')
function plan(){
 if(!data)return notify('The catalog is loading. Try again in a moment.')
 show('Plan your event','<form id="brief"><p class="copy">Prepare an event brief to send to the operator. This does not reserve a date.</p><div class="pair"><label>Name<input name="name" maxlength="90" required autocomplete="name"></label><label>Email<input name="email" type="email" required autocomplete="email" maxlength="190"></label></div><div class="pair"><label>Occasion<input name="event" required maxlength="100" placeholder="Wedding, birthday…"></label><label>Date (optional)<input name="date" type="date"></label></div><div>Features you’d like</div><div class="pair">'+data.features.map(f=>'<label class="check"><input type="checkbox" value="'+esc(f.id)+'" '+(picks.has(f.id)?'checked':'')+'>'+esc(f.title)+'</label>').join('')+'</div><label>Notes (optional)<textarea name="message" maxlength="1600" placeholder="Venue, guest count, custom print ideas…"></textarea></label><input hidden name="website" tabindex="-1" autocomplete="off"><div class="fine">Your details stay in this browser until you send an email or save a copy.</div><p role="alert" class="error"></p><button class="btn primary">Prepare event brief</button></form>')
 const form=$('#brief')
 form.onsubmit=async e=>{
  e.preventDefault()
  const fd=new FormData(form), names=$$('#brief input[type=checkbox]:checked').map(b=>data.features.find(f=>f.id===b.value).title)
  fd.set('features',names.join(', '))
  const text=[fd.get('name'),fd.get('email'),fd.get('event'),fd.get('date'),fd.get('features'),fd.get('message')].filter(Boolean).join('\n')
  const btn=form.querySelector('button')
  btn.disabled=true
  try{
   picks.clear();updatePicks()
   if(!form.isConnected)return
   show('Your event brief','<p>Send the brief in your email app or save a copy to share with your operator.</p><a class="textBtn" href="mailto:'+esc(data.settings.email)+'?subject=Flashroom%20event%20brief&amp;body='+encodeURIComponent(text)+'">Open email draft</a>'+'<div class="row"><button id="copy" class="btn outline">Copy brief</button><button id="save" class="btn dark">Save a copy</button></div>')
   $('#copy').onclick=async e=>{try{await navigator.clipboard.writeText(text);e.target.textContent='Copied'}catch{e.target.textContent='Use Save a copy'}}
   $('#save').onclick=()=>{const a=document.createElement('a');a.download='Flashroom-event.txt';a.href=URL.createObjectURL(new Blob([text],{type:'text/plain'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)}
  }catch(err){form.querySelector('.error').textContent=err.message+' You can also email '+data.settings.email+'.';btn.disabled=false}
 }
}
$$('[data-plan]').forEach(b=>b.onclick=plan)
function audienceLink(){
 const label={'#operators':'Operators','#clients':'Clients'}[location.hash]
 if(!data||!label)return
 const tab=$$('#audience button').find(b=>b.textContent===label)
 if(tab)tab.click()
 $('#guides').scrollIntoView({behavior:'instant'})
}
window.addEventListener('hashchange',audienceLink)
async function render(){
 data=await fetch('catalog.json').then(r=>{if(!r.ok)throw Error('Please reload this page.');return r.json()})
 const s=data.settings
 $('#headline').textContent=s.title
 $('#accent').textContent=s.accent
 $('h1').classList.toggle('long',s.title.length>12||s.accent.length>12)
 $('#description').textContent=s.description
 $('#email').textContent=s.email
 $('#email').href='mailto:'+s.email
 const showSection=(id,rows)=>{
  $(id).hidden=!rows.length
  $$('a[href="'+id+'"]').forEach(a=>a.hidden=!rows.length)
 }
 showSection('#features',data.features)
 showSection('#screenshots',data.screens)
 showSection('#faq',data.faq)
 showSection('#guides',data.guides)
 buttons(['All',...new Set(data.features.map(x=>x.group))],$('#categories'),'All',group=>{category=group;renderCards()})
 renderCards()
 $('#shotTabs').innerHTML=data.screens.map((s,i)=>'<button data-shot="'+i+'">'+esc(s.title)+'<p>'+esc(s.description)+'</p></button>').join('')
 $$('#shotTabs button').forEach((b,i)=>b.onclick=()=>selectScreen(i))
 if(data.screens.length)selectScreen(0)
 $('#screen').onclick=()=>zoom(0)
 const groups=['Clients','Operators'].filter(v=>data.guides.some(g=>g.group===v))
 if(!groups.includes(audience))audience=groups[0]
 buttons(groups,$('#audience'),audience,g=>{audience=g;$('#query').value='';renderVideos()})
 $('#query').oninput=renderVideos
 renderVideos()
 $('#questions').innerHTML=data.faq.map(q=>'<details><summary>'+esc(q.title)+ico('plus')+'</summary><p>'+esc(q.description)+'</p></details>').join('')
 if(['#features','#screenshots','#guides','#download','#faq'].includes(location.hash))$(location.hash)?.scrollIntoView({behavior:'instant'})
 audienceLink()
 if(location.hash==='#plan')plan()
 if(location.hash==='#privacy')$('#privacy').click()
}
render().catch(e=>{$('#status').textContent='Could not load the catalog. '+e.message})
