import {assess,valid} from './engine.js'
export const fixtures=[
 ['Tiempo sin motivo|Timing alone','work',{notice:2,reason:2},'unresolved'],
 ['Regla administrativa|Administrative rule','work',{notice:1,reason:3},'alternative'],
 ['Aviso individual|Individual notice','work',{notice:0,reason:2,appeal:0,score:0},'reported_use'],
 ['Revisión manual|Manual review','work',{notice:0,reason:2,appeal:1,score:1},'mixed'],
 ['Diadema sin ficha|Unspecified headband','exam',{device:2,purpose:0},'unresolved'],
 ['Solo movimiento|Movement only','exam',{device:1},'alternative'],
 ['Sensor disponible|Sensor capability','exam',{device:0},'capability'],
 ['EEG desactivado|EEG disabled','exam',{device:0,choice:0,retention:0,recording:1},'reported_off'],
 ['Aviso de sesión|Session notice','exam',{device:0,choice:1,retention:1,recording:0},'reported_use'],
 ['Protección infantil|Child safeguards','school',{guardian:1,device:0,choice:1,retention:0},'capability']
]
export function run(){
 return fixtures.map(([name,kind,answers,expected])=>{
  const c={kind,answers,detail:kind!=='school'}
  const result=assess(c)
  return {name,expected,actual:result.status,pass:valid(c)&&result.status===expected&&!(kind==='school'&&result.next)}
 })
}
