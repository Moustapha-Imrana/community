import React, { useEffect, useMemo, useState } from 'react';
import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { useApp } from '../../app/providers/AppContext';
import { NewsArticle } from '../../shared/types';
import { queryKeys } from '../../shared/lib/queryKeys';
import { requireApiData } from '../../shared/lib/apiClient';
import { getNextPageParam } from '../../shared/lib/pagination';
import {
  User,
  ArrowRight,
} from 'lucide-react';
import { newsService } from './newsService';

export const NewsView: React.FC = () => {
  const { showToast } = useApp();
  const [selectedArticle, setSelectedArticle] = useState<NewsArticle | null>(null);
  const newsQuery = useInfiniteQuery({
    queryKey: queryKeys.news.list,
    initialPageParam: 1,
    queryFn: async ({ pageParam, signal }) =>
      requireApiData(await newsService.getArticlesPage(pageParam, { signal })),
    getNextPageParam,
  });
  const news = useMemo(
    () => newsQuery.data?.pages.flatMap((page) => page.results) ?? [],
    [newsQuery.data]
  );
  const newsLoading = newsQuery.isLoading;
  const newsError = newsQuery.error instanceof Error
    ? newsQuery.error.message
    : newsQuery.error
      ? 'Impossible de charger les actualités.'
      : null;
  const articleQuery = useQuery({
    queryKey: queryKeys.news.detail(selectedArticle?.slug ?? ''),
    enabled: Boolean(selectedArticle),
    queryFn: async ({ signal }) => {
      if (!selectedArticle) throw new Error('Aucun article sélectionné.');
      return requireApiData(await newsService.getArticle(selectedArticle.slug, { signal }));
    },
  });
  const articleLoading = articleQuery.isLoading;
  const displayedArticle = articleQuery.data ?? selectedArticle;

  useEffect(() => {
    if (newsQuery.error) console.error('Impossible de charger les actualités.', newsQuery.error);
  }, [newsQuery.error]);

  useEffect(() => {
    if (articleQuery.error) {
      console.error('Impossible de charger le contenu de l’article.', articleQuery.error);
      showToast('Impossible de contacter le serveur pour charger cet article.', 'error');
    }
  }, [articleQuery.error, showToast]);

  const closeArticle = () => {
    setSelectedArticle(null);
  };

  return (
    <div className="w-full px-4 sm:px-5 lg:px-6 xl:px-8 2xl:px-8 py-10 space-y-10 bg-white animate-fade-in">

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-slate-200">
        <div className="space-y-2">
          <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
            Actualités de La Cellule Niger
          </h1>
          <p className="text-sm text-slate-600">
            Retours d'expériences, annonces officielles, billets d'architecture et vie de la communauté.
          </p>
        </div>

      </div>

      {/* Articles Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
        {newsLoading ? (
          <p className="col-span-full py-8 text-center text-sm text-slate-500">
            Chargement des actualités...
          </p>
        ) : newsError ? (
          <div className="col-span-full py-8 text-center space-y-3">
            <p className="text-sm text-red-600">{newsError}</p>
            <button
              type="button"
              onClick={() => void newsQuery.refetch()}
              className="text-sm font-semibold text-blue-700 hover:text-blue-800"
            >
              Réessayer
            </button>
          </div>
        ) : news.length === 0 ? (
          <p className="col-span-full py-8 text-center text-sm text-slate-500">
            Aucune actualité publiée pour le moment.
          </p>
        ) : news.map(art => (
          <article
            key={art.id}
            className="p-6 sm:p-8 rounded-3xl bg-white border border-slate-200 hover:border-blue-300 shadow-xs flex flex-col justify-between space-y-4 transition"
          >
            <div className="space-y-3">
              {art.coverImage && (
                <img
                  src={art.coverImage}
                  alt=""
                  className="h-44 w-full rounded-2xl object-cover"
                />
              )}
              <div className="flex items-center justify-between text-xs">
                <span className="px-2.5 py-0.5 rounded-full font-bold bg-blue-50 text-blue-700 border border-blue-200">
                  {art.category}
                </span>
                <span className="text-slate-500 font-medium">
                  Lecture : {art.readTime}
                </span>
              </div>

              <h2 className="text-xl font-bold text-slate-900 leading-snug">
                {art.title}
              </h2>

              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {art.excerpt}
              </p>
            </div>

            <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
              <div className="flex items-center gap-2">
                <User className="w-3.5 h-3.5 text-blue-600" />
                <span>{art.author}</span>
              </div>

              <button
                onClick={() => setSelectedArticle(art)}
                className="font-bold text-blue-600 hover:text-blue-800 flex items-center gap-1 transition"
              >
                <span>Lire l'article</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </article>
        ))}
      </div>

      {newsQuery.hasNextPage && (
        <div className="flex justify-center">
          <button
            type="button"
            onClick={() => void newsQuery.fetchNextPage()}
            disabled={newsQuery.isFetchingNextPage}
            className="rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
          >
            {newsQuery.isFetchingNextPage ? 'Chargement…' : 'Afficher plus d’actualités'}
          </button>
        </div>
      )}

      {/* Article Reader Modal */}
      {displayedArticle && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="max-w-2xl w-full bg-white rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl border border-slate-200 animate-fade-in my-8 max-h-[90vh] overflow-y-auto">

            <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-100">
              <div>
                <span className="text-xs font-bold text-blue-700 uppercase tracking-wider">
                  {displayedArticle.category} • {displayedArticle.readTime}
                </span>
                <h2 className="text-xl sm:text-2xl font-black text-slate-900 mt-1">
                  {displayedArticle.title}
                </h2>
                <div className="flex items-center gap-3 text-xs text-slate-500 mt-2">
                  <span>Par {displayedArticle.author}</span>
                  <span>•</span>
                  <span>{new Date(displayedArticle.publishedAt).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
                </div>
              </div>

              <button
                onClick={closeArticle}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 bg-slate-100"
              >
                ✕
              </button>
            </div>

            {displayedArticle.coverImage && (
              <img
                src={displayedArticle.coverImage}
                alt=""
                className="max-h-80 w-full rounded-2xl object-cover"
              />
            )}

            {articleLoading ? (
              <p className="py-8 text-center text-sm text-slate-500" role="status">
                Chargement de l’article...
              </p>
            ) : articleQuery.error ? (
              <div className="space-y-3 text-center" role="alert">
                <p className="text-sm text-red-700">{articleQuery.error.message}</p>
                <button
                  type="button"
                  onClick={() => void articleQuery.refetch()}
                  className="text-sm font-semibold text-blue-700 hover:text-blue-800"
                >
                  Réessayer
                </button>
              </div>
            ) : (
              <div className="space-y-4 text-xs sm:text-sm text-slate-700 leading-relaxed whitespace-pre-line font-serif sm:text-base">
                {displayedArticle.content}
              </div>
            )}

            <div className="flex items-center justify-end pt-4 border-t border-slate-100">
              <button
                onClick={closeArticle}
                className="px-5 py-2.5 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-xs"
              >
                Fermer la lecture
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};