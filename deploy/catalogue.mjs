import fs from 'node:fs'
const dir=process.argv[2]
fs.mkdirSync(dir,{recursive:true})
for(const table of 'products brands tyre_sizes vehicle_makes vehicle_models vehicle_fitment vehicle_fitment_variants external_tyre_offers product_variants'.split(' ')){
 const rows=[]
 const fields=table==='external_tyre_offers'?'id,size_id,name,brand_name,seller_name,price_ngn,availability,checked_at':'*'
 do {
 const response=await fetch(process.env.SUPABASE_URL+'/rest/v1/'+table+'?select='+fields+'&order=id&limit=500&offset='+rows.length,{headers:{apikey:process.env.SUPABASE_PUBLISHABLE_KEY,Prefer:'count=exact'}})
 if(!response.ok){console.log(table,response.status,await response.text());process.exitCode=1;break}
 const page=await response.json()
 rows.push(...page)
 if(rows.length===Number(response.headers.get('content-range').split('/')[1])){
 fs.writeFileSync(dir+'/'+table+'.json',JSON.stringify(rows))
 console.log(table,rows.length,Object.keys(rows[0]||{}).filter(k=>/image|logo|photo/.test(k)).map(k=>[k,...new Set(rows.filter(r=>r[k]).map(r=>r[k].split('/')[2]))]).map(a=>a.slice(0,6)))
 break
 }
 if(!page.length) throw Error(table)
 }while(true)
}
