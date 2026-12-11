# Maasy Reply

Tu Claude diseña las campañas de comentario a mensaje directo de Instagram de tu marca y Maasy Reply las corre. Las campañas funcionan sin IA: cada texto queda escrito y fijo. Reply no es un chatbot.

## Instalar

```
/plugin marketplace add BELIEVE-IT-GROUP/maasy-plugins
/plugin install maasy-reply@maasy
```

## Requisitos

- El plugin `maasy` con una marca creada. Se instala solo como dependencia.
- Una cuenta de Maasy con plan Pro y acceso a la marca.
- Tu cuenta de Instagram conectada en la web de Maasy ([vibe.maasy.ai](https://vibe.maasy.ai)) y vinculada a esa marca.

## Comandos

| Comando | Qué hace |
|---|---|
| `/maasy-reply:campana` | Diseña una campaña nueva |
| `/maasy-reply:escalados` | Muestra lo que las campañas pasaron a una persona |
| `/maasy-reply:conversaciones` | Muestra los mensajes directos recientes y si todavía se les puede escribir |

## Cómo funciona

1. La primera vez, Claude te pide entrar con tu cuenta de Maasy. Para crear borradores tienes que aceptar el permiso `reply:draft`; sin él, Claude solo lee.
2. Claude lee la voz de tu marca en Maasy y escribe la campaña.
3. Lo que Claude guarda es un borrador. Ninguna campaña se activa ni sale un mensaje sin que una persona lo apruebe en la web de Maasy.
4. Los leads (etiqueta lead, el paso de seguir la cuenta cumplido o un clic en un link medido) llegan al CRM de Maasy.

## Manual

Capítulo 13: <https://files.believe-global.com/maasy/manual/index.html>

## Licencia

MIT, ver [LICENSE](LICENSE).
