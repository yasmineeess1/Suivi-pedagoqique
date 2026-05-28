"use client";

import { useEffect, useState, use } from "react"; // 🟢 1. Importation de 'use' pour unwrapper params proprement
import { getEtudiantsParClasseDetails } from "@/src/app/actions/supervisor";
import { FileText, ArrowLeft } from "lucide-react"; 
import Link from "next/link";

interface StudentClasseDetails {
  id: number;
  name: string;
  email: string;
  _count: {
    absences: number;
    notes: number;
  };
}

interface PrismaStudentInput {
  id: number;
  name: string | null;
  email: string;
  _count?: {
    absences?: number;
    notes?: number;
  } | null;
}

/* cspell:disable */
export default function ClasseDetailsPage({ params }: { params: Promise<{ nom: string }> | { nom: string } }) {
  // 🟢 2. Gestion adaptative de params (si c'est une Promise ou un objet direct selon Next.js)
  const resolvedParams = params instanceof Promise ? use(params) : params;
  const classeNom = resolvedParams?.nom ? decodeURIComponent(resolvedParams.nom) : "Classe Inconnue";
  
  const [students, setStudents] = useState<StudentClasseDetails[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Si classeNom n'est pas encore prêt ou s'il vaut "Classe Inconnue", on attend
    if (!resolvedParams?.nom) return;

    async function load() {
      setLoading(true);
      const res = await getEtudiantsParClasseDetails(classeNom);
      
      if (res.success && res.data) {
        const rawData = res.data as PrismaStudentInput[];

        const mapped: StudentClasseDetails[] = rawData.map((student) => ({
          id: student.id,
          name: student.name || "Étudiant inconnu",
          email: student.email,
          _count: {
            absences: student._count?.absences ?? 0,
            notes: student._count?.notes ?? 0,
          },
        }));
        
        setStudents(mapped);
      }
      setLoading(false);
    }
    load();
  }, [classeNom, resolvedParams?.nom]);

  if (loading) {
    return (
      <div className="p-12 text-center text-xs text-gray-400 bg-white rounded-xl border border-gray-100 m-6">
        Chargement des étudiants de la classe {classeNom}...
      </div>
    );
  }

  return (
    <div className="p-6 space-y-4">
      <Link href="/supervisor/students" className="inline-flex items-center gap-1 text-xs text-indigo-600 hover:underline mb-2">
        <ArrowLeft size={12} /> Retour à la cartographie
      </Link>

      <div className="bg-white p-4 rounded-xl border border-gray-100 flex justify-between items-center">
        <div>
          {/* 🟢 Affichera le vrai nom (ex: 4IIR-G1) au lieu de undefined */}
          <h1 className="font-black text-sm text-slate-800">Liste des étudiants — {classeNom}</h1>
          <p className="text-[11px] text-gray-400">{students.length} étudiants enregistrés dans cette division.</p>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-100 overflow-hidden shadow-sm">
        {students.length === 0 ? (
          <div className="p-8 text-center text-xs text-gray-400 italic">
            Aucun étudiant trouvé pour la classe {classeNom}. Vérifie si le seed a bien fonctionné pour ce groupe.
          </div>
        ) : (
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="bg-slate-50 text-slate-400 font-bold uppercase text-[10px] tracking-wider border-b border-gray-100">
              <tr>
                <th className="p-3">Nom</th>
                <th className="p-3">Email</th>
                <th className="p-3 text-center">Absences cumulées</th>
                <th className="p-3 text-center">Notes saisies</th>
                <th className="p-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {students.map((student) => (
                <tr key={student.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="p-3 font-bold text-slate-800">{student.name}</td>
                  <td className="p-3 text-slate-400">{student.email}</td>
                  <td className="p-3 text-center">
                    <span className={`px-2 py-0.5 rounded-full font-bold font-mono text-[11px] ${student._count.absences > 4 ? 'bg-rose-50 text-rose-600' : 'bg-slate-100 text-slate-600'}`}>
                      {student._count.absences}
                    </span>
                  </td>
                  <td className="p-3 text-center font-mono text-slate-500">{student._count.notes}</td>
                  <td className="p-3 text-right">
                    <Link
                      href={`/supervisor/students/fiche/${student.id}`}
                      className="inline-flex items-center gap-1 bg-slate-100 hover:bg-indigo-50 hover:text-indigo-600 text-slate-700 font-bold px-2.5 py-1 rounded-lg transition-colors text-[11px]"
                    >
                      <FileText size={12} /> Fiche Suivi
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}