# Para quien contribuye

Notas técnicas de los plugins de este repositorio. Lo que necesita quien usa Maasy está en el README de cada plugin y en el [manual](https://files.believe-global.com/maasy/manual/index.html).

## La puerta de calidad

Cada PR pasa por `scripts/ci/check.sh` (lo corre `.github/workflows/calidad.yml`, paso por paso). En local se corre igual:

```
scripts/ci/check.sh                  # todos los pasos
scripts/ci/check.sh manifiestos lens # solo esos
```

Pasos: `manifiestos` (JSON válido, marketplace y `claude plugin validate`), `paneles` (`claude plugin test`), `lens`, `manual`, `shellcheck` y `vibe`. Necesita node, python3, git, shellcheck y Claude Code.

Si cambias el `plugin.json` o los comandos de un plugin, sube el patch de su versión. Si el manual describe esa versión, actualiza también `docs/manual/manual.config.json` (`plugins`), el aviso "Disponible en la tienda" del capítulo, `MANUAL-VERSION` y `CHANGELOG.md`.

## Las recetas no viven acá

Este repositorio es público. Las recetas de los plugins (las preguntas y prompts de la entrevista de `maasy`, cómo leer AOS y APS, el método de Motion) viven en el servidor de Maasy y llegan por partes, marcadas por cuenta. Del lado del servidor hay pruebas que fallan si una oración de una receta aparece en este repositorio. No copies texto de una receta en un plugin.

## maasy

Conecta el servidor MCP remoto de Maasy (`https://mcp.maasy.ai`, OAuth con la cuenta de Maasy). Sin servidor local. Los archivos locales se miden con `wc` y `file` (macOS y Linux); el logo por URL funciona en cualquier sistema.

**El panel.** `hooks/panel.tsx` es el mod del núcleo: un solo panel con pestañas (Crear, Cuenta, "Pedir a Maasy", que es el catálogo que manda la tool `maasy_panel` del servidor, y las de los plugins que traen una tool `<id>_panel`), la entrevista con su avance y la franja `.cd-plugbar`. Contrato: `panel.v1`. El panel queda inerte hasta la primera tool `maasy_*` o `/maasy-panel`: al arrancar solo registra el comando.

- `hooks/panel-v1.ts`: validador por partes (un bloque malo se descarta, no la pestaña) y enlaces contra el origen de cada pestaña.
- `hooks/estado.ts`: lógica pura. Descubre las pestañas con una lista cerrada de ids, con su orden y sus orígenes; resuelve la marca activa y su `brandId`; arma Crear y Cuenta con lo que ya devolvieron las tools. Los textos de terceros con caracteres de control se descartan.
- `build.mjs`: baja `maasy-ui.css` v2.1, exige su sha256 y genera `hooks/tokens.generated.ts` (`node maasy/build.mjs --check`).
- Pruebas: `claude plugin test maasy` (el mod).

## maasy-aos

Conecta el servidor MCP remoto de Maasy AOS (`https://beaos.believe-global.com/mcp`, OAuth con la cuenta de Maasy). La receta llega por la tool `get_aos_recipe`. No hay HTML ni estilos en el plugin; si más adelante lleva interfaz, solo con clases de maasy-ui.

`plugin.json` declara `"dependencies": ["maasy"]`. El nombre se resuelve en el mismo marketplace: si `maasy` no está listado ahí, la instalación termina con una advertencia y `maasy-aos` no carga.

## maasy-ads

Vive en el repo pero no está en `.claude-plugin/marketplace.json`: todavía no se vende. `scripts/ci/check.sh` lo lista en `FUERA_DE_TIENDA` y lo sigue validando. Para ponerlo a la venta, se agrega al marketplace y se quita de esa lista.

Conecta el servidor MCP remoto de Maasy Ads (`https://ads.believe-global.com/mcp`). La sesión es OAuth de Maasy y la cuenta se identifica con el `sub` de Maasy, nunca con el correo. Scopes: `ads:read` y `ads:propose`. Aprobar es un permiso que solo tiene la web de Maasy.

## maasy-feed y maasy-reply

Los dos hablan con el mismo backend por OAuth de Maasy: Feed en `https://reply.believe-global.com/api/mcp` y Reply en `https://reply.believe-global.com/api/mcp/reply`. Los permisos de Feed son por marca y vencen (90 días por defecto).

## maasy-motion

Conecta el MCP local de la app Maasy Motion (`/Applications/Maasy Motion.app`), que es BeCut en modo externo. Usa la sesión de Maasy del plugin `maasy` (tools `maasy_*`), venga del plugin o del conector de la cuenta, que Claude Code deja en lugar del del plugin cuando apuntan a la misma URL. No abre otra.

La app trae ffmpeg (LGPL, con VideoToolbox, libass y zimg), whisper, `yt-dlp` y `deno`. Las voces locales de Piper no están disponibles en Mac. La carpeta de trabajo la devuelve `hub_new_film`.

## maasy-lens

**Instalación.** `bin/instalar` deja todo en `~/.maasy-lens`. Baja uv, Python 3.12, las dependencias de `requirements.lock` (con `--require-hashes`), BeLens y el modelo `ggml-large-v3-turbo-q5_0` de whisper, y verifica cada archivo por sha256 (`bin/versiones`). En Apple Silicon baja también, a `~/.maasy-lens/bin` y sin modificar, whisper-cli (whisper.cpp), deno y ffmpeg con ffprobe en un build LGPL; Lens los usa antes que los que haya en el PATH. Primero baja y verifica todo: si un solo sha256 no coincide, no instala nada. `bin/instalar tamaño` muestra el tamaño sin bajar nada y `/maasy-lens:estado` corre `bin/instalar --si` después de preguntar.

**MCP sin reconectar.** Mientras Lens falta, `bin/lens mcp` arranca un servidor mínimo (`bin/stub-mcp`, en Perl, que ya viene en macOS) con una sola tool, `estado`, que explica cómo instalar. Cuando la instalación termina, ese servidor le pasa el stdio al de verdad y avisa `tools/list_changed`. Solo si algo falla hace falta `/mcp`, elegir `belens` y Reconectar: Claude guarda en caché un fallo de conexión durante 15 minutos.

**El panel.** La tool de solo lectura `lens_panel` (contrato `panel.v1`) devuelve los últimos análisis de este Mac y el estado de la instalación. Lee solo archivos de Lens y no llama a la red.

**Actualizaciones.** Al arrancar, `bin/lens` revisa en segundo plano (como mucho cada 6 horas, sin demorar el MCP) `https://files.believe-global.com/apps/maasy-lens/latest.json`. Si hay una versión mayor y no hay ningún análisis corriendo, baja BeLens, `requirements.lock` y, en Apple Silicon, los binarios que cambiaron o faltan (solo de ese dominio, por https y sin redirecciones). Exige que `latest.json` venga firmado por Believe y no esté vencido, y el sha256 de cada archivo. Arma todo al lado, lo cambia con `mv` y vuelve a lo anterior si algo falla. En un Mac con Intel no toca binarios. El registro queda en `~/.maasy-lens/actualizar.log`; `bin/lens actualizar --seco` dice qué haría sin instalar nada.

**Un solo cambio a la vez.** Instalar y actualizar toman el mismo candado (`~/.maasy-lens/.actualizando`) y cambian la instalación de la misma forma: todo se arma aparte, dependencias incluidas, y recién al final se cambia con `mv`, con un diario (`.cambio`) que anota qué se movió. Si algo falla, incluso guardar `VERSION`, vuelve todo lo anterior. Si el Mac se apaga a mitad del cambio, `bin/lens` lo deshace al arrancar; si no lo puede deshacer, Lens no arranca, dice por qué y deja el diario, `.anterior` y el detalle en `actualizar.log`.

**Pruebas.** No bajan nada y usan directorios temporales (`python3 -B maasy-lens/tests/<archivo>`): `test_transaccion.py` cubre la instalación y el cambio, `test_arranque.py` lo que hace `bin/lens` con un cambio a medias y `test_feed.py` la firma, el vencimiento y las URLs de `latest.json` (con llaves de prueba y un servidor en 127.0.0.1). En CI corren en macOS.

## maasy-vibe

Su contenido sale de otro repositorio y se fija por versión y commit: `.claude-plugin/build.json` lista cada archivo con su sha256 y CI lo reconstruye y compara. No se edita a mano acá.

## Manual

Cómo se arma, se revisa y se publica: [docs/manual/README.md](../manual/README.md).
