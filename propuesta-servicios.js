import {classifyNavigation} from './propuesta-servicios-core.js?v=20270102';
const observeLoad=(el,fn)=>{if(!el)return;if(!('IntersectionObserver' in window)){fn();return}const io=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){io.disconnect();fn()}},{rootMargin:'350px'});io.observe(el)};
  const paths = {
    heart:'<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z"/>',
    search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
    pin:'<path d="M20 10c0 6-8 11-8 11S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
    shield:'<path d="m12 3 8 3v6c0 5-8 9-8 9s-8-4-8-9V6l8-3Z"/><path d="m8.5 12 2.5 2.5 4.5-5"/>',
    pill:'<path d="m9.5 4.5-5 5a7.1 7.1 0 0 0 10 10l5-5a7.1 7.1 0 0 0-10-10Z"/><path d="m7 7 10 10"/>',
    cross:'<path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6V3Z"/>',
    info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10v.1"/>',
    check:'<path d="m5 12 4 4L19 6"/>',
    clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    phone:'<path d="m5 3 4 1 1 4-2 2a14 14 0 0 0 6 6l2-2 4 1 1 4c-1 3-6 3-11-1S1 7 5 3Z"/>',
    chat:'<path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5H4l-1 2v-9.5A8.5 8.5 0 1 1 21 11.5Z"/><path d="M7 10h10m-10 4h6"/>',
    instagram:'<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.5 6.5h.01"/>',
    mail:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 6 9 7 9-7"/>'
  };
  const icon = name => '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">'+(paths[name]||paths.info)+'</svg>';
  const text = (tag,value,className) => {const el=document.createElement(tag);el.textContent=value;if(className)el.className=className;return el;};
  const safeUrl = value => {try{const u=new URL(value);return /^https?:$/.test(u.protocol)?u.href:null;}catch{return null;}};
  const link = (label,href,className='text-link') => {const el=text('a',label,className);el.href=href;el.target='_blank';el.rel='noopener noreferrer';return el;};
  const getJSON = async (url,options={}) => {const response=await fetch(url,{...options,cache:'no-store',signal:AbortSignal.timeout(14000)});if(!response.ok)throw Error('HTTP '+response.status);return response.json();};

  // News continues to read the same published records edited in the administrative panel.
  async function loadNews(){
    const grid=document.getElementById('newsGrid');
    grid.setAttribute('aria-busy','true');
    try{
      const rows=await getJSON('https://bwytvofvxbkdntsoipmf.supabase.co/rest/v1/news?select=id,created_at,title,excerpt,body,image_url,instagram_url,source_url&published=is.true&order=created_at.desc&limit=6',{headers:{apikey:'sb_publishable_vAgutfClE7NUInmPJEaSYg_-o6-KMIT'}});
      if(!Array.isArray(rows))throw Error('Invalid news response');
      grid.replaceChildren();
      if(!rows.length){grid.append(text('p','Pronto compartiremos nuevas noticias para nuestra comunidad.','newsEmpty'));return;}
      rows.forEach(n=>{
        const card=document.createElement('article');card.className='newsCard';
        const cover=safeUrl(n.image_url);if(cover){const image=document.createElement('img');image.className='newsCover';image.src=cover;image.alt=n.title||'Noticia FarmaJovi';image.loading='lazy';image.addEventListener('error',()=>image.remove(),{once:true});card.append(image);}
        const body=document.createElement('div');body.className='newsCard__body';
        const meta=document.createElement('div');meta.className='newsMeta';
        const date=new Date(n.created_at);const dateText=Number.isNaN(date.getTime())?'':date.toLocaleDateString('es-CL',{timeZone:'America/Santiago',day:'numeric',month:'short',year:'numeric'});
        meta.append(text('span','FARMAJOVI','newsTag'),text('span',dateText,'newsDate'));
        body.append(meta,text('h3',n.title||'Noticia'),text('p',n.excerpt||''));
        const detail=text('div',n.body||n.excerpt||'Consulta el detalle en la fuente oficial.','newsDetail');detail.hidden=true;detail.id='news-detail-'+n.id;
        const actions=document.createElement('div');actions.className='newsActions';
        const read=text('button','Leer noticia','btn soft newsReadRetry');read.type='button';read.setAttribute('aria-expanded','false');read.setAttribute('aria-controls',detail.id);
        read.addEventListener('click',()=>{detail.hidden=!detail.hidden;read.textContent=detail.hidden?'Leer noticia':'Ocultar noticia';read.setAttribute('aria-expanded',String(!detail.hidden));});
        const article=text('a','Abrir y compartir ↗','btn outline');article.href='noticia.html?id='+encodeURIComponent(n.id);
        actions.append(read,article);
        body.append(detail,actions);
        const sources=document.createElement('div');sources.className='officialLinks';
        for(const [label,url] of [['Fuente oficial ↗',n.source_url],['Instagram ↗',n.instagram_url]]){const safe=safeUrl(url);if(safe)sources.append(link(label,safe));}
        if(sources.children.length)body.append(sources);
        card.append(body);grid.append(card);
      });
    }catch{
      const error=text('div','No pudimos cargar las noticias en este momento.','newsEmpty');
      const retry=text('button','Volver a intentar','retry-button');retry.type='button';retry.addEventListener('click',loadNews);error.append(retry);grid.replaceChildren(error);
    }finally{grid.setAttribute('aria-busy','false');}
  }
  observeLoad(document.getElementById('noticias'),loadNews);

  // La Serena has continuous 24-hour pharmacies, not a daily rotating duty roster.
  // Directory telephone numbers are attributed separately from official address/hour records.
  const serena24h=[
    {local_id:'3580',local_nombre:'CRUZ VERDE',comuna_nombre:'LA SERENA',local_direccion:'Calle Gregorio Cordovez 510 (esquina Avenida Balmaceda)',local_telefono:'+56 51 222 3403',local_lat:'-29.903190742432812',local_lng:'-71.24985700383696',continuous:true,phoneSource:'https://www.mercantil.com/empresa/farmacias-cruz-verde/la-serena/300095584/esp/'},
    {local_id:'5990',local_nombre:'FARMACIA DR. AMIGO',comuna_nombre:'LA SERENA',local_direccion:'Avenida Balmaceda 438 (cercano a calle Gregorio Cordovez)',local_telefono:'+56 9 6306 0175',local_lat:'-29.903139589695808',local_lng:'-71.24986769830777',continuous:true,phoneSource:'https://farmacias24.cl/la-serena/'}
  ];
  let pharmacies=[],selectedCity='all',dutyState='loading';
  const norm=value=>String(value??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
  const val=(row,...keys)=>{for(const key of keys){if(row[key]!=null&&String(row[key]).trim())return String(row[key]).trim();}return '';};
  const activeTurnDate=(instant=new Date())=>{
    const parts=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:'America/Santiago',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(instant).map(({type,value})=>[type,value]));
    const date=new Date(Date.UTC(Number(parts.year),Number(parts.month)-1,Number(parts.day)));
    if(Number(parts.hour)<9)date.setUTCDate(date.getUTCDate()-1);
    return date.toISOString().slice(0,10);
  };
  let dutyDate=null,requestId=0,lastDutyCheck=0;
  const matchingTurnRows=(rows,date)=>{
    const local=rows.filter(row=>norm(val(row,'comuna_nombre','comuna'))==='coquimbo'&&val(row,'fecha').slice(0,10)===date);
    const unique=new Map(local.map(row=>[[val(row,'local_id'),norm(val(row,'local_nombre','nombre')),norm(val(row,'local_direccion','direccion'))].join('|'),row]));
    return unique.size===1?[...unique.values()]:[];
  };
  const grid=document.getElementById('turnosLiveGrid');
  const emptyTurnos = message => {const p=text('p',message+' ','turnosEmpty');p.append(link('Consultar fuente oficial ↗','https://seremienlinea.minsal.cl/asdigital/index.php?mfarmacias'));grid.replaceChildren(p);};
  function renderTurnos(){
    const rows=selectedCity==='la serena'?serena24h:selectedCity==='coquimbo'?pharmacies:[...serena24h,...pharmacies];
    grid.replaceChildren();
    const context=document.getElementById('pharmacyContext');
    if(context)context.textContent=selectedCity==='la serena'?'La Serena · 2 farmacias con atención continua 24 horas. No corresponden a un turno rotativo diario.':selectedCity==='coquimbo'?'Coquimbo · turno desde las 09:00 hasta las 08:59 del día siguiente, según Farmanet.':'La Serena: atención continua 24 horas · Coquimbo: turno diario de Farmanet.';
    rows.forEach(row=>{
      const card=document.createElement('article');card.className='turnoCard';
      const heading=document.createElement('div');heading.className='turnoTop';heading.append(text('h3',val(row,'local_nombre','nombre')||'Farmacia'),text('span',row.continuous?'24 horas':'De turno','turnoStatus'));
      const city=val(row,'comuna_nombre','comuna'),address=val(row,'local_direccion','direccion'),phone=val(row,'local_telefono','telefono');
      const destination=row.continuous&&row.local_lat&&row.local_lng?[row.local_lat,row.local_lng].join(','):[address,city].filter(Boolean).join(', ');
      const maps='https://www.google.com/maps/dir/?api=1&destination='+encodeURIComponent(destination);
      const mapView='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent([val(row,'local_nombre','nombre'),address,city].filter(Boolean).join(', '));
      const content=document.createElement('div');content.className='turnoBody';
      const meta=(name,label,value)=>{const item=document.createElement('div');item.className='turnoMeta';const pic=document.createElement('span');pic.className='line-icon';pic.setAttribute('aria-hidden','true');pic.innerHTML=icon(name);const copy=document.createElement('span');copy.append(text('b',label),document.createElement('br'),document.createTextNode(value));item.append(pic,copy);return item;};
      const opening=val(row,'funcionamiento_hora_apertura','hora_apertura'),closing=val(row,'funcionamiento_hora_cierre','hora_cierre');
      const hour=value=>/^\d{2}:\d{2}/.test(value)?value.slice(0,5):value;
      content.append(meta('pin',city,address||'Dirección no publicada'),meta('clock',row.continuous?'Horario de atención':'Horario de turno',row.continuous?'Atención continua · 24 horas, todos los días':opening&&closing?hour(opening)+' — '+hour(closing)+' hrs':'Consultar horario en la fuente oficial'));
      if(phone)content.append(meta('phone','Teléfono',phone));
      if(row.continuous){content.append(text('small','Confirma la atención y el teléfono antes de trasladarte. No es una verificación de apertura en tiempo real.'));}
      else content.append(text('small','Fecha del registro: '+val(row,'fecha')));
      const actions=document.createElement('div');actions.className='turnoActions';
      if(phone){const tel=text('a','Llamar','btn primary');tel.href='tel:'+phone.replace(/[^\d+]/g,'');actions.append(tel);}
      actions.append(link('Cómo llegar ↗',maps,'btn '+(phone?'soft':'primary')));
      card.append(heading,link('Ver local en Google Maps ↗',mapView,'turnoMap'),content,actions);
      if(row.continuous){const sources=document.createElement('div');sources.className='officialLinks pharmacy-sources';sources.append(link('Dirección y horario: Farmanet ↗','https://seremienlinea.minsal.cl/asdigital/index.php?mfarmacias'),link('Teléfono: directorio público ↗',row.phoneSource));card.append(sources);}
      grid.append(card);
    });
    if(selectedCity!=='la serena'&&!pharmacies.length){
      const message=dutyState==='loading'?'Consultando el turno de Coquimbo…':dutyState==='error'?'No fue posible consultar el turno de Coquimbo. Revisa el buscador oficial.':'Farmanet no devolvió un turno verificable para el período vigente de Coquimbo. Confirma en el buscador oficial.';
      const notice=text('p',message+' ','turnosEmpty');notice.append(link('Consultar fuente oficial ↗','https://seremienlinea.minsal.cl/asdigital/index.php?mfarmacias'));grid.append(notice);
    }
  }
  document.querySelector('.turnosFilters').addEventListener('click',event=>{const button=event.target.closest('[data-city]');if(!button)return;selectedCity=button.dataset.city;document.querySelectorAll('.turnosFilter').forEach(el=>{el.classList.toggle('active',el===button);el.setAttribute('aria-pressed',String(el===button));});if(!lastDutyCheck)loadTurnos();else renderTurnos();});
  async function loadTurnos(){
    const date=activeTurnDate(),seq=++requestId,source=document.querySelector('.turnosSource');
    if(dutyDate!==date){pharmacies=[];dutyDate=date;source.textContent='Consultando el nuevo período de turno de Coquimbo…';}
    lastDutyCheck=Date.now();grid.setAttribute('aria-busy','true');dutyState='loading';renderTurnos();
    try{
      const data=await getJSON('https://midas.minsal.cl/farmacia_v2/WS/getLocalesTurnos.php');
      const rows=Array.isArray(data)?data:(data.data||data.results||[]);
      if(!Array.isArray(rows))throw Error('Invalid duty response');
      if(seq!==requestId)return;
      if(activeTurnDate()!==date){loadTurnos();return;}
      pharmacies=matchingTurnRows(rows,date);
      dutyState='ready';
      renderTurnos();
      source.textContent=pharmacies.length?'Turno de Coquimbo consultado en Farmanet · '+new Date().toLocaleTimeString('es-CL',{timeZone:'America/Santiago',hour:'2-digit',minute:'2-digit'}):'Sin turno verificable para el período vigente de Coquimbo en Farmanet.';
     }catch{if(seq!==requestId)return;pharmacies=[];dutyState='error';source.textContent='No fue posible verificar el turno de Coquimbo en vivo.';renderTurnos();}
    finally{if(seq===requestId)grid.setAttribute('aria-busy','false');}
  }
  observeLoad(document.getElementById('turnos'),loadTurnos);
  const refreshDuty=()=>{if(lastDutyCheck&&(activeTurnDate()!==dutyDate||Date.now()-lastDutyCheck>=5*60*1000))loadTurnos();};
  const scheduleDuty=()=>{setTimeout(()=>{refreshDuty();scheduleDuty();},60000-Date.now()%60000+50);};
  scheduleDuty();
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshDuty();});
  window.addEventListener('focus',refreshDuty);

// Contact links in public version are explicit informational navigation.

// Safe, local navigation assistant. It does not transmit text or give medical recommendations.
const panel=document.getElementById('assistantPanel'),toggle=document.getElementById('assistantToggle'),input=document.getElementById('assistantInput'),messages=document.getElementById('assistantMessages');
const closeAssistant=()=>{panel.hidden=true;toggle.setAttribute('aria-expanded','false');toggle.setAttribute('aria-label','Abrir asistente FarmaJovi');toggle.focus()};
const openAssistant=()=>{panel.hidden=false;toggle.setAttribute('aria-expanded','true');toggle.setAttribute('aria-label','Cerrar asistente FarmaJovi');input.focus()};
toggle.onclick=()=>panel.hidden?openAssistant():closeAssistant();document.getElementById('assistantClose').onclick=closeAssistant;
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden)closeAssistant()});
const destinations={catalogo:['Catálogo de cuidado personal','Puedes explorar el catálogo y consultar sus precios referenciales. No permite compras ni reservas.'],'turnos':['Farmacias de turno','Revisa la información de Farmanet y confirma antes de trasladarte.'],'noticias':['Noticias FarmaJovi','Aquí puedes consultar publicaciones informativas y sus fuentes.'],'comparador-anticonceptivos':['Comparador SERNAC','El comparador oficial es informativo; no permite elegir un tratamiento sin orientación profesional.'],'contacto':['Canales de contacto','El proyecto está en pausa. Consulta la información institucional; no hay atención médica por este chat.'],'informacion':['Información útil','Puedes abrir recursos sanitarios oficiales.'],'nosotros':['Misión y visión','Conoce la misión y visión de FarmaJovi.']};
function say(result){
 const m=text('div',null,'assistant-message');
 if(result==='urgencia'){m.textContent='Este asistente no atiende consultas médicas ni emergencias. Busca atención de urgencia de inmediato o llama al 131 (SAMU). No esperes una respuesta por este chat ni por WhatsApp.';const a=text('a','Llamar al 131 (SAMU)');a.href='tel:131';m.append(document.createElement('br'),a);}
 else if(result==='medical'){m.textContent='Este asistente no es un chat para consultas médicas. No evalúa síntomas ni recomienda medicamentos, dosis o tratamientos. Puedes enviarnos tu consulta farmacéutica por WhatsApp; el equipo responderá cuando esté disponible. Si es una urgencia, busca atención de urgencia sin esperar respuesta.';const a=text('a','Enviar consulta farmacéutica por WhatsApp');a.href='https://wa.me/56942748056';a.target='_blank';a.rel='noopener noreferrer';m.append(document.createElement('br'),a);}
 else if(result==='install'){m.textContent='Puedes instalar la web app o agregarla a tu pantalla de inicio. ';const b=text('button','Ver cómo instalar','assistant-inline');b.type='button';b.onclick=()=>document.getElementById('proposalInstall').showModal();m.append(b);}
 else if(destinations[result]){m.textContent=destinations[result][1];const a=text('a',destinations[result][0]);a.href='#'+result;a.onclick=closeAssistant;m.append(document.createElement('br'),a);}
 else {m.textContent='Puedo ayudarte a encontrar el catálogo, farmacias de turno, noticias, comparador SERNAC, instalación y contacto. Este asistente no atiende consultas médicas. Para consultas farmacéuticas puedes escribir por WhatsApp; en una urgencia no esperes respuesta.';const a=text('a','Consulta farmacéutica por WhatsApp');a.href='https://wa.me/56942748056';a.target='_blank';a.rel='noopener noreferrer';m.append(document.createElement('br'),a);}
 messages.append(m);while(messages.children.length>15)messages.firstElementChild.remove();messages.scrollTop=messages.scrollHeight;
}
document.getElementById('assistantForm').onsubmit=e=>{e.preventDefault();const q=input.value.trim();if(!q)return;input.value='';say(classifyNavigation(q));};
for(const b of document.querySelectorAll('[data-assistant]'))b.onclick=()=>say(b.dataset.assistant);

// Restore actual browser installation. The proposal manifest uses its own id and start URL.
let deferred=null;const help=()=>document.getElementById('proposalInstall').showModal();
for(const button of document.querySelectorAll('[data-install-app]'))button.addEventListener('click',async()=>{if(deferred){const prompt=deferred;deferred=null;try{await prompt.prompt();const result=await prompt.userChoice;if(result.outcome==='accepted')button.textContent='App instalada';}catch{help()}}else help()});
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferred=e});
window.addEventListener('appinstalled',()=>{deferred=null;for(const b of document.querySelectorAll('[data-install-app]'))b.textContent='App instalada'});
if('serviceWorker' in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
