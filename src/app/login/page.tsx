
"use client";

import { useState, useTransition } from "react";
import { signIn, getSession } from "next-auth/react"; 
import { useRouter } from "next/navigation";
import Image from "next/image";

export default function LoginPage() {
  const router = useRouter();

  const [isPending, startTransition] = useTransition();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [error, setError] = useState("");

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    startTransition(async () => {
     
      const result = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if (result?.error) {
        setError("Email ou mot de passe incorrect.");
        return;
      }

      try {
        
        const session = await getSession();
        const role = session?.user?.role;

        
        if (role === "ADMIN" || role === "SUPERVISOR") {
          router.push("/supervisor/students");
        } else if (role === "TEACHER") {
          router.push("/teacher");
        } else {
          router.push("/student");
        }
        
        router.refresh();
      } catch (err) {
        
        router.push("/supervisor/students");
        router.refresh();
      }
    });
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 flex items-center justify-center p-6 overflow-hidden relative">
      
     
      <div className="absolute top-0 left-0 w-72 h-72 bg-indigo-500/30 rounded-full blur-3xl"></div>
      <div className="absolute bottom-0 right-0 w-72 h-72 bg-cyan-500/20 rounded-full blur-3xl"></div>


      <div className="w-full max-w-md relative z-10">
        <div className="backdrop-blur-xl bg-white/10 border border-white/20 shadow-2xl rounded-3xl p-8">

        
          <div className="flex flex-col items-center mb-8">
            <div className="w-20 h-20 relative mb-4">
              <Image
                src="/Emsi_logo.jpg"
                alt="EMSI"
                fill
                priority
                sizes="80px"
                className="object-contain"
              />
            </div>

            <h1 className="text-3xl font-bold text-white tracking-tight">
              Connexion SISP
            </h1>

            <p className="text-slate-300 mt-2 text-sm text-center font-medium">
              Système d Information de Suivi de Présences
            </p>
          </div>

          {/* Affichage des erreurs d'authentification */}
          {error && (
            <div className="bg-red-500/20 border border-red-500/40 text-red-200 text-sm p-3 rounded-xl mb-5 border-l-4 border-l-red-500 animate-in fade-in duration-200">
              {error}
            </div>
          )}

          {/* Formulaire */}
          <form onSubmit={handleLogin} className="space-y-5">

            <div>
              <label className="text-slate-200 text-sm block mb-2 font-medium">
                Email Académique
              </label>
              <input
                type="email"
                placeholder="nom@emsi.ma"
                value={email}
                disabled={isPending}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-2xl bg-white/10 border border-white/20 px-4 py-3 text-white placeholder:text-slate-400 outline-none focus:ring-2 focus:ring-indigo-500 transition disabled:opacity-50"
                required
              />
            </div>

            <div>
              <label className="text-slate-200 text-sm block mb-2 font-medium">
                Mot de passe
              </label>
              <input
                type="password"
                placeholder="********"
                value={password}
                disabled={isPending}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-2xl bg-white/10 border border-white/20 px-4 py-3 text-white placeholder:text-slate-400 outline-none focus:ring-2 focus:ring-indigo-500 transition disabled:opacity-50"
                required
              />
            </div>

            {/* Bouton d'action principal avec retour visuel de chargement */}
            <button
              type="submit"
              disabled={isPending}
              className="w-full py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-500 transition-all duration-300 text-white font-semibold shadow-lg hover:shadow-indigo-500/30 disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isPending ? (
                <>
                  <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  <span>Connexion en cours...</span>
                </>
              ) : (
                "Se connecter"
              )}
            </button>
          </form>

          {/* Pied de page */}
          <div className="mt-6 text-center text-slate-400 text-xs tracking-wider uppercase font-semibold">
            EMSI • Plateforme académique intelligente
          </div>
        </div>
      </div>
    </div>
  );
}

