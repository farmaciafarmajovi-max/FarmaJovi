export const GROUPS=Object.freeze({
 all:null,
 skin:['Facial','Corporal','Capilar','Labios','Manicura y accesorios','Perfumería y accesorios'],
 hygiene:['Higiene bucal','Desodorantes','Higiene personal','Higiene íntima','Higiene nasal','Afeitado y depilación'],
 sun:['Protección solar','Repelentes','Bronceadores'],
 wellness:['Suplementos'],
 family:['Bebés','Higiene adulto','Bienestar íntimo','Guantes']
});
export const norm=value=>String(value??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('es-CL');
export const priceValue=p=>p===null||p===''||p===undefined||!Number.isFinite(Number(p))||Number(p)<0?null:Number(p);
export const money=p=>priceValue(p)===null?'Precio pendiente':new Intl.NumberFormat('es-CL',{style:'currency',currency:'CLP',maximumFractionDigits:0}).format(priceValue(p));
export function referenceFor(row,refs){return Object.hasOwn(refs,row.sku)?refs[row.sku]:null}
export function inCollection(row,key){return key==='all'||(GROUPS[key]||[]).includes(row.category)}
export function categoriesFor(rows,collection='all'){return [...new Set(rows.filter(r=>inCollection(r,collection)).map(r=>r.category).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'es'))}
const categoryPriority=['Protección solar','Facial','Corporal','Higiene bucal','Capilar','Desodorantes','Suplementos','Bebés','Bienestar íntimo','Repelentes','Higiene personal','Afeitado y depilación'];
const byName=(a,b)=>a.name.localeCompare(b.name,'es')||String(a.sku).localeCompare(String(b.sku));
function editorialOrder(rows,refs){
 // Round-robin across categories, with existing reference images first. Never change catalog rows.
 const buckets=new Map();for(const row of rows){const key=row.category||'Sin clasificar';if(!buckets.has(key))buckets.set(key,[]);buckets.get(key).push(row)}
 const keys=[...buckets.keys()].sort((a,b)=>(categoryPriority.includes(a)?categoryPriority.indexOf(a):100)-(categoryPriority.includes(b)?categoryPriority.indexOf(b):100)||a.localeCompare(b,'es'));
 for(const bucket of buckets.values())bucket.sort((a,b)=>Number(!!referenceFor(b,refs))-Number(!!referenceFor(a,refs))||byName(a,b));
 const result=[];while(result.length<rows.length)for(const key of keys){const row=buckets.get(key).shift();if(row)result.push(row)}
 return result;
}
export function catalogRows(rows,refs,{collection='all',category='',query='',photos='',sort='default'}={}){
 const terms=norm(query).trim().split(/\s+/).filter(Boolean);
 const filtered=rows.filter(r=>r&&typeof r.name==='string'&&r.name.trim()&&inCollection(r,collection)&&(!category||r.category===category)&&(!photos||(photos==='reference'?!!referenceFor(r,refs):!referenceFor(r,refs)))&&terms.every(term=>norm([r.name,r.sku,r.category,r.presentation,referenceFor(r,refs)?.variant,referenceFor(r,refs)?.brand,referenceFor(r,refs)?.description].join(' ')).includes(term)));
 if(sort==='az')return filtered.sort(byName);
 if(sort==='priceAsc'||sort==='priceDesc')return filtered.sort((a,b)=>{const ap=priceValue(a.price),bp=priceValue(b.price);if(ap==null&&bp==null)return byName(a,b);if(ap==null)return 1;if(bp==null)return -1;return (sort==='priceAsc'?ap-bp:bp-ap)||byName(a,b)});
 return editorialOrder(filtered,refs);
}
export function pageRows(rows,page=1,pageSize=12){const total=Math.max(1,Math.ceil(rows.length/pageSize)),current=Math.max(1,Math.min(total,Math.trunc(page)||1)),start=(current-1)*pageSize;return {total,current,first:rows.length?start+1:0,last:Math.min(start+pageSize,rows.length),rows:rows.slice(start,start+pageSize)}}
