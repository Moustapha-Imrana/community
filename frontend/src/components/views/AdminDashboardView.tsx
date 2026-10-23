import React, { useState, useEffect, useCallback } from 'react';
import { useApp } from '../../context/AppContext';
import {
  ShieldCheck,
  Users,
  CheckCircle,
  Calculator,
  Scan,
  TrendingUp,
  MessageSquare,
  RefreshCw,
  Database,
  UserPlus,
  Clock,
  ArrowUpRight,
  ThumbsUp,
  CheckCircle2,
  HelpCircle,
  Filter,
  Activity,
  Layers,
  Sparkles
} from 'lucide-react';
import { fetchAdminStatisticsFromMockDb, AdminStatistics } from '../../services/mockDatabase';

export const AdminDashboardView: React.FC = () => {
  const {
    users,
    approveMember,
    rejectMember,
    events,
    registrations,
    markAttendance,
    workshopBudget,
    updateWorkshopBudget,
    forumQuestions,
    showToast
  } = useApp();

  const [activeSection, setActiveSection] = useState<'stats' | 'members' | 'attendance' | 'budget'>('stats');
  const [ticketInput, setTicketInput] = useState('');
  const [selectedEventId, setSelectedEventId] = useState(events[0]?.id || '');

  // Dynamic Statistics State from Mock Database
  const [stats, setStats] = useState<AdminStatistics | null>(null);
  const [isLoadingStats, setIsLoadingStats] = useState<boolean>(true);

  const loadStatistics = useCallback(async (isManualRefresh = false) => {
    setIsLoadingStats(true);
    try {
      const data = await fetchAdminStatisticsFromMockDb({
        users,
        forumQuestions,
        events,
        registrations
      });
      setStats(data);
      if (isManualRefresh) {
        showToast('Données synchronisées depuis la base mockée avec succès.');
      }
    } catch {
      showToast('Erreur lors de la récupération des données.');
    } finally {
      setIsLoadingStats(false);
    }
  }, [users, forumQuestions, events, registrations, showToast]);

  // Initial fetch from mock database
  useEffect(() => {
    loadStatistics();
  }, [loadStatistics]);

  const pendingUsers = users.filter(u => u.status === 'pending');
  const activeEvent = events.find(e => e.id === selectedEventId) || events[0];
  const eventRegistrations = registrations.filter(r => r.eventId === activeEvent?.id);
  const attendedCount = eventRegistrations.filter(r => r.attended).length;

  const handleManualCheckIn = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ticketInput.trim()) return;
    const res = markAttendance(ticketInput);
    if (res.success) {
      setTicketInput('');
      loadStatistics();
    }
  };

  const handleApprove = (userId: string) => {
    approveMember(userId);
    setTimeout(() => loadStatistics(), 200);
  };

  const handleReject = (userId: string) => {
    rejectMember(userId);
    setTimeout(() => loadStatistics(), 200);
  };

  // Workshop Budget calculation in FCFA
  const totalWorkshopCostFcfa =
    workshopBudget.venueRentFcta +
    workshopBudget.internet4GDataFcfa +
    workshopBudget.generatorFuelFcfa +
    workshopBudget.printBadgesAndSheetsFcfa +
    workshopBudget.refreshmentsAndWaterFcfa +
    workshopBudget.miscellaneousFcfa;

  const costPerAttendeeFcfa = workshopBudget.expectedAttendees > 0
    ? Math.round(totalWorkshopCostFcfa / workshopBudget.expectedAttendees)
    : 0;

  // 3-Month KPI Calculations
  const kpis = [
    { label: 'Membres Inscrits', current: stats?.members.total || 184, target: 200, unit: '', status: 'on-track' },
    { label: 'Taux de Présence', current: stats?.events.overallAttendanceRate || 82, target: 75, unit: '%', status: 'ahead' },
    { label: 'Mentors Actifs', current: stats?.members.mentorsAndFounders || 14, target: 10, unit: '', status: 'ahead' },
    { label: 'Sujets Forum', current: stats?.forum.totalQuestions || 4, target: 10, unit: '', status: 'on-track' },
    { label: 'Réponses Entraide', current: stats?.forum.totalAnswers || 42, target: 50, unit: '', status: 'ahead' },
  ];

  return (
    <div className="w-full px-4 sm:px-5 lg:px-6 xl:px-8 2xl:px-8 py-10 space-y-8 bg-white animate-fade-in">
      
      {/* Header with Live DB Badge */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 border-b border-slate-200">
        <div className="space-y-2">
          <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
            Tableau de Bord Administrateur
          </h1>
          <p className="text-xs sm:text-sm text-slate-600">
            Statistiques dynamiques de la base mockée : nouvelles inscriptions, activité du forum et suivi des ateliers.
          </p>
        </div>

        {/* Database status and manual refresh */}
        <div className="flex items-center gap-3">
          <div className="text-right hidden sm:block">
            <div className="flex items-center justify-end gap-1.5 text-xs font-bold text-slate-800">
              <span className="w-2 h-2 rounded-full bg-blue-600 animate-pulse" />
              <span>Base Mockée Connectée</span>
            </div>
            <div className="text-[11px] text-slate-500 font-mono">
              {stats?.meta ? `${stats.meta.queryDurationMs} ms • sync ${stats.meta.serverTimestamp}` : 'Chargement...'}
            </div>
          </div>

          <button
            onClick={() => loadStatistics(true)}
            disabled={isLoadingStats}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition border border-slate-200 disabled:opacity-50"
            title="Rafraîchir les statistiques depuis la base de données mockée"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-blue-600 ${isLoadingStats ? 'animate-spin' : ''}`} />
            <span>{isLoadingStats ? 'Interrogation...' : 'Actualiser'}</span>
          </button>
        </div>
      </div>

      {/* Navigation Tabs Bar */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-slate-100">
        <button
          onClick={() => setActiveSection('stats')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 whitespace-nowrap ${
            activeSection === 'stats'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
          }`}
        >
          <TrendingUp className="w-3.5 h-3.5" />
          <span>Statistiques & Activité Récente</span>
        </button>

        <button
          onClick={() => setActiveSection('members')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 whitespace-nowrap ${
            activeSection === 'members'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
          }`}
        >
          <Users className="w-3.5 h-3.5" />
          <span>Adhésions en Attente ({pendingUsers.length})</span>
        </button>

        <button
          onClick={() => setActiveSection('attendance')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 whitespace-nowrap ${
            activeSection === 'attendance'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
          }`}
        >
          <Scan className="w-3.5 h-3.5" />
          <span>Émargement & Pointage</span>
        </button>

        <button
          onClick={() => setActiveSection('budget')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 whitespace-nowrap ${
            activeSection === 'budget'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
          }`}
        >
          <Calculator className="w-3.5 h-3.5" />
          <span>Budget Ateliers (FCFA)</span>
        </button>
      </div>

      {/* SECTION 1: DYNAMIC STATS & ACTIVITY */}
      {activeSection === 'stats' && (
        <div className="space-y-8 animate-fade-in">
          
          {/* Top 4 Dynamic Counter Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            
            {/* New Member Registrations */}
            <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
                <span>Nouveaux Membres (7j)</span>
                <span className="p-1.5 rounded-lg bg-blue-50 text-blue-600">
                  <UserPlus className="w-4 h-4" />
                </span>
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-black text-slate-900 font-mono">
                  +{stats?.members.newThisWeek || 14}
                </span>
                <span className="text-[11px] font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-full">
                  +{stats?.members.growthPercentage || 18}% / sem
                </span>
              </div>
              <p className="text-[11px] text-slate-500">
                Sur un total de <strong className="text-slate-900">{stats?.members.total || 184} informaticiens</strong>
              </p>
            </div>

            {/* Recent Forum Activity */}
            <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
                <span>Activité Récente Forum</span>
                <span className="p-1.5 rounded-lg bg-blue-50 text-blue-600">
                  <MessageSquare className="w-4 h-4" />
                </span>
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-black text-slate-900 font-mono">
                  {stats?.forum.recentActivityCount || 66}
                </span>
                <span className="text-[11px] font-bold text-slate-600">interactions</span>
              </div>
              <p className="text-[11px] text-slate-500">
                {stats?.forum.totalQuestions} questions • {stats?.forum.totalAnswers} réponses d'entraide
              </p>
            </div>

            {/* Forum Resolution Rate */}
            <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
                <span>Résolution des Problèmes</span>
                <span className="p-1.5 rounded-lg bg-blue-50 text-blue-600">
                  <CheckCircle2 className="w-4 h-4" />
                </span>
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-black text-blue-700 font-mono">
                  {stats?.forum.resolutionRate || 75}%
                </span>
                <span className="text-[11px] text-slate-500">taux résolu</span>
              </div>
              <p className="text-[11px] text-slate-500">
                {stats?.forum.resolvedCount} sujets résolus • {stats?.forum.totalUpvotes} votes d'utilité
              </p>
            </div>

            {/* Workshop Attendance Rate */}
            <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
                <span>Taux de Présence Ateliers</span>
                <span className="p-1.5 rounded-lg bg-blue-50 text-blue-600">
                  <Scan className="w-4 h-4" />
                </span>
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-black text-slate-900 font-mono">
                  {stats?.events.overallAttendanceRate || 82}%
                </span>
                <span className="text-[11px] font-bold text-blue-700">Objectif 75%</span>
              </div>
              <p className="text-[11px] text-slate-500">
                {stats?.events.totalCheckedIn} présences validées par badge
              </p>
            </div>

          </div>

          {/* DYNAMIC METRIC SECTION: New Member Registrations & Forum Activity Details */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            
            {/* SUB-PANEL 1: Nouvelles Inscriptions et Répartition */}
            <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-xs space-y-5">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="space-y-0.5">
                  <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
                    <UserPlus className="w-4 h-4 text-blue-600" />
                    Dernières Inscriptions & Membres Récents
                  </h3>
                  <p className="text-xs text-slate-500">
                    Profils enregistrés dans la base locale avec rôle et ville.
                  </p>
                </div>
                <button
                  onClick={() => setActiveSection('members')}
                  className="text-xs font-bold text-blue-600 hover:text-blue-800 transition"
                >
                  Gérer ({pendingUsers.length}) →
                </button>
              </div>

              {/* Recent Member List */}
              <div className="space-y-2.5">
                {stats?.members.recentRegistrations.map((member, idx) => (
                  <div
                    key={member.id || idx}
                    className="p-3 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-center justify-between gap-3 text-xs hover:bg-slate-100/60 transition"
                  >
                    <div className="space-y-0.5 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900 truncate">
                          {member.fullName}
                        </span>
                        <span className="text-[10px] font-mono px-2 py-0.2 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                          {member.city}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-500 truncate">
                        {member.title} • {member.email}
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        member.status === 'active' || member.status === 'mentor'
                          ? 'bg-blue-100 text-blue-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}>
                        {member.status === 'pending' ? 'En attente' : 'Actif'}
                      </span>
                      <div className="text-[10px] text-slate-400 font-mono mt-0.5">
                        {new Date(member.joinedAt).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* City Breakdown Bars */}
              <div className="pt-3 border-t border-slate-100 space-y-2">
                <div className="text-xs font-bold text-slate-700">
                  Répartition Géographique des Informaticiens au Niger
                </div>
                <div className="space-y-1.5">
                  {stats?.members.cityBreakdown.slice(0, 4).map(c => (
                    <div key={c.city} className="space-y-0.5 text-xs">
                      <div className="flex justify-between text-[11px] text-slate-600">
                        <span className="font-medium">{c.city}</span>
                        <span className="font-mono font-bold text-slate-900">{c.count} ({c.percentage}%)</span>
                      </div>
                      <div className="w-full h-1.5 rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className="h-full bg-blue-600 rounded-full"
                          style={{ width: `${c.percentage}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>

            {/* SUB-PANEL 2: Activité Récente du Forum & Entraide */}
            <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-xs space-y-5">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="space-y-0.5">
                  <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
                    <MessageSquare className="w-4 h-4 text-blue-600" />
                    Activité Récente du Forum & Entraide Sahel
                  </h3>
                  <p className="text-xs text-slate-500">
                    Questions posées par les développeurs et réponses de la communauté.
                  </p>
                </div>
                <span className="text-xs font-mono font-bold text-blue-700 bg-blue-50 px-2.5 py-1 rounded-xl border border-blue-200">
                  {stats?.forum.totalQuestions} discussions
                </span>
              </div>

              {/* Forum discussions list */}
              <div className="space-y-2.5">
                {stats?.forum.recentDiscussions.map((dis, idx) => (
                  <div
                    key={dis.id || idx}
                    className="p-3 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2 text-xs hover:bg-slate-100/60 transition"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="font-bold text-slate-900 line-clamp-1 leading-snug">
                        {dis.title}
                      </h4>
                      <span className={`shrink-0 text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        dis.isResolved
                          ? 'bg-blue-100 text-blue-800'
                          : 'bg-slate-200 text-slate-700'
                      }`}>
                        {dis.isResolved ? 'Résolu ✓' : 'Ouvert'}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-slate-500 pt-0.5">
                      <span>Par <strong className="text-slate-800">{dis.authorName}</strong> ({dis.authorCity})</span>
                      <div className="flex items-center gap-3 font-mono">
                        <span className="flex items-center gap-1 text-slate-700 font-bold">
                          <MessageSquare className="w-3 h-3 text-blue-600" />
                          {dis.answersCount} rép.
                        </span>
                        <span className="flex items-center gap-1 text-slate-700">
                          <ThumbsUp className="w-3 h-3 text-blue-600" />
                          {dis.upvotes}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-1">
                      {dis.tags.map((tag, tIdx) => (
                        <span key={tIdx} className="text-[9px] font-mono px-2 py-0.2 rounded bg-white border border-slate-200 text-slate-600">
                          #{tag}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              {/* Most discussed topics */}
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                <span className="text-xs font-bold text-slate-700">Thématiques chaudes :</span>
                <div className="flex flex-wrap gap-1.5">
                  {stats?.forum.topTopics.map(t => (
                    <span key={t.name} className="px-2 py-0.5 rounded-lg bg-blue-50 border border-blue-200 text-blue-800 text-[11px] font-semibold">
                      {t.name} ({t.count})
                    </span>
                  ))}
                </div>
              </div>

            </div>

          </div>

          {/* 3-Month Plan Sahel KPIs */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-blue-600" />
              <h2 className="text-lg font-bold text-slate-900">
                Indicateurs Clés de Réussite à 3 Mois (Plan Sahel 2026)
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              {kpis.map((kpi, idx) => {
                const percent = Math.min(100, Math.round((kpi.current / kpi.target) * 100));
                return (
                  <div
                    key={idx}
                    className="p-5 rounded-2xl bg-white border border-slate-200 space-y-2 shadow-xs"
                  >
                    <div className="text-[11px] font-semibold text-slate-500 truncate">
                      {kpi.label}
                    </div>
                    <div className="flex items-baseline justify-between">
                      <span className="text-2xl font-black text-slate-900 font-mono">
                        {kpi.current}{kpi.unit}
                      </span>
                      <span className="text-xs font-mono text-slate-400">
                        Obj : {kpi.target}{kpi.unit}
                      </span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full bg-blue-600"
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                    <div className="text-[10px] font-bold text-blue-700">
                      {percent}% de l'objectif atteint
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

        </div>
      )}

      {/* SECTION 2: MEMBERS VALIDATION */}
      {activeSection === 'members' && (
        <div className="p-6 sm:p-8 rounded-3xl bg-white border border-slate-200 shadow-xs space-y-5 animate-fade-in">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <Users className="w-5 h-5 text-blue-600" />
                File de Validation des Nouveaux Membres ({pendingUsers.length} en attente)
              </h2>
              <p className="text-xs text-slate-500">
                Vérifiez la conformité du profil avant de débloquer l’accès aux canaux WhatsApp/Telegram.
              </p>
            </div>
          </div>

          {pendingUsers.length === 0 ? (
            <div className="p-10 rounded-2xl bg-slate-50 border border-dashed border-slate-200 text-center space-y-2">
              <CheckCircle className="w-8 h-8 text-blue-600 mx-auto" />
              <div className="text-sm font-bold text-slate-900">Toutes les demandes d'adhésion ont été traitées !</div>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Le registre est à jour. Les nouveaux formulaires soumis apparaîtront instantanément ici.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {pendingUsers.map(user => (
                <div
                  key={user.id}
                  className="p-4 rounded-2xl bg-white border border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-2xs"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-slate-900">
                        {user.firstName} {user.lastName}
                      </span>
                      <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200 font-bold">
                        {user.city}
                      </span>
                    </div>
                    <div className="text-xs text-blue-700 font-medium">
                      {user.title} • {user.email} • {user.phone}
                    </div>
                    <div className="text-xs text-slate-600">
                      Compétences : {user.skills.join(', ')}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-end sm:self-auto">
                    <button
                      onClick={() => handleReject(user.id)}
                      className="px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-600 hover:text-red-600 hover:bg-red-50 transition border border-slate-200"
                    >
                      Rejeter
                    </button>
                    <button
                      onClick={() => handleApprove(user.id)}
                      className="px-4 py-2 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-xs flex items-center gap-1.5 transition"
                    >
                      <CheckCircle className="w-3.5 h-3.5" />
                      <span>Valider l'Adhésion</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* SECTION 3: ATTENDANCE & CHECK-IN */}
      {activeSection === 'attendance' && (
        <div className="p-6 sm:p-8 rounded-3xl bg-white border border-slate-200 shadow-xs space-y-6 animate-fade-in">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <Scan className="w-5 h-5 text-blue-600" />
                Outil de Pointage & Émargement Numérique en Direct
              </h2>
              <p className="text-xs text-slate-500">
                Enregistrez la présence effective des participants pour fiabiliser le taux d'assiduité.
              </p>
            </div>

            {/* Event selector */}
            <select
              value={selectedEventId}
              onChange={e => setSelectedEventId(e.target.value)}
              className="px-3 py-2 rounded-xl bg-white border border-slate-300 text-xs text-slate-900 font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {events.map(ev => (
                <option key={ev.id} value={ev.id}>
                  {ev.title} ({ev.date})
                </option>
              ))}
            </select>
          </div>

          {/* Fast Scanner / Input Code Ticket */}
          <form onSubmit={handleManualCheckIn} className="flex gap-2">
            <input
              type="text"
              placeholder="Saisir ou scanner le code ticket (ex: CEL-GIT01)..."
              value={ticketInput}
              onChange={e => setTicketInput(e.target.value)}
              className="flex-1 px-4 py-2.5 rounded-xl bg-white border border-slate-300 text-xs font-mono text-slate-900 uppercase focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl font-bold text-xs bg-blue-600 hover:bg-blue-700 text-white shadow-xs transition"
            >
              Pointer Présence
            </button>
          </form>

          {/* Attendance stats */}
          <div className="flex items-center justify-between text-xs text-slate-600 p-3 rounded-xl bg-slate-50 border border-slate-200">
            <span>Inscrits pour cet atelier : <strong className="text-slate-900">{eventRegistrations.length}</strong></span>
            <span>Pointés présents : <strong className="text-blue-700">{attendedCount}</strong></span>
            <span>Taux d'émargement : <strong className="text-slate-900">{eventRegistrations.length > 0 ? Math.round((attendedCount / eventRegistrations.length) * 100) : 0}%</strong></span>
          </div>

          {/* Registrations List with One-Click Check-in */}
          <div className="space-y-2 max-h-72 overflow-y-auto">
            {eventRegistrations.map(reg => (
              <div
                key={reg.id}
                className="p-3 rounded-xl bg-white border border-slate-200 flex items-center justify-between text-xs hover:border-slate-300 transition"
              >
                <div>
                  <span className="font-bold text-slate-900">{reg.userName}</span>
                  <span className="font-mono text-slate-500 ml-2">[{reg.ticketCode}]</span>
                  <span className="text-slate-500 ml-2 text-[11px]">{reg.userPhone}</span>
                </div>

                {reg.attended ? (
                  <span className="text-blue-700 font-bold flex items-center gap-1">
                    <CheckCircle className="w-4 h-4 text-blue-600" /> Présent(e)
                  </span>
                ) : (
                  <button
                    onClick={() => markAttendance(reg.ticketCode)}
                    className="px-3 py-1 rounded-lg text-xs font-bold bg-blue-50 text-blue-700 hover:bg-blue-100 transition border border-blue-200"
                  >
                    Marquer présent
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SECTION 4: BUDGET CALCULATOR */}
      {activeSection === 'budget' && (
        <div className="p-6 sm:p-8 rounded-3xl bg-white border border-slate-200 shadow-xs space-y-6 animate-fade-in">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
            <div className="space-y-1">
              <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <Calculator className="w-5 h-5 text-blue-600" />
                Calculateur de Coût de Revient d'un Atelier en FCFA (XOF)
              </h2>
              <p className="text-xs text-slate-500">
                Modélisation budgétaire adaptée aux contraintes réelles du Niger (délestage, data 4G, hydratation).
              </p>
            </div>

            <div className="p-3 rounded-2xl bg-blue-50 border border-blue-200 text-right">
              <div className="text-[10px] uppercase font-bold text-blue-700">
                Coût total estimé
              </div>
              <div className="text-xl font-black font-mono text-blue-800">
                {totalWorkshopCostFcfa.toLocaleString('fr-FR')} FCFA
              </div>
              <div className="text-[11px] text-slate-600">
                soit <strong className="text-slate-900">{costPerAttendeeFcfa.toLocaleString('fr-FR')} FCFA</strong> / participant
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 text-xs">
            <div>
              <label className="block text-slate-800 font-semibold mb-1">
                Location de la salle climatisée (FCFA)
              </label>
              <input
                type="number"
                value={workshopBudget.venueRentFcta}
                onChange={e => updateWorkshopBudget({ venueRentFcta: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <span className="text-[10px] text-slate-500">0 FCFA grâce au partenariat CNF / Université</span>
            </div>

            <div>
              <label className="block text-slate-800 font-semibold mb-1">
                Routeur & Recharges Data 4G de secours (FCFA)
              </label>
              <input
                type="number"
                value={workshopBudget.internet4GDataFcfa}
                onChange={e => updateWorkshopBudget({ internet4GDataFcfa: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <span className="text-[10px] text-slate-500">Packs data Airtel / Zamani pour le formateur</span>
            </div>

            <div>
              <label className="block text-slate-800 font-semibold mb-1">
                Carburant Groupe Électrogène (FCFA)
              </label>
              <input
                type="number"
                value={workshopBudget.generatorFuelFcfa}
                onChange={e => updateWorkshopBudget({ generatorFuelFcfa: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <span className="text-[10px] text-slate-500">Sécurité délestage Nigelec (15-20L essence/gasoil)</span>
            </div>

            <div>
              <label className="block text-slate-800 font-semibold mb-1">
                Impressions fiches mémo & badges (FCFA)
              </label>
              <input
                type="number"
                value={workshopBudget.printBadgesAndSheetsFcfa}
                onChange={e => updateWorkshopBudget({ printBadgesAndSheetsFcfa: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <span className="text-[10px] text-slate-500">Badges réutilisables + feuilles d'émargement</span>
            </div>

            <div>
              <label className="block text-slate-800 font-semibold mb-1">
                Eau minérale glacée & Collations (FCFA)
              </label>
              <input
                type="number"
                value={workshopBudget.refreshmentsAndWaterFcfa}
                onChange={e => updateWorkshopBudget({ refreshmentsAndWaterFcfa: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <span className="text-[10px] text-slate-500">Vital pour tenir 3h sous la chaleur sahélienne</span>
            </div>

            <div>
              <label className="block text-slate-800 font-semibold mb-1">
                Nombre de participants attendus
              </label>
              <input
                type="number"
                value={workshopBudget.expectedAttendees}
                onChange={e => updateWorkshopBudget({ expectedAttendees: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <span className="text-[10px] text-slate-500">Jauge standard par session : 35 personnes</span>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
