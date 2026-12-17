// Local analyst workbench. Never start a network listener or store raw testimony.
import {DatabaseSync} from 'node:sqlite'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {fixtures} from './public/fixtures.js'
import {assess,questions} from './public/engine.js'

export function openLab(path=':memory:'){
 const db=new DatabaseSync(path)
 db.exec(`
 CREATE TABLE IF NOT EXISTS trials (
  fixture INTEGER, arm TEXT, questions INTEGER, details INTEGER,
  expected TEXT, actual TEXT, PRIMARY KEY (fixture,arm)
 ) STRICT;
 CREATE TABLE IF NOT EXISTS summaries (
  fingerprint TEXT PRIMARY KEY, sector TEXT, assessment TEXT
 ) STRICT;
 CREATE TABLE IF NOT EXISTS ratings (
  fingerprint TEXT REFERENCES summaries(fingerprint),
  reviewer TEXT CHECK(reviewer IN ('A','B')),
  action TEXT CHECK(action IN ('clarify','adequate','abstain')),
  PRIMARY KEY (fingerprint,reviewer)
 ) STRICT;`)
 return db
}

// Replay the same answer bank through three methods. Unspecified responses are skipped.
export function compare(db){
 const insert=db.prepare('INSERT OR REPLACE INTO trials VALUES(?,?,?,?,?,?)')
 fixtures.forEach(([,kind,bank,expected],idx)=>{
  for(const arm of ['short','full','adaptive']){
   const c={kind,fixed:arm!=='adaptive',answers:{},detail:true}
   let details=0
   for(let key;(key=assess(c).next);){
    const item=questions[key]
    c.answers[key]=bank[key]??item.options.length-1
    if(item.detail&&c.answers[key]<item.options.length-2)details++
   }
   // Full form asks every adult about the individual notice. Only admissible answers
   // inform the assessment, so unsupported detail cannot override the earlier evidence.
   const all=arm==='full'&&kind!=='school'
   if(all){
    if(kind==='exam')c.answers.purpose=bank.purpose??questions.purpose.options.length-1
    const key=kind==='exam'?'recording':'score'
    const answer=bank[key]??questions[key].options.length-1
    if(answer<2)details++
    if(assess({...c,fixed:false}).route.includes(key))c.answers[key]=answer
   }
   const prompts=all?(kind==='exam'?5:4):Object.keys(c.answers).length
   insert.run(idx,arm,prompts,details,expected,assess(c).status)
  }
 })
 return db.prepare('SELECT arm,count(*) cases,sum(actual=expected) reference_matches,sum(questions) prompts,sum(details) individual_details FROM trials WHERE arm IN (\'adaptive\',\'short\',\'full\') GROUP BY arm').all()
}

export function ingest(db,data){
 const keys=['schema','synthetic','country','sector','topic','basis','assessment','rights_violation']
 const topics=new Map([['education','wearable_monitoring'],['employment','possible_automated_screening']])
 const allowed=['unresolved','capability','alternative','reported_use',data?.sector==='education'?'reported_off':'mixed']
 if(!data||Object.keys(data).length!==keys.length||!keys.every(k=>Object.hasOwn(data,k))||
 data.schema!=='indicios/1'||data.synthetic!==true||data.country!=='CL'||!topics.has(data.sector)||
 data.topic!==topics.get(data.sector)||data.basis!=='self_report'||data.rights_violation!=='undetermined'||
 !allowed.includes(data.assessment))throw Error('Expected an unmodified synthetic Indicios v1 JSON summary')
 const id=createHash('sha256').update(JSON.stringify(keys.map(k=>data[k]))).digest('hex').slice(0,16)
 db.prepare('INSERT OR IGNORE INTO summaries VALUES(?,?,?)').run(id,data.sector,data.assessment)
 return id
}

export function rate(db,id,reviewer,action){
 db.prepare('INSERT OR REPLACE INTO ratings VALUES(?,?,?)').run(id,reviewer,action)
}

export function report(db){
 return db.prepare(`SELECT s.fingerprint,s.sector,s.assessment,
 max(CASE WHEN reviewer='A' THEN action END) AS A,
 max(CASE WHEN reviewer='B' THEN action END) AS B,
 CASE WHEN count(action)<2 THEN 'pending'
 WHEN count(DISTINCT action)>1 THEN 'discuss'
 ELSE 'same rating' END AS comparison
 FROM summaries s LEFT JOIN ratings r USING(fingerprint) GROUP BY s.fingerprint`).all()
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const [cmd,arg,reviewer,action]=process.argv.slice(2)
 const db=openLab('indicios-lab.sqlite')
 try{
  if(cmd==='compare')console.table(compare(db))
  else if(cmd==='import')console.log(ingest(db,JSON.parse(readFileSync(arg,'utf8'))))
  else if(cmd==='rate')rate(db,arg,reviewer,action)
  else if(cmd!=='list')throw Error('Use compare, import <file>, rate <id> A|B clarify|adequate|abstain, or list')
  if(cmd!=='compare')console.table(report(db))
 }finally{db.close()}
}
