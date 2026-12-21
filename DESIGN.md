# DESIGN.md — Sistema de salones que reservan por WhatsApp

Sistema propio de la plantilla de Gothan para salones (cejas, pestañas,
uñas, barberías). Nace del caso Darianna Lash & Brow y se adapta a cada
negocio cambiando color de marca, fotos y datos, no la estructura.
Sin copiar el sistema de ninguna marca famosa: esto es de la casa.

## Retícula

Jerárquica, la de landing con hero grande: portada que manda, secciones
editoriales debajo con el mismo margen lateral (20 px móvil, 32 px
tableta, 56 px escritorio). Espaciado en escala de 8 (8, 16, 24, 32,
48, 64, 96) con múltiplo de 4 para detalles finos. Cada sección respira
igual; ninguna inventa su propio orden.

## Color

Pareja base más un acento con un solo papel. En Darianna:

- Tinta `#17121f`: fondo oscuro y texto, neutro teñido hacia el morado.
- Blanco frío `#f7f6f9`: fondo claro. Gris de texto `#4e4757`, misma familia.
- Morado de marca `#6d28a8` (hover `#571f87`, claro `#c9a6ec` sobre tinta):
  significa una sola cosa, **reservar**. Botón, cinta, enlaces de reserva.
- Filetes con alfa sobre el fondo, nunca gris sólido ajeno.
- Sombras teñidas con el color del fondo en dos capas, contacto y
  ambiente. Nada de gris sucio ni degradado morado-azul de plantilla.
- Tercer color de acento (receta de Sergio Rovira): solo tras probarlo en
  comparativa y con papel claro, botón, precio o detalle. La pareja que
  funciona no se rehace por moda. En Darianna el mandarina quedó rechazado
  por Gothan el 2026-12-21: la paleta se ciñe al morado con blanco frío y
  neutros de su familia, sin tercer color saturado compitiendo con reservar.
- Contraste medido, no a ojo: texto principal 7:1 o más.

Al cambiar de cliente cambia el color de marca y se retiñen los neutros
hacia su familia. La regla del acento único no cambia.

## Tipografía

Contraste claro entre familias, nunca conflicto de parecidas:

- Titulares: Bodoni Moda (didona afilada, carácter Kiki) en Darianna.
  Alternativa Bouba para marca cálida: Fraunces con Manrope y radios de
  20 px o más. Se elige por negocio antes de tocar colores, y no se
  mezcla botón redondo con fuente puntiaguda.
- Texto: Archivo, legible en precios y pasos.
- Cursiva solo en la palabra que vende.
- Kerning de la fuente en titulares grandes; ligaduras comunes en texto
  editorial, apagadas en precios y cifras tabulares con cero cortado.
- Ajuste óptico: titular que empieza con O, C o G se empuja un pelo
  hacia fuera (`.ajuste-optico`). El ojo manda sobre lo matemático.
- Escala actual: 16 texto, 24 subtítulo, 36-48 titular de sección,
  46-72 portada. La áurea (×1,618) queda como opción editorial, no ley:
  en el teléfono manda la jerarquía que se lee.

## Botones

Principal con luz (skeuomorphism de la casa): degradado interior dentro
del mismo tono interpolado en oklch, cuatro sombras, resplandor sutil
del propio color, al pulsar se hunde 1 px. Los seis estados siempre:
default, hover, active, focus visible, disabled y loading. Etiqueta sin
partir, sin flecha decorativa. Botón fijo de WhatsApp en móvil, con
hueco al final de la página para que nunca tape el pie.

## Foto

- AVIF delante de WebP, srcset por pantalla, lazy abajo y priority en la
  principal. Ninguna foto baja a tamaño completo en móvil.
- Foto de producto sin falsear el resultado: en belleza la clienta compra
  el resultado exacto. Fondo, luz y contexto se pueden trabajar; el
  trabajo real no se inventa ni se genera.
- Antes/después solo con par real del mismo encuadre; sin par, no se
  renderiza. Testimonios solo reales, con nombre y permiso; sin ellos,
  la sección no existe. Stock provisional siempre etiquetado como tal.
- Depth map parallax opcional en la foto protagonista: máximo 24 px,
  suavizado, apagado con prefers-reduced-motion y con interruptor por
  si el mapa no convence con la foto real.

## Movimiento

Un movimiento con motivo por zona, nunca todo a la vez. Easing
cubic-bezier(0.22, 1, 0.36, 1), stagger de unos 60 ms, anticipation y
overshoot con cuentagotas. Kinetic typography que rota dos vueltas y se
detiene. Parallax ligero atenuado en móvil. El scroll nunca se secuestra
y prefers-reduced-motion apaga lo decorativo.

## Oferta y WhatsApp

Precios como oferta cerrada y legible, no tarifa suelta: servicio,
duración, precio y reserva en una línea de lectura, con ancla real en
portada. Psicología de precios honesta: ancla real sí, plan señuelo no.
Cada reserva abre WhatsApp con el mensaje ya escrito nombrando el
servicio. Seña de la mitad explicada antes de reservar, objeciones
(seña, cancelación, duración) respondidas en preguntas frecuentes.

Audiencia propia: los contactos de WhatsApp de clientas, guardados con
su permiso, valen más que seguidores prestados. El registro de mensajes,
citas cerradas y no-shows mide el dolor real del negocio. Ninguna
herramienta de email marketing se adopta por patrocinio de un reel.

## Marca más allá de la página

Sistema, no solo landing: color, tipografía, tono y un elemento
reconocible que se repita en web, WhatsApp y tarjeta. En Darianna, el
elemento es la frase «Te despiertas ya arreglada» con la palabra en
cursiva morada, y la D blanca sobre morado del favicon. Tono: directo,
con precios y calle por delante, sin marketing genérico.

## Qué no hacer

- Cristal/glassmorphism, pastillas sobre el título, tarjetas iguales,
  iconos genéricos, flechas repetidas, destellos, puntitos entre
  palabras, bordes de color a la izquierda, fondo de puntitos.
- Degradado sobre foto o texto; el único degradado es el interior del
  botón, dentro del mismo tono.
- Datos inventados: ni testimonios, ni cifras, ni urgencia falsa.
- Mezclar tres estilos a la vez. Uno, sostenido.
- Limitar el diseño por móvil o por Cuba sin que el proyecto lo pida:
  la web se accede desde fuera.
