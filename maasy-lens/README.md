# Maasy Lens

Desarma un video a partir de un link (Reel, TikTok, Short o video de YouTube): gancho de 0 a 3 s, transcripción con tiempos, texto en pantalla, hoja de cuadros y métricas. Todo corre en tu Mac; Lens no llama a ningún modelo. El análisis lo escribe tu Claude y, si quieres, guarda la fórmula en el cerebro de tu marca en Maasy.

## Instalar

En la pestaña **Code** de la app de Claude o en Claude Code:

```
/plugin marketplace add BELIEVE-IT-GROUP/maasy-plugins
/plugin install maasy-lens@maasy
```

Después escribe `/maasy-lens:estado`: revisa la instalación y, con tu sí, instala lo que falte.

## Requisitos

- **Un Mac.** En Apple Silicon no necesita nada más. En un Mac con Intel usa ffmpeg, whisper.cpp y deno de Homebrew (`brew install ffmpeg whisper-cpp deno`). En otro sistema no se instala.
- **Claude Code**, en la terminal o en la pestaña **Code** de la app de Claude. En claude.ai y en el chat común de la app no corre, porque Lens arranca programas de tu Mac.
- Unos 886 MB libres en Apple Silicon (unos 793 MB en Intel). Lens te dice cuánto ocupa y cuánto tarda antes de bajar nada, y no instala sin tu sí.
- Lens funciona sin cuenta de Maasy. Para guardar en el cerebro de tu marca hace falta el plugin `maasy` con tu sesión y el plan Pro de Maasy.

## Comandos

| Comando | Qué hace |
|---|---|
| `/maasy-lens:ver <link>` | Ve un video y, si quieres, guarda el análisis en tu cerebro de Maasy |
| `/maasy-lens:estado` | Revisa la instalación e instala lo que falte |

El panel de Maasy suma una pestaña **Lens** con los últimos análisis de este Mac y el estado de la instalación.

Nada se escribe en tu cerebro sin dos pasos tuyos: la tarjeta que dice qué va y qué no, y el permiso de la herramienta. Va solo el análisis (la fórmula, el gancho en una línea, la estructura y el origen); nunca el video, la transcripción ni los cuadros.

## Uso responsable

Maasy Lens ve solo contenido público, desde tu conexión y sin iniciar sesión en ninguna red: no lee cookies ni sesiones. Instagram, TikTok, YouTube, Facebook y X tienen términos que limitan la descarga y la recolección automatizada, y cumplirlos es tu responsabilidad. Úsalo para entender la fórmula de un video que abriste, nunca para copiar el video ni el guion, ni para bajar contenido en lote. Los videos se guardan en tu Mac y se borran solos a los 30 días.

## Actualizaciones

Lens se actualiza solo, cuando no hay ningún análisis corriendo. Cada actualización viene firmada por Believe y se verifica archivo por archivo antes de instalarse; si algo falla, sigue funcionando la versión que tenías.

## Manual

Capítulo 11: <https://files.believe-global.com/maasy/manual/index.html>

## Licencia

MIT, ver [LICENSE](LICENSE). Cubre solo el código de este plugin. Lo que instala (uv, Python, whisper.cpp, deno, ffmpeg y el modelo) conserva su propia licencia, ver `THIRD-PARTY-NOTICES`. Cómo funcionan la instalación, las actualizaciones y las pruebas: [docs/dev](../docs/dev/README.md#maasy-lens).

[Política de privacidad](https://maasy.ai/privacy)
