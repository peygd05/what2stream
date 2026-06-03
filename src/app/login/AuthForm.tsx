"use client";

import { useState } from "react";
import { signIn, signInWithGoogle, signUp } from "./actions";

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
      <path
        fill="#FFC107"
        d="M43.6 20.5H42V20H24v8h11.3c-1.6 4.7-6.1 8-11.3 8-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34.6 4.1 29.6 2 24 2 11.8 2 2 11.8 2 24s9.8 22 22 22 22-9.8 22-22c0-1.2-.1-2.3-.4-3.5z"
      />
      <path
        fill="#FF3D00"
        d="M6.3 14.7l6.6 4.8C14.7 16 19 13 24 13c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34.6 4.1 29.6 2 24 2 16.3 2 9.7 6.3 6.3 14.7z"
      />
      <path
        fill="#4CAF50"
        d="M24 46c5.4 0 10.3-2.1 14-5.4l-6.5-5.5C29.6 36.7 26.9 38 24 38c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.6 41.6 16.2 46 24 46z"
      />
      <path
        fill="#1976D2"
        d="M43.6 20.5H42V20H24v8h11.3c-.8 2.3-2.3 4.3-4.3 5.6l6.5 5.5C39.8 36.2 46 31 46 24c0-1.2-.1-2.3-.4-3.5z"
      />
    </svg>
  );
}

export function AuthForm({ googleEnabled }: { googleEnabled: boolean }) {
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const isSignin = mode === "signin";

  const tab = (active: boolean) =>
    `flex-1 rounded-md px-3 py-2 text-sm font-semibold transition ${
      active ? "bg-white text-black" : "text-neutral-400 hover:text-white"
    }`;

  return (
    <div>
      <div className="flex gap-1 rounded-lg border border-neutral-800 bg-neutral-900 p-1">
        <button type="button" onClick={() => setMode("signin")} className={tab(isSignin)}>
          Iniciar sesión
        </button>
        <button type="button" onClick={() => setMode("signup")} className={tab(!isSignin)}>
          Crear cuenta
        </button>
      </div>

      <form action={isSignin ? signIn : signUp} className="mt-5 space-y-3">
        <input
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="tu@email.com"
          className="w-full rounded-lg border border-neutral-700 bg-neutral-900 px-3 py-2.5 text-sm outline-none focus:border-neutral-500"
        />
        <input
          name="password"
          type="password"
          required
          minLength={6}
          autoComplete={isSignin ? "current-password" : "new-password"}
          placeholder="Contraseña (mín. 6 caracteres)"
          className="w-full rounded-lg border border-neutral-700 bg-neutral-900 px-3 py-2.5 text-sm outline-none focus:border-neutral-500"
        />
        <button
          type="submit"
          className="w-full rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold transition hover:bg-red-500"
        >
          {isSignin ? "Entrar" : "Crear mi cuenta"}
        </button>
      </form>

      {googleEnabled && (
        <>
          <div className="my-5 flex items-center gap-3 text-xs text-neutral-500">
            <span className="h-px flex-1 bg-neutral-800" />
            o continúa con
            <span className="h-px flex-1 bg-neutral-800" />
          </div>

          <form action={signInWithGoogle}>
            <button
              type="submit"
              className="flex w-full items-center justify-center gap-3 rounded-lg border border-neutral-700 bg-white px-4 py-2.5 text-sm font-semibold text-neutral-800 transition hover:bg-neutral-100"
            >
              <GoogleIcon />
              Continuar con Google
            </button>
          </form>
        </>
      )}
    </div>
  );
}
