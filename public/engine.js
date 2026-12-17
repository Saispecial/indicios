// Ordered evidence priorities. Questions that increase exposure require a separate opt-in.
export const cases = {
 exam:['Universidad|University','Una prueba con diadema|A headband during an exam','Me pidieron usar una diadema para medir mi concentración. No sé qué registró.|I was asked to wear a headband to measure concentration. I don’t know what it recorded.'],
 work:['Empleo|Employment','Rechazo en 30 segundos|Rejected in 30 seconds','El correo de rechazo llegó medio minuto después de postular. ¿Usaron IA?|The rejection arrived half a minute after I applied. Was AI involved?'],
 school:['Familia|Family','Monitoreo en la escuela|Monitoring at school','Mi hija tuvo que usar un sensor en clase. Quiero saber qué información guarda la escuela.|My child had to wear a sensor in class. I want to know what the school keeps.']
}
const q=(title,why,options,detail=false)=>({title,why,options:[...options,'No sé|I’m unsure','Omitir|Skip'],detail})
export const questions={
 notice:q('¿Qué explica el aviso de contratación?|What does the hiring notice say?',
 'El aviso público puede indicar un método. No necesitamos tu CV.|A public notice can identify a method. We don’t need your résumé.',
 ['Menciona una evaluación con IA|It mentions AI scoring','Describe requisitos mínimos|It describes eligibility rules','No explica el proceso|It gives no explanation']),
 reason:q('¿Qué motivo indica el correo?|What reason does the email give?',
 'Basta con la categoría. Evita compartir el mensaje completo.|A category is enough. Keep the actual message private.',
 ['Postulación duplicada|Duplicate application','Vacante cerrada|Vacancy closed','Sin motivo|No reason given','Falta un requisito|A requirement was missing']),
 score:q('¿Qué indica la explicación individual?|What does the individual decision notice say?',
 'Distingue el uso general de IA de su uso en esta decisión. No incluyas tu puntaje.|Separate general use from this decision. Keep your score private.',
 ['Indica que se usó IA en mi caso|It says AI was used in my case','Solo menciona revisión manual|It only mentions manual review'],true),
 appeal:q('¿Existe una vía de revisión?|Is a review channel listed?',
 'Un canal público permite pedir aclaraciones sin exponer tu expediente.|A public channel can help clarify the process without sharing your file.',
 ['Hay revisión humana|Human review is available','No se indica|None listed']),
 device:q('¿Qué describe la ficha del dispositivo?|What does the device specification describe?',
 'La ficha pública aclara qué puede medir. No compartas imágenes ni registros médicos.|A public specification shows capability. Avoid photos and medical records.',
 ['Sensores EEG|EEG sensors','Solo movimiento|Movement only','No tengo la ficha|No specification available']),
 purpose:q('¿Qué decían las instrucciones?|What did the instructions say?',
 'El propósito declarado puede orientar la revisión. No identifica por sí solo el sensor.|The stated purpose guides review. It cannot identify the sensor by itself.',
 ['Medir la atención|Measure attention','Registrar movimiento|Track motion','No lo indicaban|No stated purpose']),
 recording:q('¿Qué dice el aviso de la sesión?|What does the session notice say?',
 'Una ficha técnica no prueba que el EEG estuviera activo. No se necesitan señales cerebrales.|Specifications cannot show whether EEG was active. No brain signals are needed.',
 ['Se registró EEG|EEG was recorded','EEG desactivado|EEG was disabled'],true),
 choice:q('¿Se ofrecía una alternativa?|Was an alternative offered?',
 'Esto ayuda a comprender las opciones sin identificar a estudiantes.|This establishes available choices without identifying students.',
 ['Sí, otra modalidad|Yes, another format','Se exigía el sensor|The sensor was required']),
 retention:q('¿Qué indica la política sobre conservación?|What does the retention policy say?',
 'Una política pública puede aclarar los plazos sin solicitar datos personales.|A public policy can clarify retention without collecting personal data.',
 ['Se indica un plazo|A period is specified','No se indica un plazo|No period specified']),
 guardian:q('¿Se informó a la familia?|Was the family informed?',
 'Usa solo información general. La revisión debe incluir a una persona especialista en protección infantil.|Use general information only. A safeguarding specialist should review this case.',
 ['Antes de la actividad|Before the activity','Después de la actividad|After the activity','Sin aviso|No notice'])
}
export const unknown='Información insuficiente para determinar el uso de la tecnología.|Insufficient information to establish technology use.'
export function assess(c){
 const a=c.answers,job=c.kind==='work',child=c.kind==='school'
 let route=job?['notice','reason','appeal']:child?['guardian','device','choice','retention']:['device','choice','retention']
 let finding=unknown, status='unresolved'
 let caution=job?'La rapidez no demuestra automatización ni discriminación. También pueden intervenir reglas o errores.|Speed proves neither automation nor discrimination. Rules or errors could explain the outcome.':'Una diadema no prueba la recopilación de datos neuronales. Se desconoce el uso posterior.|A headband does not establish neural data collection. Subsequent use remains unknown.'
 if(job){
  if(a.notice===0){
   finding='El aviso menciona IA. Falta establecer su papel en esta decisión.|AI is mentioned. Its role in this decision is unclear.'
   status='capability'
   if(a.reason===2)route.push('score')
   if(a.score===0){finding='Según el relato, el aviso individual indica uso de IA. Falta verificación.|The reported individual notice indicates AI use. Verification is pending.';status='reported_use'}
   if(a.score===1){finding='El relato menciona revisión manual. Aclarar el alcance de ambos avisos.|Manual review was reported. Clarify how the two notices relate.';status='mixed'}
  }
  if([0,1,3].includes(a.reason)){
   finding='El mensaje ofrece una explicación administrativa. El uso de IA sigue sin confirmarse.|The message gives an administrative explanation. AI use remains unconfirmed.'
   status='alternative'
  }
 }else{
  if(a.device===2||a.device===3)route.splice(route.indexOf('device')+1,0,'purpose')
  if(a.device===1){finding='La ficha solo describe movimiento. No hay respaldo para atribuir EEG.|Only movement is described. There is no support for EEG attribution.';status='alternative'}
  if(a.device===0){
   finding='La ficha indica capacidad EEG. La activación sigue sin confirmarse.|EEG capability is described. Activation is unconfirmed.'
   status='capability'
   if(!child)route.push('recording')
   if(a.recording===0){finding='Se informa que el aviso indica registro EEG. Falta verificación.|The notice reportedly indicates EEG recording. Verification is pending.';status='reported_use'}
   if(a.recording===1){finding='Según el aviso, el EEG estaba desactivado.|The notice reportedly says EEG was disabled.';status='reported_off'}
  }
 }
 // A fixed comparison arm follows the same low-risk core, independent of prior answers.
 if(c.fixed)route=job?['notice','reason','appeal']:child?['guardian','device','choice','retention']:['device','choice','retention']
 const pending=route.filter(k=>!(k in a)),candidate=pending[0]
 const gate=!!candidate&&questions[candidate].detail&&!c.detail
 return {finding,caution,status,route,gate,next:gate?null:candidate,
 lead:child?'Revisar el aviso familiar con una persona especialista en protección infantil.|Review family notices with a safeguarding specialist.':job?'Contrastar el aviso y los criterios publicados con el motivo del rechazo.|Compare the notice and published criteria with the reason given.':'Contrastar la ficha técnica y el aviso de la sesión. Revisar el plazo de conservación.|Compare device and session notices. Review retention terms.'}
}
export function valid(c){
 if(!c||typeof c.kind!=='string'||['review','share','group','detail','fixed','seed'].some(k=>Object.hasOwn(c,k)&&typeof c[k]!=='boolean')||!Object.hasOwn(cases,c.kind)||!c.answers||Array.isArray(c.answers)||typeof c.answers!=='object')return false
 if(Object.getPrototypeOf(c.answers)!==Object.prototype)return false
 const answers={}
 for(const [id,n] of Object.entries(c.answers)){
  if(assess({...c,answers}).next!==id||!Number.isInteger(n)||!questions[id].options[n])return false
  answers[id]=n
 }
 return true
}
export function projection(c,preview=false){
 if(!valid(c)||!c.review||!c.share||c.kind==='school'||(!preview&&c.decision!=='approve'))return null
 return {schema:'indicios/1',synthetic:true,country:'CL',sector:c.kind==='work'?'employment':'education',
 topic:c.kind==='work'?'possible_automated_screening':'wearable_monitoring',basis:'self_report',assessment:assess(c).status,rights_violation:'undetermined'}
}
export function csv(rows){
 const cols=Object.keys(rows[0])
 return [cols,...rows.map(r=>cols.map(k=>r[k]))].map(row=>row.join(',')).join('\r\n')
}
export function counts(records){
 return ['exam','work'].map(kind=>{
  let n=records.filter(c=>valid(c)&&c.kind===kind&&c.review&&c.group&&c.decision==='approve'&&!c.fixed).length
  return {kind,count:n>=3?n:null}
 })
}
