# Revisión del asistente público de FarmaJovi

Preparado el 1 de enero de 2027 (America/Santiago). **Corrección autorizada por la usuaria para su aplicación al repositorio. El proyecto público continúa en pausa.**

## Base y causa

Repositorio: https://github.com/farmaciafarmajovi-max/FarmaJovi

Revisión consultada: `4c0479e0a035b94d1d49968e5cf0f0850d3cbae3`.
La última modificación de `website.js` corresponde al commit
`2045eb2ef94527ae52ca8be868b31f47412af01d`, del 31 de diciembre de 2026,
a las 02:43:05 UTC. El blob revisado es `a40a976d61ad7492e8b552b0c13f6941db2ed1cf`.

Se reprodujeron los tres fallos ejecutando la función original. La regla de salud
no reconocía «duele» ni «fiebre»; después, «producto» activaba el catálogo.
La regla original también bloqueaba «tomar un pedido» y consultas comerciales
como «venden medicamentos con receta».

| Consulta simulada | Antes | Corregido |
| --- | --- | --- |
| Me duele el pecho | otro | urgencia |
| Mi hijo tiene fiebre, ¿qué le puedo dar? | otro | salud |
| ¿Qué producto puedo administrar a un niño con fiebre? | catalogo | salud |

## Comportamiento implementado

- La detección de señales de posible urgencia y consultas de salud precede a las reglas comerciales, incluso en consultas mixtas.
- La respuesta de salud indica que este asistente no es un chat para consultas médicas, no evalúa síntomas ni recomienda medicamentos, dosis o tratamientos. Ofrece enviar la consulta farmacéutica por WhatsApp y aclara que el equipo responderá cuando esté disponible.
- El enlace usa el número que ya figura en la web: `https://wa.me/56942748056`. No incorpora texto de la consulta, no abre WhatsApp automáticamente ni envía mensajes. Abrirlo y enviar algo son decisiones del visitante.
- Ante expresiones detectadas como dolor de pecho o dificultad respiratoria, la respuesta prioriza atención de urgencia o 131 (SAMU), sin esperar por WhatsApp. No diagnostica.
- Las respuestas desconocidas también explican el límite médico y ofrecen WhatsApp.
- Los precios, stock, productos y demás consultas comerciales contempladas conservan el aviso de catálogo ficticio, sin ventas, pedidos ni reservas.
- El texto del usuario se usa localmente y se borra del campo; no se añade al historial, a URLs ni a almacenamiento. No se modifica el módulo de estadísticas, que registra categorías y tiene sus propias exclusiones de vista previa.
- Los enlaces externos y telefónicos se procesan por separado de los anclajes internos; no se pasa una URL de WhatsApp a `querySelector`.

`index.html` aclara el límite médico desde el saludo inicial. `sw.js` y la
referencia del script reciben una versión coherente para una eventual publicación
autorizada. El aviso de pausa permanece intacto y no se habilitan operaciones de venta.

## Pruebas y ejecución

Con Node.js 18 o superior, sin instalar dependencias:

```sh
node --test scripts/chat-safety.test.cjs
node --check website.js
node --check sw.js
git diff --check
```

Resultado en esta revisión: **104 pruebas aprobadas, 0 fallos**. También pasaron
las comprobaciones de sintaxis y espacios del diff. La batería ejecuta el código
real del chat en un contexto aislado, con un DOM mínimo. Incluye clasificación,
formulario, respuestas, enlaces, foco en anclajes internos, privacidad, historial
acotado, estado en pausa y referencias de caché. Las llamadas de red y accesos a
almacenamiento del chat fallan explícitamente si se intentan.

Casos cubiertos: los tres reportados, mayúsculas, acentos compuestos, espacios,
fiebre pediátrica, administración de medicamentos, embarazo, lactancia, recetas,
interacciones, síntomas con palabras comerciales y consultas legítimas de precio,
disponibilidad, test de embarazo, productos capilares, catálogo, contacto e instalación.

Se incluye además una comprobación opcional con navegador real:

```sh
node scripts/chat-browser.test.cjs
```

Requiere Playwright y su Chromium ya instalados. Puede usar las variables
`FARMAJOVI_PLAYWRIGHT` (módulo Playwright/Playwright Core) y `FARMAJOVI_BROWSER`
(ruta del ejecutable). Intercepta todas las solicitudes y no escribe en servicios
reales. **No pudo ejecutarse aquí:** el lanzador de Chromium disponible apunta a
un binario ausente. No se afirma validación visual ni validación del service worker
en un navegador real. El antiguo `scripts/visual-qa.cjs` no se ejecutó: contiene
selectores del buscador retirado y no representa esta batería.

## Alcance y revisión previa a publicar

Es un clasificador local basado en reglas, no un sistema de diagnóstico ni de
triaje clínico. Las pruebas verifican los casos enumerados; no garantizan detectar
todas las expresiones, errores ortográficos, negaciones o consultas ambiguas. La
respuesta predeterminada y el saludo mantienen el límite médico también cuando
una formulación no se reconoce. No se crea memoria de conversación ni se infiere
una situación clínica a partir de turnos anteriores.

La usuaria autorizó aplicar los cambios tras revisar la propuesta. Se verificó que
la rama principal conserva la base indicada antes de preparar la actualización.
El parche se comprobó sobre los blobs originales y reproduce los archivos
corregidos. Permanece pendiente la comprobación en navegador/PWA con caché
existente por la limitación del ejecutable descrita arriba. Las pruebas automatizadas
no sustituyen esa comprobación.

Fundamento del aviso de urgencia, consultado en fuentes oficiales el 1 de enero de 2027:

- MINSAL, «Prevención y detección son claves para sobrevivir a un infarto al corazón» (2017): https://www.minsal.cl/prevencion-y-deteccion-son-claves-para-sobrevivir-a-un-infarto-al-corazon/
- Salud Responde, «Preguntas frecuentes de nuestro servicio», emergencia vital y 131: https://saludresponde.minsal.cl/preguntas-frecuentes-de-nuestro-servicio/

La actualización del repositorio conserva los avisos de proyecto en pausa y de
catálogo ficticio. No habilita ventas, pedidos, reservas ni atención presencial.
No se cambia la configuración de publicación ni se envían mensajes a terceros.
