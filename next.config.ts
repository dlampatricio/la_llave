import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    /**
     * Servimos las imágenes ya optimizadas (WebP redimensionado) desde
     * Supabase Storage. Desactivamos la optimización de Vercel para no
     * agotar las 1000 imágenes/mes del plan Hobby con cáts de galería,
     * lightbox y thumbnails.
     */
    unoptimized: true,
    remotePatterns: [{ protocol: "https", hostname: "**.supabase.co" }],
  },
};

export default nextConfig;