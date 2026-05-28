/* cspell:disable */
import { auth } from "@/src/auth";
import { redirect } from "next/navigation";
import TeacherAppelForm from "./TeacherAppelForm";

export const dynamic = "force-dynamic";

export default async function TeacherAbsencesPage() {
  const session = await auth();

  // 1. Sécurité d'accès
  if (!session?.user) {
    redirect("/login");
  }

  // 2. Vérification stricte des rôles autorisés à faire l'appel
  if (session.user.role !== "TEACHER" && session.user.role !== "SURVEILLANT") {
    redirect("/dashboard");
  }

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-800">Suivi des Présences</h1>
        <p className="text-xs text-slate-400 mt-1">
          Sélectionnez vos critères de cours pour charger le trombinoscope et valider l appel en temps réel.
        </p>
      </div>

      {/* Insertion du Trombinoscope Interactif */}
      <TeacherAppelForm teacherName={session.user.name || "Enseignant"} />
    </div>
  );
}