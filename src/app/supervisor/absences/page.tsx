/* cspell:disable */
import SanctionManagement from "./SanctionManagement";

export default function AbsencesSanctionsPage() {
  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Suivi des Absences</h1>
        <p className="text-sm text-gray-500">Espace d administration des absences et avertissements.</p>
      </div>
      
      {/* Rendu du sous-composant qu'on vient de remplir */}
      <SanctionManagement />
    </div>
  );
}