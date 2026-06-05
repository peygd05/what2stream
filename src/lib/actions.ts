"use server";

// Acciones de servidor para preferencias del usuario (país, filtro "solo mis
// apps"). El país se guarda en una cookie y, si hay sesión, también en el perfil.

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { COUNTRY_COOKIE } from "./country";
import { isValidCountry } from "./countries";
import { ONLY_MY_APPS_COOKIE } from "./filters";

export async function setCountry(code: string): Promise<void> {
  if (!isValidCountry(code)) return;
  const store = await cookies();
  store.set(COUNTRY_COOKIE, code, {
    path: "/",
    maxAge: 60 * 60 * 24 * 365, // 1 año
  });

  // Si hay sesión, persistimos el país en el perfil (así sigue al usuario
  // aunque cambie de dispositivo o limpie las cookies).
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (user) {
    await supabase
      .from("profiles")
      .upsert({ id: user.id, country: code }, { onConflict: "id" });
  }

  // Refresca todos los componentes de servidor para reflejar el nuevo país.
  revalidatePath("/", "layout");
}

export async function setOnlyMyApps(value: boolean): Promise<void> {
  const store = await cookies();
  store.set(ONLY_MY_APPS_COOKIE, value ? "1" : "0", {
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
  });
  revalidatePath("/", "layout");
}
