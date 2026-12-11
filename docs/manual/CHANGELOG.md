# Historial del Manual de Maasy en Claude

Cada edición del manual tiene su propio número (`MANUAL-VERSION`) y declara qué plugins y versiones describe (`plugins` en `manual.config.json`).

Cómo se numera:

- **Primer número**: se reorganizó el manual o cambió la forma de usar Maasy en Claude.
- **Segundo número**: un capítulo nuevo o una capacidad nueva documentada (por ejemplo, un plugin que llega a la tienda).
- **Tercer número**: correcciones, precisiones y pantallas rehechas.

## 1.5.1 (2026-12-11)

- **Pro con varias marcas es una sola suscripción.** El capítulo 8 decía que tres marcas Pro eran tres suscripciones. Son una sola, con USD 29 al mes por cada marca en la misma factura (tres marcas, USD 87 al mes).

## 1.5.0 (2026-12-11)

- **Plan Agencia.** Agencia 5 cuesta USD 99 al mes con hasta 5 marcas y Agencia 10, USD 199 al mes con hasta 10. Cada marca extra suma USD 19 al mes. Es lo mismo que Pro, sin créditos de IA, y son precios de lanzamiento hasta el 30 de enero de 2027. Dentro de las marcas incluidas, crear una marca no pide confirmar un cobro. Pasar de Pro a Agencia con la suscripción activa se pide por escrito a soporte@maasy.ai (capítulo 8).

## 1.4.17 (2026-12-11)

- Describe `maasy-ads` 0.2.3, que solo cambia textos: sin cuentas publicitarias, `/maasy-ads:start` te manda a conectarlas en vibe.maasy.ai/control/ads en vez de decir que llega pronto, y las tarjetas se aprueban ahí, en **Tarjetas pendientes** (capítulo 15).

## 1.4.16 (2026-12-11)

- **Precio de lanzamiento con fecha.** Pro cuesta USD 29 al mes por marca hasta el 30 de enero de 2027. Después de esa fecha el precio puede cambiar (capítulo 8).
- Los capítulos quedan revisados contra el repo del 2026-12-11.

## 1.4.15 (2026-12-11)

- Quita del capítulo 3 la pantalla del alta de la cuenta: era un diseño anterior que mostraba una prueba de 14 días y planes que no existen.
- Describe `maasy` 0.4.7, `maasy-aos` 0.1.4 y `maasy-ads` 0.2.2, que solo cambian textos: las descripciones de sus comandos quedan en español (capítulos 3, 14 y 15).

## 1.4.14 (2026-12-11)

- Describe `maasy-vibe` 0.1.10. En el plan Pro, Claude crea y cambia las tablas de una app con cuentas, y te pregunta antes de borrar algo. Las cuentas son de cada app: la misma persona tiene una cuenta por app, y el correo de confirmación llega en español, con el nombre de la app. `/maasy-vibe:unpublish` ya quita una app con cuentas, borrando sus datos y sus cuentas solo si eliges borrar (capítulo 9).

## 1.4.13 (2026-12-11)

- Describe `maasy-vibe` 0.1.9: una app con login o datos guardados ya se publica con su propio backend, en la misma publicación y sin configurar nada. Las apps con cuentas son del plan Pro; en el plan gratis Claude no publica una página de entrada que no funciona y da el enlace para activar Pro. Corrige el capítulo 9, que daba el login por hecho al publicar (capítulo 9).

## 1.4.12 (2026-12-10)

- Describe `maasy-vibe` 0.1.8, que reemplaza a la 0.1.7 publicada: esa salió sin la skill `unslop`. La 0.1.8 trae las dos cosas, la creación de proyecto que no deja la carpeta a medias y `unslop`, que limpia una pantalla con cara de hecha por IA sin cambiar lo que hace (capítulos 9 y 17).

## 1.4.11 (2026-12-10)

- Corrige el inicio de sesión: la cuenta de Maasy es una sola, pero cada plugin con servidor propio pide autorizarla una vez. Con los 9 plugins son seis autorizaciones (`maasy`, Feed, Reply, AOS, Games y Ads), siempre con el mismo login (capítulos 1 y 2).
- Describe `maasy-vibe` 0.1.7. Si crear el proyecto falla a mitad de camino, Claude borra lo que alcanzó a copiar, deja tus archivos y puedes reintentar. Cuando tu computador no deja abrir puertos, el mensaje lo dice en vez de culpar a puertos ocupados (capítulos 9 y 17).

## 1.4.10 (2026-12-10)

- Describe `maasy-vibe` 0.1.6. Con dos publicaciones a la vez, desde el panel o desde el chat, el panel dice "Publicando…" hasta que terminan las dos y solo entonces revisa el checklist (capítulo 9).
- Un helper de login escrito dentro de un texto entre comillas o un template literal ya no hace que el panel dé el login por hecho (capítulo 9).

## 1.4.9 (2026-12-10)

- Describe `maasy-vibe` 0.1.5. Cuando le pides a Claude en el chat que revise o publique, el panel sigue las mismas reglas que con sus propios botones: muestra la revisión más reciente que se pidió, dice "Publicando…" mientras Claude publica, y una revisión que empezó antes de publicar ya no cuenta (capítulo 9).
- Un helper de login comentado o con el cuerpo vacío ya no hace que el panel dé el login por hecho (capítulo 9).

## 1.4.8 (2026-12-10)

- Describe `maasy-vibe` 0.1.4. El checklist del panel vale solo para la publicación que revisó: publicar de nuevo, empezar otra comprobación o cambiar de publicación lo borra. Mientras trabaja, la franja dice "Publicando…" o "Comprobando el checklist…" (capítulos 9 y 17).
- En una app con cuentas, el panel distingue los helpers de login de la plantilla de una librería de autenticación sola. Con la librería sola no da la app por lista y propone "Comprueba el login" (capítulos 9 y 17).
- Precisiones: el panel solo toma como de Maasy el servidor del plugin y el conector de tu cuenta (capítulo 3), y Lens instala una versión solo si su anuncio viene firmado por Believe y vigente (capítulos 11 y 16).
- Los capítulos 3, 9, 11, 15 y 16 quedan revisados contra los plugins actuales. El 15 ya estaba al día.

## 1.4.7 (2026-12-10)

- Describe `maasy` 0.4.6. El panel solo toma como de Maasy el servidor del plugin y el conector de Maasy de tu cuenta (también cuando la app de escritorio lo nombra con un identificador). Las herramientas `maasy_*` de otro plugin o de otro conector ya no cambian tu marca activa ni las pestañas, y la pestaña del núcleo se pide solo al servidor de Maasy (capítulo 2).

## 1.4.6 (2026-12-10)

- Describe `maasy-lens` 0.2.9. El capítulo 11 aclara que Lens es un plugin de Claude Code (terminal o pestaña **Code** de la app) y que en claude.ai no corre, con una pregunta frecuente sobre eso.
- Si una instalación o actualización de Lens quedó a medias y no se puede deshacer, Lens no arranca y pide escribir a soporte, en vez de arrancar con una mezcla de versiones.

## 1.4.5 (2026-12-10)

- Describe `maasy-vibe` 0.1.3. Si el correo de acceso a tu tienda no llega, Claude te manda a reenviarlo desde `vibe.maasy.ai/control`, sección **Tu tienda**. Antes decía `maasy.ai/control`.

## 1.4.4 (2026-12-10)

- **Dónde está tu cuenta**: la web de Maasy donde ves tu marca, apruebas y pagas es `vibe.maasy.ai`. `maasy.ai` es el sitio público de Maasy (portada, blog, páginas de reserva y textos legales). El manual daba `maasy.ai` como dirección de la cuenta en el capítulo 1 (el recorrido y la regla de quién decide), en el 7 (la presentación de la web) y en el 8 (la sección **Cuenta y plan**).
- Las demás menciones de "la web de Maasy" no llevan dirección y se refieren a la misma web de tu cuenta; quedan como estaban. Tampoco cambian el correo de soporte (`soporte@maasy.ai`) ni, en el capítulo 9, `https://maasy.ai` junto a `https://vibe.maasy.ai` en la lista de sitios que pueden mostrar tu app de Vibe.

## 1.4.3 (2026-12-10)

- **Ads** también se usa en `vibe.maasy.ai`: conectar una cuenta publicitaria y aprobar o rechazar las tarjetas es en `vibe.maasy.ai/control/ads`. Con eso, todo lo que haces tú en Feed, Reply, Games y Ads queda en `vibe.maasy.ai`. El manual decía `maasy.ai/control/ads` (capítulos 7 y 15).
- Describe `maasy-ads` 0.2.1, que manda a la misma dirección en sus comandos y en su skill.

## 1.4.2 (2026-12-10)

- **Llaves, Feed y Reply**: conectar Instagram, aprobar y programar las piezas de la semana y activar los borradores de Reply es en `vibe.maasy.ai/control/llaves`, `/control/feed` y `/control/reply`, los enlaces que devuelven los servidores de Feed y Reply. El manual decía `maasy.ai/control/...` (capítulos 7, 12 y 13).
- **Ads** sigue en `maasy.ai/control/ads`: es el enlace que da el servidor de Ads y adonde vuelve la conexión de una cuenta publicitaria.

## 1.4.1 (2026-12-10)

- **Games**: aprobar y despublicar un juego es en la sección Games de `vibe.maasy.ai`, el enlace que devuelve el servidor de Maasy Games al mandar una versión a aprobar. El manual decía `maasy.ai/control/games` (capítulos 7 y 15).
- **Lens** también funciona en un Mac con Intel, con ffmpeg, whisper.cpp y deno de Homebrew, como dicen su README y su instalador. Se corrigen los capítulos 1, 2 y 11, que lo limitaban a Mac con chip Apple.

## 1.4.0 (2026-12-10)

Revisión de los 15 capítulos que el detector marcó como desfasados (auditoría del 2026-12-09, H08). Describe `maasy` 0.4.5, `maasy-vibe` 0.1.2, `maasy-motion` 0.2.8, `maasy-lens` 0.2.8, `maasy-aos` 0.1.3, `maasy-games` 0.1.3 y `maasy-ads` 0.2.0.

- **`/maasy:marca`** (capítulo 3): el comando de todos los días. Abre una marca, crea con tu sí su carpeta `~/Maasy/<marca>/` con preferencias y bitácora, trae lo que hay en tu canvas y propone tres o cuatro movimientos. `/maasy:start` queda para crear. Capítulos 1, 2, 5, 16 y el glosario lo mencionan.
- **Dónde se usa completo** (capítulo 1): en el chat de Claude pides piezas y las mandas al canvas; el panel, la carpeta de la marca y Motion, Lens y Vibe están en la pestaña Code.
- **El núcleo**: pestaña "Pedir a Maasy" en el panel; las pestañas avisan cuando no tienen datos o cuando un refresco falló y muestran datos de una hora anterior. En la entrevista, Claude puede buscar referencias visuales en la web y tú eliges. Con el plan Pro, crear una marca que suma un cobro pide tu sí a una cotización.
- **Vibe**: comando nuevo `/maasy-vibe:tienda` (tienda en modo prueba); al publicar, Claude ofrece mandar la app al canvas; el panel dice "Tu app está lista" solo con el checklist de la publicación actual completo.
- **Motion**: el instalador sale del enlace que da Claude; aviso si la marca no tiene identidad visual; la tarjeta del canvas lleva el póster del gancho, el texto del gancho, las notas y el volumen.
- **Lens**: unos 886 MB en total; la instalación muestra el tamaño y pide tu sí; ya no hace falta reconectar al terminar; paso al canvas; actualizaciones solo firmadas por Believe y sin cruzarse con una instalación.
- **AOS**: pregunta qué sitio auditar y ofrece mandar auditorías y mediciones al canvas.
- **Games**: la vista previa de una versión puede ir al canvas. **Ads**: cinco comandos nuevos (`conectar`, `metricas`, `simular`, `proponer` y `tarjetas`).
- **Feed** (capítulo 12): la hora de publicación la eliges en la web; Claude ya no la propone.
- **Capítulo 17**: filas nuevas para el panel, `/maasy:marca`, la cotización vencida, el checklist de Vibe, la sesión de Motion y la instalación de Lens.
- El capítulo 8 se revisó y ya estaba al día.

## 1.3.1 (2026-11-27)

- **Conector de Maasy en la cuenta:** capítulo 2 suma la sección "Si además tienes el conector de Maasy en tu cuenta". Explica que Claude Code usa uno solo de los dos servidores cuando apuntan a la misma URL (se queda con el de la cuenta, en `/mcp` **Maasy MCP** o el nombre que le ponga la app), que los comandos y el panel funcionan igual, que la sesión se inicia una sola vez y que, con el conector, Claude pide permiso la primera vez que usa cada herramienta.
- **Capítulo 17:** dos filas nuevas para esos mismos casos (no ver el servidor del plugin, y las tarjetas de permiso).
- **Comandos al día:** `maasy` 0.4.3, `maasy-motion` 0.2.8, `maasy-games` 0.1.3, `maasy-lens` 0.2.6, `maasy-aos` 0.1.3 y `maasy-vibe` 0.1.1 dejan de depender del nombre del servidor: piden las herramientas de Maasy por su nombre corto, vengan del plugin, del conector de la cuenta o de un servidor que la app de escritorio nombre con un identificador.

## 1.3.0 (2026-11-26)

- **Ads pasa a disponible**: `maasy-ads` 0.1.0 ya está en la tienda (ahora son 9 plugins). El capítulo 15 pasa a llamarse "Maasy Games y Maasy Ads" y Ads deja de ser `PRÓXIMAMENTE`: qué hace, qué necesitas, cómo instalarlo, el comando `/maasy-ads:start`, paso a paso, qué ves en pantalla, quién hace qué, las herramientas, límites y preguntas frecuentes.
- **La regla de Ads**: Claude lee, simula contra tu mandato y propone tarjetas. Nada toca la plataforma publicitaria hasta que apruebas la tarjeta en `maasy.ai/control/ads`. El plugin pide solo los permisos `ads:read` y `ads:propose`.
- **Capítulo 1 y 2**: Ads sale de la lista de lo que viene y entra a la tabla de plugins y a la de instalación.
- **Capítulo 7**: la sección Ads de la web de Maasy deja de llevar la etiqueta Pronto (conectar cuentas, tarjetas pendientes). Motion, Lens y AOS siguen con ella.
- Una figura nueva en el capítulo 15 (leer, simular, proponer, aprobar). El capítulo todavía no trae capturas de Ads.

## 1.2.2 (2026-11-26)

- **Feed y Reply**: todo lo que hace la persona (conectar Instagram, aprobar o descartar, programar y activar) es en la web de Maasy, en `maasy.ai/control/llaves`, `/control/feed` y `/control/reply`. Se quitan todas las menciones al panel de BeFeed y de BeReply. El capítulo 7 suma una tabla con esas direcciones.
- **Reply**: si la conexión solo trae "Proponer borradores", `/maasy-reply:campana` te pide el @usuario; si falta otro permiso, Claude dice cuál y dónde activarlo.
- **Games** pasa a disponible: `maasy-games` en la tienda, juegos en `<nombre>.begames.app`, aprobar y despublicar en `maasy.ai/control/games`. El capítulo 15 se reescribe como "Maasy Games y lo que viene" (con Ads).
- **Incubator**: `/maasy-vibe:incubadora` ya viene en `maasy-vibe` y se describe en el capítulo 9.
- **`maasy_forget_brand_brain_item`** ya está disponible: se quita `PRÓXIMAMENTE`.
- **Borrar una marca**: si recuperar una marca borrada sube tu cupo, primero ves cuánto cambia la factura y decides tú.
- Versiones al día: Vibe 0.1.0+6c360a26, Motion 0.2.3, Feed 1.0.2 y Reply 1.0.3.

## 1.2.1 (2026-11-26)

- Versiones al día: Motion 0.2.2 y Lens 0.2.3 (solo licencia, ícono y política de privacidad; el manual no cambia).
- **AOS** ya está en la tienda: pasa a `main` y a "Disponible" en el manual. Se quita la frase que decía que esperaba la aprobación de su PR.

## 1.2.0 (2026-11-26)

- **Feed, Reply y AOS pasan a disponibles.** Se reescriben los capítulos 12, 13 y 14 con lo que hacen los plugins publicados: comandos y herramientas reales de `maasy-feed` 1.0.0, `maasy-reply` 1.0.0 y `maasy-aos` 0.1.0 (este último entra a la tienda con su PR). Se quitan las etiquetas PRÓXIMAMENTE de esos tres. Las pantallas siguen siendo diseños aprobados, y el pie dice qué coincide.
- **Reply** se activa en el panel de BeReply, no en la web de Maasy; Feed y AOS ya no mencionan una pestaña propia en el panel.
- **Motion y Lens** pasan a disponibles (0.2.1 y 0.2.2). El ffmpeg de Motion ahora incluye subtítulos quemados y conversión HDR; se corrige el capítulo 10 y se agregan sus descargas y límites.
- Ads, Games e Incubator siguen como `PRÓXIMAMENTE`.

## 1.1.1 (2026-11-26)

- **Cancelar Pro**: se cancela desde el portal de pagos de Stripe, al final del período pagado y sin prorrateo. Sigues con Pro hasta entonces; después tus marcas vuelven al plan gratis sin perder datos, y las que pasen del cupo se siguen usando pero no puedes crear nuevas.
- **Vibe**: plan gratis de Maasy, 1 app publicada con el sello "Built with Maasy"; plan Pro, 5 apps sin sello. El plan es el del dueño de la marca, así que un colaborador en una marca Pro también publica sin sello.
- **Borrar un análisis de Lens del cerebro**: queda como `PRÓXIMAMENTE` (`maasy_forget_brand_brain_item`, en revisión) y no exigirá plan Pro, solo acceso a la marca.

## 1.1.0 (2026-11-26)

- **Tres capítulos nuevos.** "Lo que Maasy sabe de tu marca" (4): el ADN parte por parte, las ocho derivaciones y lo que produce cada una, el análisis de referencias con Anti-Look Maasy y el design.md. "El cerebro de tu marca" (5): el grafo, su compresión, el corpus vectorizado por capas, la memoria de aprobadas, ganadoras y descartadas, cómo lo consulta Claude y cómo aprende, con una figura del ciclo. "Qué puedes crear con tu marca" (6): textos, estrategias, anuncios, posts, artículos, emails, landings y videos, con ejemplos de pedidos.
- **Capítulo 3 reescrito.** La entrevista guiada construye el ADN completo (más de 40 campos y ocho derivaciones), no un resumen.
- Los capítulos siguientes se renumeran (del 4 al 15 pasan al 7 al 18) y se actualizan las referencias cruzadas.
- `maasy_forget_brand_brain_item` figura como `PRÓXIMAMENTE`: está en revisión y no en producción.

## 1.0.1 (2026-11-26)

- **Planes y cobro**: cada marca de pago se cobra solo con tu sí. Claude pide la marca, Maasy responde una cotización (monto y prorrateo de hoy) que vale 10 minutos y Claude te la muestra en una tarjeta; solo con esa cotización se crea la marca y se cobra. Borrar una marca Pro: solo el dueño, con la misma confirmación; la factura baja en el acto con prorrateo a favor, la purga llega a los 30 días y el borrado se frena con un aviso si hay algo vivo o pagos pendientes de la red de anuncios. Cancelar un Pro queda como pendiente: el código no define un flujo propio.
- **AOS**: los topes ya no son de ejemplo. El juez lo paga Believe, con un tope de 5 corridas y USD 10 por cuenta al día, y la medición usa solo las llaves de la persona.
- **Lens**: solo Mac con chip Apple y macOS 13 o superior. Se quitó la mención a Intel.
- **Si algo falla**: canal de soporte, soporte@maasy.ai (también en el pie de la página).
- **Scripts**: sin datos de infraestructura interna. Los secretos y rutas salen de variables de entorno (`scripts/manual/.env.example`).

## 1.0.0 (2026-11-25)

Primera edición. Describe `maasy` 0.2.0 y `maasy-vibe` 0.1.0, ya en la tienda, y `maasy-motion` 0.2.0 y `maasy-lens` 0.2.0, en revisión (PR 2 y 3 del repositorio).

- Quince capítulos: qué es y cómo se arma, instalación, la cuenta y la marca, la web de Maasy, planes y cobro, un capítulo por plugin (Vibe, Motion, Lens, Feed, Reply y AOS), lo que viene (Ads, Games e Incubator), privacidad y seguridad, qué hacer si algo falla y glosario.
- Feed, Reply y AOS se describen según su diseño aprobado, con la etiqueta `PRÓXIMAMENTE`: sus plugins todavía no están en la tienda.
- Cinco figuras explicativas y veinte pantallas. Las pantallas son los diseños aprobados con datos de ejemplo, salvo dos capturas reales del control plane. Cada pie lo dice.
