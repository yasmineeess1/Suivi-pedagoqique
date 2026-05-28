"use client";

import { useState, useEffect } from "react";
import { Save, Loader2, CheckCircle, FileEdit } from "lucide-react";
import { getEtudiantsPourAppel, validerFeuilleNotes } from "@/src/app/actions/professeur";

// Définition des types pour les props venant du Server Component
interface NotesFormProps {
  initialClasses: { id: number; name: string }[];
  initialModules: { id: number; name: string; classIds: number[] }[];
}

interface EtudiantNote {
  id: number;
  nom: string;
  email: string;
  noteCC: number;
  noteExam: number;
}

export default function NotesForm({ initialClasses, initialModules }: NotesFormProps) {
  // États pour les filtres (On prend les premiers éléments de la base s'ils existent)
  const [classeSelectionnee, setClasseSelectionnee] = useState(initialClasses[0]?.name || "");
  const [moduleSelectionne, setModuleSelectionne] = useState(initialModules[0]);

  // États pour la gestion des données et UI
  const [notes, setNotes] = useState<EtudiantNote[]>([]);
  const [isLoadingStudents, setIsLoadingStudents] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // 1. Charger dynamiquement les vrais étudiants quand la classe change
  useEffect(() => {
    async function chargerEtudiants() {
      if (!classeSelectionnee) return;
      
      setIsLoadingStudents(true);
      setSuccess(false);
      setErrorMessage(null);

      const result = await getEtudiantsPourAppel(classeSelectionnee);

      if (result.success && result.data) {
        // Formater les données reçues pour y ajouter les champs de saisie de notes
        const mappedStudents = result.data.map((student) => ({
          id: student.id,
          nom: student.name,
          email: student.email,
          noteCC: 0,    // Valeur initiale par défaut
          noteExam: 0,  // Valeur initiale par défaut
        }));
        setNotes(mappedStudents);
      } else {
        setErrorMessage("Impossible de charger les étudiants de cette classe.");
        setNotes([]);
      }
      setIsLoadingStudents(false);
    }

    chargerEtudiants();
  }, [classeSelectionnee]);

  // 2. Gestion de la saisie locale des notes avec validation [0, 20]
  const handleNoteChange = (id: number, field: "noteCC" | "noteExam", value: string) => {
    setSuccess(false);
    let numValue = parseFloat(value);
    if (isNaN(numValue)) numValue = 0;
    if (numValue < 0) numValue = 0;
    if (numValue > 20) numValue = 20;

    setNotes((prevNotes) =>
      prevNotes.map((student) =>
        student.id === id ? { ...student, [field]: numValue } : student
      )
    );
  };

  // 3. Envoyer les vraies notes à la Server Action validerFeuilleNotes
  const handleSaveNotes = async () => {
    if (!moduleSelectionne) return;

    setIsSaving(true);
    setSuccess(false);
    setErrorMessage(null);

    // Préparation du payload sous la forme attendue par Prisma (une ligne par type de note)
    const payloadNotes: { studentId: number; valeur: number; type: string }[] = [];
    
    notes.forEach((student) => {
      payloadNotes.push(
        { studentId: student.id, valeur: student.noteCC, type: "CC" },
        { studentId: student.id, valeur: student.noteExam, type: "EXAM" }
      );
    });

    const result = await validerFeuilleNotes({
      moduleId: moduleSelectionne.id,
      notes: payloadNotes,
    });

    setIsSaving(false);
    if (result.success) {
      setSuccess(true);
    } else {
      setErrorMessage(result.error || "Une erreur est survenue lors de la publication.");
    }
  };

  return (
    <div className="space-y-6">
      {/* 🛠️ Filtres dynamiques */}
      <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">Classe / Groupe</label>
          <select
            value={classeSelectionnee}
            onChange={(e) => setClasseSelectionnee(e.target.value)}
            className="w-full p-2.5 bg-slate-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
          >
            {initialClasses.map((c) => (
              <option key={c.id} value={c.name}>{c.name}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">Module Académique</label>
          <select
            value={moduleSelectionne?.id || ""}
            onChange={(e) => {
              const targetModule = initialModules.find((m) => m.id === parseInt(e.target.value));
              if (targetModule) setModuleSelectionne(targetModule);
            }}
            className="w-full p-2.5 bg-slate-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
          >
            {initialModules.map((m) => (
              <option key={m.id} value={m.id}>{m.name}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Messages d'alerte ou de succès */}
      {success && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-sm flex items-center gap-2">
          <CheckCircle size={18} className="text-emerald-600" />
          Les notes du module <strong className="font-semibold">{moduleSelectionne?.name}</strong> ont été enregistrées et publiées avec succès.
        </div>
      )}

      {errorMessage && (
        <div className="p-4 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl text-sm">
          {errorMessage}
        </div>
      )}

      {/* 📊 Grille d'évaluation */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-gray-100 bg-slate-50/50 flex items-center gap-2 font-semibold text-gray-800">
          <FileEdit size={18} className="text-emerald-500" />
          <span>Grille d évaluation — {moduleSelectionne?.name} ({classeSelectionnee})</span>
        </div>

        <div className="overflow-x-auto">
          {isLoadingStudents ? (
            <div className="p-8 flex flex-col items-center justify-center text-gray-400 gap-2">
              <Loader2 className="animate-spin text-emerald-500" size={24} />
              <span>Chargement de la liste des étudiants...</span>
            </div>
          ) : notes.length === 0 ? (
            <div className="p-8 text-center text-gray-400">
              Aucun étudiant trouvé dans cette classe.
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 text-slate-400 font-semibold text-xs uppercase tracking-wider border-b border-gray-100">
                  <th className="p-4 font-medium">Étudiant</th>
                  <th className="p-4 font-medium text-center w-40">Contrôle Continu (CC)</th>
                  <th className="p-4 font-medium text-center w-40">Examen Final</th>
                  <th className="p-4 font-medium text-center w-40">Moyenne Module</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-sm">
                {notes.map((student) => {
                  const moyenne = (student.noteCC * 0.4) + (student.noteExam * 0.6);

                  return (
                    <tr key={student.id} className="hover:bg-slate-50/40 transition-colors">
                      <td className="p-4">
                        <div className="font-semibold text-gray-900">{student.nom}</div>
                        <div className="text-xs text-gray-400">{student.email}</div>
                      </td>
                      
                      <td className="p-4 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <input
                            type="number"
                            min="0"
                            max="20"
                            step="0.25"
                            value={student.noteCC}
                            onChange={(e) => handleNoteChange(student.id, "noteCC", e.target.value)}
                            className="w-20 p-2 text-center bg-slate-50 border border-gray-200 rounded-xl font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white transition-all"
                          />
                          <span className="text-xs text-gray-400 font-medium">/20</span>
                        </div>
                      </td>

                      <td className="p-4 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <input
                            type="number"
                            min="0"
                            max="20"
                            step="0.25"
                            value={student.noteExam}
                            onChange={(e) => handleNoteChange(student.id, "noteExam", e.target.value)}
                            className="w-20 p-2 text-center bg-slate-50 border border-gray-200 rounded-xl font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white transition-all"
                          />
                          <span className="text-xs text-gray-400 font-medium">/20</span>
                        </div>
                      </td>

                      <td className="p-4 text-center">
                        <span className={`inline-block px-3 py-1.5 rounded-lg font-bold text-xs border ${
                          moyenne >= 10
                            ? "bg-emerald-50 text-emerald-700 border-emerald-100"
                            : "bg-red-50 text-red-700 border-red-100"
                        }`}>
                          {moyenne.toFixed(2)} / 20
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

        {/* Action de validation */}
        {notes.length > 0 && !isLoadingStudents && (
          <div className="p-4 bg-slate-50 border-t border-gray-100 flex justify-end">
            <button
              onClick={handleSaveNotes}
              disabled={isSaving}
              className="bg-emerald-600 hover:bg-emerald-700 text-white font-medium py-2 px-5 rounded-xl text-sm transition-all flex items-center gap-2 disabled:bg-gray-300 shadow-sm"
            >
              {isSaving ? (
                <>
                  <Loader2 className="animate-spin" size={16} />
                  Publication des notes...
                </>
              ) : (
                <>
                  <Save size={16} />
                  Enregistrer et publier les notes
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}