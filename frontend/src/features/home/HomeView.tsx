import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../app/providers/AppContext';
import {
  Calendar,
  MapPin,
  Clock,
  ArrowRight,
  Sparkles,
  CheckCircle,
  Vote,
  Code2,
  Ticket,
  MessageSquare,
  FileText,
  ChevronRight,
  BookOpen
} from 'lucide-react';
import { EventRegisterModal } from '../../features/events/EventRegisterModal';

export const HomeView: React.FC = () => {
  const {
    currentUser,
    events,
    eventsLoading,
    eventsError,
    projects,
    projectsLoading,
    projectsError,
    trainingResources,
    trainingResourcesLoading,
    trainingResourcesError,
    forumQuestions,
    forumQuestionsLoading,
    forumQuestionsError,
    registrations,
    registrationsLoading,
    registrationsError,
    workshopPoll,
    votePollOption,
    hasVotedPoll,
    workshopPollLoading,
    workshopPollError,
    showToast
  } = useApp();
  const navigate = useNavigate();

  const [registerModalOpen, setRegisterModalOpen] = useState(false);
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 60_000);
    return () => window.clearInterval(timer);
  }, []);

  const greeting = now.getHours() >= 18 || now.getHours() < 5 ? 'Bonsoir' : 'Bonjour';
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  const upcomingEvents = events.filter((event) => event.date >= today);
  const featuredEvent =
    upcomingEvents.find((event) => event.isFeatured) ?? upcomingEvents[0];
  const userRegistration = registrations.find(
    (registration) => registration.event === featuredEvent?.id
  );

  const totalPollVotes = workshopPoll.reduce((acc, curr) => acc + curr.votes, 0);

  return (
    <div className="w-full min-h-screen bg-white text-slate-900 pb-16 animate-fade-in">

      {/* ========================================================
          1. HEADER DASHBOARD : INTÉGRÉ DIRECTEMENT À LA PAGE
          (Pleine largeur, fluide, s'intègre naturellement)
          ======================================================== */}
      <section className="mx-4 mt-4 rounded-2xl border border-slate-200 bg-white px-4 py-7 shadow-2xs sm:mx-5 sm:px-5 lg:mx-6 lg:px-6 xl:mx-8 xl:px-8">
        <div className="space-y-6">

          {/* Top Greeting row */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-bold">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span>Portail Membre Actif</span>
                </span>
                <span className="text-xs text-slate-500 font-medium">
                  • {currentUser?.city || 'Niamey'}, Niger
                </span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                {greeting}, {currentUser?.firstName || 'Membre'} 👋
              </h1>

              <p className="text-xs sm:text-sm text-slate-600">
                Bienvenue sur votre tableau de bord technique. Retrouvez vos ateliers, fiches hors-ligne et discussions communautaires.
              </p>
            </div>

            {/* Direct CTA buttons */}
            <div className="flex items-center gap-2.5 shrink-0 self-start md:self-auto">
              <button
                onClick={() => navigate('/events')}
                className="px-4 py-2.5 rounded-xl font-bold text-xs bg-blue-600 hover:bg-blue-700 text-white shadow-xs hover:shadow-md transition flex items-center gap-2 cursor-pointer"
              >
                <Calendar className="w-4 h-4" />
                <span>Réserver un Atelier</span>
              </button>

              <button
                onClick={() => navigate('/forum')}
                className="px-4 py-2.5 rounded-xl font-semibold text-xs bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 transition flex items-center gap-2 cursor-pointer"
              >
                <MessageSquare className="w-4 h-4 text-blue-600" />
                <span>Poser une question</span>
              </button>
            </div>
          </div>

          {/* 4 Professional KPI Cards across the screen */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 pt-1">

            {/* Card 1 */}
            <div
              onClick={() => navigate('/events')}
              className="p-4 rounded-xl bg-slate-50/80 border border-slate-200 hover:border-blue-400 hover:bg-blue-50/30 transition-all cursor-pointer group"
            >
              <div className="flex items-center justify-between text-slate-500 mb-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-600">Mes Inscriptions</span>
                <Ticket className="w-4 h-4 text-blue-600 group-hover:scale-110 transition-transform" />
              </div>
              <div className="text-2xl sm:text-3xl font-black text-slate-900 font-mono">
                {registrationsLoading ? '…' : registrationsError ? '—' : registrations.length}
              </div>
              <div className={`text-[11px] font-semibold mt-0.5 ${registrationsError ? 'text-red-700' : 'text-blue-600'}`}>
                {registrationsError || (registrations.length > 0 ? 'Inscriptions confirmées' : 'Aucune inscription')}
              </div>
            </div>

            {/* Card 2 */}
            <div
              onClick={() => navigate('/trainings')}
              className="p-4 rounded-xl bg-slate-50/80 border border-slate-200 hover:border-blue-400 hover:bg-blue-50/30 transition-all cursor-pointer group"
            >
              <div className="flex items-center justify-between text-slate-500 mb-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-600">Fiches Disponibles</span>
                <FileText className="w-4 h-4 text-blue-600 group-hover:scale-110 transition-transform" />
              </div>
              <div className="text-2xl sm:text-3xl font-black text-slate-900 font-mono">
                {trainingResourcesLoading ? '…' : trainingResourcesError ? '—' : trainingResources.length}
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5">
                Ressources documentaires
              </div>
            </div>

            {/* Card 3 */}
            <div
              onClick={() => navigate('/forum')}
              className="p-4 rounded-xl bg-slate-50/80 border border-slate-200 hover:border-blue-400 hover:bg-blue-50/30 transition-all cursor-pointer group"
            >
              <div className="flex items-center justify-between text-slate-500 mb-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-600">Discussions Fada</span>
                <MessageSquare className="w-4 h-4 text-blue-600 group-hover:scale-110 transition-transform" />
              </div>
              <div className="text-2xl sm:text-3xl font-black text-slate-900 font-mono">
                {forumQuestionsLoading ? '…' : forumQuestionsError ? '—' : forumQuestions.length}
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5">
                {forumQuestionsError || 'Questions & entraide active'}
              </div>
            </div>

            {/* Card 4 */}
            <div
              onClick={() => navigate('/projects')}
              className="p-4 rounded-xl bg-slate-50/80 border border-slate-200 hover:border-blue-400 hover:bg-blue-50/30 transition-all cursor-pointer group"
            >
              <div className="flex items-center justify-between text-slate-500 mb-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-600">Projets Niger</span>
                <Code2 className="w-4 h-4 text-blue-600 group-hover:scale-110 transition-transform" />
              </div>
              <div className="text-2xl sm:text-3xl font-black text-slate-900 font-mono">
                {projectsLoading ? '…' : projectsError ? '—' : projects.length}
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5">
                {projectsError || 'Projets de la communauté'}
              </div>
            </div>

          </div>

        </div>
      </section>

      {/* ========================================================
          2. CONTENU PRINCIPAL DU DASHBOARD (PLEINE LARGEUR)
          ======================================================== */}
      <div className="w-full px-4 sm:px-5 lg:px-6 xl:px-8 2xl:px-8 py-8 space-y-8">

        {/* Grille principale : Prochain Atelier & Fiches vs Sondage & Rappels */}
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-6">

          {/* Left Column (8 cols) : Prochain Atelier & Fiches */}
          <div className="lg:col-span-8 space-y-6">

            {/* A) PROCHAIN ATELIER PRATIQUE */}
            <div className="bg-white border border-slate-200/90 rounded-2xl p-5 sm:p-6 shadow-2xs space-y-4">

              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-blue-600">
                    Événement à venir
                  </div>
                  <h2 className="text-lg sm:text-xl font-black text-slate-900">
                    Prochain événement{featuredEvent ? ` à ${featuredEvent.city}` : ''}
                  </h2>
                </div>

                <button
                  onClick={() => navigate('/events')}
                  className="text-xs font-bold text-blue-600 hover:text-blue-800 flex items-center gap-1 group cursor-pointer"
                >
                  <span>Agenda complet</span>
                  <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                </button>
              </div>

              {eventsLoading && (
                <p className="text-sm text-slate-500" role="status">Chargement des événements…</p>
              )}
              {eventsError && (
                <p className="text-sm text-red-700" role="alert">{eventsError}</p>
              )}
              {!eventsLoading && !eventsError && !featuredEvent && (
                <p className="text-sm text-slate-500">Aucun événement à venir pour le moment.</p>
              )}
              {featuredEvent && !eventsError && (
                <div className="p-4 sm:p-5 rounded-xl border border-blue-100 bg-blue-50/30 space-y-4">

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-600 text-white">
                        {featuredEvent.poleName || 'Atelier'}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1">
                        <CheckCircle className="w-3 h-3" />
                        <span>{featuredEvent.isOnline ? 'En ligne' : 'Présentiel'}</span>
                      </span>
                    </div>

                    <span className="text-xs font-semibold text-slate-500 font-mono">
                      {featuredEvent.category}
                    </span>
                  </div>

                  <div className="space-y-1">
                    <h3 className="text-base sm:text-lg font-bold text-slate-900">
                      {featuredEvent.title}
                    </h3>
                    <p className="text-xs text-slate-600 leading-relaxed line-clamp-2">
                      {featuredEvent.description}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs text-slate-600 pt-1">
                    <div className="flex items-center gap-2 p-2 rounded-lg bg-white border border-slate-200/80">
                      <Calendar className="w-4 h-4 text-blue-600 shrink-0" />
                      <span className="truncate">{new Date(featuredEvent.date).toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' })}</span>
                    </div>
                    <div className="flex items-center gap-2 p-2 rounded-lg bg-white border border-slate-200/80">
                      <Clock className="w-4 h-4 text-blue-600 shrink-0" />
                      <span className="truncate">{featuredEvent.time}</span>
                    </div>
                    <div className="flex items-center gap-2 p-2 rounded-lg bg-white border border-slate-200/80">
                      <MapPin className="w-4 h-4 text-blue-600 shrink-0" />
                      <span className="truncate">{featuredEvent.location}</span>
                    </div>
                  </div>

                  {/* Progress bar */}
                  <div className="space-y-1.5 pt-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-600 font-medium">Jauge de places réservées :</span>
                      <span className="font-bold text-blue-700 font-mono">
                        {featuredEvent.currentAttendees} / {featuredEvent.maxAttendees} inscrits ({Math.max(0, featuredEvent.maxAttendees - featuredEvent.currentAttendees)} places disponibles)
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-slate-200 overflow-hidden">
                      <div
                        className="h-full bg-blue-600 rounded-full transition-all duration-500"
                        style={{ width: `${featuredEvent.maxAttendees > 0 ? Math.min(100, (featuredEvent.currentAttendees / featuredEvent.maxAttendees) * 100) : 0}%` }}
                      />
                    </div>
                  </div>

                  {/* Bottom Registration status */}
                  <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-blue-100">
                    {registrationsLoading ? (
                      <p className="text-xs text-slate-500" role="status">Vérification de votre inscription…</p>
                    ) : userRegistration ? (
                      <div className="w-full flex items-center justify-between gap-2 p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs">
                        <div className="flex items-center gap-2 text-emerald-800 font-bold">
                          <CheckCircle className="w-4 h-4 text-emerald-600" />
                          <span>Vous êtes inscrit à cet événement.</span>
                        </div>
                        <button
                          onClick={() => navigate('/events')}
                          className="px-3 py-1 rounded-lg bg-emerald-600 text-white font-bold hover:bg-emerald-700 transition cursor-pointer"
                        >
                          Voir les événements
                        </button>
                      </div>
                    ) : (
                      <>
                        <span className="text-xs text-slate-500">
                          {featuredEvent.prerequisites.length > 0
                            ? featuredEvent.prerequisites.join(' • ')
                            : 'Consultez les informations de l’événement avant de vous inscrire.'}
                        </span>
                        <button
                          disabled={featuredEvent.currentAttendees >= featuredEvent.maxAttendees}
                          onClick={() => setRegisterModalOpen(true)}
                          className="w-full sm:w-auto px-5 py-2.5 rounded-xl font-bold text-xs bg-blue-600 hover:bg-blue-700 text-white shadow-xs transition flex items-center justify-center gap-2 cursor-pointer"
                        >
                          <Ticket className="w-4 h-4" />
                          <span>{featuredEvent.currentAttendees >= featuredEvent.maxAttendees ? 'Inscriptions complètes' : 'M’inscrire'}</span>
                        </button>
                      </>
                    )}
                  </div>

                </div>
              )}

            </div>

            {/* B) FICHES TECHNIQUES HORS-LIGNE (< 50 Ko) */}
            <div className="bg-white border border-slate-200/90 rounded-2xl p-5 sm:p-6 shadow-2xs space-y-4">

              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-blue-600">
                    Documentation Rapide
                  </div>
                  <h2 className="text-lg sm:text-xl font-black text-slate-900">
                    Fiches Techniques Hors-Ligne Recommandées
                  </h2>
                </div>

                <button
                  onClick={() => navigate('/trainings')}
                  className="text-xs font-bold text-blue-600 hover:text-blue-800 flex items-center gap-1 group cursor-pointer"
                >
                  <span>Toutes les fiches ({trainingResources.length})</span>
                  <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {trainingResourcesLoading && <p className="text-sm text-slate-500" role="status">Chargement des fiches…</p>}
                {trainingResourcesError && <p className="text-sm text-red-700" role="alert">{trainingResourcesError}</p>}
                {!trainingResourcesLoading && !trainingResourcesError && trainingResources.length === 0 && (
                  <p className="text-sm text-slate-500">Aucune fiche disponible pour le moment.</p>
                )}
                {trainingResources.slice(0, 4).map(res => (
                  <div
                    key={res.id}
                    className="p-4 rounded-xl border border-slate-200 hover:border-blue-400 hover:bg-blue-50/20 transition flex flex-col justify-between space-y-2.5 group cursor-default"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                          {res.level}
                        </span>
                        <span className="text-[10px] font-mono font-bold text-slate-500">
                          {res.downloadSizeKb} Ko
                        </span>
                      </div>

                      <h4 className="font-bold text-xs sm:text-sm text-slate-900 group-hover:text-blue-600 transition-colors">
                        {res.title}
                      </h4>

                      <p className="text-[11px] text-slate-500 line-clamp-2 leading-relaxed">
                        {res.summary}
                      </p>
                    </div>

                    <button
                      onClick={() => navigate('/trainings')}
                      className="w-full py-1.5 px-3 rounded-lg bg-slate-50 hover:bg-blue-600 hover:text-white text-slate-700 border border-slate-200 font-bold text-xs transition flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>Consulter la fiche</span>
                    </button>
                  </div>
                ))}
              </div>

            </div>

          </div>

          {/* Right Column (4 cols) : Sondage Live & raccourci événement */}
          <div className="lg:col-span-4 space-y-6">

            {/* A) SONDAGE LIVE COLLABORATIF */}
            <div className="bg-white border border-slate-200/90 rounded-2xl p-5 sm:p-6 shadow-2xs space-y-3.5">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-blue-600">
                  <Vote className="w-3.5 h-3.5" />
                  <span>Sondage Communautaire</span>
                </div>
                <h3 className="text-sm sm:text-base font-bold text-slate-900 leading-snug">
                  Prochain thème d'atelier ?
                </h3>
                <p className="text-[11px] text-slate-500">
                  Votez pour orienter le programme de code.
                </p>
              </div>

              <div className="space-y-2">
                {workshopPollLoading && (
                  <p className="text-xs text-slate-500" role="status">Chargement du sondage…</p>
                )}
                {workshopPollError && (
                  <p className="text-xs text-red-700" role="alert">{workshopPollError}</p>
                )}
                {!workshopPollLoading && !workshopPollError && workshopPoll.length === 0 && (
                  <p className="text-xs text-slate-500">Aucun sujet disponible pour le moment.</p>
                )}
                {workshopPoll.map(option => {
                  const pct = totalPollVotes > 0 ? Math.round((option.votes / totalPollVotes) * 100) : 0;
                  return (
                    <div
                      key={option.id}
                      onClick={hasVotedPoll || workshopPollLoading || workshopPollError ? undefined : () => {
                        void votePollOption(option.id).catch((error: unknown) => {
                          console.error('Erreur lors du vote pour un atelier.', error);
                          showToast(
                            error instanceof Error ? error.message : 'Impossible d’enregistrer votre vote.',
                            'error'
                          );
                        });
                      }}
                      className={`p-3 rounded-xl border border-slate-200 bg-white transition relative overflow-hidden group ${hasVotedPoll || workshopPollLoading || workshopPollError
                        ? 'cursor-default'
                        : 'hover:border-blue-400 cursor-pointer'
                        }`}
                    >
                      <div
                        className="absolute inset-y-0 left-0 bg-blue-50/70 transition-all duration-500 pointer-events-none"
                        style={{ width: `${pct}%` }}
                      />
                      <div className="relative flex items-center justify-between text-xs font-semibold">
                        <span className="text-slate-800 text-[11px] group-hover:text-blue-700">{option.title}</span>
                        <span className="text-blue-700 font-bold font-mono text-[11px]">{pct}%</span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {hasVotedPoll && (
                <div className="flex items-center gap-1.5 text-xs text-emerald-700 font-semibold pt-1">
                  <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Votre vote a bien été pris en compte.</span>
                </div>
              )}
            </div>

            {/* B) RACCOURCI VERS ORGANISER UN ÉVÉNEMENT */}
            <div className="p-4 rounded-2xl bg-gradient-to-br from-blue-50 to-indigo-50/40 border border-blue-200/80 space-y-2.5">
              <div className="flex items-center gap-2 text-blue-700 font-bold text-xs">
                <Sparkles className="w-4 h-4 text-amber-500" />
                <span>Vous souhaitez parrainer un événement ?</span>
              </div>
              <p className="text-[11px] text-slate-600 leading-relaxed">
                Organisez un atelier à votre nom, proposez un sujet technique ou sponsorisez les rafraîchissements des participants.
              </p>
              <button
                onClick={() => navigate('/contact')}
                className="w-full py-2 rounded-xl bg-white hover:bg-blue-600 hover:text-white text-blue-700 border border-blue-200 font-bold text-xs transition flex items-center justify-center gap-1.5 cursor-pointer shadow-2xs"
              >
                <span>Proposer un Événement</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

          </div>

        </div>

        {/* ========================================================
          3. RANGÉE INFÉRIEURE : FORUM FADA TECH & PROJETS SAHEL
          ======================================================== */}
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-6">

          {/* Left (6 cols) : Discussions Fada Tech */}
          <div className="lg:col-span-6 bg-white border border-slate-200/90 rounded-2xl p-5 sm:p-6 shadow-2xs space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-blue-600">
                  Entraide Communautaire
                </div>
                <h2 className="text-base sm:text-lg font-black text-slate-900">
                  Dernières Questions sur la Fada Tech
                </h2>
              </div>

              <button
                onClick={() => navigate('/forum')}
                className="text-xs font-bold text-blue-600 hover:text-blue-800 flex items-center gap-1 group cursor-pointer"
              >
                <span>Accéder au forum</span>
                <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
              </button>
            </div>

            <div className="space-y-3">
              {forumQuestionsLoading && <p className="text-sm text-slate-500" role="status">Chargement du forum…</p>}
              {forumQuestionsError && <p className="text-sm text-red-700" role="alert">{forumQuestionsError}</p>}
              {!forumQuestionsLoading && !forumQuestionsError && forumQuestions.length === 0 && (
                <p className="text-sm text-slate-500">Aucune discussion disponible pour le moment.</p>
              )}
              {forumQuestions.slice(0, 3).map(q => (
                <div
                  key={q.id}
                  onClick={() => navigate('/forum')}
                  className="p-3.5 rounded-xl border border-slate-200 hover:border-blue-400 hover:bg-blue-50/20 transition flex flex-col justify-between space-y-2 cursor-pointer group"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                      #{q.tags[0] || 'Tech'}
                    </span>
                    <span className="text-[11px] text-slate-400 font-mono">
                      {q.answersCount} réponse{q.answersCount > 1 ? 's' : ''}
                    </span>
                  </div>

                  <h4 className="font-bold text-xs sm:text-sm text-slate-900 group-hover:text-blue-600 transition-colors line-clamp-1">
                    {q.title}
                  </h4>

                  <p className="text-[11px] text-slate-500 line-clamp-2 leading-relaxed">
                    {q.content}
                  </p>

                  <div className="pt-1 flex items-center justify-between text-[11px] text-slate-400">
                    <span>Par {q.authorName}</span>
                    <span className="text-blue-600 font-bold group-hover:translate-x-0.5 transition-transform">
                      Répondre →
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right (6 cols) : Projets Open Source du Niger */}
          <div className="lg:col-span-6 bg-white border border-slate-200/90 rounded-2xl p-5 sm:p-6 shadow-2xs space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-blue-600">
                  Open Source Sahel
                </div>
                <h2 className="text-base sm:text-lg font-black text-slate-900">
                  Projets Collaboratifs à Soutenir
                </h2>
              </div>

              <button
                onClick={() => navigate('/projects')}
                className="text-xs font-bold text-blue-600 hover:text-blue-800 flex items-center gap-1 group cursor-pointer"
              >
                <span>Tous les projets</span>
                <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
              </button>
            </div>

            <div className="space-y-3">
              {projectsLoading && <p className="text-sm text-slate-500" role="status">Chargement des projets…</p>}
              {projectsError && <p className="text-sm text-red-700" role="alert">{projectsError}</p>}
              {!projectsLoading && !projectsError && projects.length === 0 && (
                <p className="text-sm text-slate-500">Aucun projet disponible pour le moment.</p>
              )}
              {projects.slice(0, 2).map(proj => (
                <div
                  key={proj.id}
                  className="p-4 rounded-xl border border-slate-200 hover:border-blue-400 transition flex flex-col justify-between space-y-2.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700">
                      {proj.category}
                    </span>
                    <span className="text-[10px] font-semibold text-slate-500">
                      {proj.needsContributors ? 'Contributeurs recherchés' : proj.status}
                    </span>
                  </div>

                  <div className="space-y-1">
                    <h4 className="font-bold text-xs sm:text-sm text-slate-900">
                      {proj.title}
                    </h4>
                    <p className="text-[11px] text-slate-600 line-clamp-2 leading-relaxed">
                      {proj.tagline}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-1">
                    {proj.techStack.map(t => (
                      <span key={t} className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-slate-100 text-slate-600">
                        {t}
                      </span>
                    ))}
                  </div>

                  <div className="pt-1.5 border-t border-slate-100 flex items-center justify-between text-xs">
                    <span className="text-slate-400 text-[11px]">
                      {proj.contributorsCount} contributeurs
                    </span>
                    <button
                      onClick={() => navigate('/projects')}
                      className="font-bold text-blue-600 hover:underline flex items-center gap-1 cursor-pointer text-xs"
                    >
                      <span>Contribuer au code</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>

      {/* Modal d'inscription à l'atelier */}
      <EventRegisterModal
        isOpen={registerModalOpen}
        onClose={() => setRegisterModalOpen(false)}
        event={featuredEvent || null}
      />

    </div>
  );
};
