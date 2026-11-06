import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Sparkles,
  CheckCircle,
  ShieldCheck,
  Send,
  Heart,
  MessageSquare
} from 'lucide-react';
import { membershipService } from '../../services/membershipService';

export const JoinView: React.FC = () => {
  const { setActiveTab } = useApp();
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    city: 'Niamey',
    statusCategory: 'Étudiant en informatique',
    customTitle: '',
    skillsInput: 'Python, Git, Web',
    availability: 'Week-ends et soirs',
    motivation: '',
    isInTalentDirectory: true,
    acceptsCharter: true
  });

  const availableSkills = ['Python', 'React', 'TypeScript', 'Flutter', 'Linux', 'Docker', 'PostgreSQL', 'UI/UX Design', 'Réseaux & Télécoms', 'Cybersécurité'];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitError(null);
    try {
      const response = await membershipService.submitRequest({
        first_name: formData.firstName,
        last_name: formData.lastName,
        email: formData.email,
        phone: formData.phone,
        city: formData.city,
        status_category: formData.statusCategory,
        title: formData.customTitle,
        skills: formData.skillsInput,
        availability: formData.availability,
        motivation: formData.motivation,
        talent_directory_consent: formData.isInTalentDirectory,
        accepts_charter: formData.acceptsCharter,
      });
      if (response.code !== 201) {
        throw new Error(response.message || "Impossible d'envoyer la demande.");
      }
      setSubmitted(true);
    } catch (error) {
      setSubmitError(
        error instanceof Error ? error.message : "Une erreur inattendue est survenue."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full px-4 sm:px-5 lg:px-6 xl:px-8 2xl:px-8 py-10 space-y-12 bg-white animate-fade-in">
      
      {/* Header */}
      <div className="w-full space-y-3">
        <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
          Rejoindre LA CELLULE Niger
        </h1>
        <p className="text-sm text-slate-600 leading-relaxed">
          Que vous soyez débutant curieux, étudiant, développeur autodidacte ou ingénieur confirmé, vous avez votre place dans notre collectif.
        </p>
      </div>

      {submitted ? (
        <div className="p-8 sm:p-10 rounded-3xl bg-white border border-blue-200 shadow-md space-y-6 text-center animate-fade-in">
          <div className="w-16 h-16 mx-auto rounded-full bg-blue-50 text-blue-600 flex items-center justify-center">
            <CheckCircle className="w-8 h-8" />
          </div>
          <div className="space-y-2">
            <h2 className="text-2xl font-black text-slate-900">
              Votre demande d'adhésion a été transmise
            </h2>
            <p className="text-sm text-slate-600 max-w-lg mx-auto">
              Merci <strong>{formData.firstName}</strong>. Votre demande est enregistrée et sera examinée par l'équipe de La Cellule.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-left max-w-md mx-auto space-y-2">
            <div className="font-bold text-slate-900 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-blue-600" />
              À savoir :
            </div>
            <p className="text-slate-600">
              Votre demande est en attente de validation. La création d'un compte reste une démarche distincte.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-4">
            <button
              onClick={() => setActiveTab('register')}
              className="px-6 py-3 rounded-xl font-bold text-xs bg-blue-600 hover:bg-blue-700 text-white shadow-xs transition"
            >
              Créer un compte
            </button>
            <button
              onClick={() => {
                setSubmitted(false);
                setSubmitError(null);
              }}
              className="px-6 py-3 rounded-xl font-bold text-xs bg-slate-100 text-slate-800 hover:bg-slate-200 transition"
            >
              Soumettre une autre adhésion
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Main Form (2 cols) */}
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-2 p-6 sm:p-8 rounded-3xl bg-white border border-slate-200 shadow-xs space-y-5"
          >
            <h2 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-3">
              Informations du Candidat Membre
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-800 mb-1">
                  Prénom *
                </label>
                <input
                  type="text"
                  required
                  value={formData.firstName}
                  onChange={e => setFormData({ ...formData, firstName: e.target.value })}
                  placeholder="Ex: Ibrahim"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-800 mb-1">
                  Nom de famille *
                </label>
                <input
                  type="text"
                  required
                  value={formData.lastName}
                  onChange={e => setFormData({ ...formData, lastName: e.target.value })}
                  placeholder="Ex: Salifou"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-800 mb-1">
                  Adresse e-mail valide *
                </label>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={e => setFormData({ ...formData, email: e.target.value })}
                  placeholder="ibrahim@exemple.ne"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-800 mb-1">
                  Numéro WhatsApp / Téléphone *
                </label>
                <input
                  type="tel"
                  required
                  value={formData.phone}
                  onChange={e => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="+227 90 00 00 00"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-800 mb-1">
                  Ville de résidence *
                </label>
                <select
                  value={formData.city}
                  onChange={e => setFormData({ ...formData, city: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium"
                >
                  <option value="Niamey">Niamey</option>
                  <option value="Zinder">Zinder</option>
                  <option value="Maradi">Maradi</option>
                  <option value="Tahoua">Tahoua</option>
                  <option value="Agadez">Agadez</option>
                  <option value="Dosso">Dosso</option>
                  <option value="Diffa">Diffa</option>
                  <option value="Tillabéri">Tillabéri</option>
                  <option value="Diaspora">Diaspora</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-800 mb-1">
                  Statut actuel
                </label>
                <select
                  value={formData.statusCategory}
                  onChange={e => setFormData({ ...formData, statusCategory: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium"
                >
                  <option value="Étudiant en informatique">Étudiant en informatique / télécoms</option>
                  <option value="Développeur Junior">Développeur Junior / Débutant</option>
                  <option value="Professionnel en poste">Professionnel du numérique en poste</option>
                  <option value="Freelance / Indépendant">Freelance / Consultant indépendant</option>
                  <option value="En reconversion professionnelle">En reconversion professionnelle</option>
                  <option value="Passionné / Autodidacte">Passionné curieux / Autodidacte</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-800 mb-1">
                Titre de votre profil ou spécialité
              </label>
              <input
                type="text"
                value={formData.customTitle}
                onChange={e => setFormData({ ...formData, customTitle: e.target.value })}
                placeholder="Ex: Étudiant L3 Génie Logiciel / Dev Frontend / Admin Linux"
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-800 mb-1">
                Compétences clés (séparées par des virgules)
              </label>
              <input
                type="text"
                value={formData.skillsInput}
                onChange={e => setFormData({ ...formData, skillsInput: e.target.value })}
                placeholder="Ex: Python, React, Linux, Figma, Réseaux..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <div className="flex flex-wrap gap-1.5 pt-2">
                <span className="text-[11px] text-slate-400">Suggestions :</span>
                {availableSkills.map(sk => (
                  <button
                    type="button"
                    key={sk}
                    onClick={() => {
                      if (!formData.skillsInput.includes(sk)) {
                        setFormData({
                          ...formData,
                          skillsInput: formData.skillsInput ? `${formData.skillsInput}, ${sk}` : sk
                        });
                      }
                    }}
                    className="text-[10px] px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 hover:bg-blue-50 hover:text-blue-700 border border-slate-200 transition"
                  >
                    + {sk}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-800 mb-1">
                Disponibilités pour les activités
              </label>
              <select
                value={formData.availability}
                onChange={e => setFormData({ ...formData, availability: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium"
              >
                <option value="Samedi matin (ateliers mensuels)">Samedi matin (créneau des ateliers mensuels)</option>
                <option value="Week-ends et soirs">Week-ends et soirs de semaine</option>
                <option value="Plein temps / Disponible de suite">Plein temps / Disponible immédiatement</option>
                <option value="Participation en ligne uniquement">Participation à distance / en ligne uniquement</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-800 mb-1">
                Vos motivations pour rejoindre La Cellule
              </label>
              <textarea
                rows={3}
                value={formData.motivation}
                onChange={e => setFormData({ ...formData, motivation: e.target.value })}
                placeholder="Qu'attendez-vous de la communauté ? Quelles compétences aimeriez-vous acquérir ou partager ?"
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Checkboxes */}
            <div className="space-y-3 pt-2 border-t border-slate-100">
              <label className="flex items-start gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.isInTalentDirectory}
                  onChange={e => setFormData({ ...formData, isInTalentDirectory: e.target.checked })}
                  className="mt-0.5 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                />
                <span className="text-xs text-slate-700">
                  <strong className="text-slate-900">Publier mon profil dans l'Annuaire des Talents</strong> pour partager mes compétences avec la communauté sans exposer mon e-mail.
                </span>
              </label>

              <label className="flex items-start gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  required
                  checked={formData.acceptsCharter}
                  onChange={e => setFormData({ ...formData, acceptsCharter: e.target.checked })}
                  className="mt-0.5 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                />
                <span className="text-xs text-slate-700">
                  J'accepte sans réserve la <strong>Charte de Conduite et d'Éthique</strong> de La Cellule (bienveillance, ponctualité, refus du cybercrime).
                </span>
              </label>
            </div>

            {submitError && (
              <p role="alert" className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-xl p-3">
                {submitError}
              </p>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              aria-busy={isSubmitting}
              className="w-full py-3.5 rounded-2xl font-bold bg-blue-600 hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed text-white shadow-xs flex items-center justify-center gap-2 transition"
            >
              <Send className="w-4 h-4" />
              <span>{isSubmitting ? 'Envoi en cours...' : "Soumettre ma Demande d'Adhésion"}</span>
            </button>
          </form>

          {/* Right Info Column (1 col) */}
          <div className="space-y-6">
            <div className="p-6 rounded-3xl bg-blue-50/70 border border-blue-200 space-y-4">
              <div className="flex items-center gap-2 text-blue-700 font-bold text-sm">
                <Sparkles className="w-4 h-4" />
                <span>Pourquoi adhérer ?</span>
              </div>
              <ul className="space-y-2.5 text-xs text-slate-700">
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-3.5 h-3.5 text-blue-600 shrink-0 mt-0.5" />
                  <span>Accès gratuit à tous les ateliers mensuels pratiques avec formateurs seniors.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-3.5 h-3.5 text-blue-600 shrink-0 mt-0.5" />
                  <span>Intégration au groupe privé Telegram/WhatsApp (entraide technique 7j/7).</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-3.5 h-3.5 text-blue-600 shrink-0 mt-0.5" />
                  <span>Priorité sur les bourses de participation au Hackathon 48h.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-3.5 h-3.5 text-blue-600 shrink-0 mt-0.5" />
                  <span>Échanges et collaborations avec les membres de la communauté.</span>
                </li>
              </ul>
            </div>

            <div className="p-6 rounded-3xl bg-slate-50 border border-slate-200 space-y-3">
              <div className="flex items-center gap-2 text-slate-800 font-bold text-sm">
                <Heart className="w-4 h-4 text-blue-600" />
                <span>Contributions Volontaires</span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                L'adhésion est 100% gratuite. La Cellule vit de la générosité de ses membres : don de café ou thé, participation au carburant du groupe électrogène ou matériel d'occasion.
              </p>
              <button
                type="button"
                onClick={() => setActiveTab('partners')}
                className="w-full py-2 rounded-xl text-xs font-bold text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 transition"
              >
                Découvrir comment soutenir
              </button>
            </div>
          </div>

        </div>
      )}

    </div>
  );
};
