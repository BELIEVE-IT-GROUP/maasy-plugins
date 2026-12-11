# Maasy Ads

Claude lee tu pauta, simula planes contra las reglas de gasto que fijaste y propone los cambios como tarjetas. Nada cambia en la plataforma publicitaria hasta que una persona aprueba la tarjeta en la web de Maasy. Claude nunca aplica ni publica.

## Instalar

```
/plugin marketplace add BELIEVE-IT-GROUP/maasy-plugins
/plugin install maasy-ads@maasy
```

La primera vez que Claude llama a Maasy Ads te pide entrar con tu cuenta de Maasy. El plugin no guarda llaves ni tokens y pide solo dos permisos: leer (`ads:read`) y proponer (`ads:propose`). Aprobar queda en la web de Maasy.

## Requisitos

- El plugin `maasy` con una marca creada. Se instala solo como dependencia.
- Una cuenta publicitaria conectada a tu marca y su mandato (tus reglas de gasto) firmado. Las dos cosas se hacen en la web de Maasy ([vibe.maasy.ai/control/ads](https://vibe.maasy.ai/control/ads)), no en Claude. Hoy se conectan Google Ads, TikTok Ads y LinkedIn Ads; Meta todavía no aparece entre las opciones.

## Comandos

| Comando | Qué hace |
|---|---|
| `/maasy-ads:start` | Revisa tu pauta, simula un plan y propone tarjetas |
| `/maasy-ads:conectar` | Mira si tu marca tiene cuentas conectadas y, si no, te da el enlace para conectarla en la web de Maasy |
| `/maasy-ads:metricas` | Lee las métricas de tu pauta |
| `/maasy-ads:simular` | Simula un plan de un canal o de una campaña completa, sin escribir nada |
| `/maasy-ads:proponer` | Crea una tarjeta para que la apruebes, solo con tu sí explícito |
| `/maasy-ads:tarjetas` | Lista las tarjetas que esperan tu decisión |

## Manual

Capítulo 15: <https://files.believe-global.com/maasy/manual/index.html>

## Licencia

MIT, ver [LICENSE](LICENSE). Cómo está armado el plugin: [docs/dev](../docs/dev/README.md#maasy-ads).

[Política de privacidad](https://maasy.ai/privacy)
