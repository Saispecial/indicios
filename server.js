import settings from './vercel.json' with {type:'json'}
import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import check from './api/check.js'
const types={html:'text/html',js:'text/javascript',css:'text/css',svg:'image/svg+xml'}
createServer(async(req,res)=>{
 for(const {key,value} of settings.headers[0].headers)res.setHeader(key,value)
 if(!['GET','HEAD'].includes(req.method)){res.statusCode=405;res.setHeader('Allow','GET, HEAD');return res.end()}
 if(req.url==='/api/check')return check(req,res)
 const file=req.url==='/'?'index.html':req.url.slice(1)
 try{
  if(!/^[a-z]+[.](html|css|js|svg)$/.test(file))throw Error()
  const body=await readFile(new URL('./public/'+file,import.meta.url))
  res.setHeader('Content-Type',types[file.split('.')[1]]+'; charset=utf-8')
  res.end(body)
 }catch{res.statusCode=404;res.end()}
}).listen(Number(process.env.PORT||3107),'127.0.0.1')
