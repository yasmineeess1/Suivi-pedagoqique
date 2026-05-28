/* cspell:disable */
"use server";

import { prisma } from "@/src/lib/db";
import { Role } from "@prisma/client";
import { revalidatePath } from "next/cache";

// 1. Jib la liste des étudiants filtrée par le groupe sélectionné par le prof
export async function getEtudiantsPourAppel(classeNom: string) {
  try {
    if (!classeNom) return { success: false, data: [] };

    const students = await prisma.user.findMany({
      where: {
        role: Role.STUDENT,
        classe: classeNom,
      },
      select: {
        id: true,
        name: true,
        email: true,
      },
      orderBy: { name: "asc" },
    });

    return { success: true, data: students };
  } catch (error) {
    console.error("Erreur chargement appel:", error);
    return { success: false, data: [], error: "Erreur serveur." };
  }
}

// 2. Enregistrer l'appel de masse (Bulk insert des absences)
export async function validerFeuilleAppel(data: {
  classeNom: string;
  moduleNom: string;
  absentIds: number[]; 
}) {
  try {
    const { classeNom, moduleNom, absentIds } = data;

    if (!classeNom || !moduleNom) {
      return { success: false, error: "Critères manquants (Classe ou Module)." };
    }

    if (absentIds.length === 0) {
      return { success: true, message: "Appel validé. Aucun absent aujourd'hui !" };
    }

    const structuresAbsences = absentIds.map((id) => ({
      studentId: id,
      module: moduleNom,
      creneau: "Séance du Cours",
      date: new Date(),
      isJustified: false,
      semestre: 1,
    }));

    await prisma.absence.createMany({
      data: structuresAbsences,
    });

    revalidatePath("/supervisor/students");
    return { success: true, message: "L'appel a bien été enregistré et synchronisé." };
  } catch (error) {
    console.error("Erreur enregistrement appel:", error);
    return { success: false, error: "Échec de la validation de l'appel." };
  }
}

// 3. Récupérer l'historique des absences de façon dynamique pour la fiche étudiant
export async function getDetailsAbsencesEtudiant(studentId: number) {
  try {
    const absences = await prisma.absence.findMany({
      where: {
        studentId: studentId,
      },
      include: {
        justificatif: {
          select: {
            status: true,
            commentaire: true,
          }
        }
      },
      orderBy: {
        date: "desc",
      },
    });

    return { success: true, data: absences };
  } catch (error) {
    console.error("Erreur récup absences:", error);
    return { success: false, error: "Impossible de charger les détails des absences." };
  }
}

// 4. Enregistrer ou mettre à jour la feuille de notes (Gestion propre via Upsert)
export async function validerFeuilleNotes(data: {
  moduleId: number;
  notes: { studentId: number; valeur: number; type: string }[];
}) {
  try {
    const { moduleId, notes } = data;

    if (!moduleId || !notes || notes.length === 0) {
      return { success: false, error: "Données de notes incomplètes." };
    }

    // Sécurisation via transaction atomique
    await prisma.$transaction(
      notes.map((n) =>
        prisma.note.upsert({
          where: {
            // Utilisation directe du nom d'index composé généré par Prisma
            studentId_moduleId_type: {
              studentId: n.studentId,
              moduleId: moduleId,
              type: n.type,
            },
          },
          update: {
            valeur: n.valeur,
          },
          create: {
            valeur: n.valeur,
            type: n.type,
            studentId: n.studentId,
            moduleId: moduleId,
          },
        })
      )
    );

    revalidatePath("/teacher/notes");
    return { success: true, message: "Notes publiées et enregistrées avec succès !" };
  } catch (error) {
    console.error("Erreur enregistrement notes:", error);
    return { success: false, error: "Échec de l'enregistrement des notes." };
  }
}