/* cspell:disable */
"use server";

import { prisma } from "@/src/lib/db";
import { Role } from "@prisma/client";

// Interface stricte pour le composant Frontend
export interface FiliereStructure {
  nom: string; 
  classes: {
    nom: string; 
    effectif: number; 
  }[];
}

export async function getCartographieClasses() {
  try {
    const students = await prisma.user.findMany({
      where: { role: Role.STUDENT },
      select: { 
        classe: true 
      },
    });

    const cartographie: { [key: string]: { [key: string]: number } } = {};

    students.forEach((student) => {
      const classeNom = student.classe || "Non assignée";
      let filiere = "AUTRES";
      
      if (classeNom.startsWith("AP1")) {
        filiere = "1ÈRE ANNÉE PRÉPARATOIRE INTÉGRÉE";
      } else if (classeNom.startsWith("AP2")) {
        filiere = "2ÈME ANNÉE PRÉPARATOIRE INTÉGRÉE";
      } else if (classeNom.includes("IIR")) {
        filiere = "CYCLE INGÉNIEUR - INFORMATIQUE & RÉSEAUX (IIR)";
      } else if (classeNom.includes("IFA")) {
        filiere = "CYCLE INGÉNIEUR - FINANCE & AUDIT (IFA)";
      } else if (classeNom.includes("AR")) {
        filiere = "CYCLE INGÉNIEUR - AUTOMATISME & ROBOTIQUE";
      } else if (classeNom.includes("GC")) {
        filiere = "CYCLE INGÉNIEUR - GÉNIE CIVIL";
      }

      if (!cartographie[filiere]) {
        cartographie[filiere] = {};
      }

      if (!cartographie[filiere][classeNom]) {
        cartographie[filiere][classeNom] = 0;
      }

      cartographie[filiere][classeNom]++;
    });

    const resultat: FiliereStructure[] = Object.keys(cartographie).map((filiereNom) => ({
      nom: filiereNom,
      classes: Object.keys(cartographie[filiereNom]).map((classeNom) => ({
        nom: classeNom,
        effectif: cartographie[filiereNom][classeNom],
      })),
    }));

    const ordreFiliere = [
      "1ÈRE ANNÉE PRÉPARATOIRE INTÉGRÉE",
      "2ÈME ANNÉE PRÉPARATOIRE INTÉGRÉE",
      "CYCLE INGÉNIEUR - INFORMATIQUE & RÉSEAUX (IIR)",
      "CYCLE INGÉNIEUR - FINANCE & AUDIT (IFA)",
      "CYCLE INGÉNIEUR - AUTOMATISME & ROBOTIQUE",
      "CYCLE INGÉNIEUR - GÉNIE CIVIL",
      "AUTRES" 
    ];

    resultat.sort((a, b) => {
      const indexA = ordreFiliere.indexOf(a.nom);
      const indexB = ordreFiliere.indexOf(b.nom);
      return (indexA === -1 ? 99 : indexA) - (indexB === -1 ? 99 : indexB);
    });

    return { success: true, data: resultat };
  } catch (error) {
    console.error("Erreur cartographie:", error);
    return { success: false, data: [], error: "Impossible de générer la cartographie." };
  }
}

export async function getEtudiantsParClasseDetails(classeNom: string) {
  try {
    const etudiants = await prisma.user.findMany({
      where: {
        role: Role.STUDENT,
        classe: classeNom 
      },
      include: {
        _count: {
          select: { absences: true, notes: true }
        }
      },
      orderBy: { name: "asc" },
    });
    
    return { success: true, data: etudiants };
  } catch (error) {
    console.error("Erreur récupération étudiants:", error);
    return { success: false, data: [], error: "Erreur lors de la récupération." };
  }
}

export async function getStudentFicheDetails(studentId: string) {
  try {
    const idAsNumber = parseInt(studentId, 10);
    if (isNaN(idAsNumber)) {
      return { success: false, error: "L'identifiant de l'étudiant est invalide." };
    }

    const student = await prisma.user.findUnique({
      where: { 
        id: idAsNumber, 
        role: Role.STUDENT 
      },
      include: {
        absences: true, 
        notes: true,    
      },
    });

    if (!student) {
      return { success: false, error: "Étudiant introuvable dans la base de données." };
    }

    return { success: true, data: student };
  } catch (error) {
    console.error("Erreur lors de la récupération de la fiche de suivi:", error);
    return { success: false, error: "Impossible de récupérer les données de suivi." };
  }
}

// ⚡ OPTIMISÉ, SÉCURISÉ & RECONNU PAR TYPESCRIPT
export async function getEtudiantsAvertis() {
  try {
    const etudiants = await prisma.user.findMany({
      where: { 
        role: Role.STUDENT,
        absences: {
          some: {} // Filtre de base pour cibler uniquement ceux ayant des absences
        }
      },
      include: {
        _count: {
          select: { absences: true } // Récupère uniquement le total numérique (très léger)
        }
      }
    });

    // TypeScript sait maintenant à 100% que student._count.absences est valide
    const dataAverti = etudiants
      .filter((student) => student._count.absences >= 8)
      .map((student) => ({
        id: student.id,
        name: student.name,
        email: student.email,
        classeNom: student.classe || "Non assignée",
        totalAbsences: student._count.absences, 
      }));

    return { success: true, data: dataAverti };
  } catch (error) {
    console.error("Erreur getEtudiantsAvertis:", error);
    return { success: false, data: [], error: "Impossible de charger les alertes." };
  }
}

// 🟢 CORRIGÉ : Nom exact pour correspondre aux composants frontend
export async function envoyerSanctionEtudiant(studentId: number, typeSanction: string, message: string) {
  try {
    console.log(`Notification envoyée à ${studentId} : [${typeSanction}] ${message}`);

    // AJOUTE CETTE PARTIE : Enregistrement réel en base de données
    await prisma.sanction.create({
      data: {
        niveau: typeSanction,
        raison: typeSanction, // Utilise le type comme raison par défaut
        description: message,
        type: "ABSENCE",
        studentId: studentId,
      },
    });

    return { success: true };
  } catch (error) {
    console.error("Erreur action envoyerSanction:", error);
    return { success: false, error: "Échec de l'envoi." };
  }
  
}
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