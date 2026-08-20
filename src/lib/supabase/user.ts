import { cache } from "react";
import type { User } from "@supabase/supabase-js";
import { createClient } from "./server";
import { withTimeout } from "@/lib/withTimeout";

// Cacheado por petición (React cache): aunque el Header y la página pidan el
// usuario, se hace UNA sola llamada a Supabase por request (no 2-3).
// Si Supabase no responde (proyecto pausado/caído, DNS, etc.) no dejamos
// colgada la página entera: seguimos sin sesión.
export const getCurrentUser = cache(async (): Promise<User | null> => {
  const supabase = await createClient();
  try {
    const {
      data: { user },
    } = await withTimeout(supabase.auth.getUser(), 3000, "obtener sesión de Supabase");
    return user;
  } catch (err) {
    console.error("[getCurrentUser] no se pudo obtener la sesión de Supabase:", err);
    return null;
  }
});

// País guardado en el perfil del usuario (o null si no hay sesión / no existe).
// También cacheado por petición para no consultar la BD más de una vez.
export const getProfileCountry = cache(async (): Promise<string | null> => {
  const user = await getCurrentUser();
  if (!user) return null;
  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from("profiles")
      .select("country")
      .eq("id", user.id)
      .maybeSingle();
    return (data?.country as string | undefined) ?? null;
  } catch {
    return null;
  }
});
