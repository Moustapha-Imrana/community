import React, { useEffect, useRef, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { NewsArticle } from '../../data/models';
import { newsService } from '../../services/newsService';
import {
  User,
  ArrowRight,
} from 'lucide-react';

export const NewsView: React.FC = () => {
  const { showToast } = useApp();
  const [news, setNews] = useState<NewsArticle[]>([]);
  const [newsLoading, setNewsLoading] = useState(true);
  const [newsError, setNewsError] = useState<string | null>(null);
  const [selectedArticle, setSelectedArticle] = useState<NewsArticle | null>(null);
  const [articleLoading, setArticleLoading] = useState(false);
  const articleRequestId = useRef(0);

  const loadNews = async () => {
    setNewsLoading(true);
    setNewsError(null);
    try {
      const response = await newsService.getArticles();
      if (response.code === 200 && response.data) {
        setNews(response.data);
      } else {
        setNewsError(response.message || 'Impossible de charger les actualités.');
      }
    } catch (error) {
      console.error('Impossible de charger les actualités.', error);
      setNewsError('Impossible de contacter le serveur pour charger les actualités.');
    } finally {
      setNewsLoading(false);
    }
  };

  useEffect(() => {
    void loadNews();
  }, []);

  const openArticle = async (article: NewsArticle) => {
    const requestId = ++articleRequestId.current;
    setSelectedArticle(article);
    setArticleLoading(true);
    try {
      const response = await newsService.getArticle(article.slug);
      if (requestId !== articleRequestId.current) return;
      if (response.code === 200 && response.data) {
        setSelectedArticle(response.data);
      } else {
        showToast(response.message || 'Impossible de charger cet article.', 'error');
      }
    } catch (error) {
      if (requestId !== articleRequestId.current) return;
      console.error('Impossible de charger le contenu de l’article.', error);
      showToast('Impossible de contacter le serveur pour charger cet article.', 'error');
    } finally {
      if (requestId === articleRequestId.current) setArticleLoading(false);
    }
  };

  const closeArticle = () => {
    articleRequestId.current += 1;
    setSelectedArticle(null);
    setArticleLoading(false);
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
              onClick={() => void loadNews()}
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
                onClick={() => void openArticle(art)}
                className="font-bold text-blue-600 hover:text-blue-800 flex items-center gap-1 transition"
              >
                <span>Lire l'article</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </article>
        ))}
      </div>

      {/* Article Reader Modal */}
      {selectedArticle && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="max-w-2xl w-full bg-white rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl border border-slate-200 animate-fade-in my-8 max-h-[90vh] overflow-y-auto">
            
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-100">
              <div>
                <span className="text-xs font-bold text-blue-700 uppercase tracking-wider">
                  {selectedArticle.category} • {selectedArticle.readTime}
                </span>
                <h2 className="text-xl sm:text-2xl font-black text-slate-900 mt-1">
                  {selectedArticle.title}
                </h2>
                <div className="flex items-center gap-3 text-xs text-slate-500 mt-2">
                  <span>Par {selectedArticle.author}</span>
                  <span>•</span>
                  <span>{new Date(selectedArticle.publishedAt).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
                </div>
              </div>

              <button
                onClick={closeArticle}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 bg-slate-100"
              >
                ✕
              </button>
            </div>

            {selectedArticle.coverImage && (
              <img
                src={selectedArticle.coverImage}
                alt=""
                className="max-h-80 w-full rounded-2xl object-cover"
              />
            )}

            {articleLoading ? (
              <p className="py-8 text-center text-sm text-slate-500" role="status">
                Chargement de l’article...
              </p>
            ) : (
              <div className="space-y-4 text-xs sm:text-sm text-slate-700 leading-relaxed whitespace-pre-line font-serif sm:text-base">
                {selectedArticle.content}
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
