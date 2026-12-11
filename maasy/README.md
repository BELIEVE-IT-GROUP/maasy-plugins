# Maasy

El núcleo de Maasy en Claude. Crea tu cuenta gratis y el ADN de tu marca con una entrevista guiada, y abre el panel de Maasy con tu marca. Los demás plugins de Maasy lo usan para saber quién eres y con qué marca trabajas.

## Instalar

En la pestaña **Code** de la app de Claude o en Claude Code:

```
/plugin marketplace add BELIEVE-IT-GROUP/maasy-plugins
/plugin install maasy@maasy
```

Abre una conversación nueva y escribe `/maasy:start`. La primera vez Claude te pide entrar con tu cuenta de Maasy; si no tienes, la creas ahí mismo, gratis.

## Requisitos

- Una cuenta de Claude con plan Pro o superior.
- Internet, para entrar a tu cuenta de Maasy.
- Para empezar no necesitas pagar ni tener una llave de IA. El plan gratis de Maasy cubre una marca con su entrevista y su ADN. Para que los plugins trabajen con tu marca hace falta el plan Pro de Maasy, que se activa en la web de Maasy ([vibe.maasy.ai](https://vibe.maasy.ai)), en **Cuenta y plan**.

## Comandos

| Comando | Qué hace |
|---|---|
| `/maasy:start` | Crea tu cuenta gratis y tu marca con una entrevista guiada |
| `/maasy:marca` | Abre una marca para trabajar: su carpeta, lo que ya hay en tu Canvas y qué mover ahora |
| `/maasy:borrar` | Borra una marca (pide confirmación) |

## Dónde se usa completo

Maasy funciona en el chat de Claude y en la pestaña Code de la app de Claude (Claude Code). En el chat tienes a Maasy; en Code tienes la suite completa.

| | Pestaña Code | Chat |
|---|---|---|
| Pedir piezas y dejarlas en tu Canvas | Sí | Sí |
| El panel con pestañas (Maasy, Feed, Reply, Games...) | Sí | No |
| La carpeta de tu marca con su bitácora (`~/Maasy/<marca>/`) | Sí | No |
| Motion, Lens y Vibe, que trabajan en tu Mac | Sí | No |

## Manual

Paso a paso, con cada plugin: <https://files.believe-global.com/maasy/manual/index.html>

## Licencia

MIT, ver [LICENSE](LICENSE). Cubre solo el código de este plugin. Las recetas viven en el servidor de Maasy y no forman parte del repositorio. Cómo está armado el plugin: [docs/dev](../docs/dev/README.md#maasy).

[Política de privacidad](https://maasy.ai/privacy)
