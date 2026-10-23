import React from 'react';
import { useApp } from '../../context/AppContext';
import {
  User,
  Shield,
  Award,
  CheckCircle2,
  Calendar,
  Ticket,
  Eye,
  EyeOff,
  Trash2,
  MapPin,
  Mail,
  Phone,
  FileCheck2
} from 'lucide-react';

export const MemberSpaceView: React.FC = () => {
  const {
    currentUser,
    registrations,
    events,
    cancelRegistration,
    toggleTalentDirectoryConsent,
    setCertificateModalData,
    showToast,
    setActiveTab
  } = useApp();

  const userRegistrations = registrations.filter(
    r => r.userId === currentUser.id || r.userEmail.toLowerCase() === currentUser.email.toLowerCase()
  );

  const steps = [
    { key: 'registered', label: '1. Inscription soumise', done: currentUser.completedSteps.registered },
    { key: 'validated', label: '2. Validation du bureau', done: currentUser.completedSteps.validated || currentUser.status !== 'pending' },
    { key: 'firstWorkshopAttended', label: '3. Premier atelier pointé', done: currentUser.completedSteps.firstWorkshopAttended },
    { key: 'firstProjectSubmitted', label: '4. Premier projet open source', done: currentUser.completedSteps.firstProjectSubmitted },
    { key: 'mentorRole', label: '5. Statut de Mentor', done: currentUser.completedSteps.mentorRole || currentUser.role === 'mentor' || currentUser.role === 'founder' }
  ];

  const completedCount = steps.filter(s => s.done).length;
  const progressPercent = Math.round((completedCount / steps.length) * 100);

  const handleDeleteAccount = () => {
    if (confirm('Êtes-vous sûr(e) de vouloir supprimer définitivement votre compte et vos données personnelles ? Cette action est irréversible.')) {
      showToast('Votre compte a été supprimé conformément au droit à l’oubli.');
      setActiveTab('home');
    }
  };

  const handleOpenCertificate = (reg: any, evt: any) => {
    setCertificateModalData({
      eventTitle: evt?.title || 'Atelier La Cellule Niger',
      attendeeName: `${currentUser.firstName} ${currentUser.lastName}`,
      date: evt?.date || '2026-10-24',
      ticketCode: reg.ticketCode
    });
  };

  return (
    <div className="w-full px-4 sm:px-5 lg:px-6 xl:px-8 2xl:px-8 py-10 space-y-10 animate-fade-in bg-white">
      
      {/* Header Profile Summary */}
      <div className="p-6 sm:p-8 rounded-3xl bg-white border border-slate-200 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-blue-600 flex items-center justify-center text-white font-black text-2xl shadow-xs shrink-0">
            {currentUser.firstName[0]}{currentUser.lastName[0]}
          </div>

          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-black text-slate-900">
                {currentUser.firstName} {currentUser.lastName}
              </h1>
              <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider ${
                currentUser.status === 'active'
                  ? 'bg-blue-50 text-blue-700 border border-blue-200'
                  : currentUser.status === 'mentor'
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-700 border border-slate-200'
              }`}>
                Statut : {currentUser.status}
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-white text-slate-700 border border-slate-200">
                Rôle : {currentUser.role}
              </span>
            </div>

            <p className="text-xs sm:text-sm text-blue-700 font-semibold">
              {currentUser.title || 'Membre de La Cellule Niger'}
            </p>

            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 pt-1">
              <span className="flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-blue-600" />
                {currentUser.city}, Niger
              </span>
              <span className="flex items-center gap-1">
                <Mail className="w-3.5 h-3.5 text-blue-600" />
                {currentUser.email}
              </span>
              <span className="flex items-center gap-1">
                <Phone className="w-3.5 h-3.5 text-blue-600" />
                {currentUser.phone}
              </span>
            </div>
          </div>
        </div>

        {/* Telegram/WhatsApp Community Access */}
        <div className="w-full md:w-auto p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs space-y-2">
          <div className="font-bold text-slate-900 flex items-center gap-1.5">
            <Shield className="w-4 h-4 text-blue-600" />
            Accès Salons Privés
          </div>
          <p className="text-[11px] text-slate-600 max-w-xs">
            {currentUser.status === 'pending'
              ? 'En attente de validation : le lien d’accès vous sera transmis dès approbation du profil.'
              : 'Profil validé ! Vous pouvez rejoindre les salons d’entraide officiels.'}
          </p>
          {currentUser.status !== 'pending' && (
            <a
              href="https://t.me/+LaCelluleNigerCommunityOfficial"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block px-3 py-1.5 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-xs"
            >
              Rejoindre le Groupe Telegram
            </a>
          )}
        </div>
      </div>

      {/* Progression dans le Parcours du Membre */}
      <div className="p-6 sm:p-8 rounded-3xl bg-white border border-slate-200 shadow-xs space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Award className="w-5 h-5 text-blue-600" />
              Progression dans le Parcours Communautaire
            </h2>
            <p className="text-xs text-slate-500">
              Franchissez chaque étape pour débloquer les attestations officielles et guider les nouveaux membres.
            </p>
          </div>
          <span className="text-sm font-extrabold text-blue-700 font-mono">
            {progressPercent}% accompli ({completedCount}/5 étapes)
          </span>
        </div>

        <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
          <div
            className="h-full bg-blue-600 transition-all duration-700 rounded-full"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 pt-2">
          {steps.map(st => (
            <div
              key={st.key}
              className={`p-3.5 rounded-2xl border text-xs space-y-1.5 transition ${
                st.done
                  ? 'bg-blue-50/70 border-blue-200 text-blue-950 font-medium'
                  : 'bg-slate-50 border-slate-200 text-slate-400'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-bold">{st.label}</span>
                {st.done ? (
                  <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0" />
                ) : (
                  <span className="w-3.5 h-3.5 rounded-full border border-slate-300 inline-block" />
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Mes Inscriptions et Billets avec QR Code */}
      <div className="p-6 sm:p-8 rounded-3xl bg-white border border-slate-200 shadow-xs space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Ticket className="w-5 h-5 text-blue-600" />
              Mes Inscriptions aux Événements & Billets d'Émargement
            </h2>
            <p className="text-xs text-slate-500">
              Présentez votre billet ou code à l’entrée de l’atelier pour l'émargement automatique.
            </p>
          </div>
          <button
            onClick={() => setActiveTab('events')}
            className="text-xs font-bold text-blue-600 hover:underline"
          >
            S'inscrire à un atelier →
          </button>
        </div>

        {userRegistrations.length === 0 ? (
          <div className="text-center py-8 text-xs text-slate-500">
            Vous n'êtes actuellement inscrit(e) à aucun atelier.{' '}
            <button
              onClick={() => setActiveTab('events')}
              className="text-blue-600 font-bold hover:underline"
            >
              Consulter le calendrier des ateliers
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {userRegistrations.map(reg => {
              const evt = events.find(e => e.id === reg.eventId);
              return (
                <div
                  key={reg.id}
                  className="p-5 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5 max-w-lg">
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase ${
                        reg.status === 'confirmed'
                          ? 'bg-blue-50 text-blue-700 border border-blue-200'
                          : 'bg-slate-200 text-slate-700'
                      }`}>
                        {reg.status === 'confirmed' ? 'Place Confirmée' : 'Liste d’attente'}
                      </span>
                      {reg.attended && (
                        <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200 flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3 text-blue-600" />
                          Présence Émargée
                        </span>
                      )}
                    </div>

                    <h3 className="font-bold text-sm text-slate-900">
                      {evt?.title || 'Événement'}
                    </h3>

                    <p className="text-xs text-slate-500">
                      {evt?.location} • Date : {evt?.date} ({evt?.time})
                    </p>
                  </div>

                  {/* Actions & Ticket info */}
                  <div className="flex flex-wrap items-center gap-3 self-stretch md:self-auto justify-between md:justify-end border-t md:border-t-0 pt-3 md:pt-0 border-slate-200">
                    <div className="p-2.5 rounded-xl bg-white border border-slate-200 flex items-center gap-3 shadow-2xs">
                      <div className="w-8 h-8 rounded bg-slate-900 text-white flex items-center justify-center font-mono text-[9px] font-black border border-blue-500/40">
                        [QR]
                      </div>
                      <div>
                        <div className="text-[10px] uppercase font-bold text-slate-400">Code Ticket</div>
                        <div className="font-mono font-extrabold text-sm text-blue-700">
                          {reg.ticketCode}
                        </div>
                      </div>
                    </div>

                    {/* Certificate generator button if attendance is marked */}
                    {reg.attended && (
                      <button
                        onClick={() => handleOpenCertificate(reg, evt)}
                        className="px-3.5 py-2 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-2xs transition flex items-center gap-1.5"
                      >
                        <FileCheck2 className="w-3.5 h-3.5" />
                        <span>Mon Attestation</span>
                      </button>
                    )}

                    <button
                      onClick={() => cancelRegistration(reg.id)}
                      className="px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-500 hover:text-red-600 hover:bg-red-50 transition"
                      title="Annuler l'inscription et libérer la place"
                    >
                      Désister
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Paramètres de Confidentialité & Suppression de Compte */}
      <div className="p-6 sm:p-8 rounded-3xl bg-white border border-slate-200 shadow-xs space-y-6">
        <h2 className="text-lg font-bold text-slate-900">
          Confidentialité, Annuaire & Données Personnelles
        </h2>

        <div className="space-y-4 text-xs">
          {/* Annuaire Opt-in switch */}
          <div className="flex items-center justify-between p-4 rounded-2xl bg-slate-50 border border-slate-200">
            <div className="space-y-1 max-w-xl">
              <div className="font-bold text-slate-900 flex items-center gap-2">
                {currentUser.isInTalentDirectory ? (
                  <Eye className="w-4 h-4 text-blue-600" />
                ) : (
                  <EyeOff className="w-4 h-4 text-slate-400" />
                )}
                <span>Visibilité dans l'Annuaire Public des Talents</span>
              </div>
              <p className="text-slate-500">
                Lorsque ce paramètre est activé, votre profil, vos compétences et votre ville apparaissent dans l’annuaire afin de faciliter les échanges et collaborations entre membres. Votre e-mail reste masqué.
              </p>
            </div>

            <button
              onClick={() => toggleTalentDirectoryConsent(!currentUser.isInTalentDirectory)}
              className={`px-4 py-2 rounded-xl font-bold transition shrink-0 ${
                currentUser.isInTalentDirectory
                  ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-2xs'
                  : 'bg-slate-200 text-slate-700'
              }`}
            >
              {currentUser.isInTalentDirectory ? 'Activé (Visible)' : 'Désactivé (Masqué)'}
            </button>
          </div>

          {/* Account Deletion */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-200 text-slate-700">
            <div className="space-y-1">
              <div className="font-bold flex items-center gap-2 text-slate-900">
                <Trash2 className="w-4 h-4 text-slate-500" />
                <span>Droit à l'oubli et suppression de compte</span>
              </div>
              <p className="text-slate-500 text-[11px]">
                Supprime immédiatement votre compte, vos inscriptions et vos données de nos bases conformément aux législations sur la vie privée.
              </p>
            </div>

            <button
              onClick={handleDeleteAccount}
              className="px-4 py-2 rounded-xl text-xs font-bold bg-slate-800 hover:bg-red-600 text-white shadow-2xs shrink-0 self-start sm:self-auto transition"
            >
              Supprimer mon compte
            </button>
          </div>
        </div>
      </div>

    </div>
  );
};
