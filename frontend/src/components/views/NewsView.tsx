import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { NewsArticle } from '../../types';
import {
  Rss,
  Calendar,
  Clock,
  User,
  ArrowRight,
  Share2,
  Copy,
  Check
} from 'lucide-react';

export const NewsView: React.FC = () => {
  const { news, showToast } = useApp();
  const [selectedArticle, setSelectedArticle] = useState<NewsArticle | null>(null);
  const [showRssModal, setShowRssModal] = useState(false);
  const [copiedRss, setCopiedRss] = useState(false);

  const generateRssXml = () => {
    const items = news.map(art => `    <item>
      <title><![CDATA[${art.title}]]></title>
      <link>https://lacellule.ne/blog/${art.slug}</link>
      <guid>https://lacellule.ne/blog/${art.slug}</guid>
      <pubDate>${new Date(art.publishedAt).toUTCString()}</pubDate>
      <dc:creator>${art.author}</dc:creator>
      <description><![CDATA[${art.excerpt}]]></description>
    </item>`).join('\n');

    return `<?xml version="1.0" encoding="UTF-8" ?>
<rss version="2.0" xmlns:dc="http://purl.org/dc/elements/1.1/">
  <channel>
    <title>LA CELLULE — Communauté des Informaticiens du Niger</title>
    <link>https://lacellule.ne</link>
    <description>Actualités, retours d'ateliers et veille technologique au Sahel.</description>
    <language>fr</language>
${items}
  </channel>
</rss>`;
  };

  const copyRssToClipboard = () => {
    navigator.clipboard.writeText(generateRssXml());
    setCopiedRss(true);
    showToast('Flux RSS 2.0 copié dans le presse-papier !');
    setTimeout(() => setCopiedRss(false), 2500);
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

        <button
          onClick={() => setShowRssModal(true)}
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-100 transition self-start md:self-auto"
        >
          <Rss className="w-4 h-4" />
          <span>Flux RSS 2.0</span>
        </button>
      </div>

      {/* Articles Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
        {news.map(art => (
          <article
            key={art.id}
            className="p-6 sm:p-8 rounded-3xl bg-white border border-slate-200 hover:border-blue-300 shadow-xs flex flex-col justify-between space-y-4 transition"
          >
            <div className="space-y-3">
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
                onClick={() => setSelectedArticle(null)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 bg-slate-100"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4 text-xs sm:text-sm text-slate-700 leading-relaxed whitespace-pre-line font-serif sm:text-base">
              {selectedArticle.content}
            </div>

            <div className="flex items-center justify-end pt-4 border-t border-slate-100">
              <button
                onClick={() => setSelectedArticle(null)}
                className="px-5 py-2.5 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-xs"
              >
                Fermer la lecture
              </button>
            </div>

          </div>
        </div>
      )}

      {/* RSS XML Modal */}
      {showRssModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="max-w-xl w-full bg-white rounded-3xl p-6 space-y-4 shadow-2xl border border-slate-200 animate-fade-in">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2 text-blue-700 font-bold text-sm">
                <Rss className="w-4 h-4" />
                <span>Flux RSS 2.0 Officiel</span>
              </div>
              <button
                onClick={() => setShowRssModal(false)}
                className="text-slate-400 hover:text-slate-700 text-sm font-bold"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-slate-600">
              Abonnez-vous au flux de veille dans votre lecteur RSS préféré (Feedly, NetNewsWire, Miniflux, etc.).
            </p>

            <pre className="p-4 rounded-2xl bg-slate-50 border border-slate-200 font-mono text-[11px] text-slate-800 overflow-x-auto max-h-60 leading-tight">
              {generateRssXml()}
            </pre>

            <div className="flex items-center justify-between pt-2">
              <span className="text-[11px] text-slate-500 font-mono">
                Format : RSS 2.0 Valid XML
              </span>
              <button
                onClick={copyRssToClipboard}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-xs flex items-center gap-1.5 transition"
              >
                {copiedRss ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedRss ? 'Copié !' : 'Copier le flux RSS'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
