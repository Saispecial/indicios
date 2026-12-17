import {valid} from './engine.js'

// No browser database, network or cross-tab state. Never revive v1 records.
const reports = new Map()
export async function db(action,value){
 switch(action){
  case 'getAll': return structuredClone([...reports.values()])
  case 'get': return structuredClone(reports.get(value))
  case 'delete': return reports.delete(value)
  case 'clear': return reports.clear()
  case 'put': {
   const r=value
   if(!valid(r)||typeof r.id!=='string'||!(/^(?:sample-[0-2]|[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12})$/.test(r.id))
    || !Number.isSafeInteger(r.time)||!['pending','approve','hold'].includes(r.decision)
    || ((r.share||r.group)&&(!r.review||r.kind==='school'))
    || (r.decision!=='pending'&&!r.review)
    || Object.keys(r).some(k=>!['id','kind','answers','fixed','detail','time','review','share','group','decision','seed'].includes(k)))throw Error('Invalid demonstration record')
   reports.set(r.id,structuredClone(r))
   return r.id
  }
  default: throw Error('Unknown operation')
 }
}
