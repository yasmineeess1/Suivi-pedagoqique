import { NextResponse } from "next/server";
import { prisma } from "@/src/lib/db";
import { DocStatus } from "@prisma/client";

export async function POST(request: Request) {
  try {
    const { studentId, fileUrl, commentaire, absenceId } = await request.json();

  const nouveauJustificatif = await prisma.justificatif.create({
  data: {
    studentId,
    fileUrl,
    commentaire,
    type: "MOTIF_SIMPLE", // Remplace par la valeur exacte de ton enum DocType
    semestre: 1,          // Ajoute bien le semestre
    status: DocStatus.VALID, // Utilise la valeur suggérée par l'autocomplétion
  },
});

    // 2. Lier l'absence au justificatif et marquer comme justifiée
    await prisma.absence.update({
      where: { id: absenceId },
      data: {
        isJustified: true,
        justificatifId: nouveauJustificatif.id,
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: "Erreur lors du dépôt" }, { status: 500 });
  }
}