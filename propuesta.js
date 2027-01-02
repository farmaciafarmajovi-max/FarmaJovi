import {GROUPS,inCollection,categoriesFor,priceValue,money,referenceFor,catalogRows,pageRows} from './propuesta-core.js?v=1';
const $=id=>document.getElementById(id);
let refs=Object.freeze({});
const filters={collection:'all',category:'',query:'',photos:'',sort:'default'};
let rows=[],revision=null,page=1,connected=false,loading=true,warned=false,inFlight=false,restoreFocus=null;
const node=(tag,text,cls)=>{const el=document.createElement(tag);if(text!==null&&text!==undefined)el.textContent=text;if(cls)el.className=cls;return el};
const imagePath=x=>typeof x==='string'&&/^product-photos\/[0-9]+\.webp$/.test(x)?x:null;
const photoUrl=x=>{const path=imagePath(x);if(!path)return null;const version={'product-photos/4005800223136.webp':'20270102v16','product-photos/7809576419888.webp':'20270102v17'}[path];return version?path+'?v='+version:path};
const safeExternal=x=>{try{const u=new URL(x);return u.protocol==='https:'||u.protocol==='http:'?u.href:null}catch{return null}};
function categoryArt(row){const group=Object.keys(GROUPS).find(k=>k!=='all'&&inCollection(row,k))||'all';const el=node('div',null,'public-category-art '+group);const icons={skin:'<path d="M12 2C8 7 5 11 5 15a7 7 0 0 0 14 0c0-4-3-8-7-13Z"/><path d="M9 15c0 2 1 3 3 3"/>',sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M19 5l-2 2M7 17l-2 2"/>',hygiene:'<path d="M9 3h6v4H9zM8 7h8v3l2 2v8H6v-8l2-2V7Zm0 7h8"/>',wellness:'<path d="M4 15c0-6 6-10 16-11 0 10-4 16-10 16a6 6 0 0 1-6-5Zm2 3 9-9"/>',family:'<circle cx="8" cy="7" r="3"/><circle cx="17" cy="9" r="2.5"/><path d="M2 20v-3a6 6 0 0 1 12 0v3m1-6a4.5 4.5 0 0 1 7 3.7V20"/>',all:'<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8v8m-4-4h8"/>'};const icon=document.createElementNS('http://www.w3.org/2000/svg','svg');icon.setAttribute('viewBox','0 0 24 24');icon.setAttribute('fill','none');icon.setAttribute('stroke','currentColor');icon.setAttribute('stroke-width','1.4');icon.setAttribute('aria-hidden','true');icon.innerHTML=icons[group]||icons.all;el.append(icon);return el;}
function photoPlaceholder(){const el=node('div',null,'missing-photo'),svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('fill','none');svg.setAttribute('stroke','currentColor');svg.setAttribute('stroke-width','1.35');svg.setAttribute('aria-hidden','true');const p=document.createElementNS('http://www.w3.org/2000/svg','path');p.setAttribute('d','M3 4h18v16H3zM3 17l5-5 4 4 3-3 6 6M16 9h.01');svg.append(p);el.append(svg,node('span','Fotografía pendiente'));return el}
function addPhoto(wrapper,row,ref){const src=photoUrl(ref?.image);if(!src){wrapper.append(categoryArt(row));return}const img=node('img');img.src=src;img.alt=(ref?.adapted?'Imagen ilustrativa adaptada de ':'Imagen de referencia de ')+row.name;img.loading='lazy';img.decoding='async';img.onerror=()=>{wrapper.replaceChildren(photoPlaceholder());const badge=wrapper.parentElement?.querySelector('.photo-status');if(badge)badge.textContent='Foto pendiente'};wrapper.append(img)}
function productCard(row){
 const ref=referenceFor(row,refs),card=node('article',null,'product-card'),imageButton=node('button',null,'product-image-button');imageButton.type='button';imageButton.setAttribute('aria-label','Ver información de '+row.name);
 const photo=node('div',null,'product-image');addPhoto(photo,row,ref);imageButton.append(photo,node('span',imagePath(ref?.image)?(ref?.adapted?'Imagen adaptada':'Foto referencial'):'Foto pendiente','photo-status'));imageButton.onclick=()=>showDetail(row,imageButton);
 const cp=node('div',null,'product-copy');cp.append(node('span',row.category||'Sin clasificar','product-category'),node('h3',row.name,'product-name'));const presentation=row.presentation||ref?.presentation;if(presentation)cp.append(node('p',presentation,'product-presentation'));
 cp.append(node('p','SKU '+(row.sku||'pendiente'),'product-sku'));
 const bottom=node('div',null,'product-bottom'),price=node('div');price.append(node('span','Precio referencial','price-label'),node('strong',money(row.price),'product-price'));
 const detail=node('button','Ver ficha','product-details');detail.type='button';detail.setAttribute('aria-label','Ver ficha de '+row.name);detail.onclick=()=>showDetail(row,detail);bottom.append(price,detail);cp.append(bottom);card.append(imageButton,cp);return card;
}
function external(parent,label,url,local=false){
 const href=local?photoUrl(url):safeExternal(url);if(!href)return;const a=node('a',label);a.href=href;a.target='_blank';a.rel='noopener noreferrer';parent.append(a)
}
function showDetail(row,button){
 const ref=referenceFor(row,refs);restoreFocus=button;
 const grid=node('div',null,'detail-grid'),photo=node('div',null,'detail-visual');addPhoto(photo,row,ref);
 const copy=node('div',null,'detail-copy'),cat=node('span',row.category||'Sin clasificar','product-category'),heading=node('h2',row.name);heading.id='dialog-title';copy.append(cat,heading,node('p','SKU: '+(row.sku||'pendiente')));
 if(row.presentation||ref?.presentation)copy.append(node('p',row.presentation||ref.presentation));
 const price=node('div');price.append(node('span','Precio referencial','price-label'),node('strong',money(row.price),'product-price'));copy.append(price);
 copy.append(node('p','Proyecto en pausa. Este precio no constituye una oferta comercial ni confirma disponibilidad.'));
 if(row.description||ref?.description)copy.append(node('p',row.description||ref.description));
 if(imagePath(ref?.image)){const source=node('details',null,'detail-source');source.append(node('summary',ref.adapted?'Sobre esta imagen':'Sobre esta fotografía'),node('p',ref.adapted?'Imagen ilustrativa adaptada digitalmente a partir de una referencia proporcionada. No es una fotografía exacta del envase; prevalece la presentación indicada en la ficha.':'Imagen referencial del producto, preparada con permiso de uso. El diseño del envase puede variar.'));external(source,ref.adapted?'Ampliar imagen':'Ampliar fotografía',ref.image,true);copy.append(source)}
 else copy.append(node('p','Fotografía pendiente de incorporación. La ilustración representa la categoría, no el envase del producto.'));
 grid.append(photo,copy);$('dialog-content').replaceChildren(grid);if(!$('product-dialog').open)$('product-dialog').showModal();
}
function syncFilters(){
 filters.query=$('search').value;filters.category=$('category').value;filters.photos=$('photos').value;filters.sort=$('sort').value
}
function refreshCategories(){
 const select=$('category'),sel=filters.category;select.replaceChildren(new Option('Todas las categorías',''));
 for(const c of categoriesFor(rows,filters.collection))select.add(new Option(c,c));select.value=[...select.options].some(o=>o.value===sel)?sel:'';filters.category=select.value;
 for(const btn of $('collections').querySelectorAll('[data-collection]')){const key=btn.dataset.collection;btn.setAttribute('aria-pressed',String(key===filters.collection));btn.querySelector('[data-count]').textContent=rows.filter(r=>inCollection(r,key)).length+' referencias'}
}
function render(){
 const grid=$('product-grid'),empty=$('catalog-empty'),pagination=$('pagination');
 if(loading&&!rows.length){grid.setAttribute('aria-busy','true');$('result-count').textContent='Cargando referencias…';return;}
 grid.setAttribute('aria-busy','false');grid.replaceChildren();
 if(!rows.length&&!connected){$('result-count').textContent='Catálogo no disponible por el momento';$('photos-summary').textContent='';empty.hidden=false;$('empty-title').textContent='No se pudo cargar el catálogo';$('empty-message').textContent='Revisa tu conexión. No se muestran precios si no se puede cargar el catálogo.';$('empty-action').textContent='Volver a intentar';$('empty-action').onclick=refresh;pagination.hidden=true;return}
 const filtered=catalogRows(rows,refs,filters),slice=pageRows(filtered,page,12);page=slice.current;const withPhoto=rows.filter(r=>referenceFor(r,refs)).length;
 $('result-count').textContent=filtered.length+(filtered.length===1?' referencia':' referencias')+(filtered.length?' · '+slice.first+'–'+slice.last:'');
 $('photos-summary').textContent=withPhoto+' con foto · '+(rows.length-withPhoto)+' pendientes · precios referenciales';
 for(const row of slice.rows)grid.append(productCard(row));
 empty.hidden=filtered.length!==0;if(!filtered.length){$('empty-title').textContent='No encontramos coincidencias';$('empty-message').textContent='Prueba con otra palabra, un SKU o una categoría distinta.';$('empty-action').textContent='Limpiar filtros';$('empty-action').onclick=reset;}
 pagination.hidden=slice.total<=1;$('page-label').textContent='Página '+page+' de '+slice.total;$('prev').disabled=page===1;$('next').disabled=page===slice.total;
}
function reset(){filters.collection='all';filters.category='';$('search').value='';$('category').value='';$('photos').value='';$('sort').value='default';syncFilters();page=1;refreshCategories();render()}
function setCollection(key){filters.collection=Object.hasOwn(GROUPS,key)?key:'all';filters.category='';$('category').value='';page=1;refreshCategories();syncFilters();render()}
function readFilters(){syncFilters();page=1;render()}
function setPage(delta){page+=delta;render();$('result-top').scrollIntoView({block:'start',behavior:'instant'});}
async function refresh(){
 if(inFlight)return;inFlight=true;
 try{
  const res=await fetch('./catalogo-publico.json',{method:'GET',cache:'no-cache',headers:{Accept:'application/json'}});
  if(!res.ok)throw Error('No fue posible consultar el catálogo');
  const data=await res.json();if(!Array.isArray(data.rows)||typeof data.updated!=='string')throw Error('Respuesta de catálogo inválida');
  let nextRefs=refs;
  try{const photoRes=await fetch('./catalogo-fotos.json',{method:'GET',cache:'no-cache',headers:{Accept:'application/json'}});
   if(!photoRes.ok)throw Error('Fotografías no disponibles');
   const photos=await photoRes.json();if(!photos||Array.isArray(photos)||typeof photos!=='object')throw Error('Catálogo de fotos inválido');
   const validated=Object.create(null);
   for(const row of data.rows){const sku=String(row.sku);const ref=Object.hasOwn(photos,sku)?photos[sku]:null;if(imagePath(ref?.image)===('product-photos/'+sku+'.webp'))validated[sku]={image:ref.image,adapted:ref.adapted===true}}
   nextRefs=Object.freeze(validated);
  }catch{/* La consulta del catálogo funciona aun sin el archivo de fotografías. */}
  const changed=revision!==data.updated||!connected||JSON.stringify(refs)!==JSON.stringify(nextRefs);
  refs=nextRefs;rows=data.rows.filter(r=>r&&typeof r.name==='string'&&r.name.trim());revision=data.updated;connected=true;loading=false;warned=false;
  $('connection-dot').className='connection-dot connected';$('connection-label').textContent='Catálogo informativo';
  $('connection-detail').textContent=rows.length+' referencias · solo visualización';
  if(changed){refreshCategories();render()}
 }catch{
  connected=false;loading=false;$('connection-dot').className='connection-dot offline';$('connection-label').textContent=rows.length?'Sin conexión · última consulta':'Catálogo sin conexión';
  $('connection-detail').textContent=rows.length?'Datos previamente cargados, no actualizados':'Vuelve a intentar';
  if(!warned){warned=true;render()}
 }finally{inFlight=false}
}
$('filters').addEventListener('submit',e=>e.preventDefault());$('search').addEventListener('input',readFilters);for(const id of ['category','photos','sort'])$(id).addEventListener('change',readFilters);
for(const btn of $('collections').querySelectorAll('[data-collection]'))btn.onclick=()=>setCollection(btn.dataset.collection);
$('reset').onclick=reset;$('prev').onclick=()=>setPage(-1);$('next').onclick=()=>setPage(1);
for(const id of ['dialog-close','dialog-back'])$(id).onclick=()=>$('product-dialog').close();
$('product-dialog').addEventListener('click',e=>{if(e.target===$('product-dialog'))$('product-dialog').close()});
$('product-dialog').addEventListener('close',()=>restoreFocus?.isConnected&&restoreFocus.focus());
const filterToggle=$('mobile-filter-toggle'),filterExtras=$('filter-extras');filterToggle.onclick=()=>{const open=filterToggle.getAttribute('aria-expanded')!=='true';filterToggle.setAttribute('aria-expanded',String(open));filterExtras.classList.toggle('open',open)};const menu=$('menu-toggle'),nav=$('site-nav');menu.onclick=()=>{const open=menu.getAttribute('aria-expanded')!=='true';menu.setAttribute('aria-expanded',String(open));menu.setAttribute('aria-label',open?'Cerrar menú':'Abrir menú');nav.classList.toggle('open',open)};for(const a of nav.querySelectorAll('a'))a.onclick=()=>{menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-label','Abrir menú');nav.classList.remove('open')};
$('year').textContent=String(new Date().getFullYear());
refresh();document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()});window.addEventListener('focus',refresh);
