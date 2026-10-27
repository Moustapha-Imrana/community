import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { ForumQuestion } from '../../types';
import {
  MessageSquare,
  Search,
  ThumbsUp,
  Plus,
  Send,
  MapPin,
  Clock
} from 'lucide-react';

export const ForumView: React.FC = () => {
  const { forumQuestions, addForumQuestion, upvoteForumQuestion, showToast } = useApp();
  const [selectedTag, setSelectedTag] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isAsking, setIsAsking] = useState(false);
  const [activeQuestion, setActiveQuestion] = useState<ForumQuestion | null>(null);

  // New question form
  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');
  const [newTags, setNewTags] = useState('Python, Linux');

  // Quick reply
  const [replyText, setReplyText] = useState('');

  const allTags = ['all', 'Linux', 'Connexion', '4G', 'Python', 'Freelance', 'Université', 'Ubuntu'];

  const filteredQuestions = forumQuestions.filter(q => {
    if (selectedTag !== 'all' && !q.tags.some(t => t.toLowerCase() === selectedTag.toLowerCase())) return false;
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      const matchTitle = q.title.toLowerCase().includes(query);
      const matchContent = q.content.toLowerCase().includes(query);
      const matchAuthor = q.authorName.toLowerCase().includes(query);
      if (!matchTitle && !matchContent && !matchAuthor) return false;
    }
    return true;
  });

  const handleCreateQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newContent.trim()) return;
    const tagsArr = newTags.split(',').map(t => t.trim()).filter(Boolean);
    addForumQuestion(newTitle, newContent, tagsArr);
    setNewTitle('');
    setNewContent('');
    setIsAsking(false);
  };

  const handleSendReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyText.trim()) return;
    showToast('Votre réponse a été publiée sur la discussion !');
    setReplyText('');
  };

  return (
    <div className="w-full min-w-0 px-4 py-6 sm:px-5 sm:py-10 lg:px-6 xl:px-8 2xl:px-8 space-y-8 bg-white animate-fade-in">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-slate-200">
        <div className="space-y-2">
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">
            Forum Communautaire La Cellule
          </h1>
          <p className="text-sm text-slate-600">
            Posez vos questions techniques, échangez sur les défis de connectivité et partagez vos solutions entre informaticiens du Niger.
          </p>
        </div>

        <button
          onClick={() => setIsAsking(!isAsking)}
          className="px-4 py-2.5 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-xs transition flex items-center gap-1.5 self-start md:self-auto shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Poser une Question</span>
        </button>
      </div>

      {/* Ask Question Form Collapsible */}
      {isAsking && (
        <form
          onSubmit={handleCreateQuestion}
          className="p-6 rounded-3xl bg-white border-2 border-blue-200 shadow-sm space-y-4 animate-fade-in"
        >
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-blue-600" />
              <span>Nouvelle Question sur la Fada Tech</span>
            </h3>
            <button
              type="button"
              onClick={() => setIsAsking(false)}
              className="text-xs text-slate-400 hover:text-slate-600"
            >
              Fermer
            </button>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-800 mb-1">
              Titre clair et précis de votre problème *
            </label>
            <input
              type="text"
              required
              placeholder="Ex: Comment optimiser npm install avec un forfait data 4G Airtel limité ?"
              value={newTitle}
              onChange={e => setNewTitle(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-800 mb-1">
              Explication détaillée du contexte et message d'erreur éventuel *
            </label>
            <textarea
              rows={4}
              required
              placeholder="Décrivez votre système d'exploitation, ce que vous avez déjà testé..."
              value={newContent}
              onChange={e => setNewContent(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-800 mb-1">
              Mots-clés / Tags (séparés par des virgules)
            </label>
            <input
              type="text"
              placeholder="Linux, Python, 4G, Niamey..."
              value={newTags}
              onChange={e => setNewTags(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setIsAsking(false)}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
            >
              Annuler
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-xs"
            >
              Publier ma question
            </button>
          </div>
        </form>
      )}

      {/* Search & Tags Bar */}
      <div className="space-y-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Rechercher dans les discussions de la communauté..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3.5 py-2.5 rounded-2xl bg-white border border-slate-300 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-2xs"
          />
        </div>

        {/* Filter tags */}
        <div className="flex flex-wrap items-center gap-1.5 pb-1">
          {allTags.map(tag => (
            <button
              key={tag}
              onClick={() => setSelectedTag(tag)}
              className={`px-3 py-1 rounded-xl text-xs font-semibold transition whitespace-nowrap ${
                selectedTag === tag
                  ? 'bg-blue-600 text-white font-bold'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {tag === 'all' ? 'Toutes les catégories' : `#${tag}`}
            </button>
          ))}
        </div>
      </div>

      {/* Questions list */}
      <div className="space-y-4">
        {filteredQuestions.map(q => (
          <div
            key={q.id}
            className="min-w-0 p-4 sm:p-5 rounded-3xl bg-white border border-slate-200 hover:border-blue-300 transition shadow-xs flex items-start gap-3 sm:gap-4"
          >
            {/* Upvote button */}
            <button
              onClick={() => upvoteForumQuestion(q.id)}
              className="flex flex-col items-center justify-center p-2.5 rounded-2xl bg-slate-50 hover:bg-blue-50 text-slate-700 hover:text-blue-700 border border-slate-200 transition shrink-0 min-w-[50px]"
            >
              <ThumbsUp className="w-4 h-4" />
              <span className="font-bold text-xs mt-1">{q.upvotes}</span>
            </button>

            {/* Question Content */}
            <div className="min-w-0 flex-1 space-y-2">
              <div className="flex items-start justify-between gap-2">
                <h3
                  onClick={() => setActiveQuestion(q)}
                  className="min-w-0 break-words font-bold text-sm sm:text-base text-slate-900 hover:text-blue-600 cursor-pointer transition leading-snug"
                >
                  {q.title}
                </h3>
              </div>

              <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                {q.content}
              </p>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 text-[11px] text-slate-500">
                <div className="flex items-center gap-3">
                  <span>Par <strong>{q.authorName}</strong></span>
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-blue-600" />
                    {q.authorCity}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {q.date}
                  </span>
                </div>

                <div className="flex min-w-0 flex-wrap items-center gap-1">
                  {q.tags.map(t => (
                    <span
                      key={t}
                      onClick={() => setSelectedTag(t)}
                      className="cursor-pointer px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 hover:bg-blue-50 hover:text-blue-700 font-mono text-[10px]"
                    >
                      #{t}
                    </span>
                  ))}
                </div>

                <button
                  onClick={() => setActiveQuestion(q)}
                  className="font-bold text-blue-700 hover:underline flex items-center gap-1 text-xs ml-2"
                >
                  <MessageSquare className="w-3.5 h-3.5 text-blue-600" />
                  <span>{q.answersCount} réponses</span>
                </button>
              </div>
            </div>

          </div>
        ))}
      </div>

      {/* Discussion Detail Modal */}
      {activeQuestion && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="max-w-2xl w-full bg-white rounded-3xl p-6 sm:p-8 space-y-5 shadow-2xl border border-slate-200 animate-fade-in max-h-[85vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="text-xs font-bold text-blue-700 uppercase">
                  Discussion Fada Tech • {activeQuestion.date}
                </span>
                <h2 className="text-lg sm:text-xl font-bold text-slate-900 mt-1">
                  {activeQuestion.title}
                </h2>
                <div className="text-xs text-slate-500 mt-1">
                  Par <strong>{activeQuestion.authorName}</strong> ({activeQuestion.authorCity}) • {activeQuestion.authorRole}
                </div>
              </div>
              <button
                onClick={() => setActiveQuestion(null)}
                className="text-slate-400 hover:text-slate-700 p-1 rounded-xl bg-slate-100"
              >
                ✕
              </button>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs sm:text-sm text-slate-800 leading-relaxed whitespace-pre-line">
              {activeQuestion.content}
            </div>

            {/* Replies section */}
            <div className="space-y-3 pt-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                Réponses de la communauté ({activeQuestion.answersCount})
              </h4>

              <div className="p-4 rounded-2xl bg-blue-50/70 border border-blue-200 space-y-1 text-xs">
                <div className="flex items-center justify-between font-bold text-blue-900">
                  <span>Moussa Abdoulaye (Mentor Infrastructure)</span>
                  <span className="text-[10px] text-blue-700 bg-white px-2 py-0.5 rounded-full border border-blue-200">Réponse validée</span>
                </div>
                <p className="text-slate-700 pt-1">
                  Sur Ubuntu avec 4 Go de RAM, configurez un swapfile de 4 Go sur votre disque SSD (`sudo fallocate -l 4G /swapfile`) et réglez `vm.swappiness=10`. Cela évite 95% des gels de machine lors des builds et installations lourdes !
                </p>
              </div>
            </div>

            {/* Post reply form */}
            <form onSubmit={handleSendReply} className="space-y-2 pt-2 border-t border-slate-100">
              <label className="block text-xs font-semibold text-slate-700">
                Votre réponse ou retour d'expérience :
              </label>
              <textarea
                rows={3}
                required
                placeholder="Partagez votre astuce pour aider ce collègue..."
                value={replyText}
                onChange={e => setReplyText(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setActiveQuestion(null)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
                >
                  Fermer
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white flex items-center gap-1.5 shadow-xs"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Envoyer la Réponse</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
