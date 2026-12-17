import {run} from '../public/fixtures.js'
export default function handler(req,res){
 res.setHeader('Content-Type','application/json')
 res.setHeader('Cache-Control','no-store')
 res.setHeader('Allow','GET, HEAD')
 if(!['GET','HEAD'].includes(req.method)){res.statusCode=405;return res.end('{}')}
 if(req.url?.includes('?')||req.headers?.['transfer-encoding']||Number(req.headers?.['content-length']||0)!==0){res.statusCode=400;return res.end('{}')}
 res.end(JSON.stringify({schema:'indicios/1',synthetic:true,checks:run()}))
}
