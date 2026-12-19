'use strict';
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s))
const base=''
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const ico=name=>'<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">'+(Object.hasOwn(symbols,name)?symbols[name]:symbols['sparkles'])+'</svg>'
$$('[data-icon]').forEach(n=>n.outerHTML=ico(n.dataset.icon))
let toastTimer
function notify(text){
 const n=$('#toast')
 clearTimeout(toastTimer)
 n.textContent=text;n.hidden=false
 toastTimer=setTimeout(()=>n.hidden=true,3100)
}
const modal=$('#modal')
function show(title,html,cls=''){
 modal.className=cls
 $('#modalBody').innerHTML='<div class="modalHead"><h2 id="modalTitle">'+esc(title)+'</h2><button class="round" type="button" aria-label="Close" id="close">'+ico('x')+'</button></div>'+html
 $('#close').onclick=()=>modal.close()
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
}
modal.onclick=e=>{if(e.target===modal)modal.close()}
modal.addEventListener('close',()=>{if(!modal.open)$('#modalBody').replaceChildren()})
function drivePreview(s){
 try{
  const u=new URL(s)
  if(u.origin!=='https://drive.google.com')return ''
  const m=u.pathname.match(/^\/file\/(?:u\/\d+\/)?d\/([-\w]{10,160})(?:\/(?:preview|view|edit))?\/?$/)
  const id=m?.[1]||(['/uc','/open'].includes(u.pathname)&&u.searchParams.get('id'))
  if(!id||!/^[-\w]{10,160}$/.test(id))return ''
  const key=u.searchParams.get('resourcekey')
  return 'https://drive.google.com/file/d/'+id+'/preview'+(key?'?resourcekey='+encodeURIComponent(key):'')
 }catch{return ''}
}
function videoFrame(drive,title,src,poster){
 const url=drivePreview(drive)
 if(url)return '<iframe src="'+esc(url)+'" title="'+esc(title)+'" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen></iframe><p class="copy fine">If Drive asks for permission, check that the video is shared with you. <a class="textBtn" href="'+esc(url.replace('/preview','/view'))+'" target="_blank" rel="noopener noreferrer">Open in Drive '+ico('external-link')+'</a></p>'
 return '<video controls playsinline autoplay preload="metadata" aria-label="'+esc(title)+'" src="'+esc(base+src)+'" '+(poster?'poster="'+esc(base+poster)+'"':'')+'></video>'
}
function clock(sec){return Math.floor(sec/60)+':'+String(Math.floor(sec%60)).padStart(2,'0')}
