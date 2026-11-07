import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { authService } from '../../services/authService';
import { Loader2, CheckCircle, XCircle } from 'lucide-react';

export const GithubCallbackView: React.FC = () => {
  const { loginWithTokens, showToast } = useApp();
  const navigate = useNavigate();
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [message, setMessage] = useState('Connexion avec GitHub en cours...');
  const callbackStarted = useRef(false);

  useEffect(() => {
    if (callbackStarted.current) return;
    callbackStarted.current = true;

    const handleCallback = async () => {
      try {
        const urlParams = new URLSearchParams(window.location.search);
        const code = urlParams.get('code');
        const error = urlParams.get('error');
        const state = urlParams.get('state');
        const expectedState = sessionStorage.getItem('github_oauth_state');
        sessionStorage.removeItem('github_oauth_state');

        if (!state || !expectedState || state !== expectedState) {
          throw new Error('État de sécurité GitHub invalide. Relancez la connexion.');
        }

        navigate('/auth/github/callback', { replace: true });

        if (error) {
          sessionStorage.removeItem('auth_return_to');
          setStatus('error');
          setMessage('Autorisation GitHub refusée.');
          showToast('Connexion GitHub annulée.', 'error');
          setTimeout(() => navigate('/login', { replace: true }), 2500);
          return;
        }

        if (!code) {
          sessionStorage.removeItem('auth_return_to');
          setStatus('error');
          setMessage('Code GitHub manquant.');
          showToast('Code d\'autorisation manquant.', 'error');
          setTimeout(() => navigate('/login', { replace: true }), 2500);
          return;
        }

        const res = await authService.githubLogin(code, true);

        if ((res.code === 200 || res.code === 201) && res.data) {
          // Utilisation de loginWithTokens avec access et refresh
          loginWithTokens(res.data.access, res.data.refresh, res.data.user);

          setStatus('success');
          setMessage(
            res.data.created
              ? 'Compte créé avec succès via GitHub !'
              : 'Connexion GitHub réussie !'
          );

          showToast(
            res.data.created
              ? 'Compte créé avec GitHub !'
              : 'Connexion GitHub réussie !',
            'success'
          );

        } else {
          sessionStorage.removeItem('auth_return_to');
          const errorMsg =
            (res.data as any)?.error ||
            res.message ||
            'Erreur lors de la connexion GitHub.';

          setStatus('error');
          setMessage(errorMsg);
          showToast(errorMsg, 'error');
          setTimeout(() => navigate('/login', { replace: true }), 3000);
        }
      } catch (err) {
        sessionStorage.removeItem('auth_return_to');
        console.error('Erreur de callback GitHub:', err);
        setStatus('error');
        const errorMessage =
          err instanceof Error ? err.message : 'Impossible de contacter le serveur.';
        setMessage(errorMessage);
        showToast(errorMessage, 'error');
        setTimeout(() => navigate('/login', { replace: true }), 3000);
      }
    };

    handleCallback();
  }, [loginWithTokens, navigate, showToast]);

  return (
    <div className="min-h-dvh w-full flex items-center justify-center bg-gradient-to-br from-blue-50/70 via-white to-slate-50">
      <div className="max-w-md w-full mx-4 p-8 rounded-3xl border border-blue-100 bg-white shadow-xl shadow-blue-900/5 text-center space-y-6">
        <div className="flex justify-center">
          {status === 'loading' && (
            <div className="w-16 h-16 rounded-full bg-blue-50 border border-blue-200 flex items-center justify-center">
              <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
            </div>
          )}
          {status === 'success' && (
            <div className="w-16 h-16 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center">
              <CheckCircle className="w-8 h-8 text-emerald-600" />
            </div>
          )}
          {status === 'error' && (
            <div className="w-16 h-16 rounded-full bg-red-50 border border-red-200 flex items-center justify-center">
              <XCircle className="w-8 h-8 text-red-600" />
            </div>
          )}
        </div>

        <div className="space-y-2">
          <h1 className="text-xl font-black text-slate-900">
            {status === 'loading' && 'Connexion en cours...'}
            {status === 'success' && 'Succès !'}
            {status === 'error' && 'Erreur'}
          </h1>
          <p className="text-sm text-slate-500">{message}</p>
        </div>

        {status === 'loading' && (
          <p className="text-xs text-slate-400">
            Finalisation de votre connexion GitHub...
          </p>
        )}
      </div>
    </div>
  );
};