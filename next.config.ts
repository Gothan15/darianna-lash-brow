import type { NextConfig } from "next";

// Configuración mínima: la landing es una sola página estática.
// Receta de fotos de Capa Zero: AVIF delante de WebP para que cada foto
// baje cerca de mitad de peso; next/image ya pone srcset por pantalla,
// lazy en las de abajo y priority en la de portada.
const nextConfig: NextConfig = {
  images: {
    formats: ["image/avif", "image/webp"],
  },
};

export default nextConfig;
