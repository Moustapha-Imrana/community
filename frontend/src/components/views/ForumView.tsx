import React, { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useApp } from '../../context/AppContext';
import { ForumAnswer, ForumQuestion } from '../../types';
import { forumService } from '../../services/forumService';
import { queryKeys } from '../../lib/queryKeys';
import { requireApiData } from '../../lib/apiClient';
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
  const {
    forumQuestions,
    forumQuestionsLoading,
    forumQuestionsError,
    forumHasNextPage,
    forumLoadingMore,
    loadMoreForumQuestions,
    addForumQuestion,
    upvoteForumQuestion,
    refreshForumQuestions,
    showToast,
  } = useApp();
  const queryClient = useQueryClient();
  const [selectedTag, setSelectedTag] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isAsking, setIsAsking] = useState(false);
  const [activeQuestion, setActiveQuestion] = useState<ForumQuestion | null>(null);
  const answersQuery = useQuery({
    queryKey: queryKeys.forum.answers(activeQuestion?.id ?? ''),
    enabled: Boolean(activeQuestion),
    queryFn: async ({ signal }) => {
      if (!activeQuestion) throw new Error('Aucune discussion sélectionnée.');
      return requireApiData(await forumService.getAnswers(activeQuestion.id, { signal }));
    },
  });
  const answers = answersQuery.data ?? [];
  const answersLoading = answersQuery.isLoading;
  const answersError = answersQuery.error instanceof Error
    ? answersQuery.error.message
    : answersQuery.error
      ? 'Impossible de charger les réponses.'
      : null;
  const replyMutation = useMutation({
    mutationFn: async ({
      questionId,
      content,
      parentId,
    }: {
      questionId: string;
      content: string;
      parentId: string | null;
    }) => requireApiData(
      await forumService.createAnswer(questionId, content, parentId),
      201
    ),
    onSuccess: async (_answer, variables) => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: queryKeys.forum.answers(variables.questionId),
        }),
        queryClient.invalidateQueries({ queryKey: queryKeys.forum.all }),
      ]);
    },
  });
  const isReplying = replyMutation.isPending;
  const [replyTo, setReplyTo] = useState<ForumAnswer | null>(null);
  const [isVoting, setIsVoting] = useState<string | null>(null);
  const [isPublishing, setIsPublishing] = useState(false);
  const [questionsError, setQuestionsError] = useState<string | null>(null);

  // New question form
  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');
  const [newTags, setNewTags] = useState('Python, Linux');

  // Quick reply
  const [replyText, setReplyText] = useState('');

  const allTags = [
    'all',
    ...new Set(
      forumQuestions
        .flatMap((question) => question.tags)
        .filter((tag) => tag.toLowerCase() !== 'all')
    ),
  ];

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

  const handleCreateQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newContent.trim() || isPublishing) return;
    const tagsArr = newTags.split(',').map(t => t.trim()).filter(Boolean);
    setIsPublishing(true);
    setQuestionsError(null);
    try {
      await addForumQuestion(newTitle.trim(), newContent.trim(), tagsArr);
      setNewTitle('');
      setNewContent('');
      setIsAsking(false);
      showToast('Votre question a été publiée.', 'success');
    } catch (error) {
      console.error('Erreur lors de la publication de la question.', error);
      setQuestionsError(error instanceof Error ? error.message : 'Impossible de publier la question.');
    } finally {
      setIsPublishing(false);
    }
  };

  const openQuestion = (question: ForumQuestion) => {
    setActiveQuestion(question);
    setReplyTo(null);
  };

  const handleVote = async (question: ForumQuestion) => {
    if (isVoting) return;
    setIsVoting(question.id);
    try {
      await upvoteForumQuestion(question.id);
    } catch (error) {
      console.error('Erreur lors du vote pour une question.', error);
      showToast(error instanceof Error ? error.message : 'Impossible de voter.', 'error');
    } finally {
      setIsVoting(null);
    }
  };

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyText.trim() || !activeQuestion || isReplying) return;
    try {
      await replyMutation.mutateAsync({
        questionId: activeQuestion.id,
        content: replyText.trim(),
        parentId: replyTo?.id ?? null,
      });
      setActiveQuestion((current) =>
        current ? { ...current, answersCount: current.answersCount + 1 } : current
      );
      setReplyText('');
      setReplyTo(null);
      showToast('Votre réponse a été publiée.', 'success');
    } catch (error) {
      console.error('Erreur lors de la publication de la réponse.', error);
      showToast(error instanceof Error ? error.message : 'Impossible de publier la réponse.', 'error');
    }
  };

  const renderAnswer = (answer: ForumAnswer, depth = 0): React.ReactNode => {
    const replies = answers
      .filter((candidate) => candidate.parentId === answer.id)
      .sort((first, second) =>
        second.createdAt.localeCompare(first.createdAt)
      );

    return (
      <div key={answer.id} className="space-y-2" style={{ marginLeft: `${Math.min(depth, 4) * 16}px` }}>
        <article className="space-y-2 rounded-2xl border border-slate-200 bg-slate-50 p-4">
          <div className="flex items-center justify-between gap-3 text-xs">
            <strong className="text-slate-900">{answer.authorName}</strong>
            <time className="shrink-0 text-[10px] text-slate-500">
              {new Date(answer.createdAt).toLocaleString('fr-FR')}
            </time>
          </div>
          <p className="whitespace-pre-line text-xs leading-relaxed text-slate-700">
            {answer.content}
          </p>
          <button
            type="button"
            onClick={() => setReplyTo(answer)}
            className="flex items-center gap-1 text-[11px] font-semibold text-blue-700 hover:text-blue-900"
          >
            <MessageSquare className="h-3 w-3" />
            Répondre
          </button>
        </article>
        {replies.length > 0 && (
          <div className="space-y-2 border-l-2 border-blue-100 pl-2">
            {replies.map((reply) => renderAnswer(reply, depth + 1))}
          </div>
        )}
      </div>
    );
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

          {questionsError && (
            <p className="text-xs text-red-700" role="alert">
              {questionsError}
            </p>
          )}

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
              disabled={isPublishing}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={isPublishing}
              className="px-5 py-2.5 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-xs disabled:opacity-60"
            >
              {isPublishing ? 'Publication...' : 'Publier ma question'}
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
        {forumQuestionsError && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-800" role="alert">
            <span>{forumQuestionsError}</span>
            <button
              type="button"
              onClick={() => void refreshForumQuestions().catch((error) =>
                console.error('Impossible de recharger les questions du forum.', error)
              )}
              disabled={forumQuestionsLoading}
              className="rounded-lg border border-red-300 px-3 py-1.5 text-xs font-semibold disabled:opacity-60"
            >
              Réessayer
            </button>
          </div>
        )}
        {forumQuestionsLoading && forumQuestions.length === 0 ? (
          <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500" role="status">
            Chargement des discussions...
          </div>
        ) : filteredQuestions.length === 0 && !forumQuestionsError ? (
          <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
            Aucune discussion ne correspond à votre recherche.
          </div>
        ) : null}
        {filteredQuestions.map(q => (
          <div
            key={q.id}
            className="min-w-0 p-4 sm:p-5 rounded-3xl bg-white border border-slate-200 hover:border-blue-300 transition shadow-xs flex items-start gap-3 sm:gap-4"
          >
            {/* Upvote button */}
            <button
              type="button"
              onClick={() => void handleVote(q)}
              disabled={Boolean(isVoting)}
              aria-label={q.hasVoted ? 'Retirer votre vote' : 'Voter pour cette question'}
              aria-pressed={Boolean(q.hasVoted)}
              title={q.hasVoted ? 'Retirer votre vote' : 'Voter pour cette question'}
              className={`flex flex-col items-center justify-center p-2.5 rounded-2xl border transition shrink-0 min-w-[50px] ${
                q.hasVoted
                  ? 'bg-blue-50 text-blue-700 border-blue-200'
                  : 'bg-slate-50 hover:bg-blue-50 text-slate-700 hover:text-blue-700 border-slate-200'
              } disabled:cursor-not-allowed`}
            >
              <ThumbsUp className="w-4 h-4" />
              <span className="font-bold text-xs mt-1">{q.upvotes}</span>
            </button>

            {/* Question Content */}
            <div className="min-w-0 flex-1 space-y-2">
              <div className="flex items-start justify-between gap-2">
                <button
                  type="button"
                  onClick={() => void openQuestion(q)}
                  className="min-w-0 break-words text-left font-bold text-sm sm:text-base text-slate-900 hover:text-blue-600 transition leading-snug"
                >
                  {q.title}
                </button>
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
                  type="button"
                  onClick={() => void openQuestion(q)}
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

      {forumHasNextPage && (
        <div className="flex justify-center">
          <button
            type="button"
            onClick={() => void loadMoreForumQuestions().catch((error) => {
              console.error('Impossible de charger la suite du forum.', error);
              showToast('Impossible de charger la suite du forum.', 'error');
            })}
            disabled={forumLoadingMore}
            className="rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
          >
            {forumLoadingMore ? 'Chargement…' : 'Afficher plus de discussions'}
          </button>
        </div>
      )}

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
                type="button"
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

              {answersLoading ? (
                <p className="py-4 text-xs text-slate-500" role="status">Chargement des réponses...</p>
              ) : answersError && answers.length === 0 ? (
                <p className="py-4 text-xs text-red-700" role="alert">{answersError}</p>
              ) : answers.length === 0 ? (
                <p className="py-4 text-xs text-slate-500">Aucune réponse pour le moment. Soyez le premier à aider.</p>
              ) : (
                <div className="space-y-3">
                  {answers
                    .filter((answer) => !answer.parentId)
                    .sort((first, second) => second.createdAt.localeCompare(first.createdAt))
                    .map((answer) => renderAnswer(answer))}
                </div>
              )}
            </div>

            {/* Post reply form */}
            <form onSubmit={handleSendReply} className="space-y-2 pt-2 border-t border-slate-100">
              <label className="block text-xs font-semibold text-slate-700">
                {replyTo
                  ? `Répondre à ${replyTo.authorName} :`
                  : "Votre réponse ou retour d'expérience :"}
              </label>
              {replyTo && (
                <button
                  type="button"
                  onClick={() => setReplyTo(null)}
                  className="text-xs font-medium text-slate-500 hover:text-slate-800"
                >
                  Annuler la réponse ciblée
                </button>
              )}
              <textarea
                rows={3}
                required
                placeholder={replyTo ? 'Écrivez votre réponse à ce commentaire...' : 'Partagez votre astuce pour aider ce collègue...'}
                value={replyText}
                onChange={e => setReplyText(e.target.value)}
                maxLength={5000}
                disabled={isReplying}
                className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              {answersError && answers.length > 0 && (
                <p className="text-xs text-red-700" role="alert">{answersError}</p>
              )}
              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setActiveQuestion(null)}
                  disabled={isReplying}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
                >
                  Fermer
                </button>
                <button
                  type="submit"
                  disabled={isReplying || answersLoading}
                  className="px-5 py-2.5 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white flex items-center gap-1.5 shadow-xs disabled:opacity-60"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{isReplying ? 'Publication...' : 'Envoyer la Réponse'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
