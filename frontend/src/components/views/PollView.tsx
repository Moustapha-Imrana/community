import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { CheckCircle, BarChart3, MessageSquarePlus } from 'lucide-react';

export const PollView: React.FC = () => {
  const {
    workshopPoll,
    votePollOption,
    workshopPollLoading,
    workshopPollError,
    hasVotedPoll,
    submitWorkshopSuggestion,
    showToast,
  } = useApp();
  const [suggestion, setSuggestion] = useState('');
  const [isSubmittingSuggestion, setIsSubmittingSuggestion] = useState(false);
  const [isVoting, setIsVoting] = useState<string | null>(null);

  const totalVotes = workshopPoll.reduce((sum, item) => sum + item.votes, 0);

  const handleSuggestionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!suggestion.trim() || isSubmittingSuggestion) return;
    setIsSubmittingSuggestion(true);
    try {
      await submitWorkshopSuggestion(suggestion.trim());
      showToast('Merci ! Votre suggestion de sujet a été transmise aux coordinateurs pédagogiques.', 'success');
      setSuggestion('');
    } catch (error) {
      console.error('Erreur lors de l’envoi de la suggestion de sujet.', error);
      showToast(
        error instanceof Error ? error.message : 'Impossible de transmettre votre suggestion.',
        'error'
      );
    } finally {
      setIsSubmittingSuggestion(false);
    }
  };

  const handleVote = async (optionId: string) => {
    if (isVoting) return;
    setIsVoting(optionId);
    try {
      await votePollOption(optionId);
      showToast('Votre vote a bien été enregistré.', 'success');
    } catch (error) {
      console.error('Erreur lors du vote pour un atelier.', error);
      showToast(
        error instanceof Error ? error.message : 'Impossible d’enregistrer votre vote.',
        'error'
      );
    } finally {
      setIsVoting(null);
    }
  };

  return (
    <div className="w-full px-4 sm:px-5 lg:px-6 xl:px-8 2xl:px-8 py-10 space-y-10 animate-fade-in bg-white">
      
      {/* Header */}
      <div className="w-full space-y-3">
        <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
          Sondage : Thème du Prochain Atelier Mensuel
        </h1>
        <p className="text-sm text-slate-600">
          À La Cellule, la communauté décide des sujets abordés. Votez pour la technologie que vous souhaitez approfondir lors de la prochaine session à Niamey !
        </p>
      </div>

      {/* Poll Cards */}
      <div className="w-full p-6 sm:p-8 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-6">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div className="flex items-center gap-2 font-bold text-sm text-slate-900">
            <BarChart3 className="w-5 h-5 text-blue-600" />
            <span>Sujets en compétition ({totalVotes} votes exprimés)</span>
          </div>

          {hasVotedPoll ? (
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200 flex items-center gap-1.5">
              <CheckCircle className="w-3.5 h-3.5 text-blue-600" />
              <span>Vous avez voté</span>
            </span>
          ) : (
            <span className="text-xs text-slate-500 font-medium">
              1 vote autorisé par membre
            </span>
          )}
        </div>

        <div className="space-y-4">
          {workshopPollLoading && (
            <p className="text-sm text-slate-500" role="status">Chargement du sondage…</p>
          )}
          {workshopPollError && (
            <p className="text-sm text-red-700" role="alert">{workshopPollError}</p>
          )}
          {!workshopPollLoading && !workshopPollError && workshopPoll.length === 0 && (
            <p className="text-sm text-slate-500">Aucun sujet n’est disponible pour le moment.</p>
          )}
          {workshopPoll.map(option => {
            const percentage = totalVotes > 0 ? Math.round((option.votes / totalVotes) * 100) : 0;
            return (
              <div
                key={option.id}
                className="p-5 rounded-2xl bg-slate-50/70 border border-slate-200 hover:border-blue-300 transition space-y-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="space-y-1">
                    <h3 className="font-bold text-sm text-slate-900">{option.title}</h3>
                    <p className="text-xs text-slate-600">{option.description}</p>
                    <div className="text-[11px] text-blue-700 font-medium">
                      Animateur pressenti : <strong>{option.suggestedInstructor}</strong>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0 self-end sm:self-auto">
                    <span className="font-mono text-sm font-bold text-slate-900">
                      {percentage}% ({option.votes})
                    </span>

                    <button
                      disabled={hasVotedPoll || isVoting !== null || workshopPollLoading || Boolean(workshopPollError)}
                      onClick={() => void handleVote(option.id)}
                      className={`px-4 py-2 rounded-xl text-xs font-bold transition shadow-2xs ${
                        hasVotedPoll || isVoting !== null || workshopPollLoading || workshopPollError
                          ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                          : 'bg-blue-600 hover:bg-blue-700 text-white'
                      }`}
                    >
                      Voter
                    </button>
                  </div>
                </div>

                {/* Progress bar */}
                <div className="w-full h-2 rounded-full bg-slate-200 overflow-hidden">
                  <div
                    className="h-full bg-blue-600 transition-all duration-700 rounded-full"
                    style={{ width: `${percentage}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Suggest another topic */}
      <form
        onSubmit={handleSuggestionSubmit}
        className="w-full p-6 sm:p-8 rounded-3xl bg-slate-50 border border-slate-200 space-y-4"
      >
        <div className="flex items-center gap-2 font-bold text-xs uppercase tracking-wider text-slate-700">
          <MessageSquarePlus className="w-4 h-4 text-blue-600" />
          <span>Vous souhaitez proposer un autre sujet d'atelier ?</span>
        </div>

        <div className="flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            required
            placeholder="Ex: Initiation à l'IA locale, Rust pour systèmes embarqués, Docker & CI/CD..."
            value={suggestion}
            onChange={e => setSuggestion(e.target.value)}
            maxLength={300}
            disabled={isSubmittingSuggestion}
            className="flex-1 px-4 py-2.5 rounded-xl bg-white border border-slate-300 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            type="submit"
            disabled={isSubmittingSuggestion || !suggestion.trim()}
            className="px-6 py-2.5 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-xs shrink-0 transition disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSubmittingSuggestion ? 'Envoi…' : 'Suggérer'}
          </button>
        </div>
      </form>

    </div>
  );
};
