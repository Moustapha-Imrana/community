import React from 'react';
import { ArrowLeft, Code2, Lightbulb, Trophy, Users, Wrench } from 'lucide-react';
import { useApp } from '../../context/AppContext';

const developmentAreas = [
  {
    icon: Lightbulb,
    title: 'Des défis concrets',
    description: 'Des sujets inspirés des besoins et des idées de la communauté.'
  },
  {
    icon: Users,
    title: 'La force du collectif',
    description: 'La possibilité de réfléchir et de construire avec d’autres membres.'
  },
  {
    icon: Trophy,
    title: 'Valoriser les réalisations',
    description: 'Un espace pour présenter les projets et célébrer le travail accompli.'
  }
];

export const ChallengeView: React.FC = () => {
  const { setActiveTab } = useApp();

  return (
    <main className="w-full flex-1 bg-white px-4 py-8 text-slate-900 animate-fade-in sm:px-5 lg:px-6 xl:px-8">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-6">
        <button
          type="button"
          onClick={() => setActiveTab('home')}
          className="inline-flex w-fit items-center gap-2 rounded-lg px-2 py-1.5 text-xs font-semibold text-slate-500 transition hover:bg-slate-100 hover:text-blue-700"
        >
          <ArrowLeft className="h-4 w-4" />
          Retour au tableau de bord
        </button>

        <section className="relative overflow-hidden rounded-3xl border border-blue-100 bg-gradient-to-br from-blue-50 via-white to-indigo-50 p-6 sm:p-10">
          <div className="pointer-events-none absolute -right-10 -top-10 h-56 w-56 rounded-full bg-blue-100/60 blur-3xl" />
          <div className="relative max-w-3xl space-y-5">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-lg shadow-blue-600/20">
              <Trophy className="h-7 w-7" />
            </div>

            <div className="inline-flex items-center gap-2 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-amber-800">
              <Wrench className="h-3.5 w-3.5" />
              Fonctionnalité en développement
            </div>

            <div className="space-y-3">
              <h1 className="text-3xl font-black tracking-tight text-slate-900 sm:text-4xl">
                La Cellule Challenge
              </h1>
              <p className="max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
                Nous préparons un espace dédié aux défis technologiques et aux projets collaboratifs de la communauté. La page est encore en cours de développement : les inscriptions et les défis ne sont pas encore disponibles.
              </p>
            </div>

            <div className="flex items-center gap-2 text-xs font-medium text-blue-800">
              <Code2 className="h-4 w-4 shrink-0" />
              <span>Nous construisons cette expérience étape par étape.</span>
            </div>
          </div>
        </section>

        <section className="space-y-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Ce que nous préparons</h2>
            <p className="mt-1 text-xs text-slate-500">
              Les grandes lignes de l’expérience, amenées à évoluer avec la communauté.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {developmentAreas.map(({ icon: Icon, title, description }) => (
              <article
                key={title}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs"
              >
                <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="text-sm font-bold text-slate-900">{title}</h3>
                <p className="mt-2 text-xs leading-relaxed text-slate-600">{description}</p>
              </article>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
};
