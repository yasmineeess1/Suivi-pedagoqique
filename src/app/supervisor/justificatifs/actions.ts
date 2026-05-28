"use server";

import { prisma } from "@/src/lib/prisma";
import { revalidatePath } from "next/cache";
import { DocStatus } from "@prisma/client";

export async function getJustificatifsEnAttente() {
  return await prisma.justificatif.findMany({
    where: { status: "EN_ATTENTE" },
    include: {
      student: { select: { name: true } },
      absences: { 
        select: { 
          module: true, 
          date: true 
        } 
      }
    },
    orderBy: { createdAt: "desc" }
  });
}

export async function validerJustificatif(id: number) {
  const session = await auth();
  
  // Vérification stricte du rôle
  if (session?.user?.role !== "SURVEILLANT" && session?.user?.role !== "ADMIN") {
    throw new Error("Action non autorisée");
  }

  try {
    await prisma.justificatif.update({
      where: { id },
      data: { status: DocStatus.VALID },
    });
    revalidatePath("/supervisor/justificatifs");
  } catch (error) {
    throw new Error("Impossible de valider le justificatif.");
  }
}