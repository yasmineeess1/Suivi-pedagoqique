/* cspell:disable */
"use client";

import { useState, useEffect, useTransition } from "react";
import { getEtudiantsAvertis, envoyerSanctionEtudiant } from "@/src/app/actions/supervisor";
import { ShieldAlert, Send, Loader2, CheckCircle, AlertTriangle, UserX, Search } from "lucide-react";

interface EtudiantAverti {
  id: number;
  name: string;
  email: string;
  classeNom: string;
  totalAbsences: number;
}

export default function SanctionManagement() {
  const [etudiants, setEtudiants] = useState<EtudiantAverti[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState<{ id: number; type: "success" | "error"; text: string } | null>(null);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    async function loadAlertes() {
      const res = await getEtudiantsAvertis();
      if (res.success && res.data) {
        setEtudiants(res.data as EtudiantAverti[]);
      }
      setLoading(false);
    }
    loadAlertes();
    }, []);
  const handleSanction = (studentId: number, studentName: string) => {
    setStatus(null);
    startTransition(async () => {
      const typeSanction = "Avertissement Absences";
      const message = `Bonjour ${studentName}, vous avez dépassé le seuil autorisé avec un total de plus de 8 absences. Merci de vous présenter à l'administration SISP-EMSI.`;
      
      const res = await envoyerSanctionEtudiant(studentId, typeSanction, message);
      
      if (res.success) {
        setStatus({ id: studentId, type: "success", text: "Sanction envoyée avec succès !" });
      } else {
        setStatus({ id: studentId, type: "error", text: "Échec de l'envoi de la notification." });
      }
    });
  };

  const filteredStudents = etudiants.filter((e) =>
    e.name.toLowerCase().includes(search.toLowerCase()) ||
    e.classeNom.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center p-12 space-y-4">
        <Loader2 className="w-10 h-10 animate-spin text-red-600" />
        <p className="text-sm text-gray-500 font-medium">Analyse des seuils d absences en cours...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-red-50 to-orange-50 border border-red-200 p-6 rounded-xl flex items-start gap-4">
        <div className="p-3 bg-red-600 text-white rounded-lg shadow-md">
          <ShieldAlert className="w-6 h-6" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-gray-900">Gestion des Alertes & Sanctions Automatiques</h2>
          <p className="text-sm text-gray-600 mt-1">
            Ce tableau liste en temps réel les étudiants de l EMSI ayant atteint ou dépassé le seuil critique de <strong>8 absences</strong>. Vous pouvez leur envoyer une notification officielle en un clic.
          </p>
        </div>
      </div>

      {/* Barre de Recherche */}
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input
          type="text"
          placeholder="Rechercher un étudiant ou une classe..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500 transition-all shadow-sm"
        />
      </div>

      {/* Liste des étudiants à risques */}
      {filteredStudents.length === 0 ? (
        <div className="bg-white border border-gray-100 rounded-xl p-12 text-center flex flex-col items-center justify-center space-y-3">
          <div className="p-3 bg-green-50 text-green-600 rounded-full">
            <CheckCircle className="w-8 h-8" />
          </div>
          <p className="text-gray-700 font-medium">Aucun étudiant à risque détecté</p>
          <p className="text-xs text-gray-400 max-w-sm">Tous les étudiants respectent actuellement les seuils de présence fixés par l établissement.</p>
        </div>
      ) : (
        <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  <th className="px-6 py-4">Étudiant</th>
                  <th className="px-6 py-4">Classe</th>
                  <th className="px-6 py-4 text-center">Total Absences</th>
                  <th className="px-6 py-4 text-center">Statut Risque</th>
                  <th className="px-6 py-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-sm">
                {filteredStudents.map((student) => (
                  <tr key={student.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-semibold text-gray-900">{student.name}</div>
                      <div className="text-xs text-gray-400">{student.email}</div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                        {student.classeNom}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-center font-bold text-red-600">
                      {student.totalAbsences}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-center gap-1.5 px-3 py-1 rounded-lg bg-red-50 text-red-700 border border-red-100 mx-auto w-fit text-xs font-medium animate-pulse">
                        <AlertTriangle className="w-3.5 h-3.5" />
                          Seuil Dépassé
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right space-y-1">
                      <button
                        onClick={() => handleSanction(student.id, student.name)}
                        disabled={isPending}
                        className="inline-flex items-center gap-1.5 px-3 py-2 bg-red-600 hover:bg-red-700 text-white font-medium rounded-lg text-xs transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {isPending ? <Loader2 className="w-3 h-3 animate-spin" /> : <Send className="w-3 h-3" />}
                        Notifier Sanction
                      </button>
                      
                      {/* Feedback message par étudiant */}
                      {status && status.id === student.id && (
                        <div className={`text-xs mt-1 font-medium ${status.type === "success" ? "text-green-600" : "text-red-500"}`}>
                          {status.text}
                        </div>
                      )}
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