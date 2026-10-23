import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { TrainingResource } from '../../types';
import {
  Download,
  FileText,
  CheckCircle,
  ExternalLink,
  BookOpen
} from 'lucide-react';

export const TrainingsView: React.FC = () => {
  const { trainingResources, showToast } = useApp();
  const [selectedResource, setSelectedResource] = useState<TrainingResource | null>(null);

  const beginnerSteps = [
    {
      step: 1,
      title: 'Système & Terminal : Dompter Linux',
      desc: 'Installer Ubuntu ou Debian. Découvrir les commandes de base du terminal, les permissions chmod et la gestion des paquets apt.',
      tags: ['Linux', 'Bash', 'SSH']
    },
    {
      step: 2,
      title: 'Gestion de Versions : Git & GitHub',
      desc: 'Maîtriser les commits, les branches de travail, la résolution de conflits et soumettre sa première Pull Request.',
      tags: ['Git', 'GitHub', 'Open Source']
    },
    {
      step: 3,
      title: 'Programmation Fondamentale : Python 3',
      desc: 'Variables, structures de données (listes, dictionnaires), fonctions, programmation orientée objet et gestion des exceptions.',
      tags: ['Python 3', 'Algorithmique']
    },
    {
      step: 4,
      title: 'APIs & Backend : Conception de Services Web',
      desc: 'Modélisation relationnelle avec PostgreSQL, endpoints REST sécurisés avec JWT, optimisation des requêtes et cache.',
      tags: ['APIs REST', 'PostgreSQL', 'Auth JWT']
    },
    {
      step: 5,
      title: 'Frontend Moderne : React & Tailwind CSS',
      desc: 'Composants fonctionnels, hooks personnalisés, gestion d’état, design responsive mobile-first et Progressive Web Apps (PWA).',
      tags: ['React', 'TypeScript', 'Tailwind']
    },
    {
      step: 6,
      title: 'Déploiement Résilient : Nginx & Cloud',
      desc: 'Déploiement optimisé, reverse proxy Nginx, certificats SSL Let’s Encrypt et distribution CDN pour le Sahel.',
      tags: ['Nginx', 'SSL', 'CDN', 'VPS']
    }
  ];

  const handleDownload = (resource: TrainingResource) => {
    const blob = new Blob([resource.contentMarkdown], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${resource.id}_lacellule_guide.md`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast(`Guide "${resource.title.substring(0, 30)}..." téléchargé (${resource.downloadSizeKb} Ko)`);
  };

  return (
    <div className="w-full px-4 sm:px-5 lg:px-6 xl:px-8 2xl:px-8 py-10 space-y-12 bg-white animate-fade-in">
      
      {/* Header */}
      <div className="w-full space-y-3">
        <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
          Formations, Guides & Parcours Débutant
        </h1>
        <p className="text-sm text-slate-600">
          Des supports techniques ultra-légers (&lt; 50 Ko), conçus spécialement pour les informaticiens du Niger.
        </p>
      </div>

      {/* Parcours Débutant au Niger */}
      <div className="p-6 sm:p-10 rounded-3xl bg-white border border-slate-200 space-y-8 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-bold text-blue-600 uppercase tracking-wider">
              Feuille de Route Structurée
            </span>
            <h2 className="text-xl sm:text-2xl font-black text-slate-900 mt-1">
              Parcours Débutant : De Zéro à Développeur Opérationnel à Niamey
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Suivi bénévole avec l’aide des mentors de La Cellule au fil des ateliers mensuels.
            </p>
          </div>
          <div className="px-3.5 py-1.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200 text-xs font-bold shrink-0 self-start md:self-auto">
            6 Étapes Clés
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {beginnerSteps.map(step => (
            <div
              key={step.step}
              className="p-5 rounded-2xl bg-white border border-slate-200 space-y-3 shadow-2xs hover:border-blue-300 transition"
            >
              <div className="flex items-center justify-between">
                <span className="w-7 h-7 rounded-lg bg-blue-600 text-white font-extrabold text-xs flex items-center justify-center">
                  0{step.step}
                </span>
                <div className="flex gap-1">
                  {step.tags.map((t, i) => (
                    <span key={i} className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">
                      {t}
                    </span>
                  ))}
                </div>
              </div>
              <h3 className="font-bold text-sm text-slate-900">
                {step.title}
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                {step.desc}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Catalogue des Fiches Mémo et Supports */}
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-xl font-bold text-slate-900">
              Catalogue des Supports et Fiches Mémo Téléchargeables
            </h3>
            <p className="text-xs text-slate-500">
              Supports 100% hors-ligne au format Markdown, compressés pour économiser votre forfait data 3G/4G.
            </p>
          </div>
          <div className="text-xs font-semibold text-blue-700">
            {trainingResources.length} fiches disponibles
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {trainingResources.map(resource => (
            <div
              key={resource.id}
              className="p-6 rounded-3xl bg-white border border-slate-200 flex flex-col justify-between space-y-4 hover:border-blue-300 shadow-xs transition"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="px-2 py-0.5 rounded font-bold uppercase text-[10px] bg-blue-50 text-blue-700 border border-blue-200">
                    {resource.level}
                  </span>
                  <span className="text-[11px] font-mono text-slate-500">
                    {resource.downloadSizeKb} Ko
                  </span>
                </div>
                <h4 className="font-bold text-sm text-slate-900 leading-snug">
                  {resource.title}
                </h4>
                <p className="text-xs text-slate-600 line-clamp-3">
                  {resource.summary}
                </p>
                <div className="flex flex-wrap gap-1 pt-1">
                  {resource.tags.map((tag, idx) => (
                    <span key={idx} className="text-[10px] px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                <button
                  onClick={() => setSelectedResource(resource)}
                  className="text-xs font-bold text-blue-600 hover:text-blue-800 flex items-center gap-1"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>Consulter en ligne</span>
                </button>
                <button
                  onClick={() => handleDownload(resource)}
                  className="p-2 rounded-xl bg-blue-50 text-blue-700 hover:bg-blue-100 transition flex items-center gap-1 text-xs font-semibold"
                  title="Télécharger la fiche mémo hors-ligne"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Télécharger</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Resource Modal Reader */}
      {selectedResource && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="max-w-2xl w-full bg-white rounded-3xl p-6 sm:p-8 space-y-5 shadow-2xl border border-slate-200 animate-fade-in max-h-[85vh] overflow-y-auto">
            <div className="flex items-start justify-between pb-4 border-b border-slate-100">
              <div>
                <span className="text-xs font-mono text-blue-700 font-bold">
                  Fiche #{selectedResource.id} • {selectedResource.downloadSizeKb} Ko
                </span>
                <h3 className="text-lg font-bold text-slate-900 mt-1">
                  {selectedResource.title}
                </h3>
              </div>
              <button
                onClick={() => setSelectedResource(null)}
                className="text-slate-400 hover:text-slate-700 p-1.5 rounded-xl bg-slate-100"
              >
                ✕
              </button>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 font-mono text-xs text-slate-800 whitespace-pre-wrap leading-relaxed max-h-96 overflow-y-auto">
              {selectedResource.contentMarkdown}
            </div>

            <div className="flex items-center justify-between pt-2">
              <span className="text-xs text-slate-500">
                Formateur : {selectedResource.instructor}
              </span>
              <div className="flex gap-2">
                <button
                  onClick={() => setSelectedResource(null)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
                >
                  Fermer
                </button>
                <button
                  onClick={() => handleDownload(selectedResource)}
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-xs flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Télécharger .md</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
