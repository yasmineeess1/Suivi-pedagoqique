"use client";

import { useState, useEffect, useCallback } from "react"; // 1. Ajoute useCallback
import { getJustificatifsEnAttente, validerJustificatif } from "./actions";

// 2. Interface mise à jour pour correspondre à ton schéma (absences au pluriel)
interface JustificatifItem {
  id: number;
  student: {
    name: string;
  };
  absences: {
    module: string;
    date: Date;
  }[];
}

export default function PageValidation() {
  const [data, setData] = useState<JustificatifItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // 3. Définis loadData avec useCallback pour pouvoir l'appeler partout
  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const result = await getJustificatifsEnAttente();
      setData(result);
    } catch (e) {
      setError("Impossible de charger les justificatifs.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]); // Utilise loadData ici

  const handleValider = async (id: number) => {
    try {
      await validerJustificatif(id);
      loadData(); // Maintenant loadData est accessible ici !
    } catch (e) {
      alert("Erreur lors de la validation.");
    }
  };

  if (loading) return <div className="p-6 text-gray-500">Chargement...</div>;
  if (error) return <div className="p-6 text-red-600">{error}</div>;

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold">Validation des Justificatifs</h1>
      
      {data.length === 0 ? (
        <p className="mt-4 text-gray-600">Aucun justificatif en attente.</p>
      ) : (
        <table className="w-full mt-4 border-collapse">
          <thead>
            <tr className="text-left border-b">
              <th className="p-2">Étudiant</th>
              <th className="p-2">Détails</th>
              <th className="p-2">Action</th>
            </tr>
          </thead>
          <tbody>
            {data.map((item) => (
              <tr key={item.id} className="border-b">
                <td className="p-2">{item.student.name}</td>
                <td className="p-2">
                  {/* 4. Mapping du tableau d'absences */}
                  {item.absences.map((abs, i) => (
                    <div key={i}>
                      {abs.module} - {new Date(abs.date).toLocaleDateString()}
                    </div>
                  ))}
                </td>
                <td className="p-2">
                  <button 
                    onClick={() => handleValider(item.id)}
                    className="bg-green-600 text-white px-3 py-1 rounded hover:bg-green-700 transition"
                  >
                    Valider
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}