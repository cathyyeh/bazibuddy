import './sync.mjs'
import {mkdir,cp,readFile,writeFile} from 'node:fs/promises'
await mkdir('dist/server',{recursive:true})
await cp('public','dist/client',{recursive:true})
await cp('drizzle','dist/.openai/drizzle',{recursive:true})
await cp('.openai/hosting.json','dist/.openai/hosting.json')
const read=p=>readFile(p,'utf8')
const html=JSON.stringify(await read('public/index.html'))
const code=['const {Solar}=(()=>{const module={exports:{}};',''+await read('public/lunar.js'),'return module.exports})()',await read('public/kb.js'),await read('public/engine.js'),await read('worker/api.mjs'),await read('worker/alpha.mjs'),await read('worker/dialog.mjs')]
await writeFile('dist/server/index.js',code.join('\n')+`
export default {async fetch(request,env){
 const path=new URL(request.url).pathname
 if(path==='/api/dialog')return buddyDialog(request,env)
 if(path==='/api/alpha')return alpha(request,env)
 if(path==='/api/journal')return journal(request,env)
 if(path==='/'||path==='/index.html')return new Response(${html},{headers:{'content-type':'text/html;charset=utf-8'}})
 return env.ASSETS?env.ASSETS.fetch(request):new Response('Not found',{status:404})
}}
`)
