import { put, get } from '@vercel/blob';
const seed={settings:{name:'Client Shopping Website',whats:''},products:[
{name:'Hijab',cat:'Hijabs',price:'Price on enquiry',desc:'Beautiful hijabs available — enquire for colours and styles.',emoji:'🧕'},
{name:'Waist Beads',cat:'Waist Beads',price:'Price on enquiry',desc:'Waist beads available — enquire for styles and sizes.',emoji:'📿'},
{name:'Glasses',cat:'Glasses',price:'Price on enquiry',desc:'Glasses available — enquire for available frames.',emoji:'👓'},
{name:'Hand Henna Design',cat:'Henna Designs',price:'Price on enquiry',desc:'Book a hand henna design by enquiry.',emoji:'✋'}],enquiries:[]};
async function load(){try{const r=await get('store.json',{access:'private'});if(!r)return structuredClone(seed);return JSON.parse(await new Response(r.stream).text())}catch{return structuredClone(seed)}}
async function save(d){await put('store.json',JSON.stringify(d),{access:'private',addRandomSuffix:false,allowOverwrite:true,contentType:'application/json'})}
export default async function handler(req,res){
 const data=await load();
 if(req.method==='GET')return res.json({settings:data.settings,products:data.products});
 if(req.method!=='POST')return res.status(405).end();
 const b=req.body||{};
 if(b.action==='enquiry'){data.enquiries.unshift({name:b.name||'Customer',phone:b.phone||'',items:b.items||[],note:b.note||'',date:new Date().toISOString()});await save(data);return res.json({ok:true})}
 if(req.headers['x-admin-password']!==process.env.ADMIN_PASSWORD)return res.status(401).json({error:'Wrong admin password'});
 if(b.action==='login')return res.json({ok:true,enquiries:data.enquiries});
 if(b.action==='add'){data.products.unshift(b.product);await save(data);return res.json({ok:true,products:data.products})}
 if(b.action==='delete'){data.products.splice(b.index,1);await save(data);return res.json({ok:true,products:data.products})}
 if(b.action==='settings'){data.settings=b.settings;await save(data);return res.json({ok:true,settings:data.settings})}
 return res.status(400).json({error:'Unknown action'});
}
