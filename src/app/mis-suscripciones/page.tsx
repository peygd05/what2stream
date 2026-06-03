import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/supabase/user";
import { getSelectedCountry } from "@/lib/country";
import { getCountry } from "@/lib/countries";
import { getRegionProviders, imageUrl } from "@/lib/tmdb";
import { SubscriptionPicker } from "./SubscriptionPicker";

export default async function MySubscriptionsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const supabase = await createClient();
  if (!supabase) redirect("/login");

  const countryCode = await getSelectedCountry();
  const country = getCountry(countryCode);

  const [providers, subsResult] = await Promise.all([
    getRegionProviders(countryCode),
    supabase.from("user_subscriptions").select("provider_id").eq("user_id", user.id),
  ]);

  const owned = (subsResult.data ?? []).map((r) => r.provider_id as number);

  // Mostramos los servicios más relevantes de la región (ya vienen ordenados).
  const items = providers.slice(0, 50).map((p) => ({
    id: p.provider_id,
    name: p.provider_name,
    logoUrl: imageUrl(p.logo_path, "w92"),
  }));

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <h1 className="text-2xl font-bold">Mis suscripciones</h1>
      <p className="mt-1 text-sm text-neutral-400">
        Marca los servicios donde tienes cuenta en {country.name}.
        En la ficha de cada título resaltaremos en verde dónde ya puedes verlo.
        Cambia tu país arriba a la derecha si quieres otra lista.
      </p>

      <SubscriptionPicker providers={items} ownedInit={owned} />
    </div>
  );
}
