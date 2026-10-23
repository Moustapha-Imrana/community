import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { CommunityEvent } from '../../types';
import {
  X,
  CheckCircle,
  Calendar,
  Clock,
  MapPin,
  QrCode,
  Download,
  Share2,
  Sparkles,
  Ticket
} from 'lucide-react';

interface EventRegisterModalProps {
  isOpen: boolean;
  onClose: () => void;
  event: CommunityEvent | null;
}

export const EventRegisterModal: React.FC<EventRegisterModalProps> = ({
  isOpen,
  onClose,
  event
}) => {
  const { registerForEvent, showToast, setCertificateModalData } = useApp();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    city: 'Niamey',
    experience: 'Étudiant / Débutant'
  });

  const [registeredTicket, setRegisteredTicket] = useState<{
    code: string;
    name: string;
    date: string;
  } | null>(null);

  if (!isOpen || !event) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.email.trim()) {
      showToast('Veuillez renseigner votre nom et votre adresse email.');
      return;
    }

    const res = registerForEvent(event.id, {
      name: formData.name,
      email: formData.email,
      phone: formData.phone
    });

    if (res.success) {
      setRegisteredTicket({
        code: res.ticketCode || `CEL-${Math.floor(1000 + Math.random() * 9000)}`,
        name: formData.name,
        date: new Date().toLocaleDateString('fr-FR')
      });
      showToast('🎉 Inscription confirmée ! Votre e-billet est prêt.');
    }
  };

  const handleDownloadTicket = () => {
    if (!registeredTicket) return;
    setCertificateModalData({
      eventTitle: event.title,
      attendeeName: registeredTicket.name,
      date: new Date(event.date).toLocaleDateString('fr-FR', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      }),
      ticketCode: registeredTicket.code
    });
  };

  const handleClose = () => {
    setRegisteredTicket(null);
    setFormData({
      name: '',
      email: '',
      phone: '',
      city: 'Niamey',
      experience: 'Étudiant / Débutant'
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden animate-fade-in my-8">
        
        {/* Header */}
        <div className="px-6 py-5 bg-gradient-to-r from-blue-600 to-blue-700 text-white flex items-start justify-between">
          <div className="space-y-1">
            <span className="text-[10px] font-bold tracking-wider uppercase px-2.5 py-0.5 rounded-full bg-white/20 text-white inline-flex items-center gap-1">
              <Sparkles className="w-3 h-3" />
              Accès 100% Gratuit
            </span>
            <h3 className="text-lg font-bold leading-snug">
              {registeredTicket ? 'Votre Billet Numérique d’Accès' : "Inscription à l'Atelier"}
            </h3>
            <p className="text-xs text-blue-100 line-clamp-1">
              {event.title}
            </p>
          </div>
          <button
            onClick={handleClose}
            className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white transition focus:outline-none"
            aria-label="Fermer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          {!registeredTicket ? (
            <form onSubmit={handleSubmit} className="space-y-4">
              
              {/* Event brief reminder */}
              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-700 space-y-1.5">
                <div className="flex items-center gap-2 font-medium">
                  <Calendar className="w-3.5 h-3.5 text-blue-600" />
                  <span>
                    {new Date(event.date).toLocaleDateString('fr-FR', {
                      weekday: 'long',
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric'
                    })}
                  </span>
                </div>
                <div className="flex items-center gap-2 font-medium">
                  <Clock className="w-3.5 h-3.5 text-blue-600" />
                  <span>{event.time} ({event.duration})</span>
                </div>
                <div className="flex items-center gap-2 font-medium">
                  <MapPin className="w-3.5 h-3.5 text-blue-600" />
                  <span>{event.location}</span>
                </div>
              </div>

              {/* Form fields */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Nom et Prénom <span className="text-blue-600">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Ibrahim Salifou"
                  value={formData.name}
                  onChange={e => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-600 text-xs text-slate-900 bg-white"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Email <span className="text-blue-600">*</span>
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="nom@exemple.ne"
                    value={formData.email}
                    onChange={e => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-600 text-xs text-slate-900 bg-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Téléphone / WhatsApp
                  </label>
                  <input
                    type="tel"
                    placeholder="+227 96 00 00 00"
                    value={formData.phone}
                    onChange={e => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-600 text-xs text-slate-900 bg-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Ville de résidence
                  </label>
                  <select
                    value={formData.city}
                    onChange={e => setFormData({ ...formData, city: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-600 text-xs text-slate-900 bg-white"
                  >
                    <option value="Niamey">Niamey</option>
                    <option value="Zinder">Zinder</option>
                    <option value="Maradi">Maradi</option>
                    <option value="Tahoua">Tahoua</option>
                    <option value="Agadez">Agadez</option>
                    <option value="Autre / En ligne">Autre (Participation en ligne)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Niveau technique
                  </label>
                  <select
                    value={formData.experience}
                    onChange={e => setFormData({ ...formData, experience: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-600 text-xs text-slate-900 bg-white"
                  >
                    <option value="Étudiant / Débutant">Débutant / Étudiant</option>
                    <option value="Intermédiaire">Intermédiaire (1-3 ans)</option>
                    <option value="Avancé / Pro">Avancé / Professionnel</option>
                  </select>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-blue-50 border border-blue-100 flex items-start gap-2.5 text-xs text-blue-900">
                <CheckCircle className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                <span>
                  L’adhésion et la place assise sont gratuites. Un e-billet avec code de validation unique sera généré immédiatement.
                </span>
              </div>

              <div className="pt-2 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={handleClose}
                  className="px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-xs transition flex items-center gap-1.5"
                >
                  <Ticket className="w-4 h-4" />
                  <span>Confirmer mon Billet Gratuit</span>
                </button>
              </div>

            </form>
          ) : (
            /* Digital Ticket View */
            <div className="space-y-5 animate-fade-in text-center">
              
              {/* Virtual Badge Card */}
              <div className="p-5 rounded-2xl bg-gradient-to-b from-blue-50 to-white border-2 border-dashed border-blue-300 shadow-xs space-y-4 text-left relative overflow-hidden">
                <div className="absolute top-2 right-2 px-2.5 py-0.5 rounded-full bg-blue-600 text-white text-[10px] font-mono font-bold tracking-wider">
                  VALIDÉ
                </div>

                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-blue-600 text-white flex items-center justify-center font-black text-xl">
                    C
                  </div>
                  <div>
                    <div className="text-[10px] font-bold text-blue-700 uppercase tracking-wider">
                      La Cellule • Niamey Tech
                    </div>
                    <div className="text-sm font-black text-slate-900">
                      {event.title}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-200 text-xs">
                  <div>
                    <div className="text-[10px] text-slate-500 uppercase font-semibold">Participant</div>
                    <div className="font-bold text-slate-900">{registeredTicket.name}</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-slate-500 uppercase font-semibold">Code Unique</div>
                    <div className="font-mono font-black text-blue-700">{registeredTicket.code}</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-slate-500 uppercase font-semibold">Date & Heure</div>
                    <div className="text-slate-800 font-medium">
                      {new Date(event.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })} • {event.time}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] text-slate-500 uppercase font-semibold">Lieu</div>
                    <div className="text-slate-800 font-medium truncate">{event.location}</div>
                  </div>
                </div>

                {/* QR Simulation */}
                <div className="pt-3 border-t border-slate-200 flex items-center justify-between">
                  <div className="flex items-center gap-2 text-slate-500 text-[11px]">
                    <QrCode className="w-8 h-8 text-slate-800" />
                    <span>À présenter à l’entrée pour l’émargement</span>
                  </div>
                  <span className="text-[10px] font-mono text-slate-400">#Sahel2026</span>
                </div>

              </div>

              {/* Action buttons */}
              <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5 pt-2">
                <button
                  onClick={handleDownloadTicket}
                  className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-xs transition flex items-center justify-center gap-1.5"
                >
                  <Download className="w-4 h-4" />
                  <span>Télécharger la Fiche E-Billet</span>
                </button>
                <button
                  onClick={handleClose}
                  className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition"
                >
                  Fermer
                </button>
              </div>

            </div>
          )}
        </div>

      </div>
    </div>
  );
};
