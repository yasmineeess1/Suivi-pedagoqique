"use server";

import { prisma } from "@/src/lib/db";
import { Role } from "@prisma/client"; // 👈 Importation de l'enum Role
import { revalidatePath } from "next/cache";

// Type explicite pour le retour pour sécuriser le frontend
export interface GetEtudiantsResponse {
  success: boolean;
  data: {
    id: number;
    name: string;
    email: string;
    image: string | null;
  }[];
  error?: string; // 👈 Hada li ghadi y-7iyed le warning rouge f image_ccc725.png
}

// 1. Jib les étudiants d'une classe spécifique
export async function getEtudiantsParClasse(classeNom: string): Promise<GetEtudiantsResponse> {
  try {
    const etudiants = await prisma.user.findMany({
      where: {
        role: Role.STUDENT, // 👈 Utilisation de l'enum natif
        classe: classeNom,
      },
      select: {
        id: true,
        name: true,
        email: true,
        image: true,
      },
      orderBy: { name: "asc" },
    });
    return { success: true, data: etudiants };
  } catch (error) {
    console.error("Erreur getEtudiantsParClasse:", error);
    return { success: false, data: [], error: "Impossible de charger les étudiants." };
  }
}

// 2. Enregistrer l'appel f la base de données
export async function enregistrerAppelAction({
  listeIdsAbsents,
  module,
}: {
  listeIdsAbsents: number[];
  classe: string;
  module: string;
}) {
  try {
    if (listeIdsAbsents.length === 0) {
      return { success: true, message: "Tout le monde est présent !" };
    }

    // ✨ CORRECTION : Le champ 'classe' n'existe pas dans ton model Absence dans schema.prisma
    const absencesData = listeIdsAbsents.map((id) => ({
      studentId: id,
      module: module,
      isJustified: false,
      semestre: 1, 
    }));

    // Insertion groupée dans PostgreSQL
    await prisma.absence.createMany({
      data: absencesData,
    });

    revalidatePath("/supervisor/dashboard");
    revalidatePath("/student/dashboard");

    return { success: true };
  } catch (error) {
    console.error("Erreur insertion absences f PostgreSQL:", error);
    return { success: false, error: "Impossible d'enregistrer l'appel en base de données." };
  }
}