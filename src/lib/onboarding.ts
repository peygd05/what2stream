import type { SupabaseClient } from "@supabase/supabase-js";

/**
 * A dónde mandar al usuario justo después de autenticarse.
 * Si todavía no tiene suscripciones guardadas (es su primera vez), lo
 * llevamos a "Mis suscripciones" para que las elija de entrada.
 */
export async function postLoginPath(
  supabase: SupabaseClient,
  userId: string,
): Promise<string> {
  try {
    const { count, error } = await supabase
      .from("user_subscriptions")
      .select("provider_id", { count: "exact", head: true })
      .eq("user_id", userId);

    // Sin tabla aún, o sin suscripciones → onboarding.
    if (error || !count) return "/mis-suscripciones";
    return "/";
  } catch {
    return "/mis-suscripciones";
  }
}
