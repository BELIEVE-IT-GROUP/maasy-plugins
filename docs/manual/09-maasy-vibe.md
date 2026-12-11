# Maasy Vibe: apps y landings con tu marca

`maasy-vibe` construye sitios y apps en tu computador con la marca que ya tienes en Maasy, y los publica en una dirección en línea. Cada página sale con su HTML ya escrito, así que un buscador o un agente de IA la lee sin ejecutar nada.

## Para qué sirve

- Una landing que presenta algo y pide una acción.
- Un sitio de varias páginas: inicio, precios, blog, contacto.
- Una app con cuentas, base de datos y panel.
- Una tienda, una app móvil o una app a partir de un diseño que ya tienes.

La app toma tu paleta, tu tipografía, tu voz y tu logo del ADN de tu marca. Tú no los repites.

## Cómo se instala

```
/plugin install maasy-vibe@maasy
```

Necesita el núcleo `maasy` y una marca creada (capítulos 2 y 3). Abre una conversación nueva al terminar.

## Paso a paso

### 1. Elegir qué construir

Escribe `/maasy-vibe:start`, con o sin una idea: `/maasy-vibe:start una landing para mi cafetería`. Claude hace dos preguntas con tarjetas: qué quieres construir y, según la respuesta, cómo quieres empezar.

![Diseño aprobado: las tarjetas de /maasy-vibe:start y el panel con el estado del proyecto.](img/capturas/vibe-elegir.png)

Si ya estás dentro de una carpeta con tu proyecto, Claude lo detecta. Si la carpeta tiene archivos que la plantilla pisaría, Claude no borra ni mueve nada: te muestra la lista y te pregunta qué hacer. Si crear el proyecto falla a mitad de camino (no hay un puerto libre, se corta la instalación), Claude borra lo que alcanzó a copiar, deja tus archivos donde estaban y puedes volver a intentarlo.

### 2. Crear y ver

Claude crea el proyecto con la plantilla de Maasy Vibe (TanStack Start, con cada ruta generada como HTML). Arranca una vista previa en tu computador. La pestaña **Vibe** del panel la muestra al lado del chat, con lo que tomó de tu marca.

![Diseño aprobado: la app creada con la marca de ejemplo, corriendo en el equipo.](img/capturas/vibe-app.png)

Pide cambios con tus palabras: "agrega testimonios", "la sección de precios con tres planes". El trabajo se guarda con `git commit`; el proyecto trae un primer commit.

Si una pantalla quedó con cara de hecha por IA (degradados morados, brillos, emojis de etiqueta, espaciado disparejo), pide "límpiala" o "unslop": Claude la revisa con la skill `unslop` y la corrige sin quitar funciones, contenido ni el orden de las secciones.

### 3. Publicar

`/maasy-vibe:publish` compila el sitio y lo sube. Claude te da la dirección (`<id>.apps.believe-global.com`) y verifica que responde.

La primera vez necesitas entrar con tu cuenta de Maasy: `/maasy-vibe:login publicar`. El navegador se abre, terminas ahí y vuelves a Claude.

![Diseño aprobado: una publicación con su dirección, su plan, su cupo y el historial de versiones.](img/capturas/vibe-publicar.png)

Publicar de nuevo actualiza la misma app, no crea otra. El historial guarda cada versión y puedes volver a una anterior.

**Apps con cuentas de usuario.** Si tu app tiene login o guarda datos (Claude los arma con los helpers de Supabase que trae la plantilla), al publicar Claude le crea su propio backend en la misma publicación y vuelve a compilar con esa configuración. No tienes que pedirlo ni configurar nada. Cada app tiene su base de datos, separada de la de tus otras apps.

Las cuentas también son de cada app. Si la misma persona se registra en dos de tus apps, tiene dos cuentas, cada una con su clave, y la de una no sirve para entrar en la otra. El correo de confirmación le llega en español, con el nombre de la app, y el enlace la devuelve a esa app.

Las apps con cuentas son del plan Pro. En el plan gratis Claude no publica una app con login, porque saldría una página de entrada que no funciona: te explica que es Pro y te da el enlace para activarlo en Cuenta y plan. Con Pro activo, publica de nuevo.

Cuando la publicación responde, Claude te pregunta si manda la app al canvas de tu marca en Maasy. Solo con tu sí la envía, con la dirección publicada y los textos de cada sección, y te da el enlace. Ahí la apruebas o la descartas tú, en la web de Maasy. Si publicas de nuevo, la tarjeta se actualiza mientras siga pendiente.

### 4. Revisar que esté lista

`/maasy-vibe:check` revisa el sitio publicado en dos grupos, Web y Agentes (qué tan bien lo leen buscadores y asistentes de IA). Cada ítem sale como bien, falta o no aplica. Si falta algo, Claude ofrece arreglarlo en tu código. Nunca inventa datos de tu empresa, cifras ni afirmaciones: te pregunta y deja marcado lo que tienes que completar. Con los arreglos hechos, vuelve a compilar y te propone publicar de nuevo.

### 5. Operar en Maasy

Los dominios propios, los secretos de tu app, las herramientas MCP que expone y la analítica se manejan en la web de Maasy, sección Vibe. Nada de eso pasa por el chat, porque piden llaves o la aprobación del dueño.

## Todos los comandos

| Comando | Qué hace |
|---|---|
| `/maasy-vibe:start` | Empieza: eliges qué construir y Maasy te guía |
| `/maasy-vibe:new` | Crea una app nueva con la plantilla |
| `/maasy-vibe:publish` | Compila y publica en `<id>.apps.believe-global.com` |
| `/maasy-vibe:check` | Revisa si la app está lista para la web y para agentes, y arregla lo que falta |
| `/maasy-vibe:tienda` | Crea tu tienda en línea en modo prueba, la conecta a este proyecto o la borra |
| `/maasy-vibe:incubadora` | Incuba una idea de negocio, fase por fase, con jueces independientes |
| `/maasy-vibe:movil` | Convierte el proyecto en app iOS y Android y la sube a TestFlight o a la prueba interna de Google Play |
| `/maasy-vibe:unpublish` | Despublica la app y libera el cupo del plan |
| `/maasy-vibe:login` | Entra con tu cuenta de Maasy o con la de Believable de siempre. También acepta `maasy`, `believable`, un correo o `publicar` |
| `/maasy-vibe:logout` | Cierra tu sesión en este equipo |

### App móvil

`/maasy-vibe:movil` revisa qué tiene tu proyecto, lo convierte a app nativa si hace falta y lo sube:

- **iOS:** conecta App Store Connect una vez con el identificador de tu llave, el identificador del emisor y la **ruta** del archivo de la llave. Después sube a TestFlight. Apple tarda entre 5 y 25 minutos en procesar el build.
- **Android:** conecta Google Play una vez con la **ruta** del archivo de tu cuenta de servicio. Después sube a la prueba interna.
- Tus credenciales viven en el llavero de tu computador. Claude nunca lee ni pega el contenido de esos archivos, solo su ruta. Después de conectar puedes borrarlos.
- Lo que solo tú puedes hacer (iniciar sesión con tu Apple ID, el código de doble factor, crear la app en Play Console) Claude te lo dice y espera.

### Tu tienda

`/maasy-vibe:tienda` mira si ya tienes una tienda y, si la tienes, deja este proyecto conectado a ella. Si no la tienes y la quieres:

1. Claude te pregunta el nombre y te confirma con una tarjeta: la tienda queda en modo prueba (no le cobra a nadie), por ahora no tiene costo y el acceso a su panel te llega por correo en unos minutos.
2. Con tu sí la crea. Sin tu sí, sigue construyendo con productos de ejemplo.
3. Con la tienda lista, conecta tu sitio a ella y te ofrece publicarlo.

Claude nunca te pide, te muestra ni escribe contraseñas: el acceso llega a tu correo. Borrar la tienda solo pasa si tú lo pides, después de una tarjeta que te muestra lo que se pierde.

### Tablas y datos de tu app (Pro)

Si tu app tiene cuentas o guarda datos, puedes pedirle a Claude que cree o cambie sus tablas: "agrega una tabla de pedidos", "que cada usuario vea solo sus notas". Claude lo hace con `vibe_sql`, en la base de esa app y en ninguna otra. Si algo falla a mitad, no queda nada a medias.

Toda tabla nueva nace protegida, pero abierta para cualquier usuario de la app. Para datos por usuario, Claude cambia esas reglas (las políticas RLS) por unas que digan quién ve qué.

Borrar es otra cosa. Si lo que pides borra una tabla, vacía datos o quita una regla de acceso, Claude te muestra exactamente qué va a correr y te pregunta antes. Lo borrado no se recupera.

Esto es del plan Pro. En el plan gratis, Claude te deja el enlace para activarlo.

### Despublicar

`/maasy-vibe:unpublish` pide tu confirmación y borra el sitio publicado. El código no se toca. Libera el cupo de tu plan, y si publicas de nuevo la app sale en una dirección distinta.

Si la app tiene cuentas o datos, se borra todo: el sitio, la base de datos, las cuentas de sus usuarios, sus archivos y funciones. Claude te lo pregunta antes con esas palabras, y solo sigue si eliges borrar. No se puede deshacer. Tu código queda intacto en tu carpeta: si publicas otra vez, la app sale en una dirección nueva y con una base vacía.

Si la app tiene un dominio propio conectado, primero hay que desconectarlo.

## El Incubator

`/maasy-vibe:incubadora` conduce un recorrido guiado para pasar de una idea de negocio a algo concreto, fase por fase (de f0 a f7), con tarjetas de decisión y jueces independientes.

1. Claude crea una corrida (o retoma la que ya tienes) y guarda su identificador.
2. Pide la guía de la fase en curso al servidor y la sigue. Las preguntas te las hace Claude con tarjetas, no un subagente.
3. Para cerrar una fase, la pasa por la revisión de un juez independiente, un subagente aparte, que aprueba o rechaza. Si rechaza, Claude te cuenta el motivo.
4. Con el visto bueno, cierra la fase. Forzar un cierre lo decides tú.

Si la herramienta dice que el Incubator todavía no está disponible para tu cuenta, o que falta la sesión, Claude te lo dice tal cual y no sigue.

## Qué ves en pantalla

Claude te muestra cada herramienta que usa y pide permiso en las que publican. El panel tiene la pestaña **Vibe** con el proyecto, el siguiente paso, el historial de versiones y un checklist de producción. La franja sobre el cuadro de texto dice en qué modo estás y, mientras trabaja, "Publicando…" o "Comprobando el checklist…". Esto vale también cuando le pides a Claude en el chat que revise o publique: el panel muestra siempre la revisión más reciente que se pidió, y una revisión que empezó antes de publicar ya no cuenta. Si hay dos publicaciones a la vez, sigue diciendo "Publicando…" hasta que terminan las dos.

El checklist vale solo para la publicación que revisó. Publicar de nuevo, empezar otra comprobación o cambiar de publicación lo borra, y el panel te pide comprobarlo otra vez con `/maasy-vibe:check`. El panel dice "Tu app está lista" solo cuando el checklist de la publicación actual salió completo.

Si tu app lleva cuentas (una plataforma o un panel), el panel también mira el login. Si tu código trae los helpers de login de la plantilla, lo da por hecho: al publicar en Pro, la app sale con su backend. Un helper comentado, con el cuerpo vacío o escrito dentro de un texto entre comillas no cuenta. Si solo encuentra una librería de autenticación instalada, no da la app por lista: te muestra "Comprueba el login" y, con un toque, Claude revisa que las personas puedan crear su cuenta, entrar y salir, y que las páginas privadas pidan sesión. Ninguna de las dos revisiones certifica la seguridad de tu app.

## Límites

- **Plan gratis de Maasy:** 1 app publicada, con el sello "Built with Maasy" abajo a la derecha, y sin cuentas de usuario.
- **Plan Pro de Maasy:** 5 apps publicadas, sin sello, y con cuentas de usuario: cada app con login sale con su propio backend y sus propias cuentas.
- El plan es el del dueño de la marca: un colaborador con asiento en una marca Pro también publica sin sello.
- Si el cupo se llena, Claude muestra el mensaje y te dice cómo liberar uno (por ejemplo, despublicando otra app).
- La app vive en el borde de Believe (`apps.believe-global.com`). Los dominios propios se conectan en la web de Maasy.
- Una app de otra cuenta no se puede publicar desde la tuya.
- La vista previa de Claude Desktop solo ve los proyectos creados en la carpeta de la sesión. Si creaste el proyecto en otra, abre una sesión ahí.

## Preguntas frecuentes

**¿Necesito saber programar?** No para pedir cambios y publicar. Sí conviene entender lo básico de carpetas y de `git` si quieres revisar el código.

**Publiqué y no veo mis cambios.** Compila de nuevo (`npm run build`) y publica otra vez. `/maasy-vibe:publish` lo hace por ti.

**La vista previa en el canvas de Maasy sale en blanco.** Si tu app limita en qué páginas se puede mostrar (`frame-ancestors` en `public/_headers.json`), esa lista tiene que incluir `https://vibe.maasy.ai` y `https://maasy.ai`, además de `'self'`. Pídele a Claude que lo agregue y publica de nuevo.

**Alguien dice que su clave no sirve en otra de mis apps.** Es lo esperado: cada app tiene sus propias cuentas. Esa persona se registra también en la otra app, con el mismo correo si quiere.

**Mi app con login dice "supabaseUrl is required".** Se publicó sin backend, con una versión de `maasy-vibe` anterior a la 0.1.9. Actualiza el plugin y publica de nuevo con `/maasy-vibe:publish`: en el plan Pro le crea el backend y vuelve a compilar.

**El comando dice que no hay sesión.** Escribe `/maasy-vibe:login`. Si es para publicar, `/maasy-vibe:login publicar`.

**¿Qué guarda el archivo `.believable/project.json` de mi proyecto?** El identificador de publicación, para que publicar de nuevo actualice la misma app. No guarda secretos y va al repositorio.
