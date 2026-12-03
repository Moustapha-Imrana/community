import React, { useEffect, useRef, useState } from 'react';
import { useApp } from '../../app/providers/AppContext';
import { authService } from './authService';

interface GoogleCredentialResponse {
  credential: string;
}

interface GooglePromptNotification {
  isNotDisplayed: () => boolean;
  isSkippedMoment: () => boolean;
  getNotDisplayedReason: () => string;
}

interface GoogleIdentityServices {
  accounts: {
    id: {
      initialize: (options: {
        client_id: string;
        callback: (response: GoogleCredentialResponse) => void;
      }) => void;
      prompt: (callback: (notification: GooglePromptNotification) => void) => void;
    };
  };
}

declare global {
  interface Window {
    google?: GoogleIdentityServices;
  }
}

interface GoogleAuthButtonProps {
  agreeTerms?: boolean;
  requireTerms?: boolean;
}

let initializedGoogleClientId: string | null = null;
let handleGoogleCredential: ((credential: string) => Promise<void>) | null = null;

export const GoogleAuthButton: React.FC<GoogleAuthButtonProps> = ({
  agreeTerms = false,
  requireTerms = false,
}) => {
  const { loginWithTokens, showToast } = useApp();
  const [ready, setReady] = useState(false);
  const [loading, setLoading] = useState(false);
  const [setupError, setSetupError] = useState('');
  const [setupCredential, setSetupCredential] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirmation, setPasswordConfirmation] = useState('');
  const [settingPassword, setSettingPassword] = useState(false);
  const agreeTermsRef = useRef(agreeTerms);
  const actionsRef = useRef({ loginWithTokens, showToast });

  agreeTermsRef.current = agreeTerms;
  actionsRef.current = { loginWithTokens, showToast };

  useEffect(() => {
    const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
    if (!clientId) {
      setSetupError('Connexion Google non configurée.');
      return;
    }

    let cancelled = false;
    const scriptId = 'google-gsi';
    const script = document.getElementById(scriptId) as HTMLScriptElement | null;

    const processCredential = async (credential: string) => {
      try {
        const response = await authService.googleLogin(
          credential,
          agreeTermsRef.current
        );
        if (
          (response.code === 200 || response.code === 201) &&
          response.data?.password_setup_required
        ) {
          setSetupCredential(credential);
          return;
        }
        if (
          (response.code === 200 || response.code === 201) &&
          response.data?.access &&
          response.data.refresh &&
          response.data.user
        ) {
          actionsRef.current.loginWithTokens(
            response.data.access,
            response.data.refresh,
            response.data.user
          );
          actionsRef.current.showToast(
            response.data.created
              ? 'Compte créé avec Google !'
              : 'Connexion Google réussie !',
            'success'
          );
        } else {
          actionsRef.current.showToast(
            (response.data as { error?: string } | null)?.error ||
            response.message ||
            'Erreur lors de la connexion Google.',
            'error'
          );
        }
      } catch (error) {
        console.error('Erreur de connexion Google:', error);
        actionsRef.current.showToast(
          'Impossible de terminer la connexion avec Google.',
          'error'
        );
      } finally {
        setLoading(false);
      }
    };
    handleGoogleCredential = processCredential;

    const initializeGoogle = () => {
      if (cancelled || !window.google) return;

      if (initializedGoogleClientId !== clientId) {
        window.google.accounts.id.initialize({
          client_id: clientId,
          callback: ({ credential }) => {
            if (credential) void handleGoogleCredential?.(credential);
          },
        });
        initializedGoogleClientId = clientId;
      }
      setReady(true);
    };

    const handleScriptError = () => {
      if (!cancelled) setSetupError('Impossible de charger le service Google.');
    };

    if (window.google) {
      initializeGoogle();
    } else {
      const googleScript =
        script ||
        Object.assign(document.createElement('script'), {
          id: scriptId,
          src: 'https://accounts.google.com/gsi/client',
          async: true,
          defer: true,
        });
      googleScript.addEventListener('load', initializeGoogle);
      googleScript.addEventListener('error', handleScriptError);
      if (!script) document.head.appendChild(googleScript);
    }

    return () => {
      cancelled = true;
      if (handleGoogleCredential === processCredential) {
        handleGoogleCredential = null;
      }
      script?.removeEventListener('load', initializeGoogle);
      script?.removeEventListener('error', handleScriptError);
    };
  }, []);

  const handlePasswordSetup = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (password !== passwordConfirmation) {
      actionsRef.current.showToast('Les mots de passe ne correspondent pas.', 'error');
      return;
    }

    setSettingPassword(true);
    try {
      const response = await authService.googleSetPassword(setupCredential, password);
      if (
        response.code === 200 &&
        response.data?.access &&
        response.data.refresh &&
        response.data.user
      ) {
        setSetupCredential('');
        setPassword('');
        setPasswordConfirmation('');
        actionsRef.current.loginWithTokens(
          response.data.access,
          response.data.refresh,
          response.data.user
        );
        actionsRef.current.showToast(
          'Mot de passe créé et connexion réussie !',
          'success'
        );
        return;
      }

      const errorData = response.data as
        | { error?: string; new_password?: string[] }
        | null;
      actionsRef.current.showToast(
        errorData?.new_password?.join(' ') ||
          errorData?.error ||
          response.message ||
          'Impossible de définir votre mot de passe.',
        'error'
      );
    } catch (error) {
      console.error('Erreur lors de la création du mot de passe:', error);
      actionsRef.current.showToast(
        'Impossible de contacter le serveur. Réessayez.',
        'error'
      );
    } finally {
      setSettingPassword(false);
    }
  };

  const handleClick = () => {
    if (requireTerms && !agreeTerms) {
      showToast('Veuillez accepter la charte éthique et bénévole.', 'error');
      return;
    }
    if (!window.google) {
      showToast(setupError || 'Le service Google est indisponible.', 'error');
      return;
    }

    setLoading(true);
    window.google.accounts.id.prompt((notification) => {
      if (notification.isNotDisplayed()) {
        setLoading(false);
        showToast(
          `Google ne peut pas afficher la connexion (${notification.getNotDisplayedReason()}).`,
          'error'
        );
      } else if (notification.isSkippedMoment()) {
        setLoading(false);
      }
    });
  };

  if (setupCredential) {
    return (
      <form
        onSubmit={handlePasswordSetup}
        className="w-full space-y-3 rounded-xl border border-blue-100 bg-blue-50/60 p-4"
      >
        <div>
          <h3 className="text-sm font-bold text-slate-900">
            Créez le mot de passe de votre compte
          </h3>
          <p className="mt-1 text-xs text-slate-600">
            Choisissez un mot de passe pour cette application. Votre mot de passe Google
            n’est jamais demandé ni transmis.
          </p>
        </div>
        <input
          type="password"
          autoComplete="new-password"
          minLength={8}
          required
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          placeholder="Au moins 8 caractères"
          aria-label="Mot de passe de l’application"
          className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <input
          type="password"
          autoComplete="new-password"
          minLength={8}
          required
          value={passwordConfirmation}
          onChange={(event) => setPasswordConfirmation(event.target.value)}
          placeholder="Confirmer le mot de passe"
          aria-label="Confirmer le mot de passe de l’application"
          className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <div className="flex gap-2">
          <button
            type="submit"
            disabled={settingPassword || loading}
            className="flex-1 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {settingPassword ? 'Enregistrement...' : 'Créer le mot de passe et continuer'}
          </button>
          <button
            type="button"
            disabled={settingPassword}
            onClick={() => {
              setSetupCredential('');
              setPassword('');
              setPasswordConfirmation('');
            }}
            className="rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-xs font-semibold text-slate-600 disabled:opacity-60"
          >
            Annuler
          </button>
        </div>
      </form>
    );
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={!ready || loading}
      className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
      title={setupError || undefined}
    >
      {loading ? (
        <span>Connexion...</span>
      ) : (
        <>
          <svg className="h-4 w-4" viewBox="0 0 48 48" aria-hidden="true">
            <path fill="#4285F4" d="M43.6 24.5c0-1.6-.1-3.1-.4-4.5H24v9h11c-.5 2.9-2.1 5.3-4.5 6.9v5.7h7.3c4.3-3.9 6.8-9.7 6.8-17.1Z" />
            <path fill="#34A853" d="M24 44c5.9 0 10.8-2 14.4-5.4l-7.3-5.7c-2 1.3-4.5 2.1-7.1 2.1-5.5 0-10.2-3.7-11.9-8.7H4.6v5.8C8.2 38.3 15.5 44 24 44Z" />
            <path fill="#FBBC05" d="M12.1 26.2a12 12 0 0 1 0-7.6v-5.8H4.6a20 20 0 0 0 0 19.2l7.5-5.8Z" />
            <path fill="#EA4335" d="M24 12c3.2 0 6 1.1 8.2 3.2l6.1-6.1C34.6 5.5 29.7 3.5 24 3.5 15.5 3.5 8.2 9.2 4.6 16.8l7.5 5.8c1.7-5 6.4-8.6 11.9-8.6Z" />
          </svg>
          Continuer avec Google
        </>
      )}
    </button>
  );
};
