import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useInfiniteQuery } from '@tanstack/react-query';
import { useApp } from '../../context/AppContext';
import { authService } from '../../services/authService';
import { queryKeys } from '../../lib/queryKeys';
import { requireApiData } from '../../lib/apiClient';
import { Search, Calendar, BookOpen, ArrowRight, X, Users } from 'lucide-react';

export const SearchModal: React.FC = () => {
  const {
    isSearchOpen,
    setIsSearchOpen,
    isAuthenticated,
    events,
    projects,
    trainingResources,
  } = useApp();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const talentQuery = useInfiniteQuery({
    queryKey: queryKeys.auth.talentDirectory,
    enabled: isSearchOpen && isAuthenticated && Boolean(query.trim()),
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
  const talents = talentQuery.data?.pages.flatMap((page) => page.results) ?? [];
  const talentsLoading = talentQuery.isLoading;
  const talentsError = talentQuery.error instanceof Error
    ? talentQuery.error.message
    : talentQuery.error
      ? "Impossible de charger l'annuaire."
      : null;

  // Handle Escape key & keyboard shortcut ⌘K
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsSearchOpen(!isSearchOpen);
      }
      if (e.key === 'Escape') {
        setIsSearchOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isSearchOpen, setIsSearchOpen]);

  if (!isSearchOpen) return null;

  const q = query.trim().toLowerCase();

  const matchingEvents = q ? events.filter(e => e.title.toLowerCase().includes(q) || e.summary.toLowerCase().includes(q)) : [];
  const matchingProjects = q ? projects.filter(p => p.title.toLowerCase().includes(q) || p.techStack.some(t => t.toLowerCase().includes(q))) : [];
  const matchingGuides = q ? trainingResources.filter(r => r.title.toLowerCase().includes(q) || r.tags.some(t => t.toLowerCase().includes(q))) : [];
  const matchingTalents = q && isAuthenticated
    ? talents.filter((talent) =>
        [
          talent.first_name,
          talent.last_name,
          talent.title,
          talent.city,
          talent.bio,
          talent.skills,
        ]
          .join(' ')
          .toLowerCase()
          .includes(q)
      )
    : [];

  const hasResults =
    matchingEvents.length > 0 ||
    matchingProjects.length > 0 ||
    matchingGuides.length > 0 ||
    matchingTalents.length > 0;

  const navigateTo = (tab: string) => {
    navigate(`/${tab === 'landing' ? '' : tab}`);
    setIsSearchOpen(false);
    setQuery('');
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-start justify-center p-4 pt-16 sm:pt-24 animate-fade-in">
      <div className="max-w-xl w-full bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[80vh]">
        
        {/* Search Input Bar */}
        <div className="p-4 border-b border-slate-200 flex items-center gap-3">
          <Search className="w-5 h-5 text-emerald-600 shrink-0" />
          <input
            type="text"
            autoFocus
            placeholder="Rechercher atelier, talent, projet, guide technique..."
            value={query}
            onChange={e => setQuery(e.target.value)}
            className="flex-1 text-sm bg-transparent border-none text-slate-900 placeholder:text-slate-400 focus:outline-none"
          />
          <button
            onClick={() => setIsSearchOpen(false)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Results Area */}
        <div className="p-4 overflow-y-auto space-y-4 text-xs">
          {!q && (
            <div className="py-6 text-center text-slate-400 space-y-1">
              <p className="font-medium text-slate-600">Recherche instantanée dans tout l'écosystème</p>
              <p className="text-[11px]">Tapez un mot-clé (ex: "Docker", "React", "Zinder", "Linux")</p>
            </div>
          )}

          {q && !hasResults && !talentsLoading && !talentsError && !talentQuery.hasNextPage && (
            <div className="py-8 text-center text-slate-500">
              {!isAuthenticated
                ? "Connectez-vous pour rechercher dans l'annuaire des talents."
                : <>Aucun résultat trouvé pour « <span className="font-bold text-slate-800">{query}</span> ».</>}
            </div>
          )}

          {q && talentsLoading && (
            <p className="py-4 text-center text-slate-500">Recherche des talents...</p>
          )}

          {q && talentsError && (
            <p role="alert" className="py-4 text-center text-red-700">{talentsError}</p>
          )}

          {matchingEvents.length > 0 && (
            <div className="space-y-1.5">
              <div className="font-bold text-[10px] uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-emerald-600" />
                <span>Ateliers & Événements</span>
              </div>
              {matchingEvents.map(ev => (
                <button
                  key={ev.id}
                  onClick={() => navigateTo('events')}
                  className="w-full text-left p-2.5 rounded-xl hover:bg-slate-50 flex items-center justify-between border border-transparent hover:border-slate-200 transition"
                >
                  <div>
                    <div className="font-bold text-slate-900">{ev.title}</div>
                    <div className="text-[11px] text-slate-500">{ev.location} • {ev.date}</div>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                </button>
              ))}
            </div>
          )}

          {matchingTalents.length > 0 && (
            <div className="space-y-1.5 pt-2">
              <div className="font-bold text-[10px] uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-emerald-600" />
                <span>Talents consentants</span>
              </div>
              {matchingTalents.map((talent) => (
                <button
                  key={talent.id}
                  onClick={() => navigateTo('talents')}
                  className="w-full text-left p-2.5 rounded-xl hover:bg-slate-50 flex items-center justify-between border border-transparent hover:border-slate-200 transition"
                >
                  <div>
                    <div className="font-bold text-slate-900">
                      {talent.first_name} {talent.last_name}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {talent.title}{talent.city ? ` • ${talent.city}` : ''}
                    </div>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                </button>
              ))}
            </div>
          )}

          {q && isAuthenticated && talentQuery.hasNextPage && (
            <button
              type="button"
              onClick={() => void talentQuery.fetchNextPage().catch((error) =>
                console.error('Impossible de charger la suite des talents.', error)
              )}
              disabled={talentQuery.isFetchingNextPage}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 font-semibold text-slate-600 disabled:opacity-60"
            >
              {talentQuery.isFetchingNextPage ? 'Chargement…' : 'Charger plus de profils'}
            </button>
          )}

          {matchingGuides.length > 0 && (
            <div className="space-y-1.5 pt-2">
              <div className="font-bold text-[10px] uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-emerald-600" />
                <span>Fiches & Formations</span>
              </div>
              {matchingGuides.map(g => (
                <button
                  key={g.id}
                  onClick={() => navigateTo('trainings')}
                  className="w-full text-left p-2.5 rounded-xl hover:bg-slate-50 flex items-center justify-between border border-transparent hover:border-slate-200 transition"
                >
                  <div>
                    <div className="font-bold text-slate-900">{g.title}</div>
                    <div className="text-[11px] text-slate-500">{g.level} • ~{g.downloadSizeKb} Ko</div>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Modal footer shortcut guide */}
        <div className="p-3 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-[11px] text-slate-500">
          <span>Appuyez sur <kbd className="font-mono bg-white px-1.5 py-0.5 rounded border border-slate-300">Échap</kbd> pour fermer</span>
          <span>LA CELLULE Niger Search</span>
        </div>

      </div>
    </div>
  );
};
