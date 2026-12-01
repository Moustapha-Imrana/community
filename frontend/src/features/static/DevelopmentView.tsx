import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Construction, Wrench } from 'lucide-react';

interface DevelopmentViewProps {
  title: string;
}

export const DevelopmentView: React.FC<DevelopmentViewProps> = ({ title }) => {
  const navigate = useNavigate();

  return (
    <main className="w-full flex-1 bg-white px-4 py-8 text-slate-900 animate-fade-in sm:px-5 lg:px-6 xl:px-8">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-6">
        <button
          type="button"
          onClick={() => navigate('/home')}
          className="inline-flex w-fit items-center gap-2 rounded-lg px-2 py-1.5 text-xs font-semibold text-slate-500 transition hover:bg-slate-100 hover:text-blue-700"
        >
          <ArrowLeft className="h-4 w-4" />
          Retour au tableau de bord
        </button>

        <section className="relative overflow-hidden rounded-3xl border border-blue-100 bg-gradient-to-br from-blue-50 via-white to-indigo-50 p-6 sm:p-10">
          <div className="pointer-events-none absolute -right-10 -top-10 h-56 w-56 rounded-full bg-blue-100/60 blur-3xl" />
          <div className="relative max-w-3xl space-y-5">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-lg shadow-blue-600/20">
              <Construction className="h-7 w-7" />
            </div>

            <div className="inline-flex items-center gap-2 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-amber-800">
              <Wrench className="h-3.5 w-3.5" />
              Fonctionnalité en développement
            </div>

            <div className="space-y-3">
              <h1 className="text-3xl font-black tracking-tight text-slate-900 sm:text-4xl">
                {title}
              </h1>
              <p className="max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
                Cette page est en cours de développement. Nous préparons cet espace et il sera
                disponible prochainement.
              </p>
            </div>

            <div className="flex items-center gap-2 text-xs font-medium text-blue-800">
              <Construction className="h-4 w-4 shrink-0" />
              <span>Merci de votre patience, cette fonctionnalité arrive bientôt.</span>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
};
