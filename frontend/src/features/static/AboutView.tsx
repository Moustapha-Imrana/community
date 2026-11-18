import React from 'react';
import {
  Target,
  Compass,
  Handshake,
  Hammer,
  ShieldCheck,
  Users
} from 'lucide-react';
import { useBoardMembers } from './UseBoardMembers';
// import { useBoardMembers } from '../hooks/useBoardMembers';

const values = [
  {
    icon: Hammer,
    title: '1. Pratique avant tout',
    text: 'Chaque activité aboutit à un exercice, une manipulation ou une réalisation. On apprend en faisant, pas seulement en écoutant.'
  },
  {
    icon: Handshake,
    title: '2. Partage et entraide',
    text: 'Celui qui sait accompagne celui qui apprend. Mentorat, binômes et travail d’équipe sont au cœur de notre fonctionnement.'
  },
  {
    icon: Users,
    title: '3. Accessibilité et inclusion',
    text: 'Des activités sobres en équipement et en connexion, un accueil respectueux de tous les niveaux et une attention particulière aux jeunes femmes.'
  },
  {
    icon: ShieldCheck,
    title: '4. Sérieux et transparence',
    text: 'Nous ne promettons que ce que nous pouvons tenir. Fonctionnement organisé, engagements respectés et résultats documentés.'
  }
];

const getInitials = (name: string) =>
  name
    .split(' ')
    .filter(Boolean)
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

export const AboutView: React.FC = () => {
  const { members, loading, error } = useBoardMembers();

  return (
    <div className="w-full px-4 sm:px-5 lg:px-6 xl:px-8 2xl:px-8 py-10 space-y-12 bg-white animate-fade-in">

      {/* Header */}
      <div className="w-full space-y-4">
        <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
          À propos de LA CELLULE
        </h1>
        <p className="text-base text-slate-600 leading-relaxed">
          LA CELLULE est l’Association pour le Numérique et l’Innovation au Niger. Notre ambition est
          d’accompagner les jeunes dans leur parcours technologique : découvrir, pratiquer et construire
          son avenir dans le numérique.
        </p>
        <p className="text-sm font-semibold text-blue-700">
          Apprendre. Pratiquer. Partager. Réaliser. — Le numérique nous unit.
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
            Notre vision
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Construire progressivement, sur dix ans, une association crédible, dynamique et reconnue,
            capable de contribuer au développement des compétences numériques, de promouvoir
            l’innovation et d’accompagner les jeunes. À long terme, faire de La Cellule une référence
            en matière de formation, de sensibilisation, d’innovation et de promotion du numérique au Niger.
          </p>
          <div className="pt-2 text-xs text-slate-500 font-medium">
            Lancement officiel prévu en janvier 2027, après deux mois de préparation et de structuration.
          </div>
        </div>

        {/* Mission */}
        <div className="p-8 rounded-3xl bg-white border border-slate-200 shadow-xs space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-slate-100 border border-slate-200 text-slate-900 flex items-center justify-center">
            <Target className="w-6 h-6 text-blue-600" />
          </div>
          <h2 className="text-xl font-bold text-slate-900">
            Notre mission
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Offrir aux jeunes et aux étudiants des occasions concrètes d’apprendre, de pratiquer,
            de rencontrer des professionnels et de réaliser des projets : formations et ateliers
            pratiques, conférences, rencontres professionnelles, défis technologiques, projets
            collaboratifs, actions de sensibilisation, visites et activités de cohésion.
          </p>
          <div className="pt-2 text-xs text-slate-500 font-medium">
            Une attention particulière est portée aux débutants et aux nouveaux étudiants en informatique.
          </div>
        </div>

      </div>

      {/* Valeurs */}
      <div className="space-y-6">
        <div className="text-center max-w-xl mx-auto space-y-2">
          <h3 className="text-2xl font-black text-slate-900">
            Nos valeurs
          </h3>
          <p className="text-xs text-slate-500">
            Les principes qui guident chacune de nos actions.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {values.map((value) => {
            const Icon = value.icon;
            return (
              <div
                key={value.title}
                className="p-5 rounded-2xl bg-white border border-slate-200 space-y-2 shadow-xs"
              >
                <Icon className="w-5 h-5 text-blue-600" />
                <div className="text-slate-900 font-bold text-sm">
                  {value.title}
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {value.text}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Bureau (dynamique : API /api/v1/board/) */}
      <div className="space-y-6">
        <div className="text-center max-w-xl mx-auto space-y-2">
          <h3 className="text-2xl font-black text-slate-900">
            Le bureau
          </h3>
          <p className="text-xs text-slate-500">
            Une équipe de bénévoles engagés dans la structuration et le lancement de l’association.
          </p>
        </div>

        {loading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-48 rounded-3xl bg-slate-100 animate-pulse" />
            ))}
          </div>
        )}

        {error && (
          <p className="text-center text-sm text-slate-500">
            Impossible de charger le bureau pour le moment.
          </p>
        )}

        {!loading && !error && members.length === 0 && (
          <p className="text-center text-sm text-slate-500">
            Le bureau sera présenté prochainement.
          </p>
        )}

        {!loading && !error && members.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {members.map((member) => (
              <div
                key={member.id}
                className="p-6 rounded-3xl bg-white border border-slate-200 text-center space-y-3 shadow-xs hover:border-slate-300 transition"
              >
                {member.avatar ? (
                  <img
                    src={member.avatar}
                    alt={member.name}
                    loading="lazy"
                    width={64}
                    height={64}
                    className="w-16 h-16 mx-auto rounded-full object-cover"
                  />
                ) : (
                  <div className="w-16 h-16 mx-auto rounded-full bg-blue-600 flex items-center justify-center text-white font-extrabold text-lg shadow-xs">
                    {getInitials(member.name)}
                  </div>
                )}
                <div>
                  <h4 className="font-bold text-sm text-slate-900">
                    {member.name}
                  </h4>
                  <p className="text-xs text-blue-700 font-medium">
                    {member.position}
                  </p>
                </div>
                {member.mission && (
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {member.mission}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};