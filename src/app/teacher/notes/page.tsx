// src/app/teacher/notes/page.tsx
import { auth } from "@/src/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/src/lib/db"; 
import NotesForm from "./NotesForm";

export default async function TeacherNotesPage() {
  const session = await auth();

  // 1. Sécurité d'accès : Seuls les enseignants connectés entrent
  if (!session?.user || session.user.role !== "TEACHER") {
    redirect("/login");
  }

  // Conversion en nombre (Prisma Int) ou String selon ton schéma
  const teacherId = parseInt(session.user.id, 10);

  // 2. Récupérer les modules de l'enseignant connecté
  const modulesEnseignes = await prisma.module.findMany({
    where: {
      teacherId: isNaN(teacherId) ? undefined : teacherId,
    },
    select: {
      id: true,
      name: true,
    },
    orderBy: {
      name: "asc",
    },
  });

  // 3. Récupérer toutes les classes (groupes) uniques des étudiants
  const etudiantsClasses = await prisma.user.findMany({
    where: {
      role: "STUDENT",
      classe: {
        not: null,
      },
    },
    select: {
      classe: true,
    },
    distinct: ["classe"],
  });

  // 4. Formater les données pour NotesForm
  const initialClasses = etudiantsClasses.map((student, index) => ({
    id: index + 1,
    name: student.classe as string,
  }));

  const initialModules = modulesEnseignes.map((mod) => ({
    id: mod.id,
    name: mod.name,
    classIds: [], 
  }));

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Saisie des Notes</h1>
        <p className="text-sm text-gray-500">
          Remplissez les notes de contrôle continu et de examen. Les moyennes se calculent automatiquement en temps réel.
        </p>
      </div>

      <NotesForm 
        initialClasses={initialClasses} 
        initialModules={initialModules} 
      />
    </div>
  );
}