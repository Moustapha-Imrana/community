import React, { useState } from 'react';
import { useApp } from '../../app/providers/AppContext';
import {
  Facebook,
  Linkedin,
  Mail,
  MapPin,
  MessageCircle,
  Send,
} from 'lucide-react';

export const ContactView: React.FC = () => {
  const { showToast } = useApp();

  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactMessage, setContactMessage] = useState('');

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    showToast('Votre message a bien été envoyé ! Le secrétariat de La Cellule vous répondra rapidement.');
    setContactName('');
    setContactEmail('');
    setContactMessage('');
  };

  return (
    <div className="w-full bg-white px-4 py-10 animate-fade-in sm:px-5 lg:px-6 xl:px-8 2xl:px-8">
      <div className="mx-auto w-full max-w-6xl space-y-8">
        <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
          Contacter la communauté
        </h1>
        <p className="text-sm text-slate-600">
          Une question ou une suggestion ? Écrivez à l’équipe de La Cellule Niger.
        </p>

        <div className="grid items-stretch gap-6 lg:grid-cols-2">
          {/* Contact Form */}
          <div className="flex h-full flex-col space-y-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
            <div className="space-y-1">
              <h2 className="text-lg font-bold text-slate-900">
                Envoyer un message au secrétariat
              </h2>
              <p className="text-xs text-slate-500">
                Une question spécifique ou une suggestion ? Écrivez-nous directement.
              </p>
            </div>

            <form onSubmit={handleContactSubmit} className="flex flex-1 flex-col space-y-4 text-xs">
              <div>
                <label className="mb-1 block font-medium text-slate-800">
                  Votre Nom Complet
                </label>
                <input
                  type="text"
                  required
                  value={contactName}
                  onChange={e => setContactName(e.target.value)}
                  placeholder="Ex: Adamou Moussa"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="mb-1 block font-medium text-slate-800">
                  Votre Adresse E-mail
                </label>
                <input
                  type="email"
                  required
                  value={contactEmail}
                  onChange={e => setContactEmail(e.target.value)}
                  placeholder="adamou@gmail.com"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="flex flex-1 flex-col">
                <label className="mb-1 block font-medium text-slate-800">
                  Votre Message
                </label>
                <textarea
                  required
                  rows={4}
                  value={contactMessage}
                  onChange={e => setContactMessage(e.target.value)}
                  placeholder="Expliquez votre demande ou suggestion..."
                  className="min-h-24 w-full flex-1 rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <button
                type="submit"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-3 font-bold text-white shadow-xs transition hover:bg-blue-700"
              >
                <Send className="h-4 w-4" />
                <span>Envoyer le Message</span>
              </button>
            </form>

            <div className="flex flex-col gap-3 border-t border-slate-100 pt-4 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
              <a
                href="mailto:contact@lacellule.ne"
                className="inline-flex items-center gap-2 hover:text-blue-700"
              >
                <Mail className="h-4 w-4" />
                contact@lacellule.ne
              </a>
              <span className="inline-flex items-center gap-2">
                <MapPin className="h-4 w-4" />
                Niamey, Niger
              </span>
            </div>
          </div>

          <section
            className="flex h-full flex-col space-y-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8"
            aria-labelledby="social-contact-heading"
          >
            <div>
              <h2
                id="social-contact-heading"
                className="text-lg font-bold text-slate-900"
              >
                Retrouvez-nous sur les réseaux
              </h2>
              <p className="mt-1 text-xs text-slate-600">
                Suivez les actualités et échangez avec la communauté.
              </p>
            </div>

            <div className="flex flex-1 flex-col gap-3">
              <div className="flex flex-1 items-center gap-4 rounded-2xl border border-blue-200 bg-blue-50/50 p-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-blue-700">
                  <Facebook className="h-5 w-5" />
                </span>
                <div className="min-w-0">
                  <h3 className="text-sm font-bold text-slate-900">Facebook</h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">
                    Suivez les actualités de La Cellule Niger.
                  </p>
                </div>
                <span className="ml-auto shrink-0 rounded-lg bg-white px-2.5 py-2 text-center text-[11px] font-semibold text-slate-500 ring-1 ring-slate-200">
                  Bientôt
                </span>
              </div>

              <div className="flex flex-1 items-center gap-4 rounded-2xl border border-sky-200 bg-sky-50/50 p-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky-100 text-sky-700">
                  <Linkedin className="h-5 w-5" />
                </span>
                <div className="min-w-0">
                  <h3 className="text-sm font-bold text-slate-900">LinkedIn</h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">
                    Retrouvez nos activités et annonces professionnelles.
                  </p>
                </div>
                <span className="ml-auto shrink-0 rounded-lg bg-white px-2.5 py-2 text-center text-[11px] font-semibold text-slate-500 ring-1 ring-slate-200">
                  Bientôt
                </span>
              </div>

              <div className="flex flex-1 items-center gap-4 rounded-2xl border border-emerald-200 bg-emerald-50/50 p-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                  <MessageCircle className="h-5 w-5" />
                </span>
                <div className="min-w-0">
                  <h3 className="text-sm font-bold text-slate-900">WhatsApp</h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">
                    Rejoignez les échanges du groupe communautaire.
                  </p>
                </div>
                <span className="ml-auto shrink-0 rounded-lg bg-white px-2.5 py-2 text-center text-[11px] font-semibold text-slate-500 ring-1 ring-slate-200">
                  Bientôt
                </span>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
