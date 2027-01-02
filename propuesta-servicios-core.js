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

export function classifyNavigation(raw) {
 const result=classifyChat(raw);
 if(result==='urgencia')return 'urgencia';
 if(result==='salud')return 'medical';
 const q=String(raw??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 if(/comparador|sernac|comparar anticonceptivos/.test(q))return 'comparador-anticonceptivos';
 if(/noticia|novedad|publicacion/.test(q))return 'noticias';
 if(/mision|vision|nosotros|proposito/.test(q))return 'nosotros';
 return ({catalogo:'catalogo',turnos:'turnos',fuentes:'informacion',instalar:'install',contacto:'contacto',estado:'estado'})[result]||'unknown';
}
