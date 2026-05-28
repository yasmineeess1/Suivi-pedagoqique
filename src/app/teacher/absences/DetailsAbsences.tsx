"use client";

import { useEffect, useState } from "react";
import { getDetailsAbsencesEtudiant } from "@/src/app/actions/professeur"; 
import { Calendar, AlertCircle, CheckCircle2, XCircle, Loader2, Clock } from "lucide-react";

interface AbsenceType {
  id: number;
  date: string; // Date convertie
  module: string | null; // ex: "NoSQL"
  creneau: string | null; // ex: "08:30 - 10:15"
  isJustified: boolean; // État de justification
  justificatif?: {
    status: string;
    commentaire: string | null;
  } | null;
}

export default function DetailsAbsences({ studentId }: { studentId: number }) {
  const [absences, setAbsences] = useState<AbsenceType[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadAbsences() {
      setLoading(true);
      const res = await getDetailsAbsencesEtudiant(studentId);
      if (res.success && res.data) {
        setAbsences(res.data as unknown as AbsenceType[]);
      } else {
        setError(res.error || "Erreur de chargement");
      }
      setLoading(false);
    }
    loadAbsences();
  }, [studentId]);

  if (loading) {
    return (
      <div className="bg-white rounded-2xl border border-gray-100 p-8 shadow-sm flex justify-center items-center gap-2 text-xs text-gray-400">
        <Loader2 size={16} className="animate-spin text-indigo-500" />
        <span>Chargement de l historique des absences...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm flex items-center gap-2 text-xs text-rose-600 font-medium">
        <AlertCircle size={16} />
        <span>{error}</span>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
      {/* Header fidèle à la maquette image_dc4aa8.png */}
      <div className="p-4 bg-slate-50/70 border-b border-gray-100">
        <h3 className="font-bold text-xs text-slate-700 flex items-center gap-2">
          <Calendar size={14} className="text-slate-400" />
          Détails des absences récentes
        </h3>
      </div>

      {/* Contenu */}
      <div className="p-4">
        {absences.length === 0 ? (
          <div className="text-center text-xs text-gray-400 italic py-8">
            Aucune absence enregistrée pour le moment. Situation Régulière !
          </div>
        ) : (
          <div className="space-y-2">
            {absences.map((absence) => (
              <div 
                key={absence.id}
                className="p-3 bg-slate-50/50 hover:bg-slate-50 rounded-xl border border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2 transition-colors"
              >
                {/* Infos Séance, Date, Créneau & Module */}
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
                    <Calendar size={14} />
                  </div>
                  <div className="space-y-0.5">
                    <p className="font-bold text-xs text-slate-700">
                      {absence.creneau || "Séance du Matin (08:30 - 12:30)"} — {new Date(absence.date).toLocaleDateString('fr-FR')}
                    </p>
                    {absence.module && (
                      <p className="text-[11px] font-medium text-slate-400 flex items-center gap-1">
                        Module : <span className="text-indigo-600 font-bold">{absence.module}</span>
                      </p>
                    )}
                  </div>
                </div>

                {/* Badge Dynamique Justifiée vs Non Justifiée */}
                <div>
                  {absence.isJustified ? (
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-100">
                      <CheckCircle2 size={12} />
                      <span>
                        Justifiée {absence.justificatif?.commentaire ? `(${absence.justificatif.commentaire})` : ''}
                      </span>
                    </div>
                  ) : (
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold bg-rose-50 text-rose-600 border border-rose-100">
                      <XCircle size={12} />
                      <span>Justification absente</span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}