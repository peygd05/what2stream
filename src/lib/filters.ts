// Estado del filtro "Solo mis apps" (guardado en cookie, lado servidor).
import { cookies } from "next/headers";

export const ONLY_MY_APPS_COOKIE = "only_my_apps";

export async function getOnlyMyApps(): Promise<boolean> {
  const store = await cookies();
  return store.get(ONLY_MY_APPS_COOKIE)?.value === "1";
}
