# Maasy Motion

Videos con la marca de tu cerebro Maasy, hechos y renderizados en tu Mac. Claude escribe el video, lo revisa por su cuenta y tú lo ves, lo corriges con notas y lo renderizas en la app Maasy Motion.

## Instalar

```
/plugin marketplace add BELIEVE-IT-GROUP/maasy-plugins
/plugin install maasy-motion@maasy
```

Después escribe `/maasy-motion:start`. Si no tienes la app Maasy Motion, Claude te da el enlace del instalador de la última versión.

## Requisitos

- Un Mac con chip Apple (M1 o más nuevo) y macOS 13 o superior. En un Mac con Intel o con un macOS anterior la app no abre y el sistema dice que no es compatible.
- El plugin `maasy` con tu sesión y una marca creada. Se instala solo como dependencia y Motion usa esa misma sesión.
- El plan Pro de Maasy, porque el video toma la marca de tu cerebro.

## Qué trae la app

Maasy Motion trae su propio ffmpeg y whisper, y no necesita Homebrew: hace reels con subtítulos quemados y convierte HDR. Algunas cosas se bajan la primera vez que hacen falta:

| Cuándo | Qué baja | Tamaño |
|---|---|---|
| La primera transcripción | El modelo de voz | 574 MB |
| El primer video que dibuja, si el Mac no tiene Chrome | `chrome-headless-shell` | 105 MB |
| El primer render final | earshot, que califica el sonido | cerca de 1 GB, más sus modelos |

Los subtítulos usan las tipografías que trae la app; si la fuente de tu marca no está entre ellas, se cambia por la más parecida. Importa videos desde un link. Las voces van por ElevenLabs u OpenAI, con tu llave.

## Permisos

`/maasy-motion:start` deja leer y editar `~/Movies/BeCut/films/**` sin preguntar durante el turno en que se invoca. Para que tampoco pregunte en los mensajes siguientes, suma esto en `~/.claude/settings.json` (o con `/permissions`):

```json
{ "permissions": { "allow": ["Read(~/Movies/BeCut/films/**)", "Edit(~/Movies/BeCut/films/**)"] } }
```

`Edit` cubre también `Write`. Si cambiaste la carpeta de trabajo, usa la que te indique Claude al crear el video.

## Manual

Capítulo 10: <https://files.believe-global.com/maasy/manual/index.html>

## Licencia

MIT, ver [LICENSE](LICENSE). Cubre solo el código de este plugin. La app Maasy Motion y sus componentes de terceros conservan su propia licencia, ver `THIRD-PARTY-NOTICES`. La receta vive en el servidor de Maasy y no forma parte del repositorio. Cómo está armado el plugin: [docs/dev](../docs/dev/README.md#maasy-motion).

[Política de privacidad](https://maasy.ai/privacy)
