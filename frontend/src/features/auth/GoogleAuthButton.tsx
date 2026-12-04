import React, { useEffect, useRef, useState } from 'react';
import { useApp } from '../../app/providers/AppContext';
import { authService, GOOGLE_PASSWORD_SETUP_NOTICE_KEY } from './authService';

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
          response.data?.access &&
          response.data.refresh &&
          response.data.user
        ) {
          if (!response.data.user.has_password) {
            sessionStorage.setItem(GOOGLE_PASSWORD_SETUP_NOTICE_KEY, '1');
          }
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
