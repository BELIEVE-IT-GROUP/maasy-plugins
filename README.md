# Maasy en Claude

Plugins de Maasy para Claude Desktop y Claude Code. Con ellos Claude conoce tu marca: su voz, su público, sus colores y lo que ya funcionó. La IA la pone tu cuenta de Claude; Maasy pone la memoria de tu marca y el método. Claude lee, redacta y propone, y tú decides en la web de Maasy lo que sale.

## Requisitos

| Requisito | Detalle |
|---|---|
| Claude | Una cuenta de Claude con plan Pro o superior, en la pestaña **Code** de la app de Claude o en Claude Code |
| Computador | Cualquiera donde corra Claude. Motion y Lens son solo para Mac |
| Internet | Para entrar a tu cuenta de Maasy y para publicar |

No hace falta una llave de IA para empezar.

## Instalar

En la pestaña **Code** de Claude:

```
/plugin marketplace add BELIEVE-IT-GROUP/maasy-plugins
/plugin install maasy@maasy
```

Abre una conversación nueva y escribe `/maasy:start`: creas tu cuenta gratis y el ADN de tu marca con una entrevista guiada.

## Los plugins

Todos dependen del núcleo `maasy` y usan su sesión y su marca.

| Plugin | Para qué | Instalar |
|---|---|---|
| `maasy` | Tu cuenta, tu marca con su ADN y el panel | `/plugin install maasy@maasy` |
| `maasy-vibe` | Apps y landings con tu marca, publicadas y legibles por agentes | `/plugin install maasy-vibe@maasy` |
| `maasy-motion` | Videos con tu marca, hechos y renderizados en tu Mac | `/plugin install maasy-motion@maasy` |
| `maasy-lens` | Desarmar un video a partir de un link y guardar la fórmula (solo Mac) | `/plugin install maasy-lens@maasy` |
| `maasy-feed` | Planear y escribir tu Instagram orgánico | `/plugin install maasy-feed@maasy` |
| `maasy-reply` | Campañas de comentario a mensaje directo en Instagram, sin IA al correr | `/plugin install maasy-reply@maasy` |
| `maasy-aos` | Si los agentes de IA pueden usar tu sitio y si los modelos te recomiendan | `/plugin install maasy-aos@maasy` |
| `maasy-games` | Juegos de marca que se juegan en el celular | `/plugin install maasy-games@maasy` |

**Próximamente:** `maasy-ads`, para revisar tu pauta, simular planes y proponer cambios que apruebas tú. Todavía no está a la venta.

## Manual

El manual completo, con cada plugin paso a paso: <https://files.believe-global.com/maasy/manual/index.html>

## Planes

Gratis para una marca con su entrevista y su ADN; Pro, para que los plugins trabajen con tu marca, cuesta USD 29 al mes por marca, precio de lanzamiento hasta el 30 de enero de 2027. Se paga en la web de Maasy ([vibe.maasy.ai](https://vibe.maasy.ai)), en **Cuenta y plan**, nunca en el chat.

## Para quien contribuye

Cómo están armados los plugins, sus pruebas y la puerta de calidad: [docs/dev](docs/dev/README.md).

## Licencia

MIT. Ver [LICENSE](LICENSE).
