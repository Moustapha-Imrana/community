import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  User,
  Mail,
  Lock,
  MapPin,
  Briefcase,
  Phone,
  ArrowRight,
  CheckCircle,
  Sparkles,
  Calendar,
  FileText,
  Users,
  Code2,
  ArrowLeft
} from 'lucide-react';

export const RegisterView: React.FC = () => {
  const { register, setActiveTab, showToast } = useApp();

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [title, setTitle] = useState('Développeur Full Stack');
  const [city, setCity] = useState('Niamey');
  const [phone, setPhone] = useState('');
  const [agreeTerms, setAgreeTerms] = useState(true);
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!firstName.trim() || !lastName.trim() || !email.trim()) {
      showToast('Veuillez renseigner les champs obligatoires.');
      return;
    }

    if (!agreeTerms) {
      showToast('Veuillez accepter la charte éthique et bénévole.');
      return;
    }

    setLoading(true);
    setTimeout(() => {
      const result = register({
        firstName,
        lastName,
        email,
        password,
        title,
        city,
        phone
      });
      setLoading(false);
      if (!result.success) {
        showToast(result.message);
      }
    }, 300);
  };

  const techProfiles = [
    'Développeur Full Stack',
    'Développeur Frontend (React / Vue / Web)',
    'Développeur Backend (Python / Django / Node / PHP)',
    'Développeur Mobile (Flutter / Android)',
    'Étudiant en Informatique / Génie Logiciel',
    'DevOps & Administrateur Systèmes Linux',
    'Designer UI/UX & Graphiste',
    'Data Analyst / Machine Learning',
    'Autodidacte & Débutant en Programmation'
  ];

  const nigerCities = [
    'Niamey',
    'Zinder',
    'Maradi',
    'Tahoua',
    'Agadez',
    'Dosso',
    'Diffa',
    'Tillabéri',
    'Diaspora / Autre'
  ];

  return (
    <div className="w-full min-h-dvh bg-gradient-to-br from-blue-50/70 via-white to-slate-50 animate-fade-in">
      
      {/* ========================================================
          PARTIE 1 : DESCRIPTION DE LA PAGE & AVANTAGES MEMBRES
          (Cachée sur petit écran, visible uniquement sur desktop lg+)
          ======================================================== */}
      <div className="hidden">
        
        {/* Background decorative glow */}
        <div className="absolute -right-20 -top-20 w-80 h-80 bg-blue-600/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -left-20 -bottom-20 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative space-y-8 max-w-lg mx-auto w-full">
          
          {/* Top Badge & Logo */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center shadow-md">
              <svg className="w-6 h-6 text-white" viewBox="0 0 100 100" fill="none">
                <polygon points="50,15 85,32 85,68 50,85 15,68 15,32" stroke="white" strokeWidth="6" strokeLinejoin="round" />
                <circle cx="50" cy="50" r="10" fill="white" />
                <circle cx="50" cy="15" r="5" fill="white" />
                <circle cx="85" cy="68" r="5" fill="white" />
                <circle cx="15" cy="68" r="5" fill="white" />
                <line x1="50" y1="50" x2="50" y2="15" stroke="white" strokeWidth="4" />
                <line x1="50" y1="50" x2="85" y2="68" stroke="white" strokeWidth="4" />
                <line x1="50" y1="50" x2="15" y2="68" stroke="white" strokeWidth="4" />
              </svg>
            </div>
            <div>
              <span className="font-extrabold text-base tracking-tight text-white block">
                LA CELLULE NIGER
              </span>
              <span className="text-[11px] text-blue-300 font-medium">
                Adhésion Membre 100% Gratuite
              </span>
            </div>
          </div>

          {/* Description Headline */}
          <div className="space-y-3 pt-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-600/30 border border-blue-400/30 text-blue-300 text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Rejoignez la Communauté</span>
            </div>
            <h2 className="text-2xl sm:text-3xl xl:text-4xl font-black text-white leading-tight">
              Accélérez votre parcours tech au Sahel.
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-normal">
              En créant votre compte, vous rejoignez une communauté soudée de développeurs, étudiants et ingénieurs nigériens engagés dans le partage du savoir.
            </p>
          </div>

          {/* Core Member Privileges */}
          <div className="space-y-4 pt-2">
            <div className="flex items-start gap-3.5 p-3.5 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-xs">
              <div className="w-9 h-9 rounded-xl bg-blue-600/30 border border-blue-500/40 flex items-center justify-center text-blue-400 shrink-0 mt-0.5">
                <Calendar className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-white">Ateliers Mensuels en Présentiel</h4>
                <p className="text-[11px] text-slate-300 leading-snug">
                  Participez chaque mois à des ateliers pratiques (Git, Docker, Python, Linux) dans des salles climatisées avec groupe électrogène.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5 p-3.5 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-xs">
              <div className="w-9 h-9 rounded-xl bg-blue-600/30 border border-blue-500/40 flex items-center justify-center text-blue-400 shrink-0 mt-0.5">
                <Users className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-white">Mentorat & Binômes de Code</h4>
                <p className="text-[11px] text-slate-300 leading-snug">
                  Progressez aux côtés de mentors expérimentés prêts à vous guider, relire votre code et partager leurs bonnes pratiques.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5 p-3.5 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-xs">
              <div className="w-9 h-9 rounded-xl bg-blue-600/30 border border-blue-500/40 flex items-center justify-center text-blue-400 shrink-0 mt-0.5">
                <Code2 className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-white">Projets Open Source Utiles</h4>
                <p className="text-[11px] text-slate-300 leading-snug">
                  Contribuez à des projets concrets répondant à des problématiques locales (santé hors-ligne, agritech, éducation).
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5 p-3.5 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-xs">
              <div className="w-9 h-9 rounded-xl bg-blue-600/30 border border-blue-500/40 flex items-center justify-center text-blue-400 shrink-0 mt-0.5">
                <FileText className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-white">Fiches Techniques Légères (&lt; 50 Ko)</h4>
                <p className="text-[11px] text-slate-300 leading-snug">
                  Accédez aux résumés condensés pour réviser hors-ligne sans dépendre de votre forfait mobile.
                </p>
              </div>
            </div>
          </div>

        </div>

        {/* Bottom Charte & Trust points */}
        <div className="pt-8 mt-8 border-t border-blue-700 space-y-2 text-xs text-blue-100/70 max-w-lg mx-auto w-full">
          <div className="flex items-center gap-2 text-slate-300">
            <CheckCircle className="w-4 h-4 text-blue-400 shrink-0" />
            <span>0 FCFA de frais : adhésion et ateliers 100% gratuits</span>
          </div>
          <div className="flex items-center gap-2 text-slate-300">
            <CheckCircle className="w-4 h-4 text-blue-400 shrink-0" />
            <span>Ouvert à tous : débutants, étudiants et confirmés</span>
          </div>
        </div>

      </div>

      {/* ========================================================
          PARTIE 2 : LE FORMULAIRE D'INSCRIPTION INTÉGRÉ
          (Prend toute la largeur sur petit écran, 7 col sur desktop)
          ======================================================== */}
      <div className="min-h-dvh w-full p-4 sm:p-8 lg:p-12 flex flex-col justify-between">
        
        {/* Mobile Header Branding (visible only on small screens) */}
        <div className="lg:hidden flex items-center justify-between pb-6 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white">
              <svg className="w-5 h-5 text-white" viewBox="0 0 100 100" fill="none">
                <polygon points="50,15 85,32 85,68 50,85 15,68 15,32" stroke="white" strokeWidth="6" strokeLinejoin="round" />
                <circle cx="50" cy="50" r="10" fill="white" />
              </svg>
            </div>
            <div>
              <span className="font-black text-sm tracking-tight text-slate-900 block leading-none">
                LA CELLULE
              </span>
              <span className="text-[10px] text-blue-600 font-semibold uppercase tracking-wider">
                Niger
              </span>
            </div>
          </div>

          <button
            onClick={() => setActiveTab('landing')}
            className="text-xs font-bold text-slate-500 hover:text-blue-600 flex items-center gap-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Présentation</span>
          </button>
        </div>

        {/* Form Container - Properly proportioned, NOT stretched */}
        <div className="max-w-lg mx-auto w-full space-y-5 my-auto py-6 sm:p-8 rounded-3xl border border-blue-100 bg-white shadow-xl shadow-blue-900/5 ring-1 ring-blue-50 animate-step-slide">
          
          {/* Desktop Navigation Back link */}
          <div className="hidden lg:flex items-center justify-between">
            <button
              onClick={() => setActiveTab('landing')}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-blue-600 transition"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Retour à la présentation</span>
            </button>

            <span className="text-[11px] font-bold text-blue-700 bg-blue-50 border border-blue-200 px-2.5 py-0.5 rounded-full">
              Inscription Immédiate
            </span>
          </div>

          {/* Title & Subtitle */}
          <div className="space-y-1">
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              Créer votre Profil Membre
            </h1>
            <p className="text-xs sm:text-sm text-slate-500">
              Remplissez les informations ci-dessous pour accéder directement à la plateforme.
            </p>
          </div>

          {/* Register Form */}
          <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
            
            {/* First & Last Name */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-700 font-bold mb-1">
                  Prénom <span className="text-blue-600">*</span>
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="text"
                    required
                    placeholder="Ex: Moussa"
                    value={firstName}
                    onChange={e => setFirstName(e.target.value)}
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium text-xs transition"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">
                  Nom <span className="text-blue-600">*</span>
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="text"
                    required
                    placeholder="Ex: Abdoulaye"
                    value={lastName}
                    onChange={e => setLastName(e.target.value)}
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium text-xs transition"
                  />
                </div>
              </div>
            </div>

            {/* Email */}
            <div>
              <label className="block text-slate-700 font-bold mb-1">
                Adresse Email <span className="text-blue-600">*</span>
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="email"
                  required
                  placeholder="votre.email@domaine.com"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium text-xs transition"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-slate-700 font-bold mb-1">
                Mot de passe <span className="text-blue-600">*</span>
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="password"
                  required
                  placeholder="Au moins 6 caractères"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium text-xs transition"
                />
              </div>
            </div>

            {/* Specialization / Title & City */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-700 font-bold mb-1">
                  Profil Technique
                </label>
                <div className="relative">
                  <Briefcase className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <select
                    value={title}
                    onChange={e => setTitle(e.target.value)}
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium text-xs transition"
                  >
                    {techProfiles.map(p => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">
                  Ville de Résidence
                </label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <select
                    value={city}
                    onChange={e => setCity(e.target.value)}
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium text-xs transition"
                  >
                    {nigerCities.map(c => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* WhatsApp Phone */}
            <div>
              <label className="block text-slate-700 font-bold mb-1">
                Numéro WhatsApp / Téléphone <span className="text-slate-400 font-normal">(Optionnel)</span>
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="tel"
                  placeholder="+227 9X XX XX XX (pour rappels d'ateliers)"
                  value={phone}
                  onChange={e => setPhone(e.target.value)}
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium text-xs transition"
                />
              </div>
            </div>

            {/* Terms checkbox */}
            <div className="pt-1">
              <label className="flex items-start gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={agreeTerms}
                  onChange={e => setAgreeTerms(e.target.checked)}
                  className="mt-0.5 rounded text-blue-600 focus:ring-blue-500 w-4 h-4 shrink-0"
                />
                <span className="text-slate-600 leading-snug text-[11px]">
                  J'accepte la charte éthique et bénévole de La Cellule : respect mutuel, esprit d'entraide et participation active aux ateliers.
                </span>
              </label>
            </div>

            {/* Submit button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl font-bold text-xs bg-blue-600 hover:bg-blue-700 hover:shadow-md hover:-translate-y-0.5 text-white shadow-xs transition-all duration-200 flex items-center justify-center gap-2 mt-2 group cursor-pointer"
            >
              {loading ? (
                <span>Création du compte en cours...</span>
              ) : (
                <>
                  <span>Créer mon Compte & Accéder au Portail</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1.5 transition-transform duration-200" />
                </>
              )}
            </button>

          </form>

          {/* Switch to Login */}
          <div className="pt-3 border-t border-slate-100 text-center">
            <p className="text-xs text-slate-600">
              Vous avez déjà un compte ?{' '}
              <button
                onClick={() => setActiveTab('login')}
                className="font-bold text-blue-600 hover:underline"
              >
                Se connecter directement
              </button>
            </p>
          </div>

        </div>

      </div>

    </div>
  );
};
