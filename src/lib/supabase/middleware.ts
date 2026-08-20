// Refresca la sesión de Supabase en cada petición (se llama desde proxy.ts).
import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { withTimeout } from "@/lib/withTimeout";

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value),
          );
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options),
          );
        },
      },
    },
  );

  // IMPORTANTE: refresca el token de autenticación.
  // Si Supabase no responde (proyecto pausado/eliminado, DNS caído, etc.),
  // el SDK reintenta con backoff y puede tardar varios segundos. Como este
  // proxy corre en TODAS las rutas, eso vuelve lento el sitio entero.
  // Con este timeout, si Supabase no contesta rápido seguimos sirviendo la
  // página sin sesión en vez de colgar cada request.
  try {
    await withTimeout(supabase.auth.getUser(), 3000, "refrescar sesión de Supabase");
  } catch (err) {
    console.error("[proxy] no se pudo refrescar la sesión de Supabase:", err);
  }

  return supabaseResponse;
}
