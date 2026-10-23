import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  HelpCircle,
  Mail,
  Send,
  ChevronDown
} from 'lucide-react';

export const ContactView: React.FC = () => {
  const { showToast } = useApp();
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactMessage, setContactMessage] = useState('');

  const faqs = [
    {
      q: "L'adhésion à La Cellule est-elle payante ?",
      a: "Non, l'adhésion est totalement gratuite. La Cellule est un collectif bénévole fondé sur la solidarité. Des contributions volontaires (dons de matériel, participation au carburant du groupe électrogène lors des délestages ou à l'achat d'eau minérale pour les ateliers) sont possibles pour ceux qui souhaitent soutenir la communauté."
    },
    {
      q: "Je suis débutant(e) sans expérience, puis-je m'inscrire ?",
      a: "Absolument ! Notre mission fondamentale est justement d'aider les débutants et autodidactes à acquérir des compétences pratiques. Nous organisons un parcours débutant dédié (Linux, Git, Python) et instaurons un tutorat bienveillant par binômes pour que personne ne reste bloqué."
    },
    {
      q: "Où se déroulent les ateliers physiques ?",
      a: "Les ateliers de Niamey se tiennent principalement au Campus Numérique Francophone (CNF) de l'Université Abdou Moumouni (UAM) ou dans des espaces partenaires. Ces salles disposent d'une climatisation et d'une alimentation secourue par groupe électrogène pour pallier les coupures Nigelec."
    },
    {
      q: "Dois-je impérativement venir avec un ordinateur portable ?",
      a: "C'est préférable pour pratiquer directement, mais ce n'est pas éliminatoire. À chaque début d'atelier, nous constituons des binômes (Pair Programming) pour associer un participant sans PC à un collègue équipé."
    },
    {
      q: "Comment participer si j'habite à Zinder, Maradi ou Tahoua ?",
      a: "La Cellule a vocation à couvrir tout le Niger. Nous structurons des relais régionaux (déjà amorcés à Zinder et Maradi). De plus, nos supports de cours sont spécialement conçus pour être ultra-légers (< 50 Ko) afin d'être téléchargés facilement même sur connexion 3G instable."
    },
    {
      q: "Comment accéder au groupe Telegram / WhatsApp officiel ?",
      a: "Pour garantir la sécurité et la qualité des échanges, l'accès à nos salons est réservé aux membres dont le profil a été validé par le comité d'adhésion. Remplissez le formulaire de la page « Rejoindre », et le lien vous sera transmis sous 24 heures."
    }
  ];

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    showToast('Votre message a bien été envoyé ! Le secrétariat de La Cellule vous répondra rapidement.');
    setContactName('');
    setContactEmail('');
    setContactMessage('');
  };

  return (
    <div className="w-full px-4 sm:px-5 lg:px-6 xl:px-8 2xl:px-8 py-10 space-y-12 bg-white animate-fade-in">
      
      {/* Header */}
      <div className="w-full space-y-3">
        <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
          Foire Aux Questions & Contact
        </h1>
        <p className="text-sm text-slate-600">
          Tout ce que vous devez savoir pour démarrer avec La Cellule Niger.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        
        {/* FAQ Accordion */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-blue-700 font-bold text-base mb-2">
            <HelpCircle className="w-5 h-5 text-blue-600" />
            <span>Questions Fréquentes (FAQ)</span>
          </div>

          <div className="space-y-3">
            {faqs.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={idx}
                  className="rounded-2xl bg-white border border-slate-200 overflow-hidden shadow-xs transition"
                >
                  <button
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full p-4 text-left font-bold text-xs sm:text-sm text-slate-900 flex items-center justify-between gap-3 focus:outline-none"
                  >
                    <span>{faq.q}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-slate-400 shrink-0 transition-transform ${
                        isOpen ? 'rotate-180 text-blue-600' : ''
                      }`}
                    />
                  </button>

                  {isOpen && (
                    <div className="px-4 pb-4 pt-1 text-xs text-slate-600 border-t border-slate-100 leading-relaxed bg-slate-50/50">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Contact Form */}
        <div className="p-6 sm:p-8 rounded-3xl bg-white border border-slate-200 shadow-xs space-y-6">
          <div className="space-y-1">
            <h3 className="text-lg font-bold text-slate-900">
              Envoyer un message au secrétariat
            </h3>
            <p className="text-xs text-slate-500">
              Une question spécifique ou une suggestion ? Écrivez-nous directement.
            </p>
          </div>

          <form onSubmit={handleContactSubmit} className="space-y-4 text-xs">
            <div>
              <label className="block text-slate-800 font-medium mb-1">
                Votre Nom Complet
              </label>
              <input
                type="text"
                required
                value={contactName}
                onChange={e => setContactName(e.target.value)}
                placeholder="Ex: Adamou Moussa"
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-slate-800 font-medium mb-1">
                Votre Adresse E-mail
              </label>
              <input
                type="email"
                required
                value={contactEmail}
                onChange={e => setContactEmail(e.target.value)}
                placeholder="adamou@gmail.com"
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-slate-800 font-medium mb-1">
                Votre Message
              </label>
              <textarea
                required
                rows={4}
                value={contactMessage}
                onChange={e => setContactMessage(e.target.value)}
                placeholder="Expliquez votre demande ou suggestion..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-xl font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-xs flex items-center justify-center gap-2 transition"
            >
              <Send className="w-4 h-4" />
              <span>Envoyer le Message</span>
            </button>
          </form>

          <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>Email : contact@lacellule.ne</span>
            <span>Niamey, Niger</span>
          </div>
        </div>

      </div>

    </div>
  );
};
