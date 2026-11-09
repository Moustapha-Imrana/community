import React from 'react';
import { Link } from 'react-router-dom';

export const NotFoundView: React.FC = () => (
  <main className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-white p-8 text-center">
    <p className="text-sm font-bold uppercase tracking-widest text-blue-600">Erreur 404</p>
    <h1 className="text-3xl font-black text-slate-900">Page introuvable</h1>
    <p className="max-w-md text-sm text-slate-600">
      Cette adresse ne correspond à aucune page de La Cellule.
    </p>
    <Link
      to="/"
      className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white hover:bg-blue-700"
    >
      Retour à l’accueil
    </Link>
  </main>
);
