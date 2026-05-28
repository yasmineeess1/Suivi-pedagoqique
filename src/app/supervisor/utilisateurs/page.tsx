"use client";

import { Users, UserCheck, ShieldAlert } from "lucide-react";

export default function UsersManagementPage() {
  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Gestion des Utilisateurs</h1>
          <p className="text-sm text-gray-500 mt-1">Gérez les comptes des surveillants, enseignants et rôles de la plateforme.</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 text-center text-gray-500 py-12">
        <Users className="mx-auto text-gray-300 mb-3" size={48} />
        <p className="font-medium">La liste des utilisateurs de l administration s affichera ici.</p>
      </div>
    </div>
  );
}