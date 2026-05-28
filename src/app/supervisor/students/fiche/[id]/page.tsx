/* cspell:disable */
"use client";

import { useEffect, useState, use } from "react";
import { getStudentFicheDetails } from "@/src/app/actions/supervisor";
import { ArrowLeft, User, Mail, Phone, MapPin, Calendar, AlertTriangle, CheckCircle } from "lucide-react";
import Link from "next/link";

interface AbsenceStructure {
  id: number;
  date: string | Date;
  module?: string;
  creneau?: string;
  isJustified?: boolean;
}

interface NoteStructure {
  id: number;
  valeur: number;
  module?: string;
  createdAt: string | Date;
}

interface StudentFicheData {
  id: number;
  name: string;
  email: string;
  classe: string;
  telephone?: string | null;
  adresse?: string | null;
  absences?: AbsenceStructure[];
  notes?: NoteStructure[];
}

export default function StudentFichePage({ params }: { params: Promise<{ id: string }> | { id: string } }) {
  const resolvedParams = params instanceof Promise ? use(params) : params;
  const studentId = resolvedParams?.id;

  const [student, setStudent] = useState<StudentFicheData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!studentId) return;

    async function loadFiche() {
      const res = await getStudentFicheDetails(studentId);
      if (res.success && res.data) {
        setStudent(res.data as unknown as StudentFicheData);
      } else {
        setError(res.error || "Une erreur est survenue.");
      }
      setLoading(false);
    }
    loadFiche();
  }, [studentId]);

  if (loading) {
    return (
      <div className="p-12 text-center text-xs text-gray-400 bg-white rounded-xl border border-gray-100 m-6 animate-pulse">
        Chargement de la fiche de suivi en cours...
      </div>
    );
  }

  if (error || !student) {
    return (
      <div className="p-6 m-6 bg-rose-50 border border-rose-100 rounded-xl text-rose-600 text-xs">
        {error || "Impossible d'afficher cette fiche."}
      </div>
    );
  }

  const totalAbsences = student.absences?.length || 0;
  const totalNotes = student.notes?.length || 0;

  return (
    <div className="p-6 space-y-6 max-w-5xl mx-auto">
      <Link 
        href={`/supervisor/students/classe/${student.classe}`} 
        className="inline-flex items-center gap-1 text-xs text-indigo-600 hover:underline mb-2"
      >
        <ArrowLeft size={12} /> Retour à la liste de la classe ({student.classe})
      </Link>

      {/* Header Profil */}
      <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-full">
            <User size={32} />
          </div>
          <div>
            <h1 className="font-black text-xl text-slate-800">{student.name}</h1>
            <div className="flex gap-2 items-center mt-1">
              <span className="bg-slate-100 text-slate-700 text-[11px] font-bold px-2 py-0.5 rounded-md">
                EMSI — {student.classe}
              </span>
              <span className="text-[11px] text-gray-400">ID: #{student.id}</span>
            </div>
          </div>
        </div>

        <div className={`flex items-center gap-2 px-4 py-2 rounded-xl border text-xs font-bold ${totalAbsences > 4 ? 'bg-rose-50 text-rose-600 border-rose-100' : 'bg-emerald-50 text-emerald-600 border-emerald-100'}`}>
          {totalAbsences > 4 ? <AlertTriangle size={14} /> : <CheckCircle size={14} />}
          {totalAbsences > 4 ? "Alerte Absences Critique" : "Situation Régulière"}
        </div>
      </div>

      {/* Grid de Détails */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Infos Personnelles */}
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm space-y-4">
          <h2 className="font-bold text-xs text-slate-400 uppercase tracking-wider">Informations Générales</h2>
          
          <div className="space-y-3 text-xs text-slate-600">
            <div className="flex items-center gap-2">
              <Mail size={14} className="text-gray-400" />
              <span className="truncate" title={student.email}>{student.email}</span>
            </div>
            <div className="flex items-center gap-2">
              <Phone size={14} className="text-gray-400" />
              <span>{student.telephone || "Non renseigné"}</span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin size={14} className="text-gray-400" />
              <span>{student.adresse || "Casablanca, Maroc"}</span>
            </div>
          </div>
        </div>

        {/* Résumé Présences */}
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex flex-col justify-between">
          <div>
            <h2 className="font-bold text-xs text-slate-400 uppercase tracking-wider mb-2">Suivi des Absences</h2>
            <p className="text-3xl font-black text-slate-800 font-mono mt-2">{totalAbsences}</p>
            <p className="text-[11px] text-gray-400 mt-1">Séances signalées comme absentes cette année.</p>
          </div>
          <div className="w-full bg-slate-100 h-1.5 rounded-full mt-4 overflow-hidden">
            <div 
              className={`h-full rounded-full ${totalAbsences > 4 ? 'bg-rose-500' : 'bg-indigo-500'}`} 
              style={{ width: `${Math.min((totalAbsences / 10) * 100, 100)}%` }}
            />
          </div>
        </div>

        {/* Résumé Académique */}
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex flex-col justify-between">
          <div>
            <h2 className="font-bold text-xs text-slate-400 uppercase tracking-wider mb-2">Saisie des Notes</h2>
            <p className="text-3xl font-black text-slate-800 font-mono mt-2">{totalNotes}</p>
            <p className="text-[11px] text-gray-400 mt-1">Évaluations et contrôles enregistrés dans la base.</p>
          </div>
          <div className="w-full bg-slate-100 h-1.5 rounded-full mt-4 overflow-hidden">
            <div className="h-full bg-emerald-500 rounded-full" style={{ width: totalNotes > 0 ? '100%' : '0%' }} />
          </div>
        </div>

      </div>

      {/* Historique Absences Dynamic */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="p-4 bg-slate-50 border-b border-gray-100">
          <h3 className="font-bold text-xs text-slate-700">Détails des absences récentes</h3>
        </div>
        {totalAbsences === 0 ? (
          <div className="p-6 text-center text-xs text-gray-400 italic">
            Aucune absence enregistrée pour l instant. Très bon suivi !
          </div>
        ) : (
          <div className="p-4 text-xs space-y-2">
            {student.absences?.map((absence) => {
              // Formatage dyal la date li jaya mn Prisma
              const formattedDate = absence.date
                ? new Date(absence.date).toLocaleDateString("fr-FR", {
                    day: "2-digit",
                    month: "2-digit",
                    year: "numeric",
                  })
                : "Date inconnue";

              return (
                <div 
                  key={absence.id} 
                  className="p-3 bg-slate-50 rounded-xl flex justify-between items-center text-slate-600 hover:bg-slate-100/70 transition-colors"
                >
                  <div className="space-y-0.5">
                    <span className="flex items-center gap-2 font-semibold text-slate-700">
                      <Calendar size={12} className="text-indigo-500" /> 
                      Le {formattedDate} • {absence.creneau || "08:30 - 12:30"}
                    </span>
                    <span className="text-[11px] text-gray-400 block pl-5 font-medium">
                      Module : {absence.module || "Module Spécifique"}
                    </span>
                  </div>
                  
                  <span className={`text-[11px] font-bold ${absence.isJustified ? "text-emerald-600" : "text-rose-500"}`}>
                    {absence.isJustified ? "Justifiée" : "Justification absente"}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>

    </div>
  );
}