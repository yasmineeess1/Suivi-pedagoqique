"use client";

import { useState, useEffect } from "react";
import { UploadButton } from "@uploadthing/react";
import { OurFileRouter } from "@/src/lib/uploadthing";
import { createJustificatif, getAbsencesNonJustifiees } from "./actions";
import { DocType } from "@prisma/client";
import { FileCheck, AlertCircle, Loader2 } from "lucide-react";

export default function SubmitForm() {
  const [absences, setAbsences] = useState<any[]>([]);
  const [selectedAbsenceId, setSelectedAbsenceId] = useState<string>("");
  const [type, setType] = useState<DocType>("MOTIF_SIMPLE");
  const [semestre, setSemestre] = useState<number>(1);
  const [commentaire, setCommentaire] = useState("");
  const [fileUrl, setFileUrl] = useState("");
  const [fileName, setFileName] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  // Chargement des absences au montage du composant
  useEffect(() => {
    const fetchAbsences = async () => {
      try {
        const data = await getAbsencesNonJustifiees();
        setAbsences(data);
      } catch (err) {
        console.error("Erreur lors du chargement des absences", err);
      }
    };
    fetchAbsences();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fileUrl) {
      setError("Veuillez d'abord uploader un justificatif.");
      return;
    }
    if (!selectedAbsenceId) {
      setError("Veuillez sélectionner l'absence à justifier.");
      return;
    }

    setIsSubmitting(true);
    setError("");

    try {
      await createJustificatif({
        type,
        semestre,
        commentaire,
        fileUrl,
        absenceId: parseInt(selectedAbsenceId),
      });

      // Reset du formulaire
      setFileUrl("");
      setFileName("");
      setCommentaire("");
      setSelectedAbsenceId("");
      alert("Justificatif soumis avec succès !");
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Une erreur est survenue.";
      setError(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 space-y-4">
      <h2 className="text-lg font-semibold text-gray-800 mb-2">Déposer un nouveau justificatif</h2>

      {error && (
        <div className="p-3 bg-red-50 text-red-600 rounded-lg text-sm flex items-center gap-2">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {/* Select des absences */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Absence concernée</label>
        <select
          value={selectedAbsenceId}
          onChange={(e) => setSelectedAbsenceId(e.target.value)}
          className="w-full p-2 border border-gray-200 rounded-lg text-sm"
          required
        >
          <option value="">Sélectionnez une absence...</option>
          {absences.map((abs) => (
            <option key={abs.id} value={abs.id}>
              {abs.module} - {new Date(abs.date).toLocaleDateString()}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Type de document</label>
          <select 
            value={type} 
            onChange={(e) => setType(e.target.value as DocType)}
            className="w-full p-2 border border-gray-200 rounded-lg text-sm"
          >
            <option value="MOTIF_SIMPLE">Motif Simple</option>
            <option value="CERTIFICAT_MEDICAL">Certificat Médical</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Semestre</label>
          <select 
            value={semestre} 
            onChange={(e) => setSemestre(Number(e.target.value))}
            className="w-full p-2 border border-gray-200 rounded-lg text-sm"
          >
            <option value={1}>Semestre 1</option>
            <option value={2}>Semestre 2</option>
          </select>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Commentaire</label>
        <textarea
          value={commentaire}
          onChange={(e) => setCommentaire(e.target.value)}
          className="w-full p-2 border border-gray-200 rounded-lg text-sm h-20 resize-none"
        />
      </div>

      {/* Zone Upload */}
      <div className="border-2 border-dashed border-gray-200 rounded-xl p-4 flex flex-col items-center justify-center bg-gray-50">
        {!fileUrl ? (
          <UploadButton<OurFileRouter, "justificatifUploader">
            endpoint="justificatifUploader"
            onClientUploadComplete={(res) => {
              if (res?.[0]) {
                setFileUrl(res[0].url);
                setFileName(res[0].name);
              }
            }}
          />
        ) : (
          <div className="flex items-center gap-2 text-green-600 text-sm">
            <FileCheck size={18} />
            <span>{fileName}</span>
            <button type="button" onClick={() => setFileUrl("")} className="underline text-red-500 ml-2">Changer</button>
          </div>
        )}
      </div>

      <button
        type="submit"
        disabled={isSubmitting || !fileUrl || !selectedAbsenceId}
        className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-2 disabled:bg-gray-300"
      >
        {isSubmitting ? <><Loader2 className="animate-spin" size={18} /> Envoi...</> : "Soumettre le justificatif"}
      </button>
    </form>
  );
}