import {run} from '../public/fixtures.js'
export default function handler(req,res){
 res.setHeader('Content-Type','application/json')
 if(req.method!=='GET'){res.statusCode=405;return res.end('{}')}
 res.end(JSON.stringify({schema:'indicios/1',synthetic:true,checks:run()}))
}
