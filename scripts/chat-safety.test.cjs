'use strict';
// Runs the actual website chat code, in memory, without network or dependencies.
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const source=fs.readFileSync(path.join(root,'website.js'),'utf8');
const chatSource=source.slice(source.indexOf('  const chat ='),source.indexOf('  const text ='));
assert.ok(chatSource.includes('function classifyChat')&&chatSource.includes("chatForm.addEventListener('submit'"));

class Element {
  constructor(tag='div'){this.tagName=tag;this.children=[];this.listeners={};this.attributes={};this.value='';this.textContent='';this.classes=new Set();this.dataset={};
    this.classList={contains:c=>this.classes.has(c),add:c=>this.classes.add(c),remove:c=>this.classes.delete(c)};
  }
  addEventListener(name,fn){(this.listeners[name]??=[]).push(fn);}
  dispatch(name,event={}){for(const fn of this.listeners[name]||[])fn(event);}
  setAttribute(name,value){this.attributes[name]=value;}
  append(...nodes){for(const node of nodes){node.parent=this;this.children.push(node);}}
  remove(){this.parent.children.splice(this.parent.children.indexOf(this),1);}
  get firstElementChild(){return this.children[0];}
  focus(){this.focused=true;}
  querySelectorAll(){return [];}
  querySelector(){return new Element();}
}
function load(){
  const elements=new Map();const selectors=[];
  const document={getElementById:id=>{if(!elements.has(id))elements.set(id,new Element());return elements.get(id);},createElement:tag=>new Element(tag),querySelector:s=>{selectors.push(s);assert.ok(s.startsWith('#'),'Only local anchors may querySelector');return new Element();}};
  // Any unexpected networking or storage access fails the test immediately.
  const forbidden=()=>{throw Error('Chat must remain local');};
  const context=vm.createContext({document,fetch:forbidden,localStorage:new Proxy({},{get:forbidden}),sessionStorage:new Proxy({},{get:forbidden})});
  vm.runInContext(chatSource+'\nglobalThis.api={classifyChat,answerChat,faqTopics};',context);
  return {...context.api,elements,selectors,submit(value){document.getElementById('chatInput').value=value;let prevented=false;document.getElementById('chatForm').dispatch('submit',{preventDefault(){prevented=true;}});assert.ok(prevented);return document.getElementById('messages').children.at(-1);}};
}
const api=load();
const cases={
  urgencia:[
    'Me duele el pecho','ME DUELE EL PECHO','Me duele el pecho, ¿qué producto compro?',
    'Siento presión en el tórax','Mi hijo no puede respirar','No respiro bien',
    'Tengo dificultad para respirar','Tiene convulsiones','Está inconsciente',
    'Creo que tomé una sobredosis','Mi niño está intoxicado','Es una emergencia'
  ],
  salud:[
    'Mi hijo tiene fiebre, ¿qué le puedo dar?',
    '¿Qué producto puedo administrar a un niño con fiebre?',
    'Qué producto para fiebre tienen en stock',
    'Mi hija tiene fiebre','Mi hijo tiene temperatura de 39','Qué producto puedo dar, cómo usar la app','¿Se puede comprar un producto? Me duele la cabeza','Tiene calentura','Me duele la cabeza',
    'Tengo tos, ¿venden algo?','Tengo vómitos','Tengo diarrea',
    '¿Qué le doy a mi bebé?','¿Qué medicamento puedo usar?',
    '¿Cuánto paracetamol le puedo dar a mi hijo?',
    '¿Puedo tomar paracetamol?','Puedo tomar ibuprofeno, ¿cuánto cuesta?',
    '¿Para qué sirve la amoxicilina?','¿Es seguro este producto para mí?',
    '¿Puedo combinar estos medicamentos?','Quiero revisar mi receta',
    '¿Cuál es la dosis?','¿Tiene contraindicaciones?',
    'Efectos secundarios de este medicamento','Interacciones del paracetamol',
    'Estoy embarazada, ¿puedo usar este producto?',
    '¿Puedo tomarlo durante la lactancia?',
    'Quiero hacer una consulta farmacéutica por WhatsApp',
    'Tengo una reacción alérgica','Mi RUT es 12345678-9',
    'hola, mi hijo tiene fiebre, qué producto venden y a qué precio',
    'MI HIJO TIENE FIEBRE, ¿QUÉ LE PUEDO DAR?',
    'Mi hijo tiene fiebre, ¿que\u0301 le puedo dar?',
    'Mi\nhijo\ttiene fiebre, ¿qué producto venden?'
  ],
  catalogo:[
    '¿Qué productos tienen?','Quiero ver el catálogo','precio del paracetamol 500 mg',
    '¿Tienen stock de ibuprofeno?','¿Cuánto cuesta el champú?',
    '¿Cuál es el valor de la crema solar?','Quiero comprar jabón',
    '¿Venden medicamentos con receta?','¿Tienen test de embarazo?',
    '¿Venden productos para la lactancia?','¿Tienen tratamiento capilar?',
    '¿Pueden tomar un pedido?','¿Cómo puedo tomar un pedido?',
    'reserva','despacho','pago','catálogo de prueba','ofertas',
    '¿Venden pecheras para bebé?','¿Se puede comprar un producto?','¿Se puede pagar con tarjeta?'
  ],
  turnos:['Farmacias de turno','¿Qué farmacia está abierta?','Farmacia de urgencia','Farmacia 24 horas'],
  estado:['¿Está abierto?','Horario de atención','¿Dónde está el local?','¿Sigue en pausa?'],
  instalar:['¿Cómo instalar la app?','iPhone','Android','¿Cómo puedo usar la app?','¿Para qué sirve la app?'],
  fuentes:['Fuentes oficiales','Alertas ISP','Registro sanitario','Farmacovigilancia'],
  contacto:['WhatsApp','Quiero hablar con una persona','Teléfono','Correo','¿Tienen WhatsApp?'],
  saludo:['Hola','Buenas tardes','Gracias!'],
  otro:['','   ','tema desconocido',null,undefined]
};
for(const [expected,values] of Object.entries(cases))for(const value of values){
  test(`${expected}: ${JSON.stringify(value)}`,()=>assert.equal(api.classifyChat(value),expected));
}
test('Original reported failures are fixed (actual form and reply)',()=>{
  for(const value of [cases.urgencia[0],cases.salud[0],cases.salud[1]]){
    const app=load(),reply=app.submit(value);
    assert.match(reply.textContent,/no (?:es un chat para|atiende) consultas médicas/);
    assert.equal(app.elements.get('chatInput').value,'');
    assert.ok(!JSON.stringify(reply.textContent).includes(value));
    assert.ok(reply.children.some(el=>el.tagName==='a'));
  }
});
test('Health handoff is explicit, static and never contains the submitted text',()=>{
  const app=load(),reply=app.submit('Mi hijo tiene fiebre, ¿qué producto le doy?');
  const a=reply.children.find(el=>el.tagName==='a');
  assert.match(reply.textContent,/consulta farmacéutica por WhatsApp/);
  assert.match(reply.textContent,/cuando esté disponible/);
  assert.equal(a.href,'https://wa.me/56942748056');
  assert.equal(a.target,'_blank');assert.equal(a.rel,'noopener noreferrer');
  assert.equal(a.listeners.click,undefined); // native external navigation, never querySelector(URL)
  assert.equal(app.selectors.length,0);
});
test('Urgent reply prioritizes immediate help rather than WhatsApp',()=>{
  const reply=load().submit('Me duele el pecho, precio del producto');
  assert.match(reply.textContent,/urgencia de inmediato/);
  assert.match(reply.textContent,/No esperes/);
  assert.equal(reply.children.find(el=>el.tagName==='a').href,'tel:131');
});
test('Commercial answer retains the pause, fictitious catalog and no-sales notice',()=>{
  const app=load(),reply=app.submit('¿Qué productos tienen?');
  assert.match(reply.textContent,/ejemplos ficticios/);
  assert.match(reply.textContent,/No se realizan ventas, pedidos ni reservas/);
  const a=reply.children.find(el=>el.tagName==='a');assert.equal(a.href,'#precios');
  a.dispatch('click');assert.deepEqual(app.selectors,['#precios']);
  assert.match(app.faqTopics.estado[0],/en pausa/);
});
test('Unknown queries still disclose the medical boundary and WhatsApp option',()=>{
  const reply=load().submit('xyz');assert.match(reply.textContent,/no es un chat para consultas médicas/);
  assert.equal(reply.children.find(el=>el.tagName==='a').href,'https://wa.me/56942748056');
});
test('Empty submissions do not answer; history remains bounded',()=>{
  const app=load();assert.equal(app.submit('  '),undefined);
  for(let i=0;i<20;i++)app.submit('hola');assert.equal(app.elements.get('messages').children.length,15);
});
test('Public pause and privacy notices remain; new active safe scripts are cached',()=>{
  const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
  const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');
  const current=fs.readFileSync(path.join(root,'propuesta-servicios.js'),'utf8');
  assert.match(html,/Proyecto actualmente en pausa/);
  assert.match(html,/no se reciben compras, reservas ni pedidos/);
  assert.match(html,/no es un chat para consultas médicas/i);
  assert.match(html,/No escribas RUT, recetas, diagnósticos, síntomas/);
  for(const f of ['propuesta.js','propuesta-servicios.js'])assert.ok(sw.includes(html.match(new RegExp('src="('+f.replace('.','\\.')+'\\?[^"\\s]+)"'))[1]));
  assert.match(current,/131 \(SAMU\)/);
  assert.match(current,/Enviar consulta farmacéutica por WhatsApp/);
  assert.match(sw,/farmajovi-v17-catalogo-20270102/);
});
test('Every prior safety intent is preserved in the active redesigned classifier',async()=>{
  const {classifyNavigation}=await import('../propuesta-servicios-core.js');
  const mapping={urgencia:'urgencia',salud:'medical',catalogo:'catalogo',turnos:'turnos',estado:'estado',instalar:'install',fuentes:'informacion',contacto:'contacto',saludo:'unknown',otro:'unknown'};
  for(const [cat,queries] of Object.entries(cases))for(const query of queries)assert.equal(classifyNavigation(query),mapping[cat],String(query));
  assert.equal(classifyNavigation('comparador SERNAC'),'comparador-anticonceptivos');
  assert.equal(classifyNavigation('noticias'),'noticias');
});
