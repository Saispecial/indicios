// One browser, one fictional workspace. No incident data is sent to the host.
const opened=new Promise((resolve,reject)=>{
 const req=indexedDB.open('indicios-v1',1)
 req.onupgradeneeded=()=>req.result.createObjectStore('reports',{keyPath:'id'})
 req.onsuccess=()=>resolve(req.result)
 req.onerror=()=>reject(req.error)
})
export async function db(action,value){
 const base=await opened
 return new Promise((resolve,reject)=>{
  const tx=base.transaction('reports',action==='getAll'?'readonly':'readwrite')
  const store=tx.objectStore('reports')
  const req=value===undefined?store[action]():store[action](value)
  tx.oncomplete=()=>resolve(req.result)
  tx.onabort=()=>reject(tx.error)
 })
}
