import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { authService } from '../../services/authService';
import {
  Mail,
  Lock,
  ArrowRight,
  Eye,
  EyeOff,
  Github,
  ArrowLeft,
  CheckCircle,
  RefreshCw,
  Check,
} from 'lucide-react';

declare global {
  interface Window {
    google?: any;
  }
}

export const LoginView: React.FC = () => {
  const { setActiveTab, showToast, loginWithToken } = useApp();

  // Mode: standard 'login' or 'forgot_password'
  const [authMode, setAuthMode] = useState<'login' | 'forgot_password'>('login');

  // Standard Login States
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);

  // Social loading
  const [socialLoading, setSocialLoading] = useState<'google' | 'github' | null>(null);

  // Forgot Password States
  const [resetStep, setResetStep] = useState<1 | 2 | 3>(1);
  const [resetEmail, setResetEmail] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [resetSuccess, setResetSuccess] = useState(false);

  // ======================================================
  // GOOGLE LOGIN
  // ======================================================
  useEffect(() => {
    const scriptId = 'google-gsi';
    if (document.getElementById(scriptId)) return;

    const script = document.createElement('script');
    script.id = scriptId;
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    document.body.appendChild(script);
  }, []);

  const handleGoogleLogin = () => {
    const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
    if (!clientId) {
      showToast('Google Client ID manquant dans le .env', 'error');
      return;
    }

    if (!window.google) {
      showToast('Script Google non chargé, réessaie dans quelques secondes.', 'error');
      return;
    }

    setSocialLoading('google');

    window.google.accounts.id.initialize({
      client_id: clientId,
      callback: async (response: any) => {
        try {
          const res = await authService.googleLogin(response.credential);

          if ((res.code === 200 || res.code === 201) && res.data) {
            loginWithToken(res.data.token, res.data.user);
            showToast(
              res.data.created
                ? 'Compte créé avec Google !'
                : 'Connexion Google réussie !',
              'success'
            );
            setActiveTab('dashboard');
          } else {
            const msg =
              (res.data as any)?.error ||
              res.message ||
              'Erreur lors de la connexion Google.';
            showToast(msg, 'error');
          }
        } catch (err) {
          console.error(err);
          showToast('Impossible de contacter le serveur.', 'error');
        } finally {
          setSocialLoading(null);
        }
      },
    });

    window.google.accounts.id.prompt();
  };

  // ======================================================
  // GITHUB LOGIN
  // ======================================================
  const handleGithubLogin = () => {
    const clientId = import.meta.env.VITE_GITHUB_CLIENT_ID;
    const redirectUri =
      import.meta.env.VITE_GITHUB_REDIRECT_URI ||
      `${window.location.origin}/auth/github/callback`;

    if (!clientId) {
      showToast('GitHub Client ID manquant dans le .env', 'error');
      return;
    }

    setSocialLoading('github');

    const githubAuthUrl = `https://github.com/login/oauth/authorize?client_id=${clientId}&redirect_uri=${encodeURIComponent(
      redirectUri
    )}&scope=user:email`;

    window.location.href = githubAuthUrl;
  };

  // ======================================================
  // LOGIN CLASSIQUE
  // ======================================================
  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email.trim() || !password.trim()) {
      showToast('Veuillez renseigner votre email et mot de passe.', 'error');
      return;
    }

    setLoading(true);

    try {
      const res = await authService.login({
        email: email.trim().toLowerCase(),
        password,
      });

      if (res.code === 200 && res.data) {
        loginWithToken(res.data.token, res.data.user);
        showToast(res.message || 'Connexion réussie !', 'success');
        setActiveTab('dashboard');
      } else {
        const errorData = res.data as any;
        const message =
          errorData?.error ||
          errorData?.non_field_errors?.[0] ||
          res.message ||
          'Identifiants incorrects.';
        showToast(message, 'error');
      }
    } catch (error) {
      console.error(error);
      showToast('Impossible de contacter le serveur.', 'error');
    } finally {
      setLoading(false);
    }
  };

  // ======================================================
  // FORGOT PASSWORD (API réelle)
  // ======================================================
  const handleStartForgotPassword = () => {
    setResetEmail(email.trim() || '');
    setResetStep(1);
    setResetSuccess(false);
    setOtpCode('');
    setNewPassword('');
    setConfirmPassword('');
    setAuthMode('forgot_password');
  };

  // Étape 1 : Demande du code OTP
  const handleStep1EmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetEmail.trim()) {
      showToast('Veuillez entrer votre adresse email.', 'error');
      return;
    }

    setLoading(true);
    try {
      const res = await authService.requestPasswordReset(resetEmail.trim().toLowerCase());
      if (res.code === 200) {
        setResetStep(2);
        showToast(res.message || 'Si un compte existe, un code a été envoyé.', 'success');
      } else {
        showToast(res.message || 'Erreur lors de l\'envoi du code.', 'error');
      }
    } catch {
      showToast('Impossible de contacter le serveur.', 'error');
    } finally {
      setLoading(false);
    }
  };

  // Étape 2 : Vérification du code OTP
  const handleStep2OtpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (otpCode.length !== 6) {
      showToast('Le code doit contenir 6 chiffres.', 'error');
      return;
    }

    setLoading(true);
    try {
      const res = await authService.verifyOTP(resetEmail.trim().toLowerCase(), otpCode);
      if (res.code === 200) {
        setResetStep(3);
        showToast('Code vérifié avec succès !', 'success');
      } else {
        showToast((res.data as any)?.error || res.message || 'Code invalide ou expiré.', 'error');
      }
    } catch {
      showToast('Impossible de contacter le serveur.', 'error');
    } finally {
      setLoading(false);
    }
  };

  // Étape 3 : Nouveau mot de passe
  const handleStep3PasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      showToast('Le mot de passe doit comporter au moins 6 caractères.', 'error');
      return;
    }
    if (newPassword !== confirmPassword) {
      showToast('Les mots de passe ne correspondent pas.', 'error');
      return;
    }

    setLoading(true);
    try {
      const res = await authService.resetPassword(
        resetEmail.trim().toLowerCase(),
        otpCode,
        newPassword
      );

      if (res.code === 200) {
        setResetSuccess(true);
        showToast(res.message || 'Mot de passe réinitialisé avec succès !', 'success');
      } else {
        showToast((res.data as any)?.error || res.message || 'Erreur lors de la réinitialisation.', 'error');
      }
    } catch {
      showToast('Impossible de contacter le serveur.', 'error');
    } finally {
      setLoading(false);
    }
  };

  // Renvoyer le code OTP
  const handleResendOTP = async () => {
    setLoading(true);
    try {
      const res = await authService.requestPasswordReset(resetEmail.trim().toLowerCase());
      if (res.code === 200) {
        showToast('Nouveau code envoyé !', 'success');
      } else {
        showToast(res.message || 'Erreur lors de l\'envoi.', 'error');
      }
    } catch {
      showToast('Impossible de contacter le serveur.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleFinishReset = () => {
    setEmail(resetEmail);
    setPassword('');
    setAuthMode('login');
    setResetStep(1);
    setResetSuccess(false);
  };

  return (
    <div className="w-full min-h-dvh bg-gradient-to-br from-blue-50/70 via-white to-slate-50 animate-fade-in">
      <div className="min-h-dvh w-full p-4 sm:p-8 lg:p-12 flex flex-col justify-between">
        {/* Mobile Header */}
        <div className="lg:hidden flex items-center justify-between pb-6 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white">
              <svg className="w-5 h-5 text-white" viewBox="0 0 100 100" fill="none">
                <polygon
                  points="50,15 85,32 85,68 50,85 15,68 15,32"
                  stroke="white"
                  strokeWidth="6"
                  strokeLinejoin="round"
                />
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

        {/* Form Container */}
        <div className="max-w-md mx-auto w-full space-y-6 my-auto py-6 sm:p-8 rounded-3xl border border-blue-100 bg-white shadow-xl shadow-blue-900/5 ring-1 ring-blue-50">
          {authMode === 'login' ? (
            /* ======================= LOGIN ======================= */
            <>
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

              <div className="space-y-1">
                <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                  Connexion à votre Compte
                </h1>
                <p className="text-xs sm:text-sm text-slate-500">
                  Renseignez vos identifiants pour accéder à l'ensemble du portail.
                </p>
              </div>

              <form onSubmit={handleLoginSubmit} className="space-y-4 text-xs">
                <div>
                  <label className="block text-slate-700 font-bold mb-1.5">Adresse Email</label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="votre.email@domaine.com"
                      className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium text-xs transition"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-slate-700 font-bold">Mot de passe</label>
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
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium text-xs transition"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-3 text-slate-400 hover:text-slate-600"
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
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="rounded text-blue-600 focus:ring-blue-500 w-4 h-4"
                    />
                    <span className="text-slate-600 font-medium text-[11px]">
                      Rester connecté sur cet appareil
                    </span>
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={loading || !!socialLoading}
                  className="w-full py-3 rounded-xl font-bold text-xs bg-blue-600 hover:bg-blue-700 hover:shadow-md hover:-translate-y-0.5 text-white shadow-xs transition-all duration-200 flex items-center justify-center gap-2 mt-2 group cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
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

              {/* Social Login */}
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
                    onClick={handleGoogleLogin}
                    disabled={!!socialLoading}
                    className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 disabled:opacity-60"
                  >
                    {socialLoading === 'google' ? (
                      <span>Connexion...</span>
                    ) : (
                      <>
                        <svg className="h-4 w-4" viewBox="0 0 48 48">
                          <path fill="#4285F4" d="M43.6 24.5c0-1.6-.1-3.1-.4-4.5H24v9h11c-.5 2.9-2.1 5.3-4.5 6.9v5.7h7.3c4.3-3.9 6.8-9.7 6.8-17.1Z" />
                          <path fill="#34A853" d="M24 44c5.9 0 10.8-2 14.4-5.4l-7.3-5.7c-2 1.3-4.5 2.1-7.1 2.1-5.5 0-10.2-3.7-11.9-8.7H4.6v5.8C8.2 38.3 15.5 44 24 44Z" />
                          <path fill="#FBBC05" d="M12.1 26.2a12 12 0 0 1 0-7.6v-5.8H4.6a20 20 0 0 0 0 19.2l7.5-5.8Z" />
                          <path fill="#EA4335" d="M24 12c3.2 0 6 1.1 8.2 3.2l6.1-6.1C34.6 5.5 29.7 3.5 24 3.5 15.5 3.5 8.2 9.2 4.6 16.8l7.5 5.8c1.7-5 6.4-8.6 11.9-8.6Z" />
                        </svg>
                        Continuer avec Google
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={handleGithubLogin}
                    disabled={!!socialLoading}
                    className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 disabled:opacity-60"
                  >
                    {socialLoading === 'github' ? (
                      <span>Redirection...</span>
                    ) : (
                      <>
                        <Github className="h-4 w-4" />
                        Continuer avec GitHub
                      </>
                    )}
                  </button>
                </div>
              </div>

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
            /* ======================= FORGOT PASSWORD ======================= */
            <>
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

              {resetSuccess ? (
                <div className="py-6 text-center space-y-4">
                  <div className="w-16 h-16 bg-emerald-50 border border-emerald-200 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                    <CheckCircle className="w-9 h-9" />
                  </div>
                  <div className="space-y-1">
                    <h2 className="text-xl sm:text-2xl font-black text-slate-900">
                      Mot de passe réinitialisé !
                    </h2>
                    <p className="text-xs text-slate-500 max-w-sm mx-auto">
                      Votre nouveau mot de passe a été enregistré avec succès. Vous pouvez maintenant vous connecter.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleFinishReset}
                    className="w-full py-3 rounded-xl font-bold text-xs bg-blue-600 hover:bg-blue-700 text-white shadow-xs transition-all flex items-center justify-center gap-2 mt-4"
                  >
                    <span>Se connecter avec le nouveau mot de passe</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <>
                  {/* ÉTAPE 1 */}
                  {resetStep === 1 && (
                    <form onSubmit={handleStep1EmailSubmit} className="space-y-4 text-xs">
                      <div className="space-y-1">
                        <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                          Mot de passe oublié ?
                        </h2>
                        <p className="text-xs text-slate-500">
                          Saisissez votre adresse email. Nous allons vous envoyer un code OTP à 6 chiffres.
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
                            onChange={(e) => setResetEmail(e.target.value)}
                            placeholder="votre.email@domaine.com"
                            className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium text-xs transition"
                          />
                        </div>
                      </div>
                      <button
                        type="submit"
                        disabled={loading}
                        className="w-full py-3 rounded-xl font-bold text-xs bg-blue-600 hover:bg-blue-700 text-white shadow-xs transition-all flex items-center justify-center gap-2 mt-2 disabled:opacity-60"
                      >
                        {loading ? (
                          <span>Envoi en cours...</span>
                        ) : (
                          <>
                            <span>Envoyer le Code OTP</span>
                            <ArrowRight className="w-4 h-4" />
                          </>
                        )}
                      </button>
                    </form>
                  )}

                  {/* ÉTAPE 2 */}
                  {resetStep === 2 && (
                    <form onSubmit={handleStep2OtpSubmit} className="space-y-4 text-xs">
                      <div className="space-y-1">
                        <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                          Entrez votre code OTP
                        </h2>
                        <p className="text-xs text-slate-500">
                          Un code a été envoyé à <strong>{resetEmail}</strong>.
                        </p>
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
                          onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                          placeholder="••••••"
                          className="w-full text-center tracking-[0.4em] font-mono text-xl py-3 rounded-xl bg-white border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 font-bold"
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
                          onClick={handleResendOTP}
                          disabled={loading}
                          className="text-blue-600 hover:underline font-bold flex items-center gap-1 disabled:opacity-50"
                        >
                          <RefreshCw className="w-3 h-3" />
                          <span>Renvoyer le code</span>
                        </button>
                      </div>

                      <button
                        type="submit"
                        disabled={loading || otpCode.length !== 6}
                        className="w-full py-3 rounded-xl font-bold text-xs bg-blue-600 hover:bg-blue-700 text-white shadow-xs transition flex items-center justify-center gap-2 mt-2 disabled:opacity-60"
                      >
                        {loading ? (
                          <span>Vérification...</span>
                        ) : (
                          <>
                            <span>Valider le Code OTP</span>
                            <ArrowRight className="w-4 h-4" />
                          </>
                        )}
                      </button>
                    </form>
                  )}

                  {/* ÉTAPE 3 */}
                  {resetStep === 3 && (
                    <form onSubmit={handleStep3PasswordSubmit} className="space-y-4 text-xs">
                      <div className="space-y-1">
                        <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                          Nouveau Mot de Passe
                        </h2>
                        <p className="text-xs text-slate-500">
                          Définissez votre nouveau mot de passe (min. 6 caractères).
                        </p>
                      </div>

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
                            onChange={(e) => setNewPassword(e.target.value)}
                            placeholder="Au moins 6 caractères"
                            className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-white border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium text-xs"
                          />
                          <button
                            type="button"
                            onClick={() => setShowNewPassword(!showNewPassword)}
                            className="absolute right-3 top-3 text-slate-400"
                          >
                            {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>
                      </div>

                      <div>
                        <label className="block text-slate-700 font-bold mb-1.5">
                          Confirmer le mot de passe
                        </label>
                        <div className="relative">
                          <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                          <input
                            type={showConfirmPassword ? 'text' : 'password'}
                            required
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            placeholder="Répétez le mot de passe"
                            className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-white border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium text-xs"
                          />
                          <button
                            type="button"
                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                            className="absolute right-3 top-3 text-slate-400"
                          >
                            {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>
                      </div>

                      {confirmPassword && (
                        <div
                          className={`flex items-center gap-1.5 text-[11px] font-semibold ${
                            newPassword === confirmPassword ? 'text-emerald-600' : 'text-red-500'
                          }`}
                        >
                          {newPassword === confirmPassword ? (
                            <>
                              <Check className="w-3.5 h-3.5" />
                              <span>Les mots de passe correspondent.</span>
                            </>
                          ) : (
                            <span>Les mots de passe ne correspondent pas.</span>
                          )}
                        </div>
                      )}

                      <button
                        type="submit"
                        disabled={loading || newPassword.length < 6 || newPassword !== confirmPassword}
                        className="w-full py-3 rounded-xl font-bold text-xs bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white shadow-xs transition flex items-center justify-center gap-2 mt-2"
                      >
                        {loading ? (
                          <span>Enregistrement...</span>
                        ) : (
                          <>
                            <span>Enregistrer le Nouveau Mot de Passe</span>
                            <ArrowRight className="w-4 h-4" />
                          </>
                        )}
                      </button>
                    </form>
                  )}
                </>
              )}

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