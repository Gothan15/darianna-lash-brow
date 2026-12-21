"use client";

// Depth map parallax (receta de Capa Zero): una sola foto que parece 3D.
// La foto y su mapa de profundidad en grises (blanco cerca, negro lejos)
// entran en un shader WebGL de displacement: cada píxel se mueve según
// su profundidad multiplicada por la posición del cursor, máximo 24 px
// en escritorio y 12 px en móvil, con suavizado por interpolación.
// Sin permiso de orientación: en el teléfono responde al arrastre suave
// del dedo sobre la foto, sin secuestrar el scroll vertical.
// Con prefers-reduced-motion o sin WebGL se queda la foto quieta de
// next/image, que además es lo que carga primero (priority, AVIF).

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";

const VERT = `
attribute vec2 p;
varying vec2 v;
void main(){ v = p * 0.5 + 0.5; gl_Position = vec4(p, 0.0, 1.0); }
`;

const FRAG = `
precision mediump float;
varying vec2 v;
uniform sampler2D foto;
uniform sampler2D profundidad;
uniform vec2 desplazamiento; // en unidades uv, ya limitado a ~24px
uniform vec2 recorte;        // escala cover: qué parte de la foto se ve
uniform vec2 centro;         // object-position de la foto original
void main(){
  vec2 uv = centro + (v - 0.5) * recorte;
  float d = texture2D(profundidad, uv).r;
  // Lo cercano se mueve más que lo lejano; el plano medio queda quieto.
  vec2 movida = uv + desplazamiento * (d - 0.5) * 2.0;
  gl_FragColor = texture2D(foto, clamp(movida, 0.001, 0.999));
}
`;

type Props = {
  src: string;
  mapaProfundidad: string;
  alt: string;
  // Interruptor honesto: si el mapa sintético no convence con la foto
  // real de Darianna, se apaga aquí sin tocar el resto de la portada.
  activo?: boolean;
};

export default function FotoProfundidad({
  src,
  mapaProfundidad,
  alt,
  activo = true,
}: Props) {
  const lienzo = useRef<HTMLCanvasElement>(null);
  const menosMovimiento = useReducedMotion();
  const [listo, setListo] = useState(false);

  useEffect(() => {
    if (!activo || menosMovimiento) return;
    const canvas = lienzo.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl", { alpha: false });
    if (!gl) return; // Sin WebGL manda la foto quieta de abajo.

    let vivo = true;
    let raf = 0;
    // Objetivo y posición actual: la diferencia se cierra poco a poco
    // en cada fotograma, ese es el suavizado de la receta.
    const objetivo = { x: 0, y: 0 };
    const actual = { x: 0, y: 0 };

    const compilar = (tipo: number, codigo: string) => {
      const shader = gl.createShader(tipo)!;
      gl.shaderSource(shader, codigo);
      gl.compileShader(shader);
      return shader;
    };
    const programa = gl.createProgram()!;
    gl.attachShader(programa, compilar(gl.VERTEX_SHADER, VERT));
    gl.attachShader(programa, compilar(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(programa);
    if (!gl.getProgramParameter(programa, gl.LINK_STATUS)) return;
    gl.useProgram(programa);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
      gl.STATIC_DRAW,
    );
    const atributo = gl.getAttribLocation(programa, "p");
    gl.enableVertexAttribArray(atributo);
    gl.vertexAttribPointer(atributo, 2, gl.FLOAT, false, 0, 0);

    const uniform = (nombre: string) =>
      gl.getUniformLocation(programa, nombre);
    const uDesplazamiento = uniform("desplazamiento");
    const uRecorte = uniform("recorte");
    const uCentro = uniform("centro");
    gl.uniform1i(uniform("foto"), 0);
    gl.uniform1i(uniform("profundidad"), 1);

    // Texturas desde el optimizador de Next: AVIF y tamaño de pantalla,
    // no el JPG entero. Mismo origen, sin problema de CORS.
    const cargar = (url: string, unidad: number) =>
      new Promise<{ ancho: number; alto: number }>((resolver, rechazar) => {
        const img = new window.Image();
        img.onload = () => {
          gl.activeTexture(gl.TEXTURE0 + unidad);
          const textura = gl.createTexture();
          gl.bindTexture(gl.TEXTURE_2D, textura);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
          gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
          resolver({ ancho: img.naturalWidth, alto: img.naturalHeight });
        };
        img.onerror = rechazar;
        img.src = url;
      });

    const optimizada = (ruta: string, ancho: number) =>
      `/_next/image?url=${encodeURIComponent(ruta)}&w=${ancho}&q=75`;

    let aspectoFoto = 2 / 3;
    Promise.all([
      cargar(optimizada(src, 1080), 0),
      cargar(optimizada(mapaProfundidad, 828), 1),
    ])
      .then(([foto]) => {
        if (!vivo) return;
        aspectoFoto = foto.ancho / foto.alto;
        setListo(true);
        dibujar();
      })
      .catch(() => {
        // Si una textura falla, la foto quieta sigue visible. Sin ruido.
      });

    const dibujar = () => {
      if (!vivo) return;
      const caja = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const ancho = Math.round(caja.width * dpr);
      const alto = Math.round(caja.height * dpr);
      if (canvas.width !== ancho || canvas.height !== alto) {
        canvas.width = ancho;
        canvas.height = alto;
        gl.viewport(0, 0, ancho, alto);
      }
      // Recorte cover igual que object-cover con object-position 50% 30%.
      const aspectoCaja = caja.width / caja.height;
      let recorteX = 1;
      let recorteY = 1;
      if (aspectoCaja > aspectoFoto) recorteY = aspectoFoto / aspectoCaja;
      else recorteX = aspectoCaja / aspectoFoto;
      gl.uniform2f(uRecorte, recorteX, recorteY);
      gl.uniform2f(
        uCentro,
        0.5,
        1 - (0.3 * recorteY + (1 - recorteY) / 2),
      );

      actual.x += (objetivo.x - actual.x) * 0.06;
      actual.y += (objetivo.y - actual.y) * 0.06;
      // 24 px máximo en escritorio, 12 en móvil, pasados a unidades uv.
      const maximoPx = caja.width < 768 ? 12 : 24;
      gl.uniform2f(
        uDesplazamiento,
        (actual.x * maximoPx * recorteX) / caja.width,
        (actual.y * maximoPx * recorteY) / caja.height,
      );
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      // Solo se sigue dibujando mientras el movimiento se asienta.
      if (
        Math.abs(objetivo.x - actual.x) > 0.001 ||
        Math.abs(objetivo.y - actual.y) > 0.001
      ) {
        raf = requestAnimationFrame(dibujar);
      }
    };

    // Cursor en escritorio; en móvil, arrastre del dedo sobre la foto.
    // touch-action pan-y deja el scroll vertical libre: nunca se secuestra.
    const alMover = (evento: PointerEvent) => {
      if (evento.pointerType === "touch" && evento.buttons === 0) return;
      const caja = canvas.getBoundingClientRect();
      objetivo.x = ((evento.clientX - caja.left) / caja.width - 0.5) * 2;
      objetivo.y = -(((evento.clientY - caja.top) / caja.height - 0.5) * 2);
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(dibujar);
    };
    const alSalir = () => {
      objetivo.x = 0;
      objetivo.y = 0;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(dibujar);
    };
    canvas.addEventListener("pointermove", alMover);
    canvas.addEventListener("pointerleave", alSalir);
    window.addEventListener("resize", dibujar);

    return () => {
      vivo = false;
      cancelAnimationFrame(raf);
      canvas.removeEventListener("pointermove", alMover);
      canvas.removeEventListener("pointerleave", alSalir);
      window.removeEventListener("resize", dibujar);
    };
  }, [activo, menosMovimiento, src, mapaProfundidad]);

  return (
    <div className="absolute inset-0">
      {/* La foto quieta carga primero y se queda si no hay WebGL o si la
          visitante pide menos movimiento. */}
      <Image
        src={src}
        alt={alt}
        fill
        priority
        sizes="(max-width: 767px) 100vw, 42vw"
        className="object-cover object-[50%_30%]"
      />
      {activo && !menosMovimiento && (
        <canvas
          ref={lienzo}
          aria-hidden="true"
          className={`absolute inset-0 h-full w-full touch-pan-y transition-opacity duration-700 ${
            listo ? "opacity-100" : "opacity-0"
          }`}
        />
      )}
    </div>
  );
}
