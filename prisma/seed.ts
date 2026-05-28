/* cspell:disable */
import { PrismaClient, Role } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

// Fonction pour générer un nombre aléatoire entre min et max
function getRandomEffectif(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

async function main() {
  console.log("🚀 Début de la génération de la base de données globale EMSI...");

  // Le mot de passe réel à taper à la connexion sera : emsi_default_password_123
  const plainPassword = "emsi_default_password_123";
  const hashedPassword = await bcrypt.hash(plainPassword, 10); 

  // --- 🟢 AJOUT : CRÉATION DES COMPTES ADMINISTRATIFS & SUPERVISEURS ---
  console.log("\n🔑 Génération des comptes du personnel SISP-EMSI...");

  const personnels = [
    {
      email: "tazi.surv@emsi.ma",
      name: "M. Tazi (Superviseur)",
      role: Role.SURVEILLANT, // Ajuste la valeur exacte selon ton Enum @prisma/client
    },
    {
      email: "alami.admin@emsi.ma",
      name: "Administration EMSI",
      role: Role.ADMIN, // Si tu as un rôle ADMIN
    },
    {
      email: "benjelloun.prof@emsi.ma",
      name: "Pr. Benjelloun",
      role: Role.TEACHER, // ⚠️ Vérifie dans ton schéma Prisma si c'est Role.TEACHER ou Role.PROFESSOR
    }
  ];

  for (const staff of personnels) {
    await prisma.user.upsert({
      where: { email: staff.email },
      update: {
        password: hashedPassword,
        role: staff.role,
      },
      create: {
        email: staff.email,
        name: staff.name,
        password: hashedPassword,
        role: staff.role,
        telephone: "0522000000",
        adresse: "Siège EMSI, Casablanca",
      },
    });
    console.log(`   ⚙️  Compte configuré : ${staff.email} [${staff.role}]`);
  }


  // --- 1. DÉFINITION DE LA STRUCTURE RÉELLE DES CLASSES ---
  const cartographieEMSI = [
    // --- LES DEUX PREMIÈRES ANNÉES (Années Préparatoires Intégrées) ---
    {
      filiere: "PRE-INGE (1ÈRE ANNÉE)",
      classes: ["AP1-G1", "AP1-G2", "AP1-G3", "AP1-G4", "AP1-G5"]
    },
    {
      filiere: "PRE-INGE (2ÈME ANNÉE)",
      classes: ["AP2-G1", "AP2-G2", "AP2-G3", "AP2-G4"]
    },

    // --- LE CYCLE D'INGÉNIEUR ---
    {
      filiere: "INFORMATIQUE & RÉSEAUX (IIR)",
      classes: [
        "3IIR-G1", "3IIR-G2", "3IIR-G3", 
        "4IIR-G1", "4IIR-G2", "4IIR-G3", 
        "5IIR-AL", "5IIR-ROUT" 
      ]
    },
    {
      filiere: "INGÉNIERIE FINANCIÈRE & AUDIT (IFA)",
      classes: ["3IFA-G1", "4IFA-G1", "4IFA-G2", "5IFA"]
    },
    {
      filiere: "AUTOMATISME & ROBOTIQUE",
      classes: ["3AR-G1", "4AR-G1", "5AR"]
    },
    {
      filiere: "GÉNIE CIVIL",
      classes: ["3GC-G1", "4GC-G1", "4GC-G2", "5GC"]
    }
  ];

  // Banques de noms marocains
  const prenoms = ["Amine", "Youssef", "Sami", "Anas", "Laila", "Sara", "Mehdi", "Zineb", "Omar", "Hamza", "Walid", "Nadia", "Salma", "Othmane", "Saad", "Ghita", "Kamal", "Rania"];
  const noms = ["El Amrani", "Bennani", "Alami", "Tazi", "Idrissi", "Mansouri", "Chraibi", "Rami", "Alaoui", "Saber", "Benjelloun", "Naji", "Fassi", "Kabbaj"];

  // --- 2. PEUPLEMENT DES ÉTUDIANTS ---
  for (const item of cartographieEMSI) {
    console.log(`\n📁 Traitement de la filière : ${item.filiere}`);
    
    for (const classeNom of item.classes) {
      const effectifClasse = getRandomEffectif(30, 40);
      console.log(`   └─ 🏫 Classe : ${classeNom} -> Génération de ${effectifClasse} étudiants.`);
      
      const etudiantsData = [];

      for (let i = 1; i <= effectifClasse; i++) {
        const prenom = prenoms[Math.floor(Math.random() * prenoms.length)];
        const nom = noms[Math.floor(Math.random() * noms.length)];
        
        const suffixeClasse = classeNom.toLowerCase().replace("-", "");
        const email = `${prenom.toLowerCase()}.${nom.toLowerCase()}.${suffixeClasse}.${i}@emsi.ma`;

        etudiantsData.push({
          name: `${prenom} ${nom}`,
          email: email,
          password: hashedPassword, 
          classe: classeNom, 
          role: Role.STUDENT,
          telephone: `06${Math.floor(10000000 + Math.random() * 90000000)}`,
          adresse: "Casablanca, Maroc",
        });
      }

      await prisma.user.createMany({
        data: etudiantsData,
        skipDuplicates: true,
      });
    }
  }

  console.log("\n✨ Félicitations ! La base de données de l'EMSI est entièrement peuplée avec toutes les années, filières et rôles requis !");
}

main()
  .catch((e) => {
    console.error("❌ Erreur pendant le seeding :", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });