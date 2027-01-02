const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8');
const {rows,updated}=JSON.parse(read('catalogo-publico.json'));
test('205 current real public references; only public-facing fields',()=>{
 assert.equal(updated,'2027-01-02'); assert.equal(rows.length,205);assert.equal(new Set(rows.map(r=>r.sku)).size,205);
 assert.equal(new Set(rows.map(r=>r.category)).size,20);
 const keys=['category','description','name','presentation','price','sku'];for(const row of rows){assert.deepEqual(Object.keys(row).sort(),keys);assert.ok(row.name&&row.sku);assert.ok(row.price===null||Number.isFinite(row.price));}
 assert.equal(rows.find(r=>r.sku==='7804918452073').name,'BENTLEY GEL LUBRICANTE CLIMAX CONTROL');
});
test('Catalog filters and pagination cover all categories',async()=>{
 const {catalogRows,pageRows,GROUPS}=await import('../propuesta-core.js');
 const keys=Object.keys(GROUPS).filter(k=>k!=='all');assert.equal(keys.reduce((n,k)=>n+catalogRows(rows,{}, {collection:k}).length,0),205);
 const match=catalogRows(rows,{}, {query:'7804918452073'});assert.equal(match.length,1);assert.equal(match[0].price,6500);
 assert.equal(catalogRows(rows,{}, {query:'proteccion solar',category:'Protección solar'}).length,2);
 const sorted=catalogRows(rows,{}, {sort:'priceAsc'});const priced=sorted.filter(r=>r.price!==null);assert.ok(priced[0].price<=priced.at(-1).price);assert.equal(sorted.at(-1).price,null);
 assert.equal(pageRows(rows,2,12).first,13);assert.equal(pageRows(rows,18,12).last,205);
});
test('No private endpoints or private photo metadata; paused project, accessible paths',()=>{
 const page=read('index.html'),script=read('propuesta.js'),service=read('propuesta-servicios.js'),list=read('catalogo.html');
 assert.match(page,/Proyecto actualmente en pausa/);assert.match(page,/no se reciben compras, reservas ni pedidos/);
 assert.ok(!/farmajovi-web-laboratorio|care-seed|care-references|product-cutouts|product-refs|\/api\/catalog|La Florida/i.test(page+script+service+list));
 assert.match(script,/fetch\('\.\/catalogo-publico\.json'/);assert.ok(!/method:\s*['"]POST/.test(script+service));
 for(const id of ['precios','catalogo','nosotros','servicios','noticias','turnos','comparador-anticonceptivos','galeria','informacion','orientacion','faq','contacto','assistantPanel'])assert.ok(page.includes('id="'+id+'"'),id);
 assert.match(page,/rel="canonical" href="https:\/\/farmaciafarmajovi-max.github.io\/FarmaJovi\/"/);
 assert.match(list,/205 referencias/);assert.equal((list.match(/<li>/g)||[]).length,205);
 assert.match(service,/noticia\.html\?id=/);
});

test('192 approved exact-SKU public image files, 13 pending; no private metadata',async()=>{
 const refs=JSON.parse(read('catalogo-fotos.json')),keys=Object.keys(refs),ids=new Set(rows.map(r=>r.sku));
 assert.equal(keys.length,192); assert.equal(keys.filter(k=>ids.has(k)).length,192);
 for(const k of keys){assert.deepEqual(Object.keys(refs[k]),['6971075392298','6936097112705'].includes(k)?['image','adapted']:['image']);assert.equal(refs[k].image,'product-photos/'+k+'.webp');const file=fs.readFileSync(path.join(root,refs[k].image));assert.equal(file.subarray(0,4).toString(),'RIFF');assert.equal(file.subarray(8,12).toString(),'WEBP');}
 assert.equal(fs.readdirSync(path.join(root,'product-photos')).length,192);
 const {catalogRows}=await import('../propuesta-core.js');
 assert.equal(catalogRows(rows,refs,{photos:'reference'}).length,192);
 assert.equal(catalogRows(rows,refs,{photos:'missing'}).length,13);
 const list=read('catalogo.html'),page=read('index.html'),script=read('propuesta.js');
 assert.equal((list.match(/href="product-photos\//g)||[]).length,192);
 assert.equal((list.match(/Foto pendiente<\/li>/g)||[]).length,13);
 assert.ok(page.includes('value="reference">Con foto')&&page.includes('value="missing">Pendiente'));
 assert.ok(script.includes("loading='lazy'")&&script.includes('Foto referencial'));
 assert.equal(rows.find(r=>r.sku==='3800032904553').name,'BILKA PASTA DENTAL CHIOS MASTIHA');
 const uc=rows.find(r=>r.sku==='7809576419642'); assert.equal(uc.price,null);assert.equal(uc.presentation,'Presentación por verificar');assert.equal(refs[uc.sku],undefined);
});

test('Confirmed oral Aloe and new bottle photograph, prices intact',()=>{
 const aloe=rows.find(r=>r.sku==='850052411312'), bottle=rows.find(r=>r.sku==='3030'), refs=JSON.parse(read('catalogo-fotos.json'));
 assert.equal(aloe.category,'Suplementos');assert.match(aloe.description,/consumo oral/);assert.equal(aloe.price,8000);
 assert.equal(bottle.price,500);assert.equal(refs['3030'].image,'product-photos/3030.webp');
 assert.match(read('catalogo.html'),/Suplementos \(74\)/);assert.match(read('catalogo.html'),/Corporal \(10\)/);
});

test('Adapted references disclose digital alteration and retain actual presentation',()=>{
 const refs=JSON.parse(read('catalogo-fotos.json')),u=rows.find(r=>r.sku==='6936097112705');
 assert.equal(u.presentation,'142 Grs');assert.equal(u.price,4500);assert.equal(refs[u.sku].adapted,true);
 assert.equal(refs['6971075392298'].adapted,true);assert.match(read('propuesta.js'),/Imagen ilustrativa adaptada digitalmente/);
});

test('Revised Aquaphor and L-triptófano file URLs invalidate stale browser caches',()=>{
 const script=read('propuesta.js'),list=read('catalogo.html');
 assert.match(script,/const src=photoUrl\(ref\?\.image\)/);assert.match(script,/local\?photoUrl\(url\)/);
 for(const id of ['4005800223136','7809576419888']){assert.ok(script.includes('product-photos/'+id+'.webp'));assert.ok(list.includes('product-photos/'+id+'.webp?v=20270102v'))}
});
