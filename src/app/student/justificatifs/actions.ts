"use server";

import { prisma } from "@/src/lib/prisma";
import { auth } from "@/src/auth";
import { revalidatePath } from "next/cache";
import { DocStatus, DocType } from "@prisma/client";

// Action pour récupérer les absences non justifiées
export async function getAbsencesNonJustifiees() {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Non autorisé");

  return await prisma.absence.findMany({
    where: {
      studentId: parseInt(session.user.id),
      isJustified: false,
    },
    orderBy: { date: "desc" },
  });
}

// Action de soumission liée
export async function createJustificatif({
  type,
  semestre,
  commentaire,
  fileUrl,
  absenceId,
}: {
  type: DocType;
  semestre: number;
  commentaire?: string;
  fileUrl: string;
  absenceId: number;
}) {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Non autorisé");

  // 1. Créer le justificatif
  const nouveauJustificatif = await prisma.justificatif.create({
    data: {
      studentId: parseInt(session.user.id),
      type,
      semestre,
      commentaire,
      fileUrl,
      status: DocStatus.EN_ATTENTE,
    },
  });

  // 2. Mettre à jour l'absence
  await prisma.absence.update({
    where: { id: absenceId },
    data: {
      isJustified: true,
      justificatifId: nouveauJustificatif.id,
    },
  });

  revalidatePath("/student/justificatifs");
}