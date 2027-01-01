/* UI, published news and duty pharmacies. Analytics retains its own module. */
(() => {
  'use strict';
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
  document.querySelectorAll('[data-icon]').forEach(el => {el.innerHTML=icon(el.dataset.icon);});
  const menu = document.querySelector('.menu-toggle');
  const nav = document.getElementById('mainNav');
  const closeMenu = () => {nav.classList.remove('is-open');menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-label','Abrir menú');};
  menu.addEventListener('click',()=>{const open=menu.getAttribute('aria-expanded')!=='true';nav.classList.toggle('is-open',open);menu.setAttribute('aria-expanded',String(open));menu.setAttribute('aria-label',open?'Cerrar menú':'Abrir menú');});
  nav.addEventListener('click',event=>{if(event.target.closest('a'))closeMenu();});
  document.addEventListener('keydown',event=>{if(event.key==='Escape'){if(nav.classList.contains('is-open')){closeMenu();menu.focus();}closeChat();}});
  const observer = new IntersectionObserver(entries=>{entries.forEach(entry=>{if(!entry.isIntersecting)return;nav.querySelectorAll('a').forEach(a=>{if(a.hash==='#'+entry.target.id)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');});});},{rootMargin:'-20% 0px -60% 0px'});
  ['inicio','servicios','precios','noticias','turnos'].forEach(id=>observer.observe(document.getElementById(id)));

  const chat = document.getElementById('chatbox'), chatButton = document.getElementById('chatBtn');
  const chatForm=document.getElementById('chatForm'), chatInput=document.getElementById('chatInput'), messages=document.getElementById('messages');
  const faqTopics = {
    estado: ['FarmaJovi está en pausa, pendiente de documentación para su apertura oficial. Aún no anunciamos una fecha de apertura. Consulta antes de planificar una visita.', '#estado-proyecto', 'Ver estado del proyecto'],
    catalogo: ['Los productos, presentaciones y precios de la vitrina son ejemplos ficticios. No representan precios vigentes, ofertas, inventario ni disponibilidad. No se realizan ventas, pedidos ni reservas.', '#precios', 'Ver catálogo de prueba'],
    turnos: ['Si necesitas una farmacia en funcionamiento, revisa las alternativas de turno y de atención continua en La Serena y Coquimbo. Confirma la atención antes de trasladarte.', '#turnos', 'Consultar farmacias de turno'],
    fuentes: ['Tenemos una sección con fuentes oficiales de información sanitaria, alertas y seguridad de medicamentos. No sustituye la atención de un profesional de salud.', '#orientacion', 'Consultar fuentes oficiales'],
    instalar: ['Busca el botón «Instalar app» de esta página. En iPhone, abre la web en Safari y selecciona Compartir → Añadir a pantalla de inicio.', '#faq', 'Ver preguntas frecuentes'],
    salud: ['Este asistente no es un chat para consultas médicas. No evalúa síntomas ni recomienda medicamentos, dosis o tratamientos. Puedes enviarnos tu consulta farmacéutica por WhatsApp; el equipo responderá cuando esté disponible. No compartas datos de salud aquí. Si se trata de una urgencia, acude a un servicio de urgencias sin esperar una respuesta por WhatsApp.', 'https://wa.me/56942748056', 'Enviar consulta farmacéutica por WhatsApp ↗'],
    urgencia: ['Este asistente no atiende consultas médicas ni emergencias. Ante lo que describes, busca atención de urgencia de inmediato o llama al 131 (SAMU). No esperes una respuesta por este chat ni por WhatsApp.', 'tel:131', 'Llamar al 131 (SAMU)'],
    contacto: ['Para consultas sobre el proyecto, usa el botón «Hablar con el equipo» de abajo o nuestros otros canales. Este chat es automático; no hay un operador humano conectado aquí.', '#contacto', 'Ver canales de contacto'],
    saludo: ['¡Hola! Puedes consultar sobre el estado del proyecto, la vitrina demostrativa, las farmacias de turno, las fuentes oficiales o la instalación de la app. Usa los botones de arriba.'],
    otro: ['No tengo una respuesta automática para ese tema. Este asistente no es un chat para consultas médicas. Puedes enviarnos tu consulta farmacéutica por WhatsApp; el equipo responderá cuando esté disponible. Si se trata de una urgencia, busca atención de urgencia sin esperar una respuesta.', 'https://wa.me/56942748056', 'Enviar consulta farmacéutica por WhatsApp ↗']
  };
  function classifyChat(value){
    const q=String(value??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\s+/g,' ').trim();
    // Safety always precedes commercial keywords. This is a limited local guard,
    // not a diagnosis or a clinical triage service; it never offers treatment.
    const chest=/\b(?:duele|duelen|dolor|presion|opresion|aprieta)\b.{0,40}\b(?:pecho|torax)\b/.test(q);
    const emergency=/\b(?:sobredosis|intoxica\w*|convulsion\w*|inconsciente|no (?:pued\w* )?respir\w*|(?:falta de aire|dificultad para respirar)|(?:es una|tengo una) emergencia)\b/.test(q);
    if(chest||emergency)return 'urgencia';
    const symptoms=/\b(?:duele\w*|dolor\w*|fiebre|febril|calentura|sintoma\w*|vomit\w*|diarrea|tos|sangra\w*|mareo\w*|nausea\w*|roncha\w*|picazon|ardor|hinchaz\w*|inflam\w*|alerg\w*|temperatura (?:alta|de [34][0-9]))\b/.test(q);
    const clinical=/\b(?:diagnosti\w*|dosis|dosificacion|posologia|contraindic\w*|interaccion\w*|efectos? (?:secundarios?|adversos?)|reacciones? adversas?|consulta (?:medica|farmaceutica)|automedic\w*)\b/.test(q);
    const adviceQuery=q.replace(/\btomar (?:un |el |mi )?(?:pedido|reserva|hora|turno|contacto)\b/g,'').replace(/\b(?:usar|uso|utilizar) (?:la |el |esta |este )?(?:app|aplicacion|catalogo|vitrina|web|sitio)\b/g,'').replace(/\b(?:para que )?(?:sirve|sirven) (?:la |el |esta |este )?(?:app|aplicacion|catalogo|vitrina|web|sitio)\b/g,'').replace(/\bse puede (?:comprar|pagar|reservar|instalar|descargar)\b/g,'');
    const advice=/\b(?:que|cual|cuanto\w*|como|puedo|puede|debo|debe)\b.{0,65}\b(?:dar\w*|doy|administ\w*|tomar\w*|tomo|tome|usar\w*|uso|mezclar\w*|combin\w*|suspend\w*|reemplaz\w*|recomiend\w*)\b/.test(adviceQuery);
    // "Tomar un pedido" is an administrative request; "tomar paracetamol" is not.
    const administration=/\b(?:tomar\w*|tomo|tome)\b/.test(adviceQuery);
    const suitability=/\b(?:sirve|sirven|es seguro|es segura|se puede|hace mal)\b|\b(?:estoy embarazada|estoy amamantando|durante (?:el embarazo|la lactancia))\b/.test(adviceQuery);
    const prescription=/\b(?:interpret\w*|revis\w*|entend\w*|explic\w*)\b.{0,30}\breceta\b|^receta$|\btratamiento\s+(?:para|debo|puedo|medico)\b/.test(q);
    if(symptoms||clinical||advice||administration||suitability||prescription||/\b(?:rut|recomiendame|para tratar|para curar)\b/.test(q))return 'salud';
    if(/\b(turno|turnos|24\s*(?:h|horas)|farmacia de turno|farmacia (?:esta )?abierta|farmacia de urgencia)\b/.test(q))return 'turnos';
    if(/\b(precio|precios|catalogo|vitrina|stock|compra|comprar|vende|venden|venta|ventas|pedido|pedidos|reservar|reserva|disponible|disponibilidad|producto|productos|demo|demostracion|cuesta|valor|ofertas?|despacho|envio|pago|pagar|test de embarazo|tratamiento capilar)\b/.test(q))return 'catalogo';
    if(/\b(abrir|abierto|apertura|abren|atencion|horario|ubicacion|direccion|pausa|proyecto|local|documentacion|inaugur)\w*/.test(q))return 'estado';
    if(/\b(instal|iphone|android|aplicacion|app|descargar)\w*/.test(q))return 'instalar';
    if(/\b(isp|minsal|alerta|alertas|fuente|fuentes|oficial|oficiales|registro sanitario|farmacovigilancia)\b/.test(q))return 'fuentes';
    if(/\b(whatsapp|wsp|contacto|contactar|correo|telefono|llamar|persona|equipo|humano|hablar)\b/.test(q))return 'contacto';
    if(/^\s*(hola|buenas|buenos dias|buenas tardes|buenas noches|gracias)[!?.\s]*$/.test(q))return 'saludo';
    return 'otro';
  }
  function syncChat(){const open=chat.classList.contains('open');chat.inert=!open;chatButton.setAttribute('aria-expanded',String(open));chatButton.setAttribute('aria-label',open?'Cerrar asistente FarmaJovi':'Abrir asistente FarmaJovi');document.getElementById('chatBtnLabel').textContent=open?'Cerrar chat':'Chat · Consultas';if(open)chat.querySelector('[data-chat-topic]').focus();}
  function closeChat(){if(chat.classList.contains('open')){chat.classList.remove('open');syncChat();chatButton.focus();}}
  chatButton.addEventListener('click',()=>{if(chat.classList.contains('open'))closeChat();else{chat.classList.add('open');syncChat();}});
  function answerChat(topic){
    const [message,href,label]=faqTopics[topic]||faqTopics.otro;
    const reply=document.createElement('div');reply.className='msg';reply.textContent=message;
    if(href){
      const anchor=document.createElement('a');anchor.href=href;anchor.textContent=label;
      if(href.startsWith('#'))anchor.addEventListener('click',()=>{closeChat();const destination=document.querySelector(href);if(destination){destination.setAttribute('tabindex','-1');destination.focus({preventScroll:true});}});
      else if(href.startsWith('https://')){anchor.target='_blank';anchor.rel='noopener noreferrer';}
      reply.append(document.createElement('br'),anchor);
    }
    messages.append(reply);
    while(messages.children.length>15)messages.firstElementChild.remove();
    messages.scrollTop=messages.scrollHeight;
  }
  chat.querySelectorAll('[data-chat-topic]').forEach(button=>button.addEventListener('click',()=>answerChat(button.dataset.chatTopic)));
  chatForm.addEventListener('submit',event=>{
    event.preventDefault();
    const value=chatInput.value.trim();if(!value)return;
    // Use locally; do not echo, store or forward the visitor's text.
    chatInput.value='';
    answerChat(classifyChat(value));
  });
  document.getElementById('year').textContent=new Date().getFullYear();
  document.getElementById('closeChat').addEventListener('click',closeChat);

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
  loadNews();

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
  document.querySelector('.turnosFilters').addEventListener('click',event=>{const button=event.target.closest('[data-city]');if(!button)return;selectedCity=button.dataset.city;document.querySelectorAll('.turnosFilter').forEach(el=>{el.classList.toggle('active',el===button);el.setAttribute('aria-pressed',String(el===button));});renderTurnos();});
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
  loadTurnos();
  const refreshDuty=()=>{if(activeTurnDate()!==dutyDate||Date.now()-lastDutyCheck>=5*60*1000)loadTurnos();};
  const scheduleDuty=()=>{setTimeout(()=>{refreshDuty();scheduleDuty();},60000-Date.now()%60000+50);};
  scheduleDuty();
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshDuty();});
  window.addEventListener('focus',refreshDuty);

  // Keep real browser installation; never pretend a web app is an executable download.
  let deferred=null;
  const standalone=()=>window.matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
  const help=()=>{
    let dialog=document.getElementById('installAppHelp');
    if(!dialog){dialog=document.createElement('dialog');dialog.id='installAppHelp';dialog.className='install-dialog';dialog.setAttribute('aria-labelledby','installTitle');dialog.innerHTML='<h2 id="installTitle">Lleva FarmaJovi contigo.</h2><p>En Chrome o Edge en computador: abre el menú de tres puntos y selecciona «Instalar FarmaJovi» o «Instalar esta página como aplicación».</p><p>En Android: en el menú de Chrome, selecciona «Instalar aplicación» o «Añadir a pantalla de inicio».</p><p>En iPhone o iPad: abre esta página en Safari, pulsa Compartir y luego «Añadir a pantalla de inicio».</p><p>Si ya la instalaste, ábrela desde tus aplicaciones.</p><form method="dialog"><button class="btn primary">Entendido</button></form>';document.body.append(dialog);}
    if(!dialog.open)dialog.showModal();
  };
  if(!standalone()){
    const button=text('button','Instalar app','btn install-btn');button.type='button';button.id='installAppBtn';
    button.addEventListener('click',async()=>{if(deferred){const prompt=deferred;deferred=null;try{await prompt.prompt();const result=await prompt.userChoice;if(result.outcome==='accepted')button.remove();}catch{help();}}else help();});
    document.querySelector('.navin').append(button);
  }
  window.addEventListener('beforeinstallprompt',event=>{event.preventDefault();deferred=event;});
  window.addEventListener('appinstalled',()=>{deferred=null;document.getElementById('installAppBtn')?.remove();});
  if('serviceWorker' in navigator && new URLSearchParams(location.search).get('fj_preview')!=='1')window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
})();
