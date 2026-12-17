import {spawn} from 'node:child_process'
import fs from 'node:fs'
import {createHash} from 'node:crypto'
const port=39174
const server=spawn(process.execPath,['.output/server/index.mjs'],{env:{...process.env,NITRO_PORT:String(port),NITRO_HOST:'127.0.0.1'},stdio:'inherit'})
try{
 await new Promise(r=>setTimeout(r,1800))
 const paths='/ /about /contact /faq /privacy /terms /returns /shipping-delivery /cart /auth /assistant /brands /tyre-sizes /products/joyroad-175-65-r14 /car-tyres/toyota /tyres/toyota/camry /blog /vehicle-types/suv /robots.txt /sitemap.xml /sitemap-pages.xml /sitemap-brands.xml /sitemap-products.xml /sitemap-tyre-sizes.xml /sitemap-vehicles.xml'.split(' ')
 const redirects={'/sizes':'/tyre-sizes','/vehicles/toyota':'/car-tyres/toyota','/car-tyres/toyota/camry':'/tyres/toyota/camry','/toyota-camry-tyres':'/tyres/toyota/camry','/tyres/205-55-r16':'/car-tyres/205-55-r16'}
 const assets=JSON.parse(fs.readFileSync('deploy/assets.json'))
 for(const p of [...paths,...Object.keys(redirects),...Object.keys(assets).map(k=>k.slice(6))]){
 if(server.exitCode!==null)throw Error('server exited')
 const r=await fetch('http://127.0.0.1:'+port+p,{redirect:'manual',signal:AbortSignal.timeout(30000)})
 const b=Buffer.from(await r.arrayBuffer()), t=b.toString(), loc=r.headers.get('location')
 const ok=redirects[p]?r.status===301&&loc===redirects[p]:r.status===200&&(assets['public'+p]?createHash('sha256').update(b).digest('hex')===assets['public'+p]:p.endsWith('.xml')?t.includes('<loc>https://cartyres.ng/'):p.endsWith('.txt')||t.includes('<title'))
 console.log(ok?'PASS':'FAIL',p,r.status,loc||'',b.length,(t.match(/<loc>/g)||[]).length,t.includes('rel="canonical"')?'canonical':'')
 if(!ok)process.exitCode=1
 }
}finally{server.kill()}
