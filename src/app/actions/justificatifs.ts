"use server";

import { prisma } from "@/src/lib/db";
import { DocStatus, DocType } from "@prisma/client";

// 1. Récupérer les absences
export async function getAbsencesNonJustifiees(studentId: number) {
  try {
    const absences = await prisma.absence.findMany({
      where: {
        studentId: studentId,
        isJustified: false,
      },
      orderBy: { date: "desc" },
    });
    return { success: true, data: absences };
  } catch (error) {
    return { success: false, error: "Erreur lors du chargement des absences." };
  }
}

// 2. Soumettre le justificatif
export async function soumettreJustificatif(data: {
  studentId: number;
  absenceId: number;
  fileUrl: string;
  commentaire?: string;
  type: DocType;
  semestre: number;
}) {
  try {
    const nouveauJustificatif = await prisma.justificatif.create({
      data: {
        studentId: data.studentId,
        fileUrl: data.fileUrl,
        commentaire: data.commentaire,
        type: data.type,
        semestre: data.semestre,
        status: DocStatus.VALID,
      },
    });

    await prisma.absence.update({
      where: { id: data.absenceId },
      data: {
        isJustified: true,
        justificatifId: nouveauJustificatif.id,
      },
    });

    return { success: true };
  } catch (error) {
    console.error("Erreur:", error);
    return { success: false, error: "Erreur lors du dépôt" };
  }
}