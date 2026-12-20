import { readdirSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
const tests=readdirSync('.').filter(n=>n.endsWith('test.mjs')).sort()
for(const file of ['build.mjs',...tests]){
 console.log('Running',file)
 const r=spawnSync(process.execPath,[file],{stdio:'inherit'})
 if(r.status!==0)process.exit(r.status||1)
}
console.log('PASS',tests.length,'test suites')
