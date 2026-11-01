import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { CommunityEvent } from '../../types';
import {
  X,
  CheckCircle,
  Calendar,
  Clock,
  MapPin,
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
  const { registerForEvent, showToast } = useApp();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: ''
  });

  const [registeredName, setRegisteredName] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionError, setSubmissionError] = useState<string | null>(null);

  if (!isOpen || !event) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.email.trim()) {
      showToast('Veuillez renseigner votre nom et votre adresse email.');
      return;
    }

    setIsSubmitting(true);
    setSubmissionError(null);
    try {
      await registerForEvent(event.id, {
        name: formData.name,
        email: formData.email,
        phone: formData.phone
      });
      setRegisteredName(formData.name);
      showToast('Votre inscription a été enregistrée.', 'success');
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Impossible d’enregistrer votre inscription.';
      setSubmissionError(message);
      showToast(message, 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    setRegisteredName(null);
    setSubmissionError(null);
    setFormData({
      name: '',
      email: '',
      phone: ''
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
              Événement communautaire
            </span>
            <h3 className="text-lg font-bold leading-snug">
              {registeredName ? 'Inscription enregistrée' : "Inscription à l'événement"}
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
          {!registeredName ? (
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

              {submissionError && (
                <p className="text-xs text-red-700" role="alert">{submissionError}</p>
              )}

              <div className="p-3 rounded-xl bg-blue-50 border border-blue-100 flex items-start gap-2.5 text-xs text-blue-900">
                <CheckCircle className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                <span>
                  Votre demande sera enregistrée auprès de la communauté. La confirmation affichée dépend de la réponse du serveur.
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
                  disabled={isSubmitting}
                  className="px-6 py-2.5 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white shadow-xs transition flex items-center gap-1.5"
                >
                  <Ticket className="w-4 h-4" />
                  <span>{isSubmitting ? 'Enregistrement…' : 'Confirmer mon inscription'}</span>
                </button>
              </div>

            </form>
          ) : (
            <div className="space-y-5 animate-fade-in text-center">
              <CheckCircle className="w-12 h-12 mx-auto text-emerald-600" />
              <p className="text-sm font-semibold text-slate-800">
                Merci {registeredName}, votre inscription à « {event.title} » a bien été enregistrée.
              </p>
              <div className="text-xs text-slate-600">
                {new Date(event.date).toLocaleDateString('fr-FR')} • {event.time} • {event.location}
              </div>
              <button
                onClick={handleClose}
                className="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition"
              >
                Fermer
              </button>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};
