import Image from "next/image";
import { imageUrl } from "@/lib/tmdb";
import { getCountry } from "@/lib/countries";
import { providerSearchUrl } from "@/lib/providers";
import type { CountryWatchProviders, WatchProvider } from "@/types/tmdb";

type GroupKey = "flatrate" | "free" | "ads" | "rent" | "buy";

const GROUPS: { key: GroupKey; label: string }[] = [
  { key: "flatrate", label: "Incluido en suscripción" },
  { key: "free", label: "Gratis" },
  { key: "ads", label: "Gratis con anuncios" },
  { key: "rent", label: "Alquiler" },
  { key: "buy", label: "Compra" },
];

function ProviderBadge({
  provider,
  owned,
  link,
}: {
  provider: WatchProvider;
  owned: boolean;
  link?: string;
}) {
  const logo = imageUrl(provider.logo_path, "w92");

  const className = [
    "flex items-center gap-2 rounded-lg border px-3 py-2 transition",
    owned
      ? "border-green-500 bg-green-500/10"
      : "border-neutral-700 bg-neutral-900",
    link ? "cursor-pointer hover:border-neutral-400 hover:bg-neutral-800" : "",
  ].join(" ");

  const content = (
    <>
      {logo && (
        <Image
          src={logo}
          alt={provider.provider_name}
          width={28}
          height={28}
          className="rounded"
        />
      )}
      <span className="text-sm text-neutral-200">{provider.provider_name}</span>
      {owned && (
        <span className="ml-1 text-xs font-semibold text-green-400">
          ✓ La tienes
        </span>
      )}
    </>
  );

  if (link) {
    return (
      <a
        href={link}
        target="_blank"
        rel="noopener noreferrer"
        title={`Ir a ver en ${provider.provider_name}`}
        className={className}
      >
        {content}
      </a>
    );
  }
  return <div className={className}>{content}</div>;
}

export function WhereToWatch({
  providers,
  countryCode,
  title,
  userSubscriptions = [],
}: {
  providers: CountryWatchProviders | undefined;
  countryCode: string;
  title: string;
  /** IDs de proveedores donde el usuario tiene suscripción. */
  userSubscriptions?: number[];
}) {
  const country = getCountry(countryCode);
  const owned = new Set(userSubscriptions);
  const fallbackLink = providers?.link;

  const groups = GROUPS.map((g) => ({
    label: g.label,
    key: g.key,
    list: providers?.[g.key] ?? [],
  })).filter((g) => g.list.length > 0);

  return (
    <div className="rounded-xl border border-neutral-800 bg-neutral-900/60 p-5">
      <h2 className="text-lg font-bold">Dónde verla en {country.name}</h2>

      {groups.length === 0 ? (
        <p className="mt-2 text-sm text-neutral-400">
          No encontramos disponibilidad en streaming para este título en{" "}
          {country.name}. Prueba a cambiar de país arriba a la derecha.
        </p>
      ) : (
        <>
          <p className="mt-1 text-xs text-neutral-500">
            Toca un servicio para ir a verlo en su plataforma.
          </p>
          <div className="mt-4 space-y-4">
            {groups.map((g) => (
              <div key={g.key}>
                <p className="text-xs font-semibold uppercase tracking-wide text-neutral-400">
                  {g.label}
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {g.list.map((p) => (
                    <ProviderBadge
                      key={p.provider_id}
                      provider={p}
                      owned={g.key === "flatrate" && owned.has(p.provider_id)}
                      link={providerSearchUrl(p.provider_id, title) ?? fallbackLink}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
