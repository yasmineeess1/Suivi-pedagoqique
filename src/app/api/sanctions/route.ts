import { NextResponse } from "next/server";
import { prisma } from "@/src/lib/prisma";

export async function POST(request: Request) {
  try {
    const { email, type, motif } = await request.json();

    // 1. Trouver l'étudiant
    const student = await prisma.user.findUnique({
      where: { email }
    });

    if (!student) {
      console.log("Étudiant introuvable pour l'email :", email);
      return NextResponse.json({ error: "Étudiant introuvable" }, { status: 404 });
    }

    console.log("Tentative de création de sanction pour l'étudiant ID :", student.id);

    // 2. Créer la sanction
    const newSanction = await prisma.sanction.create({
      data: {
        niveau: type || "AVERTISSEMENT",
        raison: motif || "Absences",
        description: motif || "Seuil critique d'absences dépassé (8 absences).",
        type: "ABSENCE",
        studentId: Number(student.id),
      },
    });

    console.log("Sanction créée avec succès :", newSanction);
    return NextResponse.json({ success: true });

  }catch (error: unknown) {
  if (error instanceof Error) {
    console.error("ERREUR DÉTAILLÉE LORS DE LA CRÉATION DE LA SANCTION :", error.message);
    return NextResponse.json({ 
      error: "Erreur serveur", 
      details: error.message 
    }, { status: 500 });
  }
}
}