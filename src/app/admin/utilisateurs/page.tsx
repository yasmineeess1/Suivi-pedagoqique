import { prisma } from "@/src/lib/prisma"; // Ajuste le chemin vers ton instance Prisma
import { Users, Mail, GraduationCap, Shield, Calendar } from "lucide-react";

// 1. Récupération des données directement depuis la base de données (Server Component)
async function getStudents() {
  try {
    const students = await prisma.user.findMany({
      where: {
        role: "STUDENT", // Filtre pour n'afficher que les étudiants
      },
      orderBy: {
        name: "asc", // Tri par ordre alphabétique
      },
    });
    return students;
  } catch (error) {
    console.error("Erreur lors de la récupération des étudiants:", error);
    return [];
  }
}

export default async function UsersManagementPage() {
  const etudiants = await getStudents();

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      
      {/* En-tête de la page */}
      <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <div className="flex items-center gap-2">
            <div className="p-2 bg-indigo-50 rounded-lg text-indigo-600">
              <Users size={24} />
            </div>
            <h1 className="text-2xl font-bold text-gray-900">Gestion des Utilisateurs</h1>
          </div>
          <p className="text-sm text-gray-500 mt-1">
            Registre complet de tous les étudiants enregistrés officiellement dans la base de données.
          </p>
        </div>
        
        {/* Badge d'effectif global */}
        <div className="bg-slate-50 px-4 py-2 rounded-xl border border-gray-100 text-right">
          <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider block">Effectif Global</span>
          <span className="text-xl font-bold text-slate-800">{etudiants.length} Élève(s)</span>
        </div>
      </div>

      {/* Affichage conditionnel selon le contenu de la base de données */}
      {etudiants.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-12 text-center text-gray-500">
          <Users className="mx-auto text-gray-300 mb-3" size={48} />
          <p className="font-semibold text-gray-700 text-lg">Aucun étudiant trouvé</p>
          <p className="text-sm text-gray-400 mt-1">La table des utilisateurs est actuellement vide dans la base de données.</p>
        </div>
      ) : (
        /* Tableau dynamique des étudiants */
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-gray-100 text-xs text-gray-400 font-semibold uppercase bg-slate-50/70">
                  <th className="py-4 px-6">Étudiant / Compte</th>
                  <th className="py-4 px-6">Identifiant Unique (ID)</th>
                  <th className="py-4 px-6">Rôle Système</th>
                  <th className="py-4 px-6">Date de création</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50 text-sm text-gray-600">
                {etudiants.map((etudiant) => (
                  <tr key={etudiant.id} className="hover:bg-slate-50/40 transition-colors">
                    
                    {/* Colonne Identité */}
                    <td className="py-4 px-6 flex items-center gap-3">
                      <div className="w-10 h-10 bg-indigo-50 text-indigo-700 font-bold rounded-xl flex items-center justify-center uppercase shadow-sm border border-indigo-100">
                        {etudiant.name ? etudiant.name.substring(0, 2) : "ET"}
                      </div>
                      <div>
                        <span className="block font-bold text-gray-900 capitalize">
                          {etudiant.name || "Étudiant non nommé"}
                        </span>
                        <span className="text-xs text-gray-400 flex items-center gap-1 mt-0.5">
                          <Mail size={12} /> {etudiant.email}
                        </span>
                      </div>
                    </td>

                    {/* Colonne ID technique */}
                    <td className="py-4 px-6 font-mono text-xs text-gray-400">
                      {etudiant.id}
                    </td>

                    {/* Colonne Rôle avec badge stylisé */}
                    <td className="py-4 px-6">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold bg-emerald-50 text-emerald-700 px-2.5 py-1 rounded-full border border-emerald-100">
                        <GraduationCap size={13} />
                        ÉLÈVE
                      </span>
                    </td>

                    {/* Colonne Date d'inscription */}
                    <td className="py-4 px-6 text-gray-400 text-xs font-medium">
                      <span className="flex items-center gap-1">
                        <Calendar size={13} />
                        {etudiant.createdAt 
                          ? new Date(etudiant.createdAt).toLocaleDateString("fr-FR", {
                              day: "numeric",
                              month: "long",
                              year: "numeric"
                            })
                          : "Non spécifiée"
                        }
                      </span>
                    </td>

                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}