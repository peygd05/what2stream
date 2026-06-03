"use server";

// Acciones de servidor. De momento solo guardar el país elegido en una cookie.
// Cuando integremos Supabase, el país pasará a guardarse en el perfil del usuario.

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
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
