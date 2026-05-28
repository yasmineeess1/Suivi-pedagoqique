"use client";

import { useState, useEffect, useTransition } from "react"; 
import { enregistrerAppelAction, getEtudiantsParClasse, GetEtudiantsResponse } from "@/src/app/actions/absences"; // 👈 Importation du type
import { Check, X, Save, CheckCircle2, Loader2 } from "lucide-react";

interface StudentFromDb {
  id: number;
  name: string;
  email: string;
  image: string | null;
}

interface TeacherAppelFormProps {
  classe: string;  // Ex: "4IIR"
  module: string;  // Ex: "ASP.NET MVC"
}

export default function TeacherAppelForm({ classe, module }: TeacherAppelFormProps) {
  const [students, setStudents] = useState<StudentFromDb[]>([]);
  const [absents, setAbsents] = useState<number[]>([]); 
  const [isLoadingStudents, setIsLoadingStudents] = useState(true);
  const [success, setSuccess] = useState(false);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    async function chargerClasse() {
      try {
        setIsLoadingStudents(true);
        setSuccess(false);
        setAbsents([]);

        // ✨ Typage strict de la réponse (Résout image_ccc725.png)
        const res: GetEtudiantsResponse = await getEtudiantsParClasse(classe);
        
        if (res.success && res.data) {
          // Mapping propre sans utiliser de 'any'
          const mappedStudents: StudentFromDb[] = res.data.map((student) => ({
            id: student.id,
            name: student.name || "Étudiant inconnu", // cspell:disable-line
            email: student.email,
            image: student.image,
          }));
          
          setStudents(mappedStudents);
        } else {
          // Plus d'erreur ici ! 'error' est bien reconnu par TypeScript
          console.error("Erreur backend lors du chargement:", res.error);
        }
      } catch (error) {
        console.error("Erreur lors du chargement des étudiants :", error); // cspell:disable-line
      } finally {
        setIsLoadingStudents(false);
      }
    }

    chargerClasse();
  }, [classe]); 

  const togglePresence = (id: number) => {
    setSuccess(false);
    if (absents.includes(id)) {
      setAbsents(absents.filter((absentId) => absentId !== id));
    } else {
      setAbsents([...absents, id]);
    }
  };

  const handleEnregistrer = () => {
    setSuccess(false);

    startTransition(async () => {
      try {
        const res = await enregistrerAppelAction({
          listeIdsAbsents: absents,
          classe: classe,
          module: module, 
        });

        if (res.success) {
          setSuccess(true);
        } else {
          alert(res.error || "Une erreur est survenue lors de l'enregistrement.");
        }
      } catch (err) {
        console.error("Erreur transactionnelle appel:", err);
        alert("Erreur réseau ou serveur.");
      }
    });
  };

  if (isLoadingStudents) {
    return (
      <div className="p-12 flex flex-col items-center justify-center gap-2 text-sm text-gray-500 bg-white rounded-xl border border-gray-100">
        <Loader2 className="animate-spin text-indigo-600" size={24} />
        <span>Chargement de la liste de la classe {classe}...</span>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
      <div className="p-4 bg-slate-50 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h2 className="font-bold text-sm text-gray-900">Faire l Appel — {module}</h2> {/* cspell:disable-line */}
          <p className="text-xs text-gray-400">Classe actuelle : <span className="font-mono font-bold text-slate-700 bg-slate-200/60 px-1.5 py-0.5 rounded">{classe}</span></p>
        </div>
        <div className="text-xs font-medium text-gray-500">
          {absents.length} absent(s) sélectionné(s)
        </div>
      </div>

      {success && (
        <div className="m-4 p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-lg text-xs font-semibold flex items-center gap-2 animate-in fade-in">
          <CheckCircle2 size={16} className="text-emerald-600" />
          L appel de la classe {classe} pour le module {module} a été enregistré avec succès f la base PostgreSQL !
        </div>
      )}

      {students.length === 0 ? (
        <div className="p-8 text-center text-xs text-gray-400">Aucun étudiant inscrit dans la classe {classe}.</div>
      ) : (
        <div className="divide-y divide-gray-100 max-h-[450px] overflow-y-auto">
          {students.map((student) => {
            const isAbsent = absents.includes(student.id);

            return (
              <div
                key={student.id}
                onClick={() => togglePresence(student.id)}
                className={`p-3.5 flex items-center justify-between cursor-pointer transition-all ${
                  isAbsent ? "bg-rose-50/40 hover:bg-rose-50/60" : "hover:bg-slate-50/50"
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs uppercase ${
                    isAbsent ? "bg-rose-100 text-rose-700" : "bg-indigo-100 text-indigo-700"
                  }`}>
                    {student.name.charAt(0)}
                  </div>
                  <div>
                    <span className={`text-xs font-bold block ${isAbsent ? "text-rose-900 line-through decoration-rose-300" : "text-gray-900"}`}>
                      {student.name}
                    </span>
                    <span className="text-[10px] text-gray-400 block">{student.email}</span>
                  </div>
                </div>

                <div>
                  {isAbsent ? (
                    <span className="inline-flex items-center gap-1 bg-rose-100 text-rose-700 text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full border border-rose-200">
                      <X size={12} /> Absent
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 bg-emerald-100 text-emerald-700 text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full border border-emerald-200">
                      <Check size={12} /> Présent
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="p-4 border-t border-gray-100 bg-slate-50/50 flex justify-end">
        <button
          onClick={handleEnregistrer}
          disabled={isPending || students.length === 0}
          className="inline-flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-300 text-white font-bold text-xs py-2 px-4 rounded-xl shadow-sm transition-all"
        >
          {isPending ? (
            <>
              <Loader2 className="animate-spin" size={14} /> Enregistrement...
            </>
          ) : (
            <>
              <Save size={14} /> Enregistrer la feuille dappel
            </>
          )}
        </button>
      </div>
    </div>
  );
}