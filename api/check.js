import {run} from '../public/fixtures.js'
export default function handler(req,res){
 res.setHeader('Content-Type','application/json')
 res.setHeader('Cache-Control','no-store')
 res.setHeader('Allow','GET, HEAD')
 if(!['GET','HEAD'].includes(req.method)){res.statusCode=405;return res.end('{}')}
 // Fixed public fixtures only. Never read or reflect query, body or headers.
 res.end(JSON.stringify({schema:'indicios/1',synthetic:true,checks:run()}))
}
