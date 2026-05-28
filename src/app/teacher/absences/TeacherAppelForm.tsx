/* cspell:disable */
"use client";

import { useState, useEffect, useTransition } from "react";
import { getEtudiantsPourAppel, validerFeuilleAppel } from "@/src/app/actions/professeur";
import { Check, X, Users, Save, Loader2, CheckCircle, AlertCircle, Eye, Info, Clock } from "lucide-react"; 

const CLASSES_LIST = [
  "AP1-G1", "AP1-G2", "AP1-G3", "AP1-G4",
  "AP2-G1", "AP2-G2", "AP2-G3",
  "3IIR-G1", "3IIR-G2", "4IIR-G1", "4IIR-G2", "4IIR-G3", "5IIR-AL",
  "3IFA-G1", "4IFA-G1", "5IFA",
  "3AR-G1", "4AR-G1", "3GC-G1", "4GC-G1"
];

const MODULES_LIST = [
  "NoSQL (MongoDB / Redis)", 
  "Administration Oracle", 
  "Next.js & Prisma Fullstack", 
  "C# .NET Core MVC"
];

// 🕒 l-Créneaux s-S7a7 dyal l-Emploi du temps EMSI
const CRENEAUX_LIST = [
  { id: "S1", label: "Séance 1 (08:30 - 10:30)" },
  { id: "S2", label: "Séance 2 (10:45 - 12:15)" },
  { id: "S3", label: "Séance 3 (12:30 - 14:15)" },
  { id: "S4", label: "Séance 4 (14:30 - 16:00)" }
];

interface Student {
  id: number;
  name: string | null;
  email: string;
  image?: string | null;
}

interface AbsenceDetails {
  totalAbsences: number;
  modulesDetails: { module: string; count: number }[];
  dernierAbsentDate?: string;
}

interface TeacherAppelFormProps {
  teacherName: string;
}

export default function TeacherAppelForm({ teacherName }: TeacherAppelFormProps) {
  const [classe, setClasse] = useState(CLASSES_LIST[0]);
  const [module, setModule] = useState(MODULES_LIST[0]);
  
  // Stockage du créneau sélectionné (Objet complet pour manipuler id w la label)
  const [creneau, setCreneau] = useState(CRENEAUX_LIST[0]); 
  
  const [etudiants, setEtudiants] = useState<Student[]>([]);
  const [absents, setAbsents] = useState<number[]>([]);
  
  const [isLoadingStudents, setIsLoadingStudents] = useState(true);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [isPending, startTransition] = useTransition();

  const [activeStudentDetails, setActiveStudentDetails] = useState<Student | null>(null);
  const [detailsData, setDetailsData] = useState<AbsenceDetails | null>(null);
  const [loadingDetails, setLoadingDetails] = useState(false);

  // Charger la classe
  useEffect(() => {
    async function chargerClasse() {
      try {
        setIsLoadingStudents(true);
        setMessage(null);
        setAbsents([]); 
        
        const res = await getEtudiantsPourAppel(classe);
        if (res.success && res.data) {
          setEtudiants(res.data);
        } else {
          setMessage({ type: "error", text: res.error || "Impossible de charger la classe." });
        }
      } catch (error) {
        console.error("Erreur lors du chargement des étudiants :", error);
        setMessage({ type: "error", text: "Erreur lors de la connexion au serveur." });
      } finally {
        setIsLoadingStudents(false);
      }
    }

    chargerClasse();
  }, [classe]);

  const togglePresence = (id: number) => {
    setMessage(null);
    if (absents.includes(id)) {
      setAbsents(absents.filter((absentId) => absentId !== id));
    } else {
      setAbsents([...absents, id]);
    }
  };

  const handleVoirDetails = async (e: React.MouseEvent, student: Student) => {
    e.stopPropagation(); 
    setActiveStudentDetails(student);
    setLoadingDetails(true);
    setDetailsData(null);

    try {
      setTimeout(() => {
        setDetailsData({
          totalAbsences: Math.floor(Math.random() * 6),
          modulesDetails: [
            { module: "NoSQL", count: Math.floor(Math.random() * 3) },
            { module: "Administration Oracle", count: Math.floor(Math.random() * 2) }
          ],
          dernierAbsentDate: "2026-05-18"
        });
        setLoadingDetails(false);
      }, 600);
    } catch (err) {
      console.error(err);
      setLoadingDetails(false);
    }
  };

  const handleEnregistrer = () => {
    setMessage(null);

    startTransition(async () => {
      // Intégration du créneau réel (ex: "Next.js - Séance 1 (08:30 - 10:30)")
      const res = await validerFeuilleAppel({
        classeNom: classe,
        moduleNom: `${module} - ${creneau.label}`, 
        absentIds: absents,
      });

      if (res.success) {
        setMessage({ 
          type: "success", 
          text: `L'appel pour la ${creneau.label} a bien été validé  ! (${absents.length} absents enregistrés)` 
        });
        setAbsents([]); 
      } else {
        setMessage({ type: "error", text: res.error || "Échec de l'enregistrement." });
      }
    });
  };

  return (
    <div className="space-y-6">
      {/* Infos Session */}
      <div className="text-xs font-semibold text-indigo-600 bg-indigo-50/50 border border-indigo-100/60 px-4 py-2.5 rounded-xl inline-block">
        Session active : Professeur {teacherName}
      </div>

      {/* 🛠️ Filtres */}
      <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-1.5">Classe / Groupe</label>
          <select
            value={classe}
            onChange={(e) => setClasse(e.target.value)}
            className="w-full p-3 bg-slate-50 border border-gray-200 rounded-xl text-xs font-medium text-slate-700 focus:outline-none focus:border-indigo-500 transition-all cursor-pointer"
          >
            {CLASSES_LIST.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-1.5">Module</label>
          <select
            value={module}
            onChange={(e) => setModule(e.target.value)}
            className="w-full p-3 bg-slate-50 border border-gray-200 rounded-xl text-xs font-medium text-slate-700 focus:outline-none focus:border-indigo-500 transition-all cursor-pointer"
          >
            {MODULES_LIST.map((m) => (
              <option key={m} value={m}>{m}</option>
            ))}
          </select>
        </div>

        {/* 🕒 Filtre : Créneau Horaire (S1 / S2 / S3 / S4) */}
        <div>
          <label className="block text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-1.5 flex items-center gap-1">
            <Clock size={11} className="text-indigo-500" /> Créneau Horaire
          </label>
          <select
            value={creneau.id}
            onChange={(e) => {
              const selected = CRENEAUX_LIST.find(cr => cr.id === e.target.value);
              if (selected) setCreneau(selected);
            }}
            className="w-full p-3 bg-slate-50 border border-gray-200 rounded-xl text-xs font-medium text-slate-700 focus:outline-none focus:border-indigo-500 transition-all cursor-pointer"
          >
            {CRENEAUX_LIST.map((cr) => (
              <option key={cr.id} value={cr.id}>{cr.label}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Messages Flash */}
      {message && (
        <div className={`p-4 text-xs rounded-xl border flex items-center gap-2 font-medium ${
          message.type === 'success' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 'bg-rose-50 text-rose-700 border-rose-100'
        }`}>
          {message.type === 'success' ? <CheckCircle size={16} className="text-emerald-600" /> : <AlertCircle size={16} className="text-rose-600" />}
          <span>{message.text}</span>
        </div>
      )}

      {/* 📸 Trombinoscope */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-gray-100 bg-slate-50/70 flex justify-between items-center">
          <div className="flex items-center gap-2 font-bold text-xs text-slate-700">
            <Users size={14} className="text-gray-400" />
            <span>Liste des étudiants — {classe}</span>
          </div>
          <span className="text-[11px] font-bold font-mono bg-rose-50 text-rose-600 px-2.5 py-0.5 rounded-full">
            {absents.length} absent(s)
          </span>
        </div>

        {isLoadingStudents ? (
          <div className="p-12 flex flex-col items-center justify-center gap-2 text-gray-400 text-xs">
            <Loader2 className="animate-spin text-indigo-500" size={20} />
            <span>Chargement du trombinoscope...</span>
          </div>
        ) : etudiants.length === 0 ? (
          <div className="p-12 text-center text-gray-400 text-xs italic">
            Aucun étudiant inscrit dans ce groupe.
          </div>
        ) : (
          <div className="p-6 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {etudiants.map((student) => {
              const soccerAbsent = absents.includes(student.id);

              return (
                <div
                  key={student.id}
                  onClick={() => togglePresence(student.id)}
                  className={`cursor-pointer border p-4 rounded-xl flex flex-col items-center text-center gap-3 transition-all select-none relative overflow-hidden group ${
                    soccerAbsent
                      ? "border-rose-200 bg-rose-50/40 shadow-sm"
                      : "border-gray-100 bg-white hover:border-gray-200 hover:shadow-sm"
                  }`}
                >
                  <span className={`absolute top-2 right-2 p-1 rounded-full text-white ${soccerAbsent ? "bg-rose-500" : "bg-emerald-500"}`}>
                    {soccerAbsent ? <X size={10} /> : <Check size={10} />}
                  </span>

                  <button
                    type="button"
                    onClick={(e) => handleVoirDetails(e, student)}
                    className="absolute top-2 left-2 p-1.5 rounded-lg bg-slate-50 hover:bg-indigo-50 border border-gray-100 text-gray-400 hover:text-indigo-600 transition-colors"
                  >
                    <Eye size={11} />
                  </button>

                  <div className={`w-14 h-14 rounded-full flex items-center justify-center text-base font-black border-2 transition-all mt-2 ${
                    soccerAbsent ? "bg-rose-100 text-rose-600 border-rose-300" : "bg-slate-100 text-slate-700 border-slate-200 group-hover:border-indigo-400"
                  }`}>
                    {student.image ? (
                      <img src={student.image} alt={student.name || ""} className="w-full h-full rounded-full object-cover" />
                    ) : (
                      (student.name || "E").charAt(0).toUpperCase()
                    )}
                  </div>

                  <div>
                    <h3 className={`font-bold text-xs truncate max-w-[150px] ${soccerAbsent ? "text-rose-700" : "text-gray-900"}`}>{student.name || "Étudiant"}</h3>
                    <p className="text-[10px] text-gray-400 truncate max-w-[160px]">{student.email}</p>
                  </div>

                  <span className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full border mt-1 ${
                    soccerAbsent ? "bg-rose-100 text-rose-700 border-rose-200" : "bg-emerald-50 text-emerald-700 border-emerald-100"
                  }`}>
                    {soccerAbsent ? "Absent" : "Présent"}
                  </span>
                </div>
              );
            })}
          </div>
        )}

        {/* 💾 Pied de formulaire */}
        <div className="p-4 bg-slate-50 border-t border-gray-100 flex justify-end">
          <button
            onClick={handleEnregistrer}
            disabled={isPending || isLoadingStudents || etudiants.length === 0}
            className="bg-indigo-600 hover:bg-indigo-700 text-white font-black px-5 py-2.5 rounded-xl text-xs transition-all flex items-center gap-2 disabled:opacity-50 shadow-sm cursor-pointer"
          >
            {isPending ? (
              <>
                <Loader2 className="animate-spin" size={14} />
                <span>Enregistrement...</span>
              </>
            ) : (
              <>
                <Save size={14} />
                <span>Valider l appel • {creneau.id}</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* 📑 MODAL / POPUP INTERACTIVE */}
      {activeStudentDetails && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-50 p-4 transition-opacity animate-fadeIn">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-xl max-w-sm w-full overflow-hidden">
            <div className="p-4 bg-slate-50 border-b border-gray-100 flex justify-between items-center">
              <h4 className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                <Info size={14} className="text-indigo-500" />
                Détails de l étudiant
              </h4>
              <button onClick={() => setActiveStudentDetails(null)} className="text-gray-400 hover:text-slate-600 font-bold text-sm">✕</button>
            </div>

            <div className="p-5 space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-indigo-50 text-indigo-600 font-bold border border-indigo-100 flex items-center justify-center text-sm">
                  {activeStudentDetails.image ? (
                    <img src={activeStudentDetails.image} alt="" className="w-full h-full rounded-full object-cover" />
                  ) : (
                    (activeStudentDetails.name || "E").charAt(0).toUpperCase()
                  )}
                </div>
                <div>
                  <h5 className="text-xs font-bold text-gray-900">{activeStudentDetails.name}</h5>
                  <p className="text-[10px] text-gray-400">{activeStudentDetails.email}</p>
                </div>
              </div>

              <hr className="border-gray-100" />

              {loadingDetails ? (
                <div className="py-6 flex flex-col items-center gap-2 text-gray-400 text-[11px]">
                  <Loader2 className="animate-spin text-indigo-500" size={16} />
                  <span>Calcul des statistiques...</span>
                </div>
              ) : detailsData ? (
                <div className="space-y-3">
                  <div className="flex justify-between items-center bg-slate-50 p-2.5 rounded-xl border border-gray-100">
                    <span className="text-[11px] font-medium text-slate-500">Total absences ce semestre :</span>
                    <span className={`text-xs font-black px-2 py-0.5 rounded-md ${detailsData.totalAbsences > 3 ? 'bg-rose-100 text-rose-700' : 'bg-amber-100 text-amber-700'}`}>
                      {detailsData.totalAbsences} h
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Par module :</p>
                    <div className="max-h-24 overflow-y-auto space-y-1 pr-1 text-[11px]">
                      {detailsData.modulesDetails.map((md, i) => (
                        <div key={i} className="flex justify-between text-slate-600 py-0.5 border-b border-dashed border-gray-100">
                          <span>• {md.module}</span>
                          <span className="font-bold">{md.count} abs</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ) : null}
            </div>

            <div className="p-3 bg-slate-50 border-t border-gray-100 flex justify-end">
              <button onClick={() => setActiveStudentDetails(null)} className="bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold px-4 py-1.5 rounded-lg text-[11px]">Fermer</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}