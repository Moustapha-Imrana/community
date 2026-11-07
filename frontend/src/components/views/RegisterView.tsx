import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { authService } from '../../services/authService';
import { GoogleAuthButton } from '../common/GoogleAuthButton';
import {
  User,
  Mail,
  Lock,
  MapPin,
  Briefcase,
  Phone,
  ArrowRight,
  ArrowLeft,
} from 'lucide-react';

export const RegisterView: React.FC = () => {
  const { showToast, loginWithTokens } = useApp();
  const navigate = useNavigate();

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [title, setTitle] = useState('Développeur Full Stack');
  const [city, setCity] = useState('Niamey');
  const [phone, setPhone] = useState('');
  const [agreeTerms, setAgreeTerms] = useState(true);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!firstName.trim() || !lastName.trim() || !email.trim() || !password.trim()) {
      showToast('Veuillez renseigner tous les champs obligatoires.', 'error');
      return;
    }

    if (!agreeTerms) {
      showToast('Veuillez accepter la charte éthique et bénévole.', 'error');
      return;
    }

    setLoading(true);

    try {
      const res = await authService.register({
        first_name: firstName.trim(),
        last_name: lastName.trim(),
        email: email.trim().toLowerCase(),
        password,
        title,
        city,
        phone: phone.trim() || undefined,
        agree_terms: true,
      });

      if (res.code === 201 && res.data) {
        // Utilisation de loginWithTokens avec access et refresh
        loginWithTokens(res.data.access, res.data.refresh, res.data.user);
        showToast(res.message || 'Compte créé avec succès !', 'success');
      } else {
        const errorData = res.data as any;

        const message =
          errorData?.email?.[0] ||
          errorData?.password?.[0] ||
          errorData?.first_name?.[0] ||
          errorData?.last_name?.[0] ||
          errorData?.agree_terms?.[0] ||
          errorData?.non_field_errors?.[0] ||
          res.message ||
          'Erreur lors de la création du compte.';

        showToast(message, 'error');
      }
    } catch (error) {
      console.error(error);
      showToast('Impossible de contacter le serveur. Vérifie ta connexion.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const techProfiles = [
    'Développeur Full Stack',
    'Développeur Frontend',
    'Développeur Backend',
    'Développeur Mobile',
    'Étudiant en Informatique / Génie Logiciel',
    'DevOps & Administrateur Systèmes Linux',
    'Designer UI/UX & Graphiste',
    'Data Analyst / Machine Learning',
    'Autodidacte & Débutant en Programmation',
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
    'Diaspora / Autre',
  ];

  return (
    <div className="w-full min-h-dvh bg-gradient-to-br from-blue-50/70 via-white to-slate-50 animate-fade-in">
      <div className="min-h-dvh w-full p-4 sm:p-8 lg:p-12 flex flex-col justify-between">
        {/* Form Container */}
        <div className="max-w-lg mx-auto w-full space-y-5 my-auto py-6 sm:p-8 rounded-3xl border border-blue-100 bg-white shadow-xl shadow-blue-900/5 ring-1 ring-blue-50 animate-step-slide">
          <div className="hidden lg:flex items-center justify-between">
            <button
              onClick={() => navigate('/')}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-blue-600 transition"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Retour à la présentation</span>
            </button>

            <span className="text-[11px] font-bold text-blue-700 bg-blue-50 border border-blue-200 px-2.5 py-0.5 rounded-full">
              Inscription JWT
            </span>
          </div>

          <div className="space-y-1 text-center">
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              Créer votre Profil Membre
            </h1>
            <p className="text-xs text-slate-500">
              Remplissez les informations ci-dessous pour accéder directement à la plateforme.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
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
                    onChange={(e) => setFirstName(e.target.value)}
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
                    onChange={(e) => setLastName(e.target.value)}
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium text-xs transition"
                  />
                </div>
              </div>
            </div>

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
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium text-xs transition"
                />
              </div>
            </div>

            <div>
              <label className="block text-slate-700 font-bold mb-1">
                Mot de passe <span className="text-blue-600">*</span>
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="password"
                  required
                  minLength={6}
                  placeholder="Au moins 6 caractères"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium text-xs transition"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-700 font-bold mb-1">Profil Technique</label>
                <div className="relative">
                  <Briefcase className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <select
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium text-xs transition"
                  >
                    {techProfiles.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">Ville de Résidence</label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <select
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium text-xs transition"
                  >
                    {nigerCities.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-slate-700 font-bold mb-1">
                Numéro WhatsApp / Téléphone{' '}
                <span className="text-slate-400 font-normal">(Optionnel)</span>
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="tel"
                  placeholder="+227 9X XX XX XX (pour rappels d'ateliers)"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium text-xs transition"
                />
              </div>
            </div>

            <div className="pt-1">
              <label className="flex items-start gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={agreeTerms}
                  onChange={(e) => setAgreeTerms(e.target.checked)}
                  className="mt-0.5 rounded text-blue-600 focus:ring-blue-500 w-4 h-4 shrink-0"
                />
                <span className="text-slate-600 leading-snug text-[11px]">
                  J'accepte la charte éthique et bénévole de La Cellule : respect mutuel, esprit
                  d'entraide et participation active aux ateliers.
                </span>
              </label>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl font-bold text-xs bg-blue-600 hover:bg-blue-700 hover:shadow-md hover:-translate-y-0.5 text-white shadow-xs transition-all duration-200 flex items-center justify-center gap-2 mt-2 group cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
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

          <div className="space-y-3">
            <div className="relative flex items-center">
              <span className="h-px flex-1 bg-slate-200" />
              <span className="px-3 text-[10px] font-medium uppercase tracking-wide text-slate-400">
                ou créer un compte avec
              </span>
              <span className="h-px flex-1 bg-slate-200" />
            </div>
            <GoogleAuthButton agreeTerms={agreeTerms} requireTerms />
          </div>

          <div className="pt-3 border-t border-slate-100 text-center">
            <p className="text-xs text-slate-600">
              Vous avez déjà un compte ?{' '}
              <button
                onClick={() => navigate('/login')}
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