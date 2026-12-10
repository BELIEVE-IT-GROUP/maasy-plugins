# Maasy Motion: videos con tu marca

`maasy-motion` hace videos con la marca de tu cerebro. Claude escribe el video como código, lo revisa por su cuenta y tú lo ves, lo corriges con notas y lo renderizas en la app Maasy Motion, en tu Mac.

> Disponible en la tienda (versión 0.2.8).

## Para qué sirve

- Reels, videos de lanzamiento y piezas animadas de tu marca, con tus colores, tus fuentes, tu logo y tu voz.
- Corregir con notas, en la propia app, sin volver a pedir todo.
- Mandar el resultado final al canvas de tu marca para que lo apruebes.

## Qué necesitas

- Un Mac con chip Apple (M1 o más nuevo) y macOS 13 o superior.
- Los plugins `maasy` (con tu sesión y una marca creada) y `maasy-motion`.
- La app **Maasy Motion** instalada y abierta una vez. Si no la tienes, Claude te da el enlace del instalador de la última versión. Trae su propio ffmpeg y whisper: no necesitas Homebrew. En un Mac con Intel o con un macOS anterior al 13, la app no abre y el sistema dice que no es compatible.
- El plan Pro, porque el video toma la marca de tu cerebro.

## Cómo se instala

```
/plugin install maasy-motion@maasy
```

Después instala la app Maasy Motion con el enlace que te da Claude, ábrela una vez y reinicia Claude. La app se actualiza sola y vuelve a la versión anterior si algo falla.

## Paso a paso

Escribe `/maasy-motion:start` con lo que quieres: `/maasy-motion:start un reel de 15 segundos para lanzar mi termo`.

**1. Sesión.** Claude comprueba que Maasy está conectado, sea por el plugin `maasy` o por el conector de tu cuenta. Si no hay nada de Maasy, te dice que instales el núcleo y corras `/maasy:start`. Si Maasy está pero falta iniciar sesión, te pide `/mcp`, elegir el servidor de Maasy y **Authenticate**: reinstalar no lo arregla.

**2. La app.** Claude revisa que Maasy Motion esté instalada y que sus piezas funcionen. Si falta algo, te muestra el arreglo de cada una y espera. Tener otra app de video en el Mac no sirve: hace falta Maasy Motion.

**3. La marca.** Si tienes varias marcas, eliges con una tarjeta. Claude trae tu design.md, tu ADN y tus logos y se los pasa a la app, que guarda un kit de marca en tu Mac. La app no guarda tu sesión de Maasy: esa la tiene Claude. Si tu marca todavía no tiene design.md, ADN ni logos, Claude te lo dice antes de seguir, porque sin identidad visual el video sale genérico. Te ofrece completarla con `/maasy:start` y sigue solo si prefieres avanzar así.

![Diseño aprobado: Claude revisa la sesión, la app y las llaves, y pregunta con qué marca hacer el video.](img/capturas/motion-marca.png)

**4. El método.** Claude pide a Maasy la receta de Motion por partes, la que cada paso necesita, y la sigue. Esa receta es de Maasy y llega marcada con tu cuenta: no se copia al chat entero ni a tus archivos.

**5. El video.** Claude crea el film, lo muestra en la app, mira sus propios cuadros y te avisa cuando hay un primer corte. Todo lo que ves se puede editar en la app: textos, logo y elementos.

![Diseño aprobado: el avance del video, con las herramientas que usó Claude.](img/capturas/motion-avance.png)

**6. Tus notas.** Abre el video en Maasy Motion, míralo y deja notas donde quieras un cambio. Cuando termines, dile a Claude que las revise.

**7. El render.** Claude no renderiza. El render lo haces tú, en la app, cuando el video te gusta.

**8. Al canvas, con tu permiso.** Con un render final, Claude te pregunta si lo manda al canvas de tu marca. Solo con un sí explícito sube el video y un póster, que es el cuadro del gancho (el primer segundo). El envío debe pesar menos de 50 MB; si tu render pesa más, pide uno más liviano. La tarjeta lleva además el texto del gancho, cuántas notas quedan abiertas y cuántas corregiste, el volumen del audio (o "sin audio" si el video no tiene sonido) y la versión de la receta. En la web de Maasy ves la tarjeta y tú la apruebas o la descartas.

Cuando empiezas un video nuevo, Claude revisa qué aprobaste y qué descartaste antes en el canvas, y lo tiene en cuenta.

## Permisos

El comando deja leer y editar la carpeta de videos (`~/Movies/BeCut/films`) sin preguntar mientras corre. Para que tampoco pregunte en los mensajes siguientes, suma esto a tu configuración de Claude (`~/.claude/settings.json`, o con `/permissions`):

```
{ "permissions": { "allow": ["Read(~/Movies/BeCut/films/**)", "Edit(~/Movies/BeCut/films/**)"] } }
```

Si cambiaste la carpeta de trabajo, usa la que te dio la app.

## Llaves de servicios

Los pasos que usan servicios externos (generar imágenes o video con fal, voces con ElevenLabs, traducción con HeyGen) usan tus propias llaves. Se cargan en la app, en Ajustes, y **se quedan en tu Mac**. Maasy no las guarda y Claude nunca te las pide en el chat. Sin llave de fal, los pasos con máscara quedan apagados y el resto funciona.

## Subtítulos, voces y lo que se descarga

La app trae su propio ffmpeg, con aceleración por VideoToolbox, `libass` y `zimg`, y su propio whisper. Eso significa que:

- **Hace reels con subtítulos quemados** y convierte video HDR.
- Los subtítulos usan las tipografías que trae la app. Si la fuente de tu marca no está entre ellas, se cambia por la más parecida.
- La primera vez que transcribe, baja el modelo de voz (574 MB) a la carpeta de datos de la app.
- Importa videos desde un link con el `yt-dlp` y el `deno` que trae.
- Si tu Mac no tiene Chrome, la primera vez que dibuja un video baja un navegador sin ventana (105 MB).
- La primera vez que renderizas un film final, instala una herramienta que califica el sonido (cerca de 1 GB, más sus modelos).
- Las voces locales no están disponibles en Mac: las voces van por ElevenLabs u OpenAI, con tu llave.

## Límites

- Solo Mac con chip Apple. No hay versión para Windows.
- La app no empaqueta música sin licencia revisada para terceros.

## Preguntas frecuentes

**Claude dice que la app no responde.** Instala Maasy Motion con el enlace que te da Claude, ábrela una vez y reinicia Claude. Después vuelve a escribir `/maasy-motion:start`.

**¿Dónde queda mi video?** En tu Mac, en `~/Movies/BeCut/films`. Lo que subes al canvas es una copia liviana y un póster.

**¿Puedo hacer videos sin el plan Pro?** El plugin toma la marca de tu cerebro, que es del plan Pro. Sin Pro no se carga la marca.
