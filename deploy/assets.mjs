import fs from 'node:fs'
import path from 'node:path'
import {createHash} from 'node:crypto'
const manifest={}
for(const file of fs.globSync('src/assets/**/*.asset.json')){
 const a=JSON.parse(fs.readFileSync(file))
 if(!/^\/__l5e\/assets-v1\/[a-f0-9-]+\/[\w.-]+$/.test(a.url)) throw Error(file)
 const res=await fetch('https://cartyres.ng'+a.url)
 const bytes=Buffer.from(await res.arrayBuffer())
 if(!res.ok||bytes.length!==a.size||res.headers.get('content-type')?.split(';')[0]!==a.content_type){console.log(file,res.status,bytes.length,a.size,res.headers.get('content-type'));process.exitCode=1;continue}
 const out='public'+a.url
 fs.mkdirSync(path.dirname(out),{recursive:true})
 fs.writeFileSync(out,bytes)
 manifest[out]=createHash('sha256').update(bytes).digest('hex')
}
console.log(Object.keys(manifest).length)
if(!process.exitCode)fs.writeFileSync('deploy/assets.json',JSON.stringify(manifest,null,2))
