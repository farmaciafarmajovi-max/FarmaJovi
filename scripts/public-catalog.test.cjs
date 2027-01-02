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
 const sorted=catalogRows(rows,{}, {sort:'priceAsc'});assert.ok(sorted[0].price<=sorted.at(-1).price);
 assert.equal(pageRows(rows,2,12).first,13);assert.equal(pageRows(rows,18,12).last,205);
});
test('No private endpoints or private photography; paused project, accessible paths',()=>{
 const page=read('index.html'),script=read('propuesta.js'),service=read('propuesta-servicios.js'),list=read('catalogo.html');
 assert.match(page,/Proyecto actualmente en pausa/);assert.match(page,/no se reciben compras, reservas ni pedidos/);
 assert.ok(!/farmajovi-web-laboratorio|care-seed|care-references|product-cutouts|product-refs|\/api\/catalog|La Florida/i.test(page+script+service+list));
 assert.match(script,/fetch\('\.\/catalogo-publico\.json'/);assert.ok(!/method:\s*['"]POST/.test(script+service));
 for(const id of ['precios','catalogo','nosotros','servicios','noticias','turnos','comparador-anticonceptivos','galeria','informacion','orientacion','faq','contacto','assistantPanel'])assert.ok(page.includes('id="'+id+'"'),id);
 assert.match(page,/rel="canonical" href="https:\/\/farmaciafarmajovi-max.github.io\/FarmaJovi\/"/);
 assert.match(list,/205 referencias/);assert.equal((list.match(/<li>/g)||[]).length,205);
 assert.match(service,/noticia\.html\?id=/);
});
