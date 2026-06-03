import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Fijamos la raíz del proyecto para que Turbopack ignore lockfiles ajenos
  // que puedan existir en carpetas superiores (p. ej. un package-lock.json
  // antiguo en C:\Users\peygd).
  turbopack: {
    root: __dirname,
  },
  images: {
    // Pósters y fondos vienen de TMDB.
    remotePatterns: [{ protocol: "https", hostname: "image.tmdb.org" }],
  },
};

export default nextConfig;
