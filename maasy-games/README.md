# Maasy Games

Juegos de marca que se juegan en el celular. Tu Claude propone ideas, construye el juego con tu marca, lo prueba y lo empaqueta en el servidor de Maasy Games. Tú lo apruebas y lo publicas en la web de Maasy.

## Instalar

```
/plugin marketplace add BELIEVE-IT-GROUP/maasy-plugins
/plugin install maasy-games@maasy
```

La primera vez que Claude llama a Maasy Games te pide entrar con tu cuenta de Maasy.

## Requisitos

- El plugin `maasy` con una marca creada. Se instala solo como dependencia.

## Comandos

| Comando | Qué hace |
|---|---|
| `/maasy-games:nuevo` | Un juego nuevo |
| `/maasy-games:cambio` | Cambiar un juego que ya existe |
| `/maasy-games:probar` | Probarlo y empaquetarlo en el servidor |
| `/maasy-games:publicar` | Guardar la versión, sacar el link de prueba y mandarla a aprobar |
| `/maasy-games:proponer` | Proponer la pauta del juego. Usa Maasy Ads, que todavía no está a la venta |
| `/maasy-games:estado` | Ver cómo va |

Lo que se publica necesita la aprobación de la persona dueña de la marca, en la sección Games de la web de Maasy ([vibe.maasy.ai](https://vibe.maasy.ai)).

## Manual

Capítulo 15: <https://files.believe-global.com/maasy/manual/index.html>

## Licencia

MIT, ver [LICENSE](LICENSE).
