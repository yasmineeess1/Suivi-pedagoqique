"use client";

import { useState } from "react";
import { FileText, Check, AlertCircle, User, ArrowUpRight } from "lucide-react";

export default function SupervisorReleveManagement() {
  // Liste fictive des demandes reçues par les étudiants de l'EMSI
  const [demandes, setDemandes] = useState([
    { id: "101", studentName: "Yasmine", email: "yasmine@emsi.ma", semestre: "S1", status: "EN_ATTENTE", date: "Aujourd'hui" },
    { id: "102", studentName: "Hafsa", email: "hafsa@emsi.ma", semestre: "S2", status: "EN_ATTENTE", date: "Hier" }
  ]);

  function changeStatus(id: string, newStatus: string) {
    setDemandes(demandes.map(d => d.id === id ? { ...d, status: newStatus } : d));
  }

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Demandes de Relevés reçues</h1>
          <p className="text-sm text-gray-500 mt-1">Validez et préparez les relevés de notes officiels demandés par les étudiants.</p>
        </div>
        <div className="bg-indigo-50 text-indigo-700 font-bold px-3 py-1.5 rounded-xl text-xs border border-indigo-100">
          {demandes.filter(d => d.status === "EN_ATTENTE").length} En attente
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-gray-100 text-xs text-gray-400 font-bold uppercase">
              <th className="p-4 pl-6">Étudiant</th>
              <th className="p-4">Semestre</th>
              <th className="p-4">Date Réception</th>
              <th className="p-4 text-right pr-6">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50 text-sm text-gray-600">
            {demandes.map((demande) => (
              <tr key={demande.id} className="hover:bg-slate-50/50 transition">
                <td className="p-4 pl-6 flex items-center gap-3">
                  <div className="w-9 h-9 bg-slate-100 rounded-xl flex items-center justify-center text-slate-600 font-bold uppercase">
                    {demande.studentName.substring(0,2)}
                  </div>
                  <div>
                    <span className="block font-bold text-gray-900">{demande.studentName}</span>
                    <span className="text-xs text-gray-400">{demande.email}</span>
                  </div>
                </td>
                <td className="p-4 font-semibold text-gray-700">{demande.semestre}</td>
                <td className="p-4 text-xs text-gray-400 font-medium">{demande.date}</td>
                <td className="p-4 text-right pr-6">
                  {demande.status === "EN_ATTENTE" ? (
                    <button
                      onClick={() => changeStatus(demande.id, "PRET")}
                      className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition inline-flex items-center gap-1.5"
                    >
                      <Check size={14} /> Mark comme Prêt
                    </button>
                  ) : (
                    <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 border border-emerald-100 px-2.5 py-1 rounded-full">
                      Prêt pour retrait
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}