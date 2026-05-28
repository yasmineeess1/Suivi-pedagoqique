"use client";

import { useState, useTransition } from "react";
import { FileText, Clock, CheckCircle2, AlertCircle, Send } from "lucide-react";

export default function StudentRelevePage() {
  const [isPending, startTransition] = useTransition();
  const [semestre, setSemestre] = useState("S1");
  const [message, setMessage] = useState("");

  // Simulation locale d'historique (À connecter avec une Server Action Prisma)
  const [demandes, setDemandes] = useState([
    { id: "1", semestre: "S1", status: "PRET", createdAt: "2026-05-10" }
  ]);

  function handleSubmitting(e: React.FormEvent) {
    e.preventDefault();
    setMessage("");

    startTransition(async () => {
      // Code de traitement ou appel de Server Action ici
      await new Promise((resolve) => setTimeout(resolve, 800));
      
      setDemandes([
        { id: Date.now().toString(), semestre, status: "EN_ATTENTE", createdAt: new Date().toISOString().split('T')[0] },
        ...demandes
      ]);
      setMessage("Votre demande de relevé a bien été transmise à l'administration !");
    });
  }

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-3">
        <div className="p-2 bg-indigo-50 rounded-lg text-indigo-600">
          <FileText size={24} />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Demande de Relevé de Notes</h1>
          <p className="text-sm text-gray-500 mt-1">Sélectionnez le semestre pour demander votre document officiel.</p>
        </div>
      </div>

      {message && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm p-4 rounded-xl flex items-center gap-2">
          <CheckCircle2 size={18} className="text-emerald-600" />
          <span className="font-medium">{message}</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Formulaire de demande */}
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm md:col-span-1 h-fit">
          <h2 className="text-sm font-bold text-gray-800 uppercase tracking-wider mb-4">Nouvelle Demande</h2>
          <form onSubmit={handleSubmitting} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-gray-400 uppercase mb-2">Choisir le Semestre</label>
              <select
                value={semestre}
                onChange={(e) => setSemestre(e.target.value)}
                className="w-full bg-slate-50 border border-gray-200 rounded-xl px-3 py-2.5 text-sm font-medium text-gray-700 outline-none focus:ring-2 focus:ring-indigo-500 transition"
              >
                <option value="S1">Semestre 1 (S1)</option>
                <option value="S2">Semestre 2 (S2)</option>
              </select>
            </div>
            <button
              type="submit"
              disabled={isPending}
              className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold rounded-xl flex items-center justify-center gap-2 transition disabled:opacity-50"
            >
              <Send size={14} />
              {isPending ? "Envoi..." : "Envoyer la demande"}
            </button>
          </form>
        </div>

        {/* Historique des demandes de relevé */}
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm md:col-span-2">
          <h2 className="text-sm font-bold text-gray-800 uppercase tracking-wider mb-4">Suivi de mes documents</h2>
          
          <div className="divide-y divide-gray-50">
            {demandes.map((item) => (
              <div key={item.id} className="py-3 flex justify-between items-center first:pt-0 last:pb-0">
                <div>
                  <span className="block font-bold text-gray-900">Relevé de Notes — {item.semestre}</span>
                  <span className="text-xs text-gray-400 font-medium">Demandé le : {item.createdAt}</span>
                </div>
                <div>
                  {item.status === "EN_ATTENTE" && (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold bg-amber-50 text-amber-700 px-2.5 py-1 rounded-full border border-amber-100">
                      <Clock size={12} /> En traitement
                    </span>
                  )}
                  {item.status === "PRET" && (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold bg-emerald-50 text-emerald-700 px-2.5 py-1 rounded-full border border-emerald-100">
                      <CheckCircle2 size={12} /> Prêt au guichet
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}