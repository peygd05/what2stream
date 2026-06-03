// Cliente de Supabase con la clave SECRETA (service role). SOLO servidor.
// Salta las reglas RLS — úsalo únicamente en acciones/route handlers, nunca
// lo importes desde un componente "use client".
import { createClient } from "@supabase/supabase-js";

export function createAdminClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SECRET_KEY!,
    { auth: { autoRefreshToken: false, persistSession: false } },
  );
}
