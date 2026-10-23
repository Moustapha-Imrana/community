import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  BookOpen,
  Users,
  Sparkles,
  Calendar,
  CheckCircle,
  Clock,
  ArrowRight
} from 'lucide-react';

export const PolesView: React.FC = () => {
  const { setActiveTab } = useApp();
  const [selectedPoleId, setSelectedPoleId] = useState<number>(1);

  const polesData = [
    {
      id: 1,
      title: 'Formation & Partage de Compétences',
      subtitle: 'La transmission du savoir pratique entre pairs',
      icon: BookOpen,
      badge: 'Ateliers Mensuels Gratuits',
      lead: 'Aïchatou Seydou',
      objectives: [
        'Combler le décalage entre les cursus théoriques universitaires et les compétences exigées par le marché tech mondial.',
        'Organiser un atelier technique gratuit chaque mois à Niamey (avec retransmission ou rediffusion pour les autres régions).',
        'Mettre en place un programme de mentorat individuel : un senior accompagne un étudiant ou junior pendant 3 mois.',
        'Produire des fiches de synthèse pratiques ultra-légères téléchargeables pour les étudiants sans connexion continue.'
      ],
      activities: [
        { name: 'Atelier Mensuel en présentiel', freq: 'Chaque dernier samedi du mois (3h)', detail: 'Pratique exclusive sur machine avec Git, Linux, Python, APIs REST.' },
        { name: 'Binôme Mentor-Apprenti', freq: 'Session trimestrielle', detail: 'Revue de code personnalisée, conseil d’orientation professionnelle, projets concrets.' },
        { name: 'Guides et Fiches Mémo Sahel', freq: 'Continu', detail: 'Documents PDF/Markdown de moins de 50 Ko pour réviser hors-ligne.' }
      ],
      callToAction: 'Consulter le catalogue des ateliers'
    },
    {
      id: 2,
      title: 'Conférences & Rencontres Professionnelles',
      subtitle: 'Ouvrir les horizons et débattre des choix technologiques',
      icon: Users,
      badge: 'Tables Rondes & Masterclasses',
      lead: 'Dr. Mahamadou Garba & Invités',
      objectives: [
        'Créer un pont permanent entre le monde académique (UAM, EAMAC, EST, etc.) et les entreprises télécoms, bancaires et startups.',
        'Décrypter les mutations technologiques mondiales (Cloud, IA, Cybersécurité, FinTech) sous l’angle des contraintes du Niger.',
        'Sensibiliser les décideurs publics et privés sur l’importance de faire confiance aux talents informatiques locaux.'
      ],
      activities: [
        { name: 'Conférence Thématique Trimestrielle', freq: 'Tous les 3 mois', detail: 'Panel d’experts nationaux et internationaux en présentiel et webinaire hybride.' },
        { name: 'Retours d’Expérience Post-Mortem', freq: 'Bimestriel', detail: 'Des ingénieurs locaux racontent leurs pannes majeures et les leçons apprises.' }
      ],
      callToAction: 'Découvrir les prochaines conférences'
    },
    {
      id: 3,
      title: 'Concours & Innovation (« La Cellule Challenge »)',
      subtitle: '48 heures d’émulation pour résoudre des défis du Sahel',
      icon: Sparkles,
      badge: 'Hackathons 48h Solutions Locales',
      lead: 'Comité Hackathon La Cellule',
      objectives: [
        'Stimuler l’esprit d’entrepreneuriat et l’ingéniosité des informaticiens nigériens par des compétitions stimulantes.',
        'Organiser le grand « La Cellule Challenge » annuel : 48h non-stop de développement en équipes pluridisciplinaires.',
        'Orienter impérativement les sujets sur les priorités nationales vitales : Agriculture, Éducation, Santé, Transport, Commerce et Services Publics.',
        'Accompagner les prototypes gagnants vers des bourses d’incubation et des partenariats réels.'
      ],
      activities: [
        { name: 'La Cellule Challenge (Hackathon 48h)', freq: 'Annuel', detail: '20 équipes de 4 membres, hébergement continu, jury d’entrepreneurs et investisseurs.' },
        { name: 'Coding Battles Express', freq: 'Mensuel', detail: 'Défis algorithmiques de 2h en ligne pour perfectionner ses réflexes.' }
      ],
      callToAction: 'Voir les détails du Challenge 2026'
    }
  ];

  const currentPole = polesData.find(p => p.id === selectedPoleId) || polesData[0];
  const Icon = currentPole.icon;

  return (
    <div className="w-full px-4 sm:px-5 lg:px-6 xl:px-8 2xl:px-8 py-10 space-y-10 animate-fade-in bg-white">
      
      {/* Title */}
      <div className="w-full space-y-3">
        <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
          Les Trois Pôles d'Action de La Cellule
        </h1>
        <p className="text-sm text-slate-600">
          Chaque pôle est autonome, piloté par un binôme de référents bénévoles et orienté vers des réalisations tangibles à Niamey et en région.
        </p>
      </div>

      {/* Interactive Tabs for the 3 Poles */}
      <div className="flex flex-wrap items-center justify-center gap-3">
        {polesData.map(pole => {
          const PoleIcon = pole.icon;
          const isActive = pole.id === selectedPoleId;
          return (
            <button
              key={pole.id}
              onClick={() => setSelectedPoleId(pole.id)}
              className={`flex items-center gap-2.5 px-6 py-3.5 rounded-2xl text-xs sm:text-sm font-bold transition-all shadow-xs ${
                isActive
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'bg-white text-slate-700 border border-slate-200 hover:border-blue-400 hover:bg-slate-50'
              }`}
            >
              <PoleIcon className="w-4 h-4" />
              <span>Pôle {pole.id} : {pole.title.split('&')[0]}</span>
            </button>
          );
        })}
      </div>

      {/* Active Pole Deep Dive Card */}
      <div className="p-6 sm:p-10 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-8">
        
        {/* Header of Active Pole */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-6 border-b border-slate-100">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-blue-50 border border-blue-200 text-blue-600 flex items-center justify-center shrink-0">
              <Icon className="w-8 h-8" />
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs font-extrabold uppercase tracking-wider text-blue-600">
                  Pôle {currentPole.id}
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
                  {currentPole.badge}
                </span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-slate-900">
                {currentPole.title}
              </h2>
              <p className="text-xs text-slate-500 font-medium">
                {currentPole.subtitle} • Référent : <strong>{currentPole.lead}</strong>
              </p>
            </div>
          </div>

          <button
            onClick={() => {
              if (currentPole.id === 1) setActiveTab('trainings');
              else if (currentPole.id === 2) setActiveTab('events');
              else if (currentPole.id === 3) setActiveTab('events');
            }}
            className="w-full md:w-auto px-6 py-3 rounded-xl font-bold text-xs bg-blue-600 hover:bg-blue-700 text-white shadow-xs transition flex items-center justify-center gap-2"
          >
            <span>{currentPole.callToAction}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {/* Objectives & Activities Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          {/* Objectives */}
          <div className="space-y-4">
            <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-900 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-blue-600" />
              Objectifs Stratégiques
            </h3>
            <ul className="space-y-3">
              {currentPole.objectives.map((obj, i) => (
                <li key={i} className="flex items-start gap-3 text-xs sm:text-sm text-slate-600 leading-relaxed">
                  <CheckCircle className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                  <span>{obj}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Formats & Activities */}
          <div className="space-y-4">
            <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-900 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-slate-900" />
              Formats & Récurrence
            </h3>
            <div className="space-y-3">
              {currentPole.activities.map((act, i) => (
                <div
                  key={i}
                  className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-xs sm:text-sm text-slate-900">
                      {act.name}
                    </span>
                    <span className="text-[11px] font-semibold text-blue-700 bg-white px-2 py-0.5 rounded border border-slate-200">
                      {act.freq}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 leading-snug">
                    {act.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};
