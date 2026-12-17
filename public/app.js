import {cases,questions,assess,projection,csv,counts,valid} from './engine.js'
import {db} from './db.js'
const el=s=>document.querySelector(s)
let lang=0,page='home',rows=[],c,confirmId='',fixed=false
const t=s=>s.split('|')[lang]??s
const b=(id,title,cls='outline')=>'<button class="'+cls+'" data-act="'+id+'">'+t(title)+'</button>'
const box=(title,body)=>'<section class="panel"><h3>'+t(title)+'</h3>'+body+'</section>'
const p=x=>'<p>'+t(x)+'</p>'
const info=x=>'<div class="info">'+t(x)+'</div>'
const row=x=>'<div class="row">'+x+'</div>'
const intro=(a,z)=>'<small>'+t(a)+'</small><h1>'+t(z)+'</h1>'
const code=o=>'<pre>'+JSON.stringify(o,null,2)+'</pre>'
const check=(k,title)=>'<label><input type="checkbox" data-opt="'+k+'" '+(c[k]?'checked':'')+'>'+t(title)+'</label>'
const icon=k=>'<span class="icon '+k+'"><svg width="31" height="31" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="'+({
 exam:'M3 18v-3a13 13 0 0 1 26 0v3M3 14h5v11H5q-2 0-2-2zM29 14h-5v11h3q2 0 2-2zM11 18h2l2-6 3 11 2-5h1',
 work:'M3 10h26v17H3zM11 10V6h10v4M3 15q13 8 26 0M14 18v4h4v-4',
 school:'M2 12l14-7 14 7-14 7zM7 15v8q9 7 18 0v-8M29 13v10'
})[k]+'"/></svg></span>'
function landscape(){
 let lines=''
 for(let i=0;i<31;i++)lines+='<path d="M-40 '+(252+i*3)+' Q130 '+(140+i*6)+' 330 '+(211+i*3)+' T740 '+(126+i*5)+'"/>'
 return '<svg aria-hidden="true" viewBox="0 0 660 310" preserveAspectRatio="xMaxYMax slice"><defs><pattern id="shade" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><path stroke="#143f38" d="M0 0V5"/></pattern></defs><circle cx="448" cy="126" r="83" fill="#ffb978"/><g fill="none" stroke="#9dc7aa" opacity=".48">'+[100,117,134,151,168].map(r=>'<circle cx="448" cy="126" r="'+r+'"/>').join('')+'</g><path fill="#b2d3ad" d="M100 240L270 129 307 159 380 81 470 167 555 108 660 184V310H0Z"/><path fill="#faf1ce" d="M311 155L380 81 431 130 387 111 400 135 364 116Z"/><path fill="#41887a" d="M80 282L259 195 344 220 455 145 492 178 596 64 705 182V330H0Z"/><path fill="#d3e8b8" d="M514 154L596 64 660 133 601 97 615 130 579 108 575 132 562 126Z"/><path fill="url(#shade)" d="M596 64L509 162 458 239 576 206 652 183Z"/><path fill="#215e54" d="M0 260Q182 120 375 225L660 140V310H0Z"/><path fill="#103f39" d="M0 215Q192 165 355 255L660 200V310H0Z"/><g fill="none" stroke="#b5e4ac" opacity=".64">'+lines+'</g></svg>'
}
function home(){
 return '<section class="hero">'+landscape()+'<div class="copy"><small>'+t('CHILE &nbsp; / &nbsp; LABORATORIO DE DERECHOS DIGITALES|CHILE &nbsp; / &nbsp; DIGITAL RIGHTS LAB')+'</small><h1>'+t('¿Qué pasó con mis datos?|What happened to my data?')+'</h1>'+p('Explora un caso ficticio. Separa lo que observaste de lo que aún falta comprobar y decide qué compartir.|Explore a fictional incident. Separate what you observed from what still needs checking, then decide what to share.')+'</div></section><div class="spread section"><h2>'+t('Elige un caso|Choose a case')+'</h2>'+b('mode',fixed?'Método · Formulario fijo ⇄|Mode · Fixed form ⇄':'Método · Adaptativo ⇄|Mode · Adaptive ⇄')+'</div><div class="grid">'+Object.entries(cases).map(([k,v])=>b('new:'+k,row(icon(k)+'<small>'+t(v[0])+'</small>')+'<h3>'+t(v[1])+'</h3>'+p(v[2])+'<strong>'+t('Explorar caso|Explore case')+' <span>↗</span></strong>','card')).join('')+'</div>'+info('Solo datos ficticios. Esta pestaña se borra al recargar o tras 10 minutos de inactividad. Nadie recibe una denuncia.|Fictional data only. Cases clear on reload or after 10 idle minutes. No complaint is sent.')+list(false)
}
function list(queue){
 let set=rows.filter(r=>!queue||r.review)
 if(!set.length)return queue?info('Aún no hay casos autorizados. Completa un caso y permite su revisión.|No authorized cases yet. Complete a case and allow review.')+b('home','Elegir caso|Choose case'):''
 return box(queue?'Casos autorizados|Authorized cases':'Mis registros locales|My local records',set.map(r=>'<div class="spread line"><div><small>'+r.id.slice(0,6)+' · '+t(r.fixed?'Fijo|Fixed':'Adaptativo|Adaptive')+'</small><br><b>'+t(cases[r.kind][1])+'</b><br>'+t(!r.review?'Privado|Private':r.decision==='approve'?'Revisado|Reviewed':r.decision==='hold'?'En espera|On hold':'Pendiente|Pending')+'</div>'+row(b((queue?'review:':'open:')+r.id,queue?'Revisar|Review':'Abrir|Open')+(queue?'':b('delete:'+r.id,confirmId===r.id?'Confirmar eliminación|Confirm deletion':'Eliminar|Delete','danger')))+'</div>').join(''))
}
function record(){
 let x=assess(c)
 return '<small>'+t('Experiencia declarada|Reported experience')+'</small>'+p(cases[c.kind][2])+'<small>'+t('Respuestas del ejercicio|Scenario answers')+'</small>'+Object.entries(c.answers).map(([k,v])=>'<div class="answer">'+t(questions[k].title)+'<br><b>'+t(questions[k].options[v])+'</b></div>').join('')+info(x.finding)+p(x.caution)+'<small>'+t('Para investigar|Review next')+'</small>'+p(x.lead)
}
function interview(){
 let x=assess(c),q=questions[x.next]
 if(!q&&!x.gate)return finish()
 return intro(c.fixed?'Formulario fijo|Fixed form':'Entrevista adaptativa|Adaptive interview',cases[c.kind][1])+'<div class="split"><div class="panel"><small>'+t('Paso |Step ')+(Object.keys(c.answers).length+1)+'</small>'+(x.gate?'<h2>'+t('¿Quieres añadir un detalle individual?|Add a case-specific detail?')+'</h2>'+p('Es opcional. Solo se pedirá una categoría del aviso, sin documentos. Puedes terminar aquí.|Optional. We only ask for a category from the notice, without documents. You can stop here.')+b('allow','Continuar con ese detalle|Allow that detail','primary'):'<h2>'+t(q.title)+'</h2>'+p(q.why)+q.options.map((o,i)=>b('answer:'+i,o,'choice')).join(''))+'<div class="section row">'+(Object.keys(c.answers).length?b('back','← Volver|← Back'):'')+b('finish','Terminar y revisar|Stop and review')+'</div></div>'+box('Expediente en curso|Live case record',record())+'</div>'
}
function finish(){
 let child=c.kind==='school'
 return intro('Control de datos|Data control','Revisa tu registro|Review your record')+'<div class="split">'+box('Resumen|Summary',record()+b('edit','Revisar respuestas|Edit answers'))+box('Permisos|Permissions',p('Simulación local. La sesión se borra al recargar o tras 10 minutos de inactividad. Las descargas no están cifradas. Al cambiar permisos se reinicia la revisión. No se pueden retirar copias descargadas.|Local simulation. Reloading or 10 idle minutes clears the session. Downloads are unencrypted. Permission changes reset review. Downloaded copies cannot be recalled.')+check('review','Permitir revisión local del registro completo|Allow local review of the complete record')+(child?info('Protección infantil · Exportación y análisis colectivo bloqueados.|Child safeguards · Export and collective analysis disabled.'):c.review?check('share','Permitir descarga del resumen tras la revisión|Allow summary download after review')+check('group','Incluir en recuentos colectivos tras la revisión|Include in collective counts after review'):'')+(c.share?'<small>'+t('Vista previa de exportación|Export preview')+'</small>'+code(projection(c,true)):'')+b('save',c.review?'Guardar e ir a revisión →|Save and open review →':'Guardar en privado|Save privately','primary'))+'</div>'
}
function review(){
 let out=projection(c)
 return intro('Simulación · '+c.id.slice(0,6)+'|Simulation · '+c.id.slice(0,6),'Revisión del caso|Case review')+'<div class="split">'+box('Registro autorizado|Authorized record',record())+box('Decisión de revisión|Review decision',p('La aprobación evalúa si el resumen conserva las dudas. No certifica los hechos ni determina una infracción.|Approval checks that the summary preserves uncertainty. It does not verify events or determine a violation.')+row(b('approve','Aprobar resumen|Approve summary','primary')+b('hold','Pedir aclaración|Request clarification'))+info(c.decision==='approve'?'Resumen aprobado|Summary approved':c.decision==='hold'?'En espera de aclaración · No se envió ningún mensaje.|Awaiting clarification · No message sent.':'Pendiente|Pending')+(out?code(out)+row(b('json','JSON ↓')+b('csv','CSV ↓')):p(c.share?'Descarga pendiente de aprobación.|Download requires approval.':'Sin permiso para exportar.|Export permission withheld.'))+b('open:'+c.id,'Ver como informante|Return to reporter view'))+'</div>'
}
let action='draft'
function workshop(){
 const status={
  draft:'Pendiente de revisión. No se comparte nada.|Awaiting review. Nothing is shared.',
  revise:'Texto revisado · ¿Qué criterios de selección se publican y cómo se puede pedir una revisión humana?|Revised wording · Which selection criteria are public and how can someone request human review?',
  veto:'Propuesta retirada. El grupo debe acordar una nueva pregunta.|Proposal withdrawn. The group must agree on a new question.'
 }
 return box('Taller simulado · Derecho a veto|Mock workshop · Right to veto',
  p('Representa a un grupo de postulantes. Decide qué preguntar sin revelar casos individuales. Solo es un ejercicio local. No se envía nada.|Play a group of job applicants. Decide what to ask without disclosing individual cases. This local exercise sends nothing.')+
  (action==='draft'?p('Borrador · ¿Por qué nos rechazó la IA?|Draft · Why did AI reject us?')+p('El rechazo rápido no demuestra el uso de IA.|A fast rejection alone cannot establish AI use.'):'')+
  info(status[action])+row((action==='draft'?b('revise','Quitar la suposición|Remove assumption','primary'):'')+(action!=='veto'?b('veto','Vetar propuesta|Veto proposal','danger'):'')+(action!=='draft'?b('draft','Reiniciar ejercicio|Reset exercise'):'')))
}
function community(){
 let data=counts(rows)
 return intro('Chile · '+t('Simulación|Simulation'),'Observatorio comunitario|Community monitor')+p('Solo en este navegador. Se cuentan registros ficticios aprobados con permiso colectivo. Se excluyen menores y formularios de comparación. Los grupos con menos de tres registros se ocultan.|This browser only. Counts approved fictional records with collective permission. Excludes children and comparison forms. Groups below three are suppressed.')+
 '<div class="split">'+box('Recuentos por tema|Counts by topic',data.map(d=>'<div class="spread line"><b>'+t(cases[d.kind][1])+'</b><h2>'+(d.count??'—')+'</h2></div>').join('')+info('Los recuentos no prueban daños ni representan prevalencia. El umbral es ilustrativo.|Counts cannot prove harm or prevalence. The threshold is illustrative.')+row((data.some(d=>d.count)?b('aggregate','Descargar informe ↓|Download brief ↓','primary'):'')+b('seed','Añadir 3 ejemplos identificados|Add 3 labeled examples')))+workshop()+'</div>'
}
function lab(){
 return intro('Indicios · 0.1','Método y evaluación|Method & evaluation')+p('Las reglas son visibles y reproducibles. Compara el mismo caso en ambos modos. No hay un modelo que determine responsabilidad.|The rules are inspectable and repeatable. Try the same case in both modes. No model determines liability.')+
 '<div class="split">'+box('Cuatro decisiones|Four decisions',[
 'Reconocer · Empezar con lo observado, sin presuponer IA o EEG.|Recognize · Start with observations without assuming AI or EEG.',
 'Aclarar · Buscar primero avisos y fichas públicas.|Clarify · Prioritize public notices and specifications.',
 'Atribuir · Separar capacidad, uso informado e impacto.|Attribute · Distinguish capability, reported use and impact.',
 'Proteger · Pedir permiso antes de profundizar. Se puede terminar en cualquier momento.|Protect · Ask before going deeper. Stop at any point.'
 ].map((s,i)=>'<div class="line">0'+(i+1)+' &nbsp; '+t(s)+'</div>').join('')+info('Ejemplo · Elige EEG y compara con “solo movimiento”. Solo el primer camino puede pedir datos de la sesión.|Try EEG and compare with movement only. Only the former can request session details.')+row(b('adaptive','Probar adaptativo|Try adaptive','primary')+b('fixed','Probar fijo|Try fixed')))+box('Registro de pruebas|Trial log',p('Se muestran preguntas respondidas y detalles individuales. Para medir utilidad se necesitan evaluadores independientes. Se excluyen los ejemplos precargados.|Counts answers and case-specific details. Usefulness needs independent review. Seed examples are excluded.')+rows.filter(r=>!r.seed).map(r=>'<div class="line"><small>'+t(cases[r.kind][0])+' · '+t(r.fixed?'Fijo|Fixed':'Adaptativo|Adaptive')+'</small><br>'+Object.keys(r.answers).length+t(' respuestas · | answers · ')+Object.keys(r.answers).filter(k=>questions[k].detail&&r.answers[k]<2).length+t(' detalles| details')+p(assess(r).finding)+'</div>').join('')+b('tests','Verificar casos sintéticos|Check synthetic cases')+'<div id="result" role="status"></div>')+'</div>'
}
function render(){
 document.documentElement.lang=lang?'en':'es'
 const nav=[['home','Casos|Cases'],['queue','Revisión|Review'],['community','Comunidad|Community'],['lab','Método|Method']]
 el('header').innerHTML='<div class="wrap">'+b('home','<img src="/mark.svg" width="38" alt="">Indicios','logo')+'<nav>'+nav.map(([id,label])=>b(id,label,(page==='review'?'queue':['interview','finish'].includes(page)?'home':page)===id?'active':'')).join('')+'</nav>'+b('lang',lang?'ES · Español':'EN · English')+'</div>'
 el('main').innerHTML=({home,interview,finish,review,community,lab,queue:()=>intro('Simulación local|Local simulation','Revisión de casos|Case review')+p('Asume el rol de revisión en este dispositivo. No hay personal conectado.|Play the reviewer on this device. No staff are connected.')+list(true)})[page]()
 el('footer').innerHTML=b('reset','Borrar sesión|Clear session')+'<span>Indicios · '+t('Prototipo independiente · Solo casos ficticios|Independent prototype · Fictional cases only')+'</span><a href="https://github.com/Saispecial/indicios">GitHub ↗</a>'
}
function download(data,name){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([data],{type:name.endsWith('csv')?'text/csv':'application/json'}))
 a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500)
}
async function load(){rows=(await db('getAll')).filter(valid).sort((a,b)=>b.time-a.time)}
function fail(){el('main').innerHTML=info('Acción bloqueada. Recarga para reiniciar.|Action blocked. Reload to start over.')}
let timer,expires
function reset(){
 clearTimeout(timer)
 db('clear')
 rows=[];c=undefined;confirmId='';action='draft';page='home';fixed=false
 render()
}
function touch(){
 clearTimeout(timer)
 expires=Date.now()+600000
 timer=setTimeout(reset,600000)
}
function expired(){
 if(Date.now()<expires)return false
 reset();touch();return true
}
touch()
window.addEventListener('pagehide',reset)
document.addEventListener('visibilitychange',expired)
async function act(s){
 let [cmd,arg]=s.split(':')
 if(cmd==='reset'){reset();touch();return}
 if(['revise','veto','draft'].includes(cmd)&&page==='community')action=cmd
 if(cmd!=='delete')confirmId=''
 if(['home','queue','community','lab'].includes(cmd)){await load();page=cmd}
 if(cmd==='lang'){lang=1-lang}
 if(cmd==='mode')fixed=!fixed
 if(cmd==='adaptive'||cmd==='fixed'){fixed=cmd==='fixed';page='home'}
 if(cmd==='new'){c={id:crypto.randomUUID(),kind:arg,answers:{},fixed};page='interview'}
 if(cmd==='allow')c.detail=true
 if(cmd==='answer'){const key=assess(c).next;if(key)c.answers[key]=Number(arg)}
 if(cmd==='back'||cmd==='edit'){
  delete c.answers[Object.keys(c.answers).at(-1)]
  c.detail=false;page='interview'
 }
 if(cmd==='finish')page='finish'
 if(cmd==='open'||cmd==='review'){
  c=await db('get',arg)
  page=!c?'home':cmd==='review'&&c.review?'review':'finish'
 }
 if(cmd==='save'){
  if(!valid(c))throw Error()
  c.time=Date.now();c.decision='pending'
  await db('put',c);await load();page=c.review?'review':'home'
 }
 if(cmd==='approve'||cmd==='hold'){
  const latest=await db('get',c.id)
  if(latest?.review&&latest.time===c.time){c.decision=cmd;c.time=Date.now();await db('put',c)}else page='queue'
  await load()
 }
 if(cmd==='delete'){
  if(confirmId===arg){await db('delete',arg);await load();confirmId=''}else confirmId=arg
 }
 if(cmd==='seed'){
  for(let i=0;i<3;i++)await db('put',{id:'sample-'+i,kind:'work',answers:{notice:i,reason:i,appeal:0},time:i,seed:true,group:true,review:true,decision:'approve'})
  await load()
 }
 if(cmd==='aggregate'){
  await load();const data=counts(rows).filter(x=>x.count)
  if(data.length)download(JSON.stringify({synthetic:true,region:'CL',minimum:3,counts:data},null,2),'indicios-community.json')
  return
 }
 if(cmd==='json'||cmd==='csv'){
  let out=projection(await db('get',c.id))
  if(out)download(cmd==='json'?JSON.stringify(out,null,2):csv([out]),'indicios.'+cmd)
  else {page='queue';await load();render()}
  return
 }
 if(cmd==='tests'){
  const {run}=await import('./fixtures.js')
  if(!el('#result'))return
  let results=run()
  el('#result').innerHTML=info(results.filter(r=>r.pass).length+' / '+results.length+t(' pruebas de reglas superadas. Sin validación con personas.| rule checks passed. No human validation.'))+results.map(r=>p(t(r.name)+(r.pass?' ✓':' ×'))).join('')
  return
 }
 render()
 if(!['lang','mode','delete'].includes(cmd)){el('main').focus();window.scrollTo(0,0)}
}
document.addEventListener('click',e=>{
 const btn=e.target.closest('[data-act]')
 if(btn&&!expired()){touch();btn.disabled=true;act(btn.dataset.act).catch(fail).finally(()=>btn.disabled=false)}
})
document.addEventListener('change',e=>{
 const k=e.target.dataset.opt
 if(expired()||!['review','share','group'].includes(k)||!c)return
 touch()
 c[k]=e.target.checked
 if(!c.review)c.share=c.group=false
 render();el('[data-opt="'+k+'"]').focus()
})
load().then(render).catch(fail)

