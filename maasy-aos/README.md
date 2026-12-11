# Maasy AOS

Mide qué tan bien pueden usar tu sitio los agentes de IA y qué tanto te recomiendan los modelos. Da dos números: el AOS, que audita si un agente puede leer tu sitio, entender qué vendes y actuar, y el APS, que mide si los modelos te recomiendan cuando alguien pregunta por tu categoría.

## Instalar

```
/plugin marketplace add BELIEVE-IT-GROUP/maasy-plugins
/plugin install maasy-aos@maasy
```

La primera vez que Claude llama a Maasy AOS te pide entrar con tu cuenta de Maasy.

## Requisitos

- El plugin `maasy` con una marca creada. Se instala solo como dependencia.
- El plan Pro de Maasy.
- Para medir el APS, tus propias llaves de IA, cargadas en la web de Maasy ([vibe.maasy.ai](https://vibe.maasy.ai)).

## Comandos

| Comando | Qué hace |
|---|---|
| `/maasy-aos:audit` | Audita tu sitio y ordena los arreglos por impacto |
| `/maasy-aos:measure` | Mide el APS con tus llaves |
| `/maasy-aos:publish` | Publica el perfil firmado de tu marca para que los agentes lo lean |

## Manual

Capítulo 14: <https://files.believe-global.com/maasy/manual/index.html>

## Licencia

MIT, ver [LICENSE](LICENSE). Cómo está armado el plugin: [docs/dev](../docs/dev/README.md#maasy-aos).

[Política de privacidad](https://maasy.ai/privacy)
