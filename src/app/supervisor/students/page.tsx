"use client";

import { useState, useEffect } from "react";
import { getCartographieClasses, FiliereStructure } from "@/src/app/actions/supervisor";
import { Folder, Users, ChevronRight, Loader2,} from "lucide-react";
import Link from "next/link";

export default function GestionSuiviPage() {
  const [structure, setStructure] = useState<FiliereStructure[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      const res = await getCartographieClasses();
      if (res.success) setStructure(res.data);
      setLoading(false);
    }
    loadData();
  }, []);

  if (loading) {
    return (
      <div className="p-12 flex flex-col items-center justify-center gap-2 text-sm text-gray-500 bg-white rounded-xl">
        <Loader2 className="animate-spin text-indigo-600" size={24} />
        <span>Chargement de la cartographie EMSI...</span>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6 animate-in fade-in">
      <div className="border-b border-gray-100 pb-4">
        <h1 className="text-xl font-black text-slate-800">Suivi Structurel des Classes</h1>
        <p className="text-xs text-gray-400">Cliquez sur une classe pour auditer ses étudiants, leurs absences, et leurs notes.</p>
      </div>

      {structure.length === 0 ? (
        <div className="p-8 text-center text-xs text-gray-400">Aucun étudiant ou classe trouvé dans PostgreSQL.</div>
      ) : (
        structure.map((filiere) => (
          <div key={filiere.nom} className="bg-white rounded-xl border border-slate-100 shadow-sm p-5 space-y-4">
            {/* Titre Filière */}
            <div className="flex items-center gap-2 border-b border-slate-50 pb-2">
              <Folder className="text-indigo-600" size={18} />
              <h2 className="font-black text-xs text-slate-900 uppercase tracking-wider">
                Filière {filiere.nom}
              </h2>
            </div>

            {/* Liste des classes f la filière */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {filiere.classes.map((classe) => {
                // Vérifier si la classe respecte le quota d'EMSI (entre 30 et 40 étudiants)
                const isOptimalQuota = classe.effectif >= 30 && classe.effectif <= 40;

                return (
                  <Link
                    key={classe.nom}
                    href={`/supervisor/students/classe/${encodeURIComponent(classe.nom)}`}
                    className="group block p-4 rounded-xl border border-slate-100 hover:border-indigo-200 bg-slate-50/40 hover:bg-white transition-all shadow-sm"
                  >
                    <div className="flex items-center justify-between">
                      <div className="space-y-1">
                        <span className="font-bold text-xs text-slate-800 group-hover:text-indigo-600 transition-colors">
                          {classe.nom}
                        </span>
                        <div className="flex items-center gap-1.5 text-[11px] text-gray-400 font-medium">
                          <Users size={12} />
                          <span>{classe.effectif} Élèves</span>
                          
                          {/* Badge indicateur dynamique */}
                          <span className={`w-1.5 h-1.5 rounded-full ${isOptimalQuota ? "bg-emerald-500" : "bg-amber-400"}`} title={isOptimalQuota ? "Quota normal (30-40)" : "Effectif réduit ou surchargé"} />
                        </div>
                      </div>
                      <ChevronRight size={14} className="text-slate-300 group-hover:translate-x-0.5 transition-transform" />
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        ))
      )}
    </div>
  );
}