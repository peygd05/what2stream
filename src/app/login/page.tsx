import { AuthForm } from "./AuthForm";
import { isProviderEnabled } from "@/lib/supabase/auth-settings";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; message?: string }>;
}) {
  const { error, message } = await searchParams;
  const googleEnabled = await isProviderEnabled("google");

  return (
    <div className="mx-auto flex max-w-md flex-col px-4 py-12">
      <div className="rounded-2xl border border-neutral-800 bg-neutral-900/40 p-6 sm:p-8">
        <h1 className="text-center text-2xl font-extrabold tracking-tight">
          What2<span className="text-red-600">Stream</span>
        </h1>
        <p className="mt-1 text-center text-sm text-neutral-400">
          Guarda tus suscripciones y descubre dónde ver cada título.
        </p>

        {error && (
          <p className="mt-5 rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-300">
            {error}
          </p>
        )}
        {message && (
          <p className="mt-5 rounded-lg border border-green-500/40 bg-green-500/10 px-3 py-2 text-sm text-green-300">
            {message}
          </p>
        )}

        <div className="mt-6">
          <AuthForm googleEnabled={googleEnabled} />
        </div>
      </div>
    </div>
  );
}
