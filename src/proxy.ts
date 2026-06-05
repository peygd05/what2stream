import { type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";

// Antes "middleware.ts": Next 16 renombró la convención a "proxy".
export async function proxy(request: NextRequest) {
  return await updateSession(request);
}

export const config = {
  matcher: [
    // Todas las rutas excepto assets estáticos e imágenes.
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
