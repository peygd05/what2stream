// Cliente de Supabase para el SERVIDOR (componentes de servidor y acciones).
// Nota: las variables NEXT_PUBLIC_* se incrustan en tiempo de build, por eso
// cualquier cambio de esas claves exige un nuevo deploy para tomar efecto.
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options),
            );
          } catch {
            // Se llama desde un Server Component: lo ignoramos porque el
            // middleware ya refresca la sesión.
          }
        },
      },
    },
  );
}
