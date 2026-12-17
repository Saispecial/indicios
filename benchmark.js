import {run} from './public/fixtures.js'
const results=run()
console.table(results)
if(results.some(x=>!x.pass))process.exitCode=1
