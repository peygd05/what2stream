import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { postLoginPath } from "@/lib/onboarding";

// Punto de retorno del inicio de sesión OAuth (Google, etc.).
// Intercambia el "code" por una sesión y vuelve a la app.
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = searchParams.get("next") ?? "/";

  if (code) {
    const supabase = await createClient();
    if (!supabase) {
      return NextResponse.redirect(
        `${origin}/login?error=${encodeURIComponent("Supabase no está configurado")}`,
      );
    }
    
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      const dest =
        next !== "/" ? next : user ? await postLoginPath(supabase, user.id) : "/";
      return NextResponse.redirect(`${origin}${dest}`);
    }
  }

  return NextResponse.redirect(
    `${origin}/login?error=${encodeURIComponent(
      "No se pudo iniciar sesión con el proveedor.",
    )}`,
  );
}
