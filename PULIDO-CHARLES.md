# Lista de pulido de Charles pasada el 2026-12-21

Sobre la versión corregida de ese día, con los tres efectos del mock dentro.
Revisión en código y en las capturas móvil y escritorio ya existentes.
Build de producción en verde tras los arreglos. Sin publicar ni desplegar.

## Los 17 puntos

1. **Menos líneas de alineación.** Bien: borde izquierdo único en móvil,
   precios alineados a la derecha y pasos con su columna de números, que
   es secuencia real. Sin cambio.
2. **Meta etiquetas e imagen de vista previa.** Faltaba la imagen: título
   y descripción había, vista previa al compartir no. Arreglado con
   Open Graph y Twitter en `src/app/layout.tsx`, usando la foto
   provisional de portada. Al elegir dominio hay que añadir
   `metadataBase`, anotado en el README.
3. **Animación a 24 fps o más.** Bien: transiciones de 160, 450 y 500 ms
   con curva de salida fuerte, parallax ligado al scroll y todo quieto
   con `prefers-reduced-motion`. Sin cambio.
4. **Tonos en la misma familia.** Los grises tiraban para lados distintos.
   Arreglado: neutros en la familia del negro de rímel.
5. **Botones en una línea.** En 390 px cabían, en pantallas más estrechas
   el botón fijo podía partirse. Arreglado: etiqueta sin partir en el
   botón principal y en el fijo, con letra un punto menor en el fijo.
6. **Degradados suavizados.** El del botón era recto. Arreglado: paradas
   suavizadas e interpolación en oklch, con respaldo para navegadores
   viejos.
7. **Cero cortado en cifras.** Arreglado: precios y teléfono con cifras
   tabulares y cero cortado.
8. **Fundir solapes como grupo.** No hay avatares ni solapes que fundir.
   No aplica.
9. **Lo activo se nota.** Bien: panel abierto con precio y reserva, enlaces
   de reserva en carmín. La franja del panel abierto subió a capa
   elevada, más clara que el fondo.
10. **Sistema de diseño.** Bien: colores y tipografías en tokens en
    `globals.css`, datos del negocio en un solo archivo.
11. **Anillo de foco.** El botón principal y el acordeón lo tenían; el
    resto de enlaces dependía del navegador. Arreglado: anillo carmín
    visible en enlaces y preguntas frecuentes.
12. **Nada se desplaza de lado.** Bien en capturas; reforzado con
    `overflow-x: clip` en el cuerpo.
13. **Nada de texto fino y pequeño.** El crédito de fotos del pie era
    12 px al 50 % de opacidad. Arreglado: 14 px al 70 %, contraste
    sobrado sobre el rímel.
14. **Urgencia con palabras.** Bien: la seña y la cita previa se explican
    con texto, ningún aviso depende solo del color.
15. **Pantallas completas en svh.** Bien: la portada de escritorio ya usa
    `min-h-svh`.
16. **Sombras teñidas.** Bien: el resplandor del botón ya era de su propio
    carmín y la sombra de contacto del color de la casa.
17. **Comillas colgando.** No hay citas en la página. No aplica.

## Reglas extra suyas aplicadas de paso

- **Alpha borders:** el filete de las listas pasó de gris sólido a negro
  de rímel con alfa.
- **Elevated dark mode:** franja del panel abierto más clara que el fondo.
- **Masked edges:** la cinta carmín se funde en los bordes en vez de
  cortar el texto a cuchillo.
- **Text-wrap:** titulares en líneas parejas (`balance`) y párrafos sin
  palabra huérfana (`pretty`). «Cuatro servicios, de cerca» ya no parte
  dejando «cerca» sola.
- **Scrim:** no se aplicó sobre el acordeón. Ahí manda la decisión
  anterior de franja sólida, legible sobre la foto más clara y la más
  oscura; un degradado suavizado sería más bonito y menos seguro con
  fotos reales todavía sin ver.

## Lo que sigue esperando

El veredicto de Gothan efecto por efecto en su teléfono, fotos reales de
Darianna, su color definitivo, testimonios reales y confirmar precios.
Nada de esto se publica sin su sí.
