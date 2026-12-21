"use client";

// Clip-path reveal, del reel de Charles: la foto se descubre con el scroll
// como si se abriera una cortina, sin mover el contenido ni secuestrar nada.
// Con prefers-reduced-motion la foto se ve entera desde el principio.

import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";

export default function FotoRevelada({
  src,
  alt,
  encuadre,
}: {
  src: string;
  alt: string;
  encuadre: string;
}) {
  const menosMovimiento = useReducedMotion();
  return (
    <motion.div
      initial={menosMovimiento ? false : { clipPath: "inset(12% 6% 12% 6%)" }}
      whileInView={{ clipPath: "inset(0% 0% 0% 0%)" }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
      className="absolute inset-0"
    >
      <Image
        src={src}
        alt={alt}
        fill
        sizes="(max-width: 767px) 100vw, 42vw"
        className={`object-cover ${encuadre}`}
      />
    </motion.div>
  );
}
