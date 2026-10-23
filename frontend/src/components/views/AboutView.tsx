import React from 'react';
import { useApp } from '../../context/AppContext';
import {
  Target,
  Compass,
  MapPin
} from 'lucide-react';

export const AboutView: React.FC = () => {
  const { setActiveTab } = useApp();

  const team = [
    {
      name: 'Moussa Abdoulaye',
      role: 'Co-fondateur & Pôle Infrastructure',
      city: 'Niamey',
      bio: 'Ingénieur systèmes & DevOps. Convaincu que l’Afrique sahélienne doit maîtriser ses propres infrastructures serveurs.',
      avatar: 'MA'
    },
    {
      name: 'Aïchatou Seydou',
      role: 'Co-fondatrice & Pôle Formation & Mentorat',
      city: 'Niamey',
      bio: 'Lead frontend & formatrice bénévole. Coordonne le programme Femmes dans la Tech du Niger.',
      avatar: 'AS'
    },
    {
      name: 'Ibrahim Salifou',
      role: 'Coordination Projets Open Source',
      city: 'Niamey',
      bio: 'Développeur Python & React. Passionné par la résolution de problématiques d’accès aux données au Sahel.',
      avatar: 'IS'
    },
    {
      name: 'Fatima Mamane',
      role: 'Relais Régional Zinder & Mobile',
      city: 'Zinder',
      bio: 'Développeuse Flutter. Fait le pont avec les étudiants de l’Université André Salifou de Zinder.',
      avatar: 'FM'
    }
  ];

  return (
    <div className="w-full px-4 sm:px-5 lg:px-6 xl:px-8 2xl:px-8 py-10 space-y-12 bg-white animate-fade-in">
      
      {/* Header */}
      <div className="w-full space-y-4">
        <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
          À Propos de LA CELLULE
        </h1>
        <p className="text-base text-slate-600 leading-relaxed">
          Née de la volonté d’informaticiens nigériens de rompre l'isolement technique et de construire des compétences solides adaptées aux défis du Sahel.
        </p>
      </div>

      {/* Vision & Mission Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        
        {/* Vision */}
        <div className="p-8 rounded-3xl bg-white border border-slate-200 shadow-xs space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-blue-50 border border-blue-200 text-blue-600 flex items-center justify-center">
            <Compass className="w-6 h-6" />
          </div>
          <h2 className="text-xl font-bold text-slate-900">
            Notre Vision
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Devenir la communauté de référence pour le développement des compétences numériques, la collaboration solidaire entre informaticiens et l'émergence de projets technologiques souverains au Niger.
          </p>
          <div className="pt-2 text-xs text-slate-500 font-medium">
            Extension progressive : amorce à Niamey puis déploiement d’antennes actives à Zinder, Maradi, Tahoua, Agadez et dans la diaspora.
          </div>
        </div>

        {/* Mission */}
        <div className="p-8 rounded-3xl bg-white border border-slate-200 shadow-xs space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-slate-100 border border-slate-200 text-slate-900 flex items-center justify-center">
            <Target className="w-6 h-6 text-blue-600" />
          </div>
          <h2 className="text-xl font-bold text-slate-900">
            Notre Mission
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Rassembler étudiants, développeurs, administrateurs réseaux, techniciens de maintenance, graphistes, professionnels du numérique et autodidactes pour favoriser le partage de connaissances réelles, la formation continue gratuite et l'insertion professionnelle.
          </p>
          <div className="pt-2 text-xs text-slate-500 font-medium">
            Structuration associative officielle en cours d’enregistrement auprès des autorités compétentes.
          </div>
        </div>

      </div>

      {/* Les 4 Valeurs Fondatrices */}
      <div className="space-y-6">
        <div className="text-center max-w-xl mx-auto space-y-2">
          <h3 className="text-2xl font-black text-slate-900">
            Nos Valeurs Fondatrices
          </h3>
          <p className="text-xs text-slate-500">
            Les piliers immuables qui guident chacune de nos actions communautaires.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <div className="p-5 rounded-2xl bg-white border border-slate-200 space-y-2 shadow-xs">
            <div className="text-blue-700 font-bold text-sm">
              1. Partage Désintéressé
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Celui qui sait enseigne à celui qui apprend. Pas d'arrogance : un senior apprend toujours d'un junior curieux.
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-white border border-slate-200 space-y-2 shadow-xs">
            <div className="text-slate-900 font-bold text-sm">
              2. Rigueur & Pragmatisme
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Nous privilégions le code testé, les architectures légères et les technologies qui fonctionnent réellement dans le Sahel.
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-white border border-slate-200 space-y-2 shadow-xs">
            <div className="text-blue-700 font-bold text-sm">
              3. Souveraineté Tech
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Développer nos propres solutions numériques adaptées aux réalités locales plutôt qu'attendre des outils extérieurs.
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-white border border-slate-200 space-y-2 shadow-xs">
            <div className="text-slate-900 font-bold text-sm">
              4. Inclusion Totale
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Accueil bienveillant sans distinction d'université, d'origine ou de genre. Priorité active aux femmes dans le numérique.
            </p>
          </div>
        </div>
      </div>

      {/* Équipe Fondatrice / Bureau Provisoire */}
      <div className="space-y-6">
        <div className="text-center max-w-xl mx-auto space-y-2">
          <h3 className="text-2xl font-black text-slate-900">
            Comité de Coordination Provisoire
          </h3>
          <p className="text-xs text-slate-500">
            Une équipe de passionnés bénévoles engagés pour la mise en place de l'association.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {team.map((member, idx) => (
            <div
              key={idx}
              className="p-6 rounded-3xl bg-white border border-slate-200 text-center space-y-3 shadow-xs hover:border-slate-300 transition"
            >
              <div className="w-16 h-16 mx-auto rounded-full bg-blue-600 flex items-center justify-center text-white font-extrabold text-lg shadow-xs">
                {member.avatar}
              </div>
              <div>
                <h4 className="font-bold text-sm text-slate-900">
                  {member.name}
                </h4>
                <p className="text-xs text-blue-700 font-medium">
                  {member.role}
                </p>
                <div className="flex items-center justify-center gap-1 text-[11px] text-slate-500 mt-0.5">
                  <MapPin className="w-3 h-3" />
                  <span>{member.city}</span>
                </div>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                {member.bio}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
