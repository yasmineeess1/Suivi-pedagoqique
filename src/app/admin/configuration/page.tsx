"use client";

import { useState, useTransition } from "react";
import { Settings, Sliders, Calendar, ShieldAlert, CheckCircle, Save } from "lucide-react";

export default function AdminConfigurationPage() {
  const [isPending, startTransition] = useTransition();
  const [successMessage, setSuccessMessage] = useState("");

  // États pour les paramètres de l'application SISP
  const [semester, setSemester] = useState("S1");
  const [maxCertificates, setMaxCertificates] = useState(3);
  const [maxUnjustified, setMaxUnjustified] = useState(5);

  function handleSaveSettings(e: React.FormEvent) {
    e.preventDefault();
    setSuccessMessage("");

    startTransition(async () => {
      // Simulation d'une sauvegarde en base de données
      await new Promise((resolve) => setTimeout(resolve, 1000));
      setSuccessMessage("Configuration globale mise à jour avec succès !");
    });
  }

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      
      {/* En-tête */}
      <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-3">
        <div className="p-2 bg-indigo-50 rounded-lg text-indigo-600">
          <Settings size={24} />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Configuration Système</h1>
          <p className="text-sm text-gray-500 mt-1">
            Espace Super-Admin : configurez les règles de gestion d assiduité et les paramètres académiques.
          </p>
        </div>
      </div>

      {/* Message de succès */}
      {successMessage && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm p-4 rounded-xl flex items-center gap-2 animate-in fade-in duration-200">
          <CheckCircle size={18} className="text-emerald-600" />
          <span className="font-medium">{successMessage}</span>
        </div>
      )}

      {/* Formulaire de configuration */}
      <form onSubmit={handleSaveSettings} className="space-y-6">
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* Bloc 1 : Paramètres Académiques */}
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-4">
            <h2 className="text-base font-bold text-gray-800 flex items-center gap-2 border-b border-gray-50 pb-3">
              <Calendar size={18} className="text-indigo-500" />
              Période Académique Active
            </h2>
            
            <div>
              <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
                Semestre en cours
              </label>
              <select
                value={semester}
                onChange={(e) => setSemester(e.target.value)}
                className="w-full bg-slate-50 border border-gray-200 rounded-xl px-3 py-2.5 text-sm font-medium text-gray-700 outline-none focus:ring-2 focus:ring-indigo-500 transition"
              >
                <option value="S1">Semestre 1 (S1)</option>
                <option value="S2">Semestre 2 (S2)</option>
              </select>
            </div>
          </div>

          {/* Bloc 2 : Règles de Gestion d'Assiduité */}
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-4">
            <h2 className="text-base font-bold text-gray-800 flex items-center gap-2 border-b border-gray-50 pb-3">
              <Sliders size={18} className="text-indigo-500" />
              Limites & Quotas Globaux
            </h2>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5">
                  Nombre max de certificats / semestre
                </label>
                <input
                  type="number"
                  min="1"
                  value={maxCertificates}
                  onChange={(e) => setMaxCertificates(parseInt(e.target.value))}
                  className="w-full bg-slate-50 border border-gray-200 rounded-xl px-3 py-2 text-sm font-medium text-gray-700 outline-none focus:ring-2 focus:ring-indigo-500 transition"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5">
                  Seuil alerte absences non justifiées
                </label>
                <input
                  type="number"
                  min="1"
                  value={maxUnjustified}
                  onChange={(e) => setMaxUnjustified(parseInt(e.target.value))}
                  className="w-full bg-slate-50 border border-gray-200 rounded-xl px-3 py-2 text-sm font-medium text-gray-700 outline-none focus:ring-2 focus:ring-indigo-500 transition"
                />
              </div>
            </div>
          </div>

        </div>

        {/* Bloc Sécurité / Actions critiques */}
        <div className="bg-rose-50/50 border border-rose-100 p-6 rounded-2xl space-y-4">
          <h2 className="text-base font-bold text-rose-900 flex items-center gap-2">
            <ShieldAlert size={18} className="text-rose-600" />
            Zone de Maintenance & Sécurité
          </h2>
          <p className="text-xs text-rose-700/80 leading-relaxed">
            Attention : Les modifications apportées dans cette zone impactent directement le calcul des fiches de pointage et les tableaux de bord des surveillants.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="button"
              className="px-4 py-2 bg-white hover:bg-rose-50 border border-rose-200 rounded-xl text-xs font-bold text-rose-700 transition"
              onClick={() => alert("Réinitialisation des logs...")}
            >
              Purger la table des logs
            </button>
          </div>
        </div>

        {/* Bouton de sauvegarde */}
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={isPending}
            className="inline-flex items-center gap-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm rounded-xl shadow-md hover:shadow-indigo-500/20 transition disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {isPending ? (
              <span>Enregistrement...</span>
            ) : (
              <>
                <Save size={16} />
                <span>Enregistrer la configuration</span>
              </>
            )}
          </button>
        </div>

      </form>
    </div>
  );
}