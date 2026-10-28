import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { eventService, CommunityEvent } from '../../services/eventService';
import {
  Calendar,
  Clock,
  MapPin,
  Filter,
  CheckCircle,
  AlertTriangle,
  Download,
  Share2,
  ChevronRight,
  Ticket,
  Loader2
} from 'lucide-react';

export const EventsView: React.FC = () => {
  const { user, showToast } = useApp();
  
  // États locaux
  const [events, setEvents] = useState<CommunityEvent[]>([]);
  const [registrations, setRegistrations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [selectedPole, setSelectedPole] = useState<number | 'all'>('all');
  const [viewMode, setViewMode] = useState<'cards' | 'calendar'>('cards');
  const [selectedEventModal, setSelectedEventModal] = useState<CommunityEvent | null>(null);
  const [registrationModalEvent, setRegistrationModalEvent] = useState<CommunityEvent | null>(null);

  // Formulaire d'inscription
  const [attendeeName, setAttendeeName] = useState('');
  const [attendeeEmail, setAttendeeEmail] = useState('');
  const [attendeePhone, setAttendeePhone] = useState('');

  // Charger les événements depuis le backend Django au montage
  useEffect(() => {
    const fetchEvents = async () => {
      try {
        setLoading(true);
        const res = await eventService.getEvents();
        if (res.code === 200 && res.data) {
          const formattedEvents = (res.data as any[]).map(ev => ({
            ...ev,
            id: ev.id || ev.id_event,
            poleId: ev.pole_id !== undefined ? ev.pole_id : ev.poleId,
            poleName: ev.pole_name !== undefined ? ev.pole_name : ev.poleName,
            maxAttendees: ev.max_attendees !== undefined ? ev.max_attendees : ev.maxAttendees,
            currentAttendees: ev.current_attendees !== undefined ? ev.current_attendees : ev.currentAttendees,
            waitingListCount: ev.waiting_list_count !== undefined ? ev.waiting_list_count : (ev.waitingListCount || 0),
            // Lecture dynamique des nouveaux champs textuels convertis en tableaux pour les listes à puces
            prerequisites: ev.prerequisites ? ev.prerequisites.split('\n').filter((p: string) => p.trim() !== '') : [],
            materialsProvided: ev.materials_provided ? ev.materials_provided.split('\n').filter((m: string) => m.trim() !== '') : []
          }));
          setEvents(formattedEvents);
        } else {
          showToast(res.message || 'Impossible de charger les événements.', 'error');
        }
      } catch (error) {
        console.error(error);
        showToast('Erreur de connexion avec le serveur.', 'error');
      } finally {
        setLoading(false);
      }
    };

    fetchEvents();
  }, [showToast]);

  // Pré-remplir la modale avec les infos de l'utilisateur connecté
  const handleOpenRegistrationModal = (event: CommunityEvent) => {
    if (user) {
      setAttendeeName(`${user.first_name || ''} ${user.last_name || ''}`.trim() || user.username || '');
      setAttendeeEmail(user.email || '');
      setAttendeePhone(user.phone || '');
    } else {
      setAttendeeName('');
      setAttendeeEmail('');
      setAttendeePhone('');
    }
    setRegistrationModalEvent(event);
  };

  const filteredEvents = events.filter(e => {
    if (selectedPole !== 'all' && Number(e.poleId) !== Number(selectedPole)) return false;
    return true;
  });

  // Soumission réelle de l'inscription vers l'API backend
  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!registrationModalEvent) return;

    setIsSubmitting(true);

    try {
      const res = await eventService.registerToEvent(registrationModalEvent.id, {
        name: attendeeName.trim(),
        email: attendeeEmail.trim().toLowerCase(),
        phone: attendeePhone.trim(),
      });

      if (res.code === 201) {
        // Enregistrer la confirmation locale
        setRegistrations(prev => [
          ...prev,
          { eventId: registrationModalEvent.id, userEmail: attendeeEmail.trim().toLowerCase() }
        ]);

        // Incrémenter dynamiquement le compteur de participants
        setEvents(prevEvents =>
          prevEvents.map(ev =>
            ev.id === registrationModalEvent.id
              ? { ...ev, currentAttendees: ev.currentAttendees + 1 }
              : ev
          )
        );

        showToast('Inscription confirmée et enregistrée en base de données !', 'success');
        setRegistrationModalEvent(null);
      } else {
        const errorData = res.data as any;
        const errorMsg =
          errorData?.non_field_errors?.[0] ||
          errorData?.email?.[0] ||
          errorData?.detail ||
          res.message ||
          'Erreur lors de l’inscription.';
        showToast(errorMsg, 'error');
      }
    } catch (error) {
      console.error(error);
      showToast('Impossible de contacter le serveur.', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const exportEventsCSV = () => {
    const headers = ['ID', 'Titre', 'Pôle', 'Date', 'Heure', 'Lieu', 'Ville', 'Inscrits', 'Capacité Max'];
    const rows = events.map(e => [
      e.id,
      `"${e.title.replace(/"/g, '""')}"`,
      `"${e.poleName}"`,
      e.date,
      `"${e.time}"`,
      `"${e.location.replace(/"/g, '""')}"`,
      e.city,
      e.currentAttendees,
      e.maxAttendees
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `lacellule_evenements_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Export CSV des événements téléchargé !');
  };

  const downloadICS = (event: CommunityEvent) => {
    const icsData = `BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//La Cellule Niger//EventCalendar//FR
BEGIN:VEVENT
SUMMARY:${event.title}
DESCRIPTION:${(event.summary || '').replace(/\n/g, ' ')}
LOCATION:${event.location}
STATUS:CONFIRMED
END:VEVENT
END:VCALENDAR`;

    const blob = new Blob([icsData], { type: 'text/calendar;charset=utf-8' });
    const link = document.createElement('a');
    link.href = window.URL.createObjectURL(blob);
    link.setAttribute('download', `${event.id}_lacellule.ics`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Fichier iCalendar (.ics) généré pour votre agenda.');
  };

  if (loading) {
    return (
      <div className="w-full min-h-[60vh] flex flex-col items-center justify-center space-y-4 bg-white">
        <Loader2 className="w-10 h-10 text-blue-600 animate-spin" />
        <p className="text-xs font-semibold text-slate-500">Chargement des événements depuis le serveur...</p>
      </div>
    );
  }

  return (
    <div className="w-full px-4 sm:px-5 lg:px-6 xl:px-8 2xl:px-8 py-10 space-y-10 bg-white animate-fade-in">
      
      {/* Page Title & Controls */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-slate-200">
        <div className="space-y-2">
          <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
            Événements & Rencontres La Cellule
          </h1>
          <p className="text-sm text-slate-600">
            Ateliers mensuels, hackathons 48h et conférences professionnelles à Niamey et en région.
          </p>
        </div>

        {/* View Switcher & CSV export */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="bg-slate-100 p-1 rounded-xl flex items-center gap-1 border border-slate-200">
            <button
              onClick={() => setViewMode('cards')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                viewMode === 'cards'
                  ? 'bg-white text-blue-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Vue Cartes
            </button>
            <button
              onClick={() => setViewMode('calendar')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                viewMode === 'calendar'
                  ? 'bg-white text-blue-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Vue Agenda
            </button>
          </div>

          <button
            onClick={exportEventsCSV}
            title="Exporter la liste des événements au format CSV"
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 transition"
          >
            <Download className="w-3.5 h-3.5 text-blue-600" />
            <span className="hidden sm:inline">Export CSV</span>
          </button>
        </div>
      </div>

      {/* Filter Chips by Pole */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        <span className="text-xs font-bold text-slate-500 uppercase tracking-wider shrink-0 flex items-center gap-1">
          <Filter className="w-3.5 h-3.5 text-blue-600" /> Pôles :
        </span>
        <button
          onClick={() => setSelectedPole('all')}
          className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition ${
            selectedPole === 'all'
              ? 'bg-blue-600 text-white'
              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
          }`}
        >
          Tous les événements ({events.length})
        </button>
        <button
          onClick={() => setSelectedPole(1)}
          className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition ${
            selectedPole === 1
              ? 'bg-blue-600 text-white'
              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
          }`}
        >
          Pôle 1 : Formations & Ateliers
        </button>
        <button
          onClick={() => setSelectedPole(2)}
          className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition ${
            selectedPole === 2
              ? 'bg-blue-600 text-white'
              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
          }`}
        >
          Pôle 2 : Conférences & Débats
        </button>
        <button
          onClick={() => setSelectedPole(3)}
          className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition ${
            selectedPole === 3
              ? 'bg-blue-600 text-white'
              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
          }`}
        >
          Pôle 3 : Hackathons 48h
        </button>
      </div>

      {/* Events Grid / Cards Mode */}
      {viewMode === 'cards' && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredEvents.map(event => {
            const isFull = event.currentAttendees >= event.maxAttendees;
            const remainingSpots = Math.max(0, event.maxAttendees - event.currentAttendees);
            const isRegistered = registrations.some(
              r => r.eventId === event.id && (user && r.userEmail.toLowerCase() === user.email.toLowerCase())
            );

            return (
              <div
                key={event.id}
                className="flex flex-col justify-between p-6 rounded-3xl bg-white border border-slate-200 hover:border-blue-300 shadow-xs transition space-y-5"
              >
                <div className="space-y-3">
                  
                  {/* Top Badges */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] font-bold text-blue-700 bg-blue-50 px-2.5 py-0.5 rounded-full border border-blue-200">
                      {event.poleName}
                    </span>
                    {isFull ? (
                      <span className="flex items-center gap-1 text-[11px] font-bold text-slate-700 bg-slate-100 px-2.5 py-0.5 rounded-full border border-slate-200">
                        <AlertTriangle className="w-3 h-3 text-slate-500" />
                        Complet (Liste d'attente : {event.waitingListCount})
                      </span>
                    ) : (
                      <span className="text-[11px] font-bold text-blue-700 bg-blue-50 px-2.5 py-0.5 rounded-full border border-blue-200">
                        {remainingSpots} places disponibles
                      </span>
                    )}
                  </div>

                  {/* Title & Summary */}
                  <h3 className="text-lg font-bold text-slate-900 leading-snug">
                    {event.title}
                  </h3>
                  <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed">
                    {event.summary}
                  </p>

                  {/* Logistical Details */}
                  <div className="space-y-1.5 pt-2 text-xs text-slate-600">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                      <span>{new Date(event.date).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                      <span>{event.time}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                      <span>{event.location}, {event.city}</span>
                    </div>
                  </div>

                  {/* Gauge bar */}
                  <div className="pt-2 space-y-1">
                    <div className="flex justify-between text-[11px] text-slate-500 font-medium">
                      <span>Inscrits : {event.currentAttendees} / {event.maxAttendees}</span>
                      <span>{Math.round((event.currentAttendees / event.maxAttendees) * 100) || 0}%</span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full bg-blue-600 transition-all rounded-full"
                        style={{ width: `${Math.min(100, (event.currentAttendees / event.maxAttendees) * 100) || 0}%` }}
                      />
                    </div>
                  </div>

                </div>

                {/* Card Actions */}
                <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                  <button
                    onClick={() => setSelectedEventModal(event)}
                    className="text-xs font-bold text-blue-600 hover:text-blue-800 flex items-center gap-1"
                  >
                    <span>Détails & Programme</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => downloadICS(event)}
                      title="Ajouter à Google Calendar / Outlook"
                      className="p-2 rounded-xl bg-slate-100 text-slate-600 hover:bg-slate-200 transition"
                    >
                      <Share2 className="w-3.5 h-3.5" />
                    </button>

                    {isRegistered ? (
                      <span className="px-3 py-1.5 rounded-xl text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200 flex items-center gap-1">
                        <CheckCircle className="w-3.5 h-3.5" /> Déjà inscrit
                      </span>
                    ) : (
                      <button
                        onClick={() => handleOpenRegistrationModal(event)}
                        className={`px-4 py-2 rounded-xl text-xs font-bold transition shadow-xs ${
                          isFull
                            ? 'bg-slate-800 hover:bg-slate-900 text-white'
                            : 'bg-blue-600 hover:bg-blue-700 text-white'
                        }`}
                      >
                        {isFull ? "Rejoindre liste d'attente" : "S'inscrire (Gratuit)"}
                      </button>
                    )}
                  </div>
                </div>

              </div>
            );
          })}
        </div>
      )}

      {/* Calendar Timeline View */}
      {viewMode === 'calendar' && (
        <div className="rounded-3xl bg-white border border-slate-200 p-6 space-y-4">
          <h3 className="font-bold text-base text-slate-900">
            Chronologie des Prochains Événements (2026)
          </h3>
          <div className="relative border-l-2 border-blue-200 ml-4 space-y-6 py-2">
            {filteredEvents.map(event => (
              <div key={event.id} className="relative pl-6">
                <div className="absolute -left-[9px] top-1 w-4 h-4 rounded-full bg-blue-600 border-2 border-white shadow-xs" />
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-900 font-mono">
                      {event.date} à {event.time}
                    </span>
                    <span className="text-[11px] font-semibold text-blue-700 bg-white px-2.5 py-0.5 rounded-full border border-blue-200">
                      {event.poleName}
                    </span>
                  </div>
                  <h4 className="font-bold text-sm text-slate-900">
                    {event.title}
                  </h4>
                  <p className="text-xs text-slate-600">
                    {event.location}, {event.city}
                  </p>
                  <div className="pt-1 flex items-center gap-3">
                    <button
                      onClick={() => setSelectedEventModal(event)}
                      className="text-xs font-bold text-blue-600 hover:underline"
                    >
                      Voir le programme
                    </button>
                    <button
                      onClick={() => handleOpenRegistrationModal(event)}
                      className="text-xs font-bold text-slate-800 hover:text-blue-600"
                    >
                      S'inscrire
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Event Details Modal */}
      {selectedEventModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="max-w-2xl w-full bg-white rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl border border-slate-200 animate-fade-in my-8 max-h-[90vh] overflow-y-auto">
            
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-100">
              <div>
                <span className="text-xs font-bold text-blue-700 uppercase tracking-wider">
                  {selectedEventModal.poleName}
                </span>
                <h2 className="text-xl sm:text-2xl font-black text-slate-900 mt-1">
                  {selectedEventModal.title}
                </h2>
              </div>
              <button
                onClick={() => setSelectedEventModal(null)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-800 bg-slate-100"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4 text-xs sm:text-sm text-slate-600 whitespace-pre-line leading-relaxed">
              <p>{selectedEventModal.description}</p>
            </div>

            {/* Speakers */}
            {selectedEventModal.speakers && selectedEventModal.speakers.length > 0 && (
              <div className="space-y-2 pt-2 border-t border-slate-100">
                <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-900">
                  Intervenants & Formateurs
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {selectedEventModal.speakers.map((spk, idx) => (
                    <div key={idx} className="p-3 rounded-2xl bg-slate-50 border border-slate-200">
                      <div className="font-bold text-xs text-slate-900">{spk.name}</div>
                      <div className="text-[11px] text-blue-700">{spk.role}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Prerequisites & Materials dynamiques depuis le backend */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              {selectedEventModal.prerequisites && selectedEventModal.prerequisites.length > 0 && (
                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
                  <span className="font-bold text-slate-900 block">Prérequis conseillés :</span>
                  <ul className="list-disc list-inside space-y-1 text-slate-600">
                    {selectedEventModal.prerequisites.map((p, i) => (
                      <li key={i}>{p}</li>
                    ))}
                  </ul>
                </div>
              )}

              {selectedEventModal.materialsProvided && selectedEventModal.materialsProvided.length > 0 && (
                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
                  <span className="font-bold text-slate-900 block">Fourni sur place :</span>
                  <ul className="list-disc list-inside space-y-1 text-slate-600">
                    {selectedEventModal.materialsProvided.map((m, i) => (
                      <li key={i}>{m}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
              <button
                onClick={() => setSelectedEventModal(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
              >
                Fermer
              </button>
              <button
                onClick={() => {
                  const ev = selectedEventModal;
                  setSelectedEventModal(null);
                  handleOpenRegistrationModal(ev);
                }}
                className="px-5 py-2.5 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-xs"
              >
                S'inscrire maintenant
              </button>
            </div>

          </div>
        </div>
      )}

      {/* Online Registration Modal */}
      {registrationModalEvent && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="max-w-md w-full bg-white rounded-3xl p-6 space-y-5 shadow-2xl border border-slate-200 animate-fade-in">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2 text-blue-700 font-bold text-sm">
                <Ticket className="w-4 h-4" />
                <span>Inscription Billet Gratuit</span>
              </div>
              <button
                onClick={() => setRegistrationModalEvent(null)}
                className="text-slate-400 hover:text-slate-800 text-sm font-bold"
              >
                ✕
              </button>
            </div>

            <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 text-xs space-y-1">
              <div className="font-bold text-slate-900">
                {registrationModalEvent.title}
              </div>
              <div className="text-slate-500">
                {registrationModalEvent.date} à {registrationModalEvent.time} — {registrationModalEvent.location}
              </div>
            </div>

            <form onSubmit={handleRegisterSubmit} className="space-y-3.5 text-xs">
              <div>
                <label className="block text-slate-800 font-semibold mb-1">
                  Nom et Prénom
                </label>
                <input
                  type="text"
                  required
                  value={attendeeName}
                  onChange={e => setAttendeeName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-slate-800 font-semibold mb-1">
                  Adresse e-mail (pour recevoir le billet électronique)
                </label>
                <input
                  type="email"
                  required
                  value={attendeeEmail}
                  onChange={e => setAttendeeEmail(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-slate-800 font-semibold mb-1">
                  Téléphone / WhatsApp (pour confirmation rapide)
                </label>
                <input
                  type="tel"
                  required
                  value={attendeePhone}
                  onChange={e => setAttendeePhone(e.target.value)}
                  placeholder="+227 90 00 00 00"
                  className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="pt-3 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setRegistrationModalEvent(null)}
                  disabled={isSubmitting}
                  className="px-4 py-2 rounded-xl font-medium text-slate-600 hover:bg-slate-100 disabled:opacity-50"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2.5 rounded-xl font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-xs transition disabled:opacity-60 flex items-center gap-2"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Enregistrement...</span>
                    </>
                  ) : (
                    <span>Confirmer l'inscription</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};