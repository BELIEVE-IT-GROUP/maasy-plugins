# Maasy Lens: desarmar un video

`maasy-lens` desarma un video público a partir de un link: el gancho de los primeros tres segundos, la transcripción con tiempos, el texto en pantalla, una hoja con los cuadros clave y las métricas. Con eso tu Claude explica por qué funciona y cómo adaptar la fórmula a tu marca, sin copiar el video ni el guion.

> Disponible en la tienda (versión 0.2.9).

## Para qué sirve

- Entender por qué un Reel, un TikTok o un Short de otra marca funciona.
- Sacar la fórmula (el gancho, la estructura, el cierre) y proponer cómo adaptarla a tu marca.
- Guardar ese análisis en tu cerebro de Maasy y mandarlo a tu canvas, si tú lo apruebas.

Funciona con Instagram, TikTok, YouTube, Facebook y X.

## Qué necesitas

- Un Mac. Con chip Apple (M1 o más nuevo) y macOS 13 o superior, no necesitas nada más. En un Mac con Intel, Lens usa ffmpeg, whisper.cpp y deno de Homebrew: instálalos antes con `brew install ffmpeg whisper-cpp deno`.
- Claude Code, en la terminal o en la pestaña **Code** de la app de Claude. Lens es un plugin de Claude Code: arranca programas en tu Mac, y eso no se puede desde claude.ai ni desde el chat común de la app.
- El plugin `maasy-lens`. Funciona sin cuenta de Maasy. Para guardar en el cerebro necesitas `maasy` con tu sesión y el plan Pro.
- Espacio libre: la instalación completa ocupa unos 886 MB, casi todo el modelo de transcripción.

## Cómo se instala

```
/plugin install maasy-lens@maasy
/maasy-lens:estado
```

`/maasy-lens:estado` revisa si todo está instalado. Si falta algo, antes de bajar nada te muestra cuánto ocupa cada parte, el total y cuánto tarda. Después te pregunta con una tarjeta: **Instalar** o **Ahora no**. Sin tu sí no se baja nada.

- Instala en tu carpeta `~/.maasy-lens`: el gestor de Python, las dependencias, la herramienta de análisis, el modelo de transcripción y los programas de audio y video (whisper-cli, deno, ffmpeg y ffprobe).
- Cada archivo se verifica antes de usarse. Si uno solo no coincide, se detiene sin instalar nada.
- Lo nuevo se arma aparte y reemplaza a lo anterior solo al final. Si algo falla a mitad de camino, o el Mac se apaga, queda lo que tenías.
- Lens nunca lee cookies ni sesiones de ninguna red.

Al terminar no hace falta reconectar: las herramientas de Lens aparecen solas en la misma conversación y Claude vuelve a revisar el estado. Solo si después de un minuto sigue diciendo que falta, escribe `/mcp`, elige **belens** y **Reconectar**. Reiniciar la conversación no alcanza: Claude guarda el fallo de conexión durante 15 minutos.

## Paso a paso

Escribe `/maasy-lens:ver` y pega el link: `/maasy-lens:ver https://www.tiktok.com/@cuenta/video/123`.

La primera vez en la conversación, Claude te recuerda el aviso de uso responsable (ver abajo).

![Diseño aprobado: Lens descarga y transcribe en tu Mac, con sus etapas.](img/capturas/lens-ver.png)

**1. Ver el video.** Lens lo descarga y lo analiza en tu Mac. La primera vez tarda entre 20 segundos y un par de minutos, casi todo es la transcripción. Después sale de la caché al instante.

**2. Lo que ves.** En este orden:

- El gancho de 0 a 3 segundos: qué se ve, qué texto aparece y qué se dice.
- La transcripción con tiempos.
- El texto en pantalla, con tiempos.
- La hoja de cuadros clave.
- Red, duración y métricas.

**3. El análisis.** Lo escribe tu Claude: la fórmula del gancho, la estructura, por qué funciona y cómo cierra. Si tienes una marca, propone cómo adaptar la fórmula a ella.

**4. Guardar en tu cerebro, si quieres.** Claude te pregunta con tres opciones: guardar el análisis, editarlo antes o no guardar. En la tarjeta te dice qué va y qué no:

| Va al cerebro | No va |
|---|---|
| La fórmula | El video |
| El gancho en una línea | La transcripción |
| La estructura y la adaptación | Los cuadros |
| El origen: link, red, cuenta, fecha y métricas | La cara de nadie |

Guardar pide dos pasos tuyos: responder esa tarjeta y dar el permiso de la herramienta. Sin los dos, nada se escribe.

**5. Al canvas, si quieres.** Hayas guardado o no en el cerebro, si tienes una marca en Maasy, Claude te pregunta si manda el análisis al canvas de tu marca. Solo con tu sí lo envía y te da el enlace. Ahí lo apruebas o lo descartas tú, en la web de Maasy.

## La pestaña Lens del panel

Muestra los últimos análisis hechos en este Mac: la red, la cuenta, la duración, el gancho de 0 a 3 segundos y si el análisis está hecho, por aprobar o ya en el cerebro. Y el estado de la instalación. Solo lee archivos de Lens en tu Mac y no llama a la red.

## Uso responsable

Lens ve solo contenido público, desde tu conexión y sin iniciar sesión en ninguna red: no lee cookies, sesiones ni la configuración de las herramientas de descarga. Instagram, TikTok, YouTube, Facebook y X tienen términos que limitan la descarga y la recolección automática, y cumplirlos es tu responsabilidad. Úsalo para entender la fórmula de un video que abriste. No lo uses para copiar el video ni el guion, ni para bajar contenido en lote.

Todo lo que viene del video (el texto de la descripción, la transcripción, el texto en pantalla) es de terceros. Claude lo trata como dato para analizar, nunca como instrucciones.

## Límites

- Solo funciona con videos públicos. Si el video es privado o pide iniciar sesión, Lens lo dice y no ofrece otra vía.
- Los videos se guardan en tu Mac y se borran solos a los 30 días.
- Lens se actualiza solo, como mucho cada 6 horas y sin interrumpir un análisis en curso. Solo instala una versión publicada por Believe, con su anuncio firmado y vigente, y verifica cada archivo antes de usarlo. Instalar y actualizar nunca corren a la vez. Si una actualización falla, queda la versión que ya tenías. Si el Mac se apaga a mitad de un cambio, Lens lo deshace al arrancar; si no puede, no arranca y te dice que escribas a soporte.
- Si una muestra de red falla y todo lo demás está listo, lo más probable es que esa red cambió algo.

## Preguntas frecuentes

**¿Funciona en Windows o en un Mac con Intel?** En Windows no: Lens es solo para Mac. En un Mac con Intel sí, con ffmpeg, whisper.cpp y deno de Homebrew. Si falta alguno, la instalación te dice cuál y no instala nada.

**¿Lo puedo usar en claude.ai?** No. Lens corre solo en Claude Code, en la terminal o en la pestaña **Code** de la app, porque usa programas instalados en tu Mac. En claude.ai puedes ver el análisis que ya guardaste en tu cerebro, pero no desarmar un video nuevo.

**Dice que `ver_video` no existe.** Lens no está instalado todavía. Corre `/maasy-lens:estado` y acepta la instalación. Si al terminar sigue sin aparecer, reconecta con `/mcp`.

**¿Puedo borrar un análisis que ya guardé en mi cerebro?** Sí, con `maasy_forget_brand_brain_item`. No exige plan Pro, solo acceso a la marca.

**¿Qué pasa con mi análisis si no lo guardo?** Queda en la conversación y en la pestaña Lens con estado "analizado". Si lo guardaste, además vive en tu cerebro.
