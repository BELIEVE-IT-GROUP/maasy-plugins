# Maasy Feed

Planea y escribe el Instagram orgánico de tus marcas de Maasy desde Claude. Claude lee el método y las métricas de la marca, escribe la semana y deja las piezas guardadas en Maasy Feed. Tú apruebas y programas en la web de Maasy. Claude no propone horas ni publica.

## Instalar

```
/plugin marketplace add BELIEVE-IT-GROUP/maasy-plugins
/plugin install maasy-feed@maasy
```

La primera vez que Claude llama a Maasy Feed te pide entrar con tu cuenta de Maasy. El plugin no guarda ningún secreto.

## Requisitos

- El plugin `maasy` con una marca creada. Se instala solo como dependencia.
- Una cuenta de Maasy con plan Pro y acceso a la marca.
- Tu Instagram conectado en la web de Maasy ([vibe.maasy.ai](https://vibe.maasy.ai)).

## Comandos

| Comando | Qué hace |
|---|---|
| `/maasy-feed:conectar` | Da de alta una marca de Maasy en Maasy Feed |
| `/maasy-feed:semana <cuenta>` | Escribe la semana de esa cuenta |

Los permisos son por marca y vencen (90 días por defecto):

| Permiso | Para qué |
|---|---|
| `feed:read` | Leer marcas, métricas, semanas y el método |
| `feed:write` | Crear semanas y escribir piezas en guion |

## Qué no hace

- No genera semanas con una IA propia ni produce Reels. Escribe tu Claude, con el método de Maasy Feed.
- No aprueba, no programa y no publica. Eso queda en la web de Maasy.
- No conecta Instagram: eso se hace en la web de Maasy.

El método no viene en el plugin: Maasy Feed lo sirve siempre en su última versión.

## Manual

Capítulo 12: <https://files.believe-global.com/maasy/manual/index.html>

## Licencia

MIT, ver [LICENSE](LICENSE).
