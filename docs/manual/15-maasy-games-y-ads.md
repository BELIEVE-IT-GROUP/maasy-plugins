# Maasy Games y Maasy Ads

Este capítulo cubre dos plugins: Maasy Games, que hace juegos de marca para el celular, y Maasy Ads, que va a revisar tu pauta y proponer cambios que tú apruebas. Ads todavía no está a la venta.

## Maasy Games

`maasy-games` hace juegos de marca que se juegan en el celular. Tu Claude propone ideas, construye el juego con tu marca, lo prueba y lo empaqueta en el servidor de Maasy Games. Tú lo apruebas y lo publicas en la web de Maasy.

> Disponible en la tienda (versión 0.1.3).

### Para qué sirve

- Un juego con tu marca, tus colores y tu voz, pensado para jugarse con el pulgar.
- Probarlo como si fuera un celular antes de mostrarlo.
- Guardar versiones, sacar un link de prueba y mandarlo a aprobar.
- Proponer la pauta del juego, con tu permiso cada vez. Usa Maasy Ads, que todavía no está a la venta.

### Qué necesitas

- Los plugins `maasy` y `maasy-games`, y una marca creada. La marca se lee con el plugin `maasy`.
- Iniciar sesión con tu cuenta de Maasy la primera vez que Claude llama a Maasy Games.

### Cómo se instala

```
/plugin install maasy-games@maasy
```

### Comandos

| Comando | Qué hace |
|---|---|
| `/maasy-games:nuevo [marca o idea]` | Hace un juego de marca nuevo |
| `/maasy-games:cambio [juego y qué cambiar]` | Cambia un juego que ya existe |
| `/maasy-games:probar [juego]` | Lo prueba y lo empaqueta en el servidor |
| `/maasy-games:publicar [juego]` | Guarda la versión, saca el link de prueba y la manda a aprobar |
| `/maasy-games:proponer [juego]` | Propone la pauta del juego en Maasy Ads |
| `/maasy-games:estado [juego]` | Muestra cómo va: sesión, versiones y publicación. No crea nada ni gasta cuota |

La receta de cada paso la manda el servidor de Maasy Games. Claude la pide parte por parte y la sigue. Si escribes la marca o la idea en el comando, no te la vuelve a preguntar.

### Paso a paso

1. `/maasy-games:nuevo` con tu marca o una idea. Claude lee tu design.md, tu ADN y tus archivos de marca, y sigue la receta hasta tener el juego.
2. `/maasy-games:probar`. El servidor prueba el juego y lo empaqueta.
3. `/maasy-games:publicar`. Claude guarda la versión y saca el link de prueba, que queda en una dirección de la forma `<nombre>.begames.app`. La vista previa y el envío a aprobación piden tu permiso cada vez. Con la vista previa lista, Claude te pregunta si manda la versión al canvas de tu marca en Maasy; solo con tu sí la envía y te da el enlace. El link de prueba dura 30 días.
4. En la web de Maasy, en la sección Games de **vibe.maasy.ai**, apruebas el juego o lo despublicas. Lo público necesita la aprobación de la persona dueña de la marca.
5. Si quieres pauta, `/maasy-games:proponer`. Usa Maasy Ads, que todavía no está a la venta, y sus herramientas piden tu permiso cada vez.

Para cambiar algo después, `/maasy-games:cambio` con el juego y lo que quieres cambiar.

### Qué ves en pantalla

La pestaña **Games** del panel de `maasy` muestra los juegos de tu marca. La aprobación y la publicación se hacen en la web de Maasy.

### Límites

- Aprobar y despublicar solo lo hace una persona, en la sección Games de vibe.maasy.ai. Claude no puede.
- Un juego no se publica sin tu aprobación.

### Preguntas frecuentes

**¿Dónde queda mi juego?** En una dirección de la forma `<nombre>.begames.app`.

**¿Puedo retirar un juego?** Sí, lo despublicas en la sección Games de vibe.maasy.ai.

## Maasy Ads

`PRÓXIMAMENTE`. Maasy Ads todavía no está a la venta ni en la tienda. Cuando llegue, este capítulo traerá cómo instalarlo y usarlo.

### Para qué va a servir

- Revisar cómo va tu pauta: métricas, alertas, calendario y lo que está pendiente.
- Armar un plan de campaña y comprobar que cumple tus reglas de gasto antes de proponerlo.
- Proponer el cambio como tarjeta, con el texto escrito con la voz de tu marca.

### La regla que lo ordena

```figura
<figure class="vx-fig" data-alt="Cuatro pasos. Claude lee tu pauta: métricas, alertas y tus reglas de gasto. Claude simula el plan contra esas reglas, y simular no escribe nada. Claude propone una tarjeta, que no es un cambio. Tú apruebas la tarjeta en la web de Maasy, y solo entonces cambia algo en la plataforma.">
  <div class="vx-head">Quién hace cada paso</div>
  <div class="vx-body">
    <div class="vx-flow">
      <div class="vx-node">Claude lee<small>Métricas, alertas y tus reglas de gasto</small></div>
      <div class="vx-node">Claude simula<small>El plan contra tus reglas. No escribe nada</small></div>
      <div class="vx-node">Claude propone<small>Queda una tarjeta, no un cambio</small></div>
      <div class="vx-node vx-key">Tú apruebas<small>En la web de Maasy</small></div>
    </div>
  </div>
  <figcaption>Claude va a leer, simular y proponer. Nada va a llegar a la plataforma sin que una persona apruebe la tarjeta en la web de Maasy.</figcaption>
</figure>
```

Claude no va a poder aplicar, publicar ni encender nada, ni gastar tu presupuesto: eso lo decides tú, siempre.

## Qué no viene

Maasy no va a generar con llaves de Believe en el canal de Claude. Por eso los productos que hoy dependen de IA de Believe llegan con una de dos formas: Claude hace el trabajo y Maasy guarda el resultado, o el producto usa tus llaves.
