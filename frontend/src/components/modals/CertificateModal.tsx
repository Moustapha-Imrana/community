import React from 'react';
import { useApp } from '../../context/AppContext';
import { Award, Download, Printer, CheckCircle, ShieldCheck, X } from 'lucide-react';

export const CertificateModal: React.FC = () => {
  const { certificateModalData, setCertificateModalData, showToast } = useApp();

  if (!certificateModalData) return null;

  const handlePrint = () => {
    window.print();
    showToast('Fenêtre d\'impression lancée ! Enregistrez en PDF.');
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto animate-fade-in">
      <div className="max-w-2xl w-full bg-white rounded-3xl shadow-2xl border border-slate-200 p-6 sm:p-8 space-y-6 my-8">
        
        {/* Top actions */}
        <div className="flex items-center justify-between no-print">
          <div className="flex items-center gap-2 text-emerald-700 font-bold text-xs uppercase tracking-wider">
            <ShieldCheck className="w-4 h-4" />
            <span>Certificat d'Assiduité Numérique</span>
          </div>
          <button
            onClick={() => setCertificateModalData(null)}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-700"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* The Printable Certificate Design */}
        <div className="p-8 rounded-2xl border-4 border-double border-emerald-700/80 bg-gradient-to-b from-emerald-50/20 via-white to-amber-50/20 text-center space-y-6 relative overflow-hidden shadow-sm">
          
          {/* Watermark Emblem */}
          <div className="absolute inset-0 flex items-center justify-center opacity-4 pointer-events-none">
            <Award className="w-96 h-96 text-emerald-900" />
          </div>

          <div className="space-y-1">
            <div className="text-[11px] uppercase font-bold tracking-widest text-slate-500">
              RÉPUBLIQUE DU NIGER
            </div>
            <div className="text-sm font-extrabold text-emerald-800 tracking-tight">
              LA CELLULE — COMMUNAUTÉ DES INFORMATICIENS DU NIGER
            </div>
            <div className="text-[10px] text-amber-700 font-semibold italic">
              « Apprendre. Partager. Innover. »
            </div>
          </div>

          <div className="py-2 border-y border-emerald-200 max-w-md mx-auto">
            <h1 className="text-lg sm:text-xl font-black text-slate-900 tracking-wider uppercase">
              Attestation de Participation Technique
            </h1>
          </div>

          <div className="space-y-2 text-xs sm:text-sm text-slate-700">
            <p className="text-slate-500">Le Comité de Coordination certifie que :</p>
            <div className="text-xl sm:text-2xl font-black text-slate-900 font-serif underline decoration-emerald-600 decoration-2 underline-offset-4">
              {certificateModalData.attendeeName}
            </div>
            <p className="text-slate-600 pt-1 leading-relaxed">
              a participé avec assiduité et succès à l'atelier pratique en présentiel :
            </p>
            <div className="font-bold text-emerald-900 text-sm sm:text-base max-w-lg mx-auto">
              « {certificateModalData.eventTitle} »
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 pt-4 text-left text-xs border-t border-slate-200">
            <div>
              <span className="text-[10px] text-slate-400 uppercase font-bold block">Lieu & Date</span>
              <span className="font-medium text-slate-800">
                Campus Numérique Francophone (UAM Niamey) • {certificateModalData.date}
              </span>
            </div>
            <div className="text-right">
              <span className="text-[10px] text-slate-400 uppercase font-bold block">Billet & N° Registre</span>
              <span className="font-mono font-bold text-emerald-800">
                {certificateModalData.ticketCode}
              </span>
            </div>
          </div>

          {/* Signatures */}
          <div className="pt-4 flex items-end justify-between text-xs border-t border-slate-100">
            <div className="text-left space-y-1">
              <span className="text-[10px] text-slate-400 uppercase block font-bold">Le Pôle Formation</span>
              <div className="font-serif italic text-emerald-800 font-bold">Aïchatou Seydou</div>
              <div className="text-[10px] text-slate-500">Coordinatrice Mentorat</div>
            </div>

            {/* Simulated Stamp */}
            <div className="w-16 h-16 rounded-full border-2 border-dashed border-emerald-700 flex flex-col items-center justify-center text-[8px] font-bold text-emerald-800 rotate-[-12deg] bg-emerald-50/50">
              <span>LA CELLULE</span>
              <span>★ NIGER ★</span>
              <span className="text-[7px]">VALIDÉ</span>
            </div>

            <div className="text-right space-y-1">
              <span className="text-[10px] text-slate-400 uppercase block font-bold">Pour le Bureau</span>
              <div className="font-serif italic text-emerald-800 font-bold">Moussa Abdoulaye</div>
              <div className="text-[10px] text-slate-500">Co-fondateur Provisoire</div>
            </div>
          </div>

        </div>

        {/* Buttons */}
        <div className="flex items-center justify-between pt-2 no-print">
          <span className="text-xs text-slate-500">
            Attestation vérifiable avec le code <strong>{certificateModalData.ticketCode}</strong>
          </span>

          <div className="flex gap-2">
            <button
              onClick={() => setCertificateModalData(null)}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
            >
              Fermer
            </button>
            <button
              onClick={handlePrint}
              className="px-5 py-2.5 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white flex items-center gap-2 shadow-xs"
            >
              <Printer className="w-4 h-4" />
              <span>Imprimer / Télécharger en PDF</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
