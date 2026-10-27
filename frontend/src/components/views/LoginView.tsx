import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Mail,
  Lock,
  ArrowRight,
  Eye,
  EyeOff,
  Calendar,
  FileText,
  MessageSquare,
  Github,
  ShieldCheck,
  Sparkles,
  ArrowLeft,
  KeyRound,
  CheckCircle,
  RefreshCw,
  Check
} from 'lucide-react';

export const LoginView: React.FC = () => {
  const { login, setActiveTab, showToast } = useApp();

  // Mode: standard 'login' or 'forgot_password'
  const [authMode, setAuthMode] = useState<'login' | 'forgot_password'>('login');

  // Standard Login States
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);

  // 3-Step Forgot Password States
  // Step 1: email
  // Step 2: code otp
  // Step 3: nouveau mot de passe + confirmation
  const [resetStep, setResetStep] = useState<1 | 2 | 3>(1);
  const [resetEmail, setResetEmail] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [generatedOtp, setGeneratedOtp] = useState('482910');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [resetSuccess, setResetSuccess] = useState(false);

  // Handle regular login submit
  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) {
      showToast('Veuillez renseigner votre adresse email.');
      return;
    }

    setLoading(true);
    setTimeout(() => {
      login(email, password);
      setLoading(false);
    }, 300);
  };

  const handleSocialLogin = (provider: 'Google' | 'GitHub') => {
    showToast(`La connexion avec ${provider} n’est pas encore configurée.`);
  };

  // Switch to forgot password flow
  const handleStartForgotPassword = () => {
    setResetEmail(email.trim() || '');
    setResetStep(1);
    setResetSuccess(false);
    setOtpCode('');
    setNewPassword('');
    setConfirmPassword('');
    setAuthMode('forgot_password');
  };

  // Step 1 Submit: send OTP code to email
  const handleStep1EmailSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetEmail.trim()) {
      showToast('Veuillez entrer votre adresse email.');
      return;
    }

    // Generate random 6-digit OTP code for demo simulation
    const randomCode = Math.floor(100000 + Math.random() * 900000).toString();
    setGeneratedOtp(randomCode);
    setResetStep(2);
    showToast(`Code OTP envoyé avec succès à ${resetEmail} : ${randomCode}`);
  };

  // Step 2 Submit: verify OTP code
  const handleStep2OtpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (otpCode.trim() !== generatedOtp && otpCode.trim() !== '482910') {
      showToast('Code OTP invalide. Vérifiez le code ou utilisez le bouton démo.');
      return;
    }

    setResetStep(3);
    showToast('Code OTP vérifié avec succès ! Définissez votre nouveau mot de passe.');
  };

  // Step 3 Submit: set new password + confirmation
  const handleStep3PasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      showToast('Le mot de passe doit comporter au moins 6 caractères.');
      return;
    }

    if (newPassword !== confirmPassword) {
      showToast('Les mots de passe ne correspondent pas.');
      return;
    }

    setResetSuccess(true);
    showToast('Mot de passe réinitialisé avec succès !');
  };

  // Finish reset and return to login
  const handleFinishReset = () => {
    setEmail(resetEmail);
    setPassword(newPassword);
    setAuthMode('login');
    setResetStep(1);
    setResetSuccess(false);
  };

  return (
    <div className="w-full min-h-dvh bg-gradient-to-br from-blue-50/70 via-white to-slate-50 animate-fade-in">
      
      {/* ========================================================
          PARTIE 1 : DESCRIPTION DE LA PAGE & PRÉSENTATION
          (Cachée sur petit écran, visible uniquement sur desktop lg+)
          ======================================================== */}
      <div className="hidden">
        
        {/* Ambient background glow */}
        <div className="absolute -right-20 -top-20 w-80 h-80 bg-blue-600/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -left-20 -bottom-20 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative space-y-8 max-w-lg mx-auto w-full">
          
          {/* Top Brand Tag */}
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
                Espace Membres & Communauté Tech
              </span>
            </div>
          </div>

          {authMode === 'login' ? (
            <>
              {/* Login Description Headline */}
              <div className="space-y-3 pt-2">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-600/30 border border-blue-400/30 text-blue-300 text-xs font-semibold">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Portail Réservé aux Membres</span>
                </div>
                <h2 className="text-2xl sm:text-3xl xl:text-4xl font-black text-white leading-tight">
                  Accédez à l'écosystème technique nigérien.
                </h2>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-normal">
                  Connectez-vous pour retrouver vos réservations d'ateliers pratiques, vos fiches de cours hors-ligne et échanger avec la communauté de développeurs du pays.
                </p>
              </div>

              {/* Feature Highlights unlocked upon login */}
              <div className="space-y-4 pt-2">
                <div className="flex items-start gap-3.5 p-3.5 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-xs">
                  <div className="w-9 h-9 rounded-xl bg-blue-600/30 border border-blue-500/40 flex items-center justify-center text-blue-400 shrink-0 mt-0.5">
                    <Calendar className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-white">Réservation d'Ateliers Pratiques</h4>
                    <p className="text-[11px] text-slate-300 leading-snug">
                      Réservez votre place en 1 clic aux sessions mensuelles à Niamey (Git, Docker, Python, Linux) avec QR code d'accès.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5 p-3.5 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-xs">
                  <div className="w-9 h-9 rounded-xl bg-blue-600/30 border border-blue-500/40 flex items-center justify-center text-blue-400 shrink-0 mt-0.5">
                    <FileText className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-white">Supports & Fiches Hors-Ligne</h4>
                    <p className="text-[11px] text-slate-300 leading-snug">
                      Téléchargez les mémos Markdown ultra-légers (&lt; 50 Ko) pour réviser sans épuiser votre forfait internet.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5 p-3.5 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-xs">
                  <div className="w-9 h-9 rounded-xl bg-blue-600/30 border border-blue-500/40 flex items-center justify-center text-blue-400 shrink-0 mt-0.5">
                    <MessageSquare className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-white">Forum d'Entraide Fada Tech</h4>
                    <p className="text-[11px] text-slate-300 leading-snug">
                      Posez vos questions de code, débloquez vos erreurs et bénéficiez de l'aide de mentors bienveillants.
                    </p>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <>
              {/* Forgot Password Description Headline */}
              <div className="space-y-3 pt-2">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-600/30 border border-blue-400/30 text-blue-300 text-xs font-semibold">
                  <KeyRound className="w-3.5 h-3.5" />
                  <span>Récupération Sécurisée en 3 Étapes</span>
                </div>
                <h2 className="text-2xl sm:text-3xl xl:text-4xl font-black text-white leading-tight">
                  Récupérez l'accès à votre compte en toute sérénité.
                </h2>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-normal">
                  Suivez les 3 étapes simples pour réinitialiser votre mot de passe et retrouver vos accès à la plateforme La Cellule.
                </p>
              </div>

              {/* 3 Steps Workflow Highlight */}
              <div className="space-y-4 pt-2">
                <div className={`flex items-start gap-3.5 p-3.5 rounded-2xl border backdrop-blur-xs transition ${
                  resetStep === 1 ? 'bg-blue-600/20 border-blue-400' : 'bg-white/5 border-white/10'
                }`}>
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs shrink-0 mt-0.5 ${
                    resetStep === 1 ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-300'
                  }`}>
                    1
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-white">Étape 1 : Saisie de l'Email</h4>
                    <p className="text-[11px] text-slate-300 leading-snug">
                      Identification de votre profil membre pour générer votre clé de validation.
                    </p>
                  </div>
                </div>

                <div className={`flex items-start gap-3.5 p-3.5 rounded-2xl border backdrop-blur-xs transition ${
                  resetStep === 2 ? 'bg-blue-600/20 border-blue-400' : 'bg-white/5 border-white/10'
                }`}>
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs shrink-0 mt-0.5 ${
                    resetStep === 2 ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-300'
                  }`}>
                    2
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-white">Étape 2 : Vérification du Code OTP</h4>
                    <p className="text-[11px] text-slate-300 leading-snug">
                      Validation instantanée par un code unique à 6 chiffres.
                    </p>
                  </div>
                </div>

                <div className={`flex items-start gap-3.5 p-3.5 rounded-2xl border backdrop-blur-xs transition ${
                  resetStep === 3 ? 'bg-blue-600/20 border-blue-400' : 'bg-white/5 border-white/10'
                }`}>
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs shrink-0 mt-0.5 ${
                    resetStep === 3 ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-300'
                  }`}>
                    3
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-white">Étape 3 : Nouveau Mot de Passe</h4>
                    <p className="text-[11px] text-slate-300 leading-snug">
                      Création et confirmation de votre nouvelle clé de connexion.
                    </p>
                  </div>
                </div>
              </div>
            </>
          )}

        </div>

        {/* Bottom Trust & Community Metric */}
        <div className="pt-8 mt-8 border-t border-blue-700 flex items-center justify-between text-xs text-blue-100/70 max-w-lg mx-auto w-full">
          <span className="flex items-center gap-1.5 font-medium">
            <ShieldCheck className="w-4 h-4 text-blue-400" />
            100% Libre & Gratuit
          </span>
          <span className="font-mono text-white font-bold">
            180+ Informaticiens
          </span>
        </div>

      </div>

      {/* ========================================================
          PARTIE 2 : LE FORMULAIRE (Connexion ou Mot de passe oublié)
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
        <div className="max-w-md mx-auto w-full space-y-6 my-auto py-6 sm:p-8 rounded-3xl border border-blue-100 bg-white shadow-xl shadow-blue-900/5 ring-1 ring-blue-50">
          
          {authMode === 'login' ? (
            /* =======================================================
               A) STANDARD LOGIN VIEW
               ======================================================= */
            <>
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
                  Connexion Sécurisée
                </span>
              </div>

              {/* Title & subtitle */}
              <div className="space-y-1">
                <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                  Connexion à votre Compte
                </h1>
                <p className="text-xs sm:text-sm text-slate-500">
                  Renseignez vos identifiants pour accéder à l'ensemble du portail.
                </p>
              </div>

              {/* Login Form */}
              <form onSubmit={handleLoginSubmit} className="space-y-4 text-xs">
                
                <div>
                  <label className="block text-slate-700 font-bold mb-1.5">
                    Adresse Email
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                      placeholder="votre.email@domaine.com"
                      className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium text-xs transition"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-slate-700 font-bold">
                      Mot de passe
                    </label>
                    <button
                      type="button"
                      onClick={handleStartForgotPassword}
                      className="text-[11px] font-semibold text-blue-600 hover:underline"
                    >
                      Mot de passe oublié ?
                    </button>
                  </div>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium text-xs transition"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-3 text-slate-400 hover:text-slate-600"
                      title={showPassword ? 'Masquer' : 'Afficher'}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-1">
                  <label className="flex items-center gap-2 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={e => setRememberMe(e.target.checked)}
                      className="rounded text-blue-600 focus:ring-blue-500 w-4 h-4"
                    />
                    <span className="text-slate-600 font-medium text-[11px]">Rester connecté sur cet appareil</span>
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 rounded-xl font-bold text-xs bg-blue-600 hover:bg-blue-700 hover:shadow-md hover:-translate-y-0.5 text-white shadow-xs transition-all duration-200 flex items-center justify-center gap-2 mt-2 group cursor-pointer"
                >
                  {loading ? (
                    <span>Vérification et connexion en cours...</span>
                  ) : (
                    <>
                      <span>Se Connecter au Portail</span>
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1.5 transition-transform duration-200" />
                    </>
                  )}
                </button>
              </form>

              <div className="space-y-3">
                <div className="relative flex items-center">
                  <span className="h-px flex-1 bg-slate-200" />
                  <span className="px-3 text-[10px] font-medium uppercase tracking-wide text-slate-400">
                    ou continuer avec
                  </span>
                  <span className="h-px flex-1 bg-slate-200" />
                </div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => handleSocialLogin('Google')}
                    className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500"
                  >
                    <svg className="h-4 w-4" viewBox="0 0 48 48" aria-hidden="true">
                      <path fill="#4285F4" d="M43.6 24.5c0-1.6-.1-3.1-.4-4.5H24v9h11c-.5 2.9-2.1 5.3-4.5 6.9v5.7h7.3c4.3-3.9 6.8-9.7 6.8-17.1Z" />
                      <path fill="#34A853" d="M24 44c5.9 0 10.8-2 14.4-5.4l-7.3-5.7c-2 1.3-4.5 2.1-7.1 2.1-5.5 0-10.2-3.7-11.9-8.7H4.6v5.8C8.2 38.3 15.5 44 24 44Z" />
                      <path fill="#FBBC05" d="M12.1 26.2a12 12 0 0 1 0-7.6v-5.8H4.6a20 20 0 0 0 0 19.2l7.5-5.8Z" />
                      <path fill="#EA4335" d="M24 12c3.2 0 6 1.1 8.2 3.2l6.1-6.1C34.6 5.5 29.7 3.5 24 3.5 15.5 3.5 8.2 9.2 4.6 16.8l7.5 5.8c1.7-5 6.4-8.6 11.9-8.6Z" />
                    </svg>
                    Continuer avec Google
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSocialLogin('GitHub')}
                    className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500"
                  >
                    <Github className="h-4 w-4" aria-hidden="true" />
                    Continuer avec GitHub
                  </button>
                </div>
                <p className="text-center text-[10px] leading-relaxed text-slate-400">
                  La connexion par fournisseur devra être configurée côté serveur.
                </p>
              </div>

              {/* Switch to Register */}
              <div className="pt-4 border-t border-slate-100 text-center">
                <p className="text-xs text-slate-600">
                  Vous n'avez pas encore de compte ?{' '}
                  <button
                    onClick={() => setActiveTab('register')}
                    className="font-bold text-blue-600 hover:underline"
                  >
                    Créer un compte gratuitement
                  </button>
                </p>
              </div>
            </>
          ) : (
            /* =======================================================
               B) FORGOT PASSWORD FLOW (3 ÉTAPES : EMAIL, OTP, NOUVEAU MDP)
               ======================================================= */
            <>
              {/* Top back button */}
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setAuthMode('login')}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-blue-600 transition"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Retour à la connexion</span>
                </button>

                <span className="text-[11px] font-bold text-blue-700 bg-blue-50 border border-blue-200 px-2.5 py-0.5 rounded-full">
                  Étape {resetStep} sur 3
                </span>
              </div>

              {/* Step Progression Bar */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[11px] font-bold text-slate-500">
                  <span className={resetStep >= 1 ? 'text-blue-600' : ''}>1. Email</span>
                  <span className={resetStep >= 2 ? 'text-blue-600' : ''}>2. Code OTP</span>
                  <span className={resetStep >= 3 ? 'text-blue-600' : ''}>3. Nouveau Mot de Passe</span>
                </div>
                <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden flex">
                  <div
                    className="bg-blue-600 h-full transition-all duration-300"
                    style={{ width: `${(resetStep / 3) * 100}%` }}
                  />
                </div>
              </div>

              {/* SUCCESS STATE */}
              {resetSuccess ? (
                <div className="py-6 text-center space-y-4 animate-scale-bounce">
                  <div className="w-16 h-16 bg-emerald-50 border border-emerald-200 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-sm animate-pulse-subtle">
                    <CheckCircle className="w-9 h-9" />
                  </div>
                  <div className="space-y-1">
                    <h2 className="text-xl sm:text-2xl font-black text-slate-900">
                      Mot de passe réinitialisé !
                    </h2>
                    <p className="text-xs text-slate-500 max-w-sm mx-auto">
                      Votre nouveau mot de passe a été enregistré avec succès. Vous pouvez dès à présent vous connecter.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleFinishReset}
                    className="w-full py-3 rounded-xl font-bold text-xs bg-blue-600 hover:bg-blue-700 text-white shadow-xs hover:shadow-md hover:scale-102 transition-all flex items-center justify-center gap-2 mt-4 cursor-pointer"
                  >
                    <span>Se connecter avec le nouveau mot de passe</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <>
                  {/* =======================================================
                      ÉTAPE 1 : EMAIL
                      ======================================================= */}
                  {resetStep === 1 && (
                    <form onSubmit={handleStep1EmailSubmit} className="space-y-4 text-xs animate-step-slide">
                      <div className="space-y-1">
                        <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                          Mot de passe oublié ?
                        </h2>
                        <p className="text-xs text-slate-500">
                          Saisissez votre adresse email. Nous allons vous envoyer un code OTP de vérification à 6 chiffres.
                        </p>
                      </div>

                      <div>
                        <label className="block text-slate-700 font-bold mb-1.5">
                          Adresse Email du compte
                        </label>
                        <div className="relative">
                          <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                          <input
                            type="email"
                            required
                            value={resetEmail}
                            onChange={e => setResetEmail(e.target.value)}
                            placeholder="votre.email@domaine.com"
                            className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium text-xs transition duration-200"
                          />
                        </div>
                      </div>

                      <button
                        type="submit"
                        className="w-full py-3 rounded-xl font-bold text-xs bg-blue-600 hover:bg-blue-700 text-white shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 flex items-center justify-center gap-2 mt-2 cursor-pointer group"
                      >
                        <span>Envoyer le Code OTP</span>
                        <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                      </button>
                    </form>
                  )}

                  {/* =======================================================
                      ÉTAPE 2 : CODE OTP
                      ======================================================= */}
                  {resetStep === 2 && (
                    <form onSubmit={handleStep2OtpSubmit} className="space-y-4 text-xs animate-step-slide">
                      <div className="space-y-1">
                        <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                          Entrez votre code OTP
                        </h2>
                        <p className="text-xs text-slate-500">
                          Un code de validation à 6 chiffres a été envoyé à <strong>{resetEmail}</strong>.
                        </p>
                      </div>

                      {/* Demo OTP Helper Box with Pulse Animation */}
                      <div className="p-3.5 rounded-2xl bg-blue-50 border border-blue-200 text-blue-900 flex items-center justify-between gap-2 shadow-xs">
                        <div>
                          <div className="text-[10px] font-bold uppercase tracking-wider text-blue-600 flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-blue-600 animate-ping" />
                            <span>Code de simulation Démo</span>
                          </div>
                          <div className="font-mono text-base font-black tracking-widest text-blue-900">
                            {generatedOtp}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => setOtpCode(generatedOtp)}
                          className="px-3 py-1.5 rounded-lg bg-blue-600 text-white text-[11px] font-bold hover:bg-blue-700 hover:scale-105 transition shadow-xs cursor-pointer"
                        >
                          Remplir
                        </button>
                      </div>

                      <div>
                        <label className="block text-slate-700 font-bold mb-1.5 text-center">
                          Code de vérification (6 chiffres)
                        </label>
                        <input
                          type="text"
                          required
                          maxLength={6}
                          value={otpCode}
                          onChange={e => setOtpCode(e.target.value.replace(/\D/g, ''))}
                          placeholder="••••••"
                          className="w-full text-center tracking-[0.4em] font-mono text-xl py-3 rounded-xl bg-white border border-slate-300 text-slate-900 placeholder:text-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 font-bold transition"
                        />
                      </div>

                      <div className="flex items-center justify-between text-[11px]">
                        <button
                          type="button"
                          onClick={() => setResetStep(1)}
                          className="text-slate-500 hover:text-slate-800 font-semibold"
                        >
                          ← Changer d'email
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            const newOtp = Math.floor(100000 + Math.random() * 900000).toString();
                            setGeneratedOtp(newOtp);
                            showToast(`Nouveau code généré : ${newOtp}`);
                          }}
                          className="text-blue-600 hover:underline font-bold flex items-center gap-1"
                        >
                          <RefreshCw className="w-3 h-3" />
                          <span>Renvoyer le code</span>
                        </button>
                      </div>

                      <button
                        type="submit"
                        className="w-full py-3 rounded-xl font-bold text-xs bg-blue-600 hover:bg-blue-700 text-white shadow-xs hover:shadow-md transition flex items-center justify-center gap-2 mt-2"
                      >
                        <span>Valider le Code OTP</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </form>
                  )}

                  {/* =======================================================
                      ÉTAPE 3 : NOUVEAU MOT DE PASSE + CONFIRMATION
                      ======================================================= */}
                  {resetStep === 3 && (
                    <form onSubmit={handleStep3PasswordSubmit} className="space-y-4 text-xs animate-step-slide">
                      <div className="space-y-1">
                        <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                          Nouveau Mot de Passe
                        </h2>
                        <p className="text-xs text-slate-500">
                          Définissez votre nouveau mot de passe sécurisé (au moins 6 caractères).
                        </p>
                      </div>

                      {/* New password input */}
                      <div>
                        <label className="block text-slate-700 font-bold mb-1.5">
                          Nouveau mot de passe
                        </label>
                        <div className="relative">
                          <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                          <input
                            type={showNewPassword ? 'text' : 'password'}
                            required
                            value={newPassword}
                            onChange={e => setNewPassword(e.target.value)}
                            placeholder="Au moins 6 caractères"
                            className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium text-xs transition duration-200"
                          />
                          <button
                            type="button"
                            onClick={() => setShowNewPassword(!showNewPassword)}
                            className="absolute right-3 top-3 text-slate-400 hover:text-slate-600 transition"
                            title={showNewPassword ? 'Masquer' : 'Afficher'}
                          >
                            {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>
                      </div>

                      {/* Confirm new password input */}
                      <div>
                        <label className="block text-slate-700 font-bold mb-1.5">
                          Confirmer le nouveau mot de passe
                        </label>
                        <div className="relative">
                          <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                          <input
                            type={showConfirmPassword ? 'text' : 'password'}
                            required
                            value={confirmPassword}
                            onChange={e => setConfirmPassword(e.target.value)}
                            placeholder="Répétez le nouveau mot de passe"
                            className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium text-xs transition duration-200"
                          />
                          <button
                            type="button"
                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                            className="absolute right-3 top-3 text-slate-400 hover:text-slate-600 transition"
                            title={showConfirmPassword ? 'Masquer' : 'Afficher'}
                          >
                            {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>
                      </div>

                      {/* Password matching feedback */}
                      {confirmPassword && (
                        <div className={`flex items-center gap-1.5 text-[11px] font-semibold animate-fade-in ${
                          newPassword === confirmPassword ? 'text-emerald-600' : 'text-red-500'
                        }`}>
                          {newPassword === confirmPassword ? (
                            <>
                              <Check className="w-3.5 h-3.5 animate-scale-bounce text-emerald-600" />
                              <span>Les mots de passe correspondent parfaitement.</span>
                            </>
                          ) : (
                            <span>Les mots de passe ne correspondent pas.</span>
                          )}
                        </div>
                      )}

                      <button
                        type="submit"
                        disabled={newPassword.length < 6 || newPassword !== confirmPassword}
                        className="w-full py-3 rounded-xl font-bold text-xs bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 flex items-center justify-center gap-2 mt-2 cursor-pointer group"
                      >
                        <span>Enregistrer le Nouveau Mot de Passe</span>
                        <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                      </button>
                    </form>
                  )}
                </>
              )}

              {/* Bottom return to login */}
              <div className="pt-4 border-t border-slate-100 text-center">
                <button
                  type="button"
                  onClick={() => setAuthMode('login')}
                  className="text-xs font-bold text-blue-600 hover:underline"
                >
                  Revenir à l'écran de connexion
                </button>
              </div>
            </>
          )}

        </div>

      </div>

    </div>
  );
};
