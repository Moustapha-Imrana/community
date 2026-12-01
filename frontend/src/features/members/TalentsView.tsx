import React, { useMemo, useState } from 'react';
import { useInfiniteQuery } from '@tanstack/react-query';
import { useApp } from '../../app/providers/AppContext';
import { queryKeys } from '../../shared/lib/queryKeys';
import { requireApiData } from '../../shared/lib/apiClient';
import type { TalentDirectoryUser } from '../../shared/types';
import {
  Users,
  Search,
  MapPin,
  Phone,
  Mail,
  Send,
  Github,
  Linkedin,
  ExternalLink,
  X,
  BriefcaseBusiness,
  Code2
} from 'lucide-react';
import { authService } from '../auth';

interface TalentProfile {
  id: string;
  firstName: string;
  lastName: string;
  title: string;
  city: string;
  phone: string;
  bio: string;
  skills: string[];
  githubUrl: string;
  linkedinUrl: string;
  website: string;
  avatarUrl: string | null;
  isMentor: boolean;
}

const toTalentProfile = (user: TalentDirectoryUser): TalentProfile => ({
  id: user.id,
  firstName: user.first_name,
  lastName: user.last_name,
  title: user.title,
  city: user.city,
  phone: user.phone,
  bio: user.bio,
  skills: user.skills.split(',').map((skill) => skill.trim()).filter(Boolean),
  githubUrl: user.github_url,
  linkedinUrl: user.linkedin_url,
  website: user.website,
  avatarUrl: user.avatar,
  isMentor: user.is_mentor,
});

export const TalentsView: React.FC = () => {
  const { user, showToast } = useApp();
  const talentsQuery = useInfiniteQuery({
    queryKey: queryKeys.auth.talentDirectory,
    initialPageParam: 1,
    queryFn: async ({ pageParam, signal }) =>
      requireApiData(await authService.getTalentDirectoryPage(pageParam, { signal })),
    getNextPageParam: (lastPage) => {
      if (!lastPage.next) return undefined;
      const nextPage = Number(
        new URL(lastPage.next, window.location.origin).searchParams.get('page')
      );
      return Number.isInteger(nextPage) && nextPage > 0 ? nextPage : undefined;
    },
  });
  const talents = useMemo(
    () => talentsQuery.data?.pages.flatMap((page) => page.results.map(toTalentProfile)) ?? [],
    [talentsQuery.data]
  );
  const loadError = talentsQuery.error instanceof Error
    ? talentsQuery.error.message
    : talentsQuery.error
      ? "Impossible de charger l'annuaire."
      : null;
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCity, setSelectedCity] = useState<string>('all');
  const [selectedSkill, setSelectedSkill] = useState<string>('all');
  const [profileModalUser, setProfileModalUser] = useState<TalentProfile | null>(null);
  const [contactModalUser, setContactModalUser] = useState<TalentProfile | null>(null);
  const [contactSubject, setContactSubject] = useState('');
  const [contactMessage, setContactMessage] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [contactError, setContactError] = useState<string | null>(null);

  const visibleTalents = talents.filter(u => {
    if (selectedCity !== 'all' && u.city !== selectedCity) return false;
    if (selectedSkill !== 'all' && !u.skills.some(s => s.toLowerCase() === selectedSkill.toLowerCase())) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchName = `${u.firstName} ${u.lastName}`.toLowerCase().includes(q);
      const matchTitle = u.title.toLowerCase().includes(q);
      const matchSkill = u.skills.some(s => s.toLowerCase().includes(q));
      const matchRole = (u.isMentor ? 'mentor' : 'membre').includes(q);
      if (!matchName && !matchTitle && !matchSkill && !matchRole) return false;
    }
    return true;
  });

  const cities = [...new Set(talents.map((talent) => talent.city).filter(Boolean))].sort();
  const availableSkills = [...new Set(talents.flatMap((talent) => talent.skills))].sort();

  const handleContactSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!contactModalUser || isSending) return;

    setIsSending(true);
    setContactError(null);
    try {
      const response = await authService.contactTalent(contactModalUser.id, {
        subject: contactSubject,
        message: contactMessage,
      });
      if (response.code !== 200) {
        setContactError(response.message || 'Impossible d’envoyer le message.');
        return;
      }

      showToast('Votre message a été envoyé.', 'success');
      setContactModalUser(null);
      setContactSubject('');
      setContactMessage('');
    } catch (error) {
      console.error('Erreur lors de l’envoi du message à un membre :', error);
      setContactError('Impossible d’envoyer le message. Vérifiez votre connexion puis réessayez.');
    } finally {
      setIsSending(false);
    }
  };

  const closeContactModal = () => {
    if (isSending) return;
    setContactModalUser(null);
    setContactSubject('');
    setContactMessage('');
    setContactError(null);
  };

  return (
    <div className="w-full px-4 sm:px-5 lg:px-6 xl:px-8 2xl:px-8 py-10 space-y-10 bg-white animate-fade-in">

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-slate-200">
        <div className="space-y-2">
          <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
            Annuaire des Talents de La Cellule
          </h1>
          <p className="text-sm text-slate-600">
            Découvrez les profils actifs des développeurs, ingénieurs, designers et techniciens de la communauté.
          </p>
        </div>

      </div>

      {/* Filter and Search Bar */}
      <div className="p-4 sm:p-5 rounded-3xl bg-white border border-slate-200 shadow-xs space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">

          {/* Keyword search */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              placeholder="Rechercher par nom, rôle ou techno..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3.5 py-2 rounded-xl bg-white border border-slate-300 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* City filter */}
          <div>
            <select
              value={selectedCity}
              onChange={e => setSelectedCity(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl bg-white border border-slate-300 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium"
            >
              <option value="all">Toutes les villes du Niger</option>
              {cities.map(c => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          {/* Skill filter */}
          <div>
            <select
              value={selectedSkill}
              onChange={e => setSelectedSkill(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl bg-white border border-slate-300 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium"
            >
              <option value="all">Toutes les compétences</option>
              {availableSkills.map(s => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

        </div>

      </div>

      {/* Talents Grid */}
      {talentsQuery.isLoading ? (
        <div className="py-16 text-center text-sm text-slate-500" role="status">
          Chargement des profils...
        </div>
      ) : loadError ? (
        <div className="py-16 text-center text-sm text-red-700" role="alert">
          {loadError}
        </div>
      ) : (
        <>
          <div className="flex items-end justify-between gap-3">
            <div>
              <h2 className="mt-1 text-xl font-black text-slate-900">Les profils</h2>
            </div>
            <span className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-600">
              {visibleTalents.length} profil{visibleTalents.length > 1 ? 's' : ''} affiché{visibleTalents.length > 1 ? 's' : ''}
            </span>
          </div>

          <div className="grid grid-cols-1 items-start gap-4 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
            {visibleTalents.map((talent) => (
              <article
                key={talent.id}
                className="w-full overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:border-blue-200 hover:shadow-md"
              >
                <div className="h-1 w-full bg-blue-600" />
                <div className="p-5">
                  <div className="flex items-start gap-3">
                    <button
                      type="button"
                      onClick={() => setProfileModalUser(talent)}
                      className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-full bg-blue-100 text-base font-bold text-blue-800 ring-2 ring-blue-50 transition hover:ring-blue-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      aria-label={`Voir le profil de ${[talent.firstName, talent.lastName].filter(Boolean).join(' ') || 'ce membre'}`}
                      aria-haspopup="dialog"
                      title="Voir le profil"
                    >
                      {talent.avatarUrl ? (
                        <img src={talent.avatarUrl} alt="" className="h-full w-full object-cover" />
                      ) : (
                        `${talent.firstName[0] || ''}${talent.lastName[0] || ''}` || 'M'
                      )}
                    </button>
                    <div className="min-w-0 flex-1 pt-0.5">
                      <h3 className="truncate text-sm font-bold text-slate-900">
                        {[talent.firstName, talent.lastName].filter(Boolean).join(' ') || 'Membre de La Cellule'}
                      </h3>
                      <p className="mt-1 flex items-start gap-1.5 text-xs leading-5 text-slate-600">
                        <BriefcaseBusiness className="mt-1 h-3.5 w-3.5 shrink-0 text-blue-600" />
                        <span className="line-clamp-2">{talent.title || 'Profil numérique'}</span>
                      </p>
                      <span className={`mt-2 inline-flex rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                        talent.isMentor
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-slate-100 text-slate-600'
                      }`}>
                        {talent.isMentor ? 'Mentor' : 'Membre'}
                      </span>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
                    <span className="inline-flex items-center gap-1.5 text-slate-500">
                      <MapPin className="h-3.5 w-3.5 text-slate-400" />
                      {talent.city ? `${talent.city}, Niger` : 'Ville non renseignée'}
                    </span>
                    {talent.phone && (
                      <a
                        href={`tel:${talent.phone}`}
                        className="inline-flex items-center gap-1.5 font-medium text-slate-600 transition hover:text-blue-700"
                      >
                        <Phone className="h-3.5 w-3.5 text-slate-400" />
                        {talent.phone}
                      </a>
                    )}
                  </div>

                  <p className="mt-3 text-xs leading-relaxed text-slate-600 line-clamp-3">
                    {talent.bio || 'Ce membre n’a pas encore ajouté de présentation.'}
                  </p>

                  <div className="mt-4">
                    <p className="mb-2 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      <Code2 className="h-3.5 w-3.5" />
                      Compétences
                    </p>
                    {talent.skills.length > 0 ? (
                      <div className="flex flex-wrap gap-1.5">
                        {talent.skills.slice(0, 3).map((skill) => (
                          <span
                            key={skill}
                            className="rounded-lg border border-blue-100 bg-blue-50 px-2 py-1 text-[10px] font-semibold text-blue-800"
                          >
                            {skill}
                          </span>
                        ))}
                        {talent.skills.length > 3 && (
                          <span className="rounded-lg bg-slate-100 px-2 py-1 text-[10px] font-semibold text-slate-600">
                            +{talent.skills.length - 3}
                          </span>
                        )}
                      </div>
                    ) : (
                      <p className="text-[11px] text-slate-400">Non renseignées</p>
                    )}
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
                    <div className="flex items-center gap-1">
                      {talent.githubUrl && (
                        <a
                          href={talent.githubUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-900"
                          title={`GitHub de ${talent.firstName}`}
                          aria-label={`GitHub de ${talent.firstName}`}
                        >
                          <Github className="h-4 w-4" />
                        </a>
                      )}
                      {talent.linkedinUrl && (
                        <a
                          href={talent.linkedinUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="rounded-lg p-2 text-slate-400 transition hover:bg-blue-50 hover:text-blue-600"
                          title={`LinkedIn de ${talent.firstName}`}
                          aria-label={`LinkedIn de ${talent.firstName}`}
                        >
                          <Linkedin className="h-4 w-4" />
                        </a>
                      )}
                      {talent.website && (
                        <a
                          href={talent.website}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="rounded-lg p-2 text-slate-400 transition hover:bg-blue-50 hover:text-blue-600"
                          title={`Site web de ${talent.firstName}`}
                          aria-label={`Site web de ${talent.firstName}`}
                        >
                          <ExternalLink className="h-4 w-4" />
                        </a>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setProfileModalUser(talent)}
                        className="rounded-lg px-2 py-2 text-[11px] font-bold text-slate-600 transition hover:bg-slate-100"
                      >
                        Profil
                      </button>
                      {user?.id !== talent.id && (
                        <button
                          type="button"
                          onClick={() => {
                            setContactModalUser(talent);
                            setContactError(null);
                          }}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3 py-2 text-[11px] font-bold text-white transition hover:bg-blue-700"
                        >
                          <Mail className="h-3.5 w-3.5" />
                          Contacter
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>

          {visibleTalents.length === 0 && !talentsQuery.hasNextPage && (
            <div className="text-center py-16 bg-white rounded-3xl border border-slate-200 p-8 space-y-3">
              <Users className="w-10 h-10 text-slate-300 mx-auto" />
              <h3 className="font-bold text-base text-slate-900">
                Aucun profil ne correspond aux critères sélectionnés
              </h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Essayez de réinitialiser la recherche ou sélectionnez « Toutes les compétences ».
              </p>
              <button
                onClick={() => {
                  setSelectedCity('all');
                  setSelectedSkill('all');
                  setSearchQuery('');
                }}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-blue-600 text-white shadow-xs"
              >
                Réinitialiser les filtres
              </button>
            </div>
          )}

          {talentsQuery.hasNextPage && (
            <div className="flex justify-center">
              <button
                type="button"
                onClick={() => void talentsQuery.fetchNextPage().catch((error) => {
                  console.error('Impossible de charger la suite de l’annuaire.', error);
                  showToast('Impossible de charger la suite de l’annuaire.', 'error');
                })}
                disabled={talentsQuery.isFetchingNextPage}
                className="rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
              >
                {talentsQuery.isFetchingNextPage ? 'Chargement…' : 'Afficher plus de profils'}
              </button>
            </div>
          )}
        </>
      )}

      {profileModalUser && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setProfileModalUser(null);
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="talent-profile-title"
            className="relative max-h-[90vh] w-full max-w-xl space-y-6 overflow-y-auto rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl sm:p-8"
          >
            <button
              type="button"
              onClick={() => setProfileModalUser(null)}
              className="absolute right-4 top-4 rounded-lg p-2 text-slate-500 transition hover:bg-slate-100"
              aria-label="Fermer le profil"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="flex flex-col items-center gap-4 pt-3 text-center sm:flex-row sm:items-start sm:text-left">
              <div className="flex h-36 w-36 shrink-0 items-center justify-center overflow-hidden rounded-3xl bg-blue-600 text-3xl font-extrabold text-white shadow-md">
                {profileModalUser.avatarUrl ? (
                  <img
                    src={profileModalUser.avatarUrl}
                    alt={`Photo de ${[profileModalUser.firstName, profileModalUser.lastName].filter(Boolean).join(' ')}`}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  `${profileModalUser.firstName[0] || ''}${profileModalUser.lastName[0] || ''}` || 'M'
                )}
              </div>
              <div className="min-w-0 space-y-2 sm:pt-3">
                <span className="inline-flex rounded-full border border-slate-200 bg-slate-100 px-2.5 py-1 text-[10px] font-extrabold uppercase text-slate-700">
                  {profileModalUser.isMentor ? 'Mentor' : 'Membre'}
                </span>
                <h2 id="talent-profile-title" className="text-xl font-bold text-slate-900">
                  {[profileModalUser.firstName, profileModalUser.lastName].filter(Boolean).join(' ') || 'Membre de La Cellule'}
                </h2>
                <p className="text-sm font-medium text-blue-700">
                  {profileModalUser.title || 'Profil numérique'}
                </p>
                <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 sm:justify-start">
                  <p className="flex items-center gap-2 text-sm text-slate-500">
                    <MapPin className="h-4 w-4 text-blue-600" />
                    {profileModalUser.city ? `${profileModalUser.city}, Niger` : 'Niger'}
                  </p>
                  {profileModalUser.phone && (
                    <a
                      href={`tel:${profileModalUser.phone}`}
                      className="flex items-center gap-2 text-sm font-medium text-slate-600 transition hover:text-blue-700"
                    >
                      <Phone className="h-4 w-4 text-blue-600" />
                      {profileModalUser.phone}
                    </a>
                  )}
                </div>
              </div>
            </div>

            {profileModalUser.bio && (
              <div className="space-y-2">
                <h3 className="text-sm font-bold text-slate-900">À propos</h3>
                <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-600">
                  {profileModalUser.bio}
                </p>
              </div>
            )}

            {profileModalUser.skills.length > 0 && (
              <div className="space-y-2">
                <h3 className="text-sm font-bold text-slate-900">Compétences</h3>
                <div className="flex flex-wrap gap-2">
                  {profileModalUser.skills.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-lg border border-slate-200 bg-slate-100 px-2.5 py-1 text-xs font-mono text-slate-800"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
              <div className="flex items-center gap-4 text-slate-500">
                {profileModalUser.githubUrl && (
                  <a href={profileModalUser.githubUrl} target="_blank" rel="noopener noreferrer" aria-label="GitHub" className="transition hover:text-slate-900">
                    <Github className="h-5 w-5" />
                  </a>
                )}
                {profileModalUser.linkedinUrl && (
                  <a href={profileModalUser.linkedinUrl} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" className="transition hover:text-blue-600">
                    <Linkedin className="h-5 w-5" />
                  </a>
                )}
                {profileModalUser.website && (
                  <a href={profileModalUser.website} target="_blank" rel="noopener noreferrer" aria-label="Site web" className="transition hover:text-blue-600">
                    <ExternalLink className="h-5 w-5" />
                  </a>
                )}
              </div>
              {user?.id !== profileModalUser.id && (
                <button
                  type="button"
                  onClick={() => {
                    setContactModalUser(profileModalUser);
                    setProfileModalUser(null);
                    setContactError(null);
                  }}
                  className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-bold text-white transition hover:bg-blue-700"
                >
                  <Mail className="h-4 w-4" />
                  Contacter {profileModalUser.firstName || 'ce membre'}
                </button>
              )}
            </div>
          </section>
        </div>
      )}

      {contactModalUser && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeContactModal();
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="talent-contact-title"
            className="w-full max-w-lg space-y-5 rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl sm:p-8"
          >
            <header className="flex items-start justify-between gap-4">
              <div>
                <h2 id="talent-contact-title" className="text-lg font-bold text-slate-900">
                  Contacter {[contactModalUser.firstName, contactModalUser.lastName].filter(Boolean).join(' ')}
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Votre adresse e-mail sera utilisée pour permettre au membre de vous répondre.
                </p>
              </div>
              <button
                type="button"
                onClick={closeContactModal}
                disabled={isSending}
                className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 disabled:opacity-50"
                aria-label="Fermer"
              >
                <X className="h-4 w-4" />
              </button>
            </header>

            <form onSubmit={handleContactSubmit} className="space-y-4">
              <div>
                <label htmlFor="talent-contact-subject" className="mb-1 block text-sm font-medium text-slate-700">
                  Objet
                </label>
                <input
                  id="talent-contact-subject"
                  type="text"
                  required
                  maxLength={150}
                  value={contactSubject}
                  onChange={(event) => setContactSubject(event.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label htmlFor="talent-contact-message" className="mb-1 block text-sm font-medium text-slate-700">
                  Message
                </label>
                <textarea
                  id="talent-contact-message"
                  required
                  maxLength={5000}
                  rows={6}
                  value={contactMessage}
                  onChange={(event) => setContactMessage(event.target.value)}
                  className="w-full resize-y rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              {contactError && (
                <p className="text-sm text-red-700" role="alert">
                  {contactError}
                </p>
              )}
              <footer className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={closeContactModal}
                  disabled={isSending}
                  className="rounded-xl px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100 disabled:opacity-50"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={isSending}
                  className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-bold text-white transition hover:bg-blue-700 disabled:cursor-wait disabled:opacity-60"
                >
                  <Send className="h-4 w-4" />
                  {isSending ? 'Envoi...' : 'Envoyer le message'}
                </button>
              </footer>
            </form>
          </section>
        </div>
      )}

    </div>
  );
};
