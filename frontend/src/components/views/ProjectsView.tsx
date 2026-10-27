import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { CommunityProject } from '../../types';
import {
  FolderGit2,
  Github,
  Users,
  GitPullRequest
} from 'lucide-react';

export const ProjectsView: React.FC = () => {
  const { projects, showToast } = useApp();
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [contributeProject, setContributeProject] = useState<CommunityProject | null>(null);

  const categories = ['all', 'OpenSource', 'AgriTech', 'Santé'];

  const filteredProjects = projects.filter(p => {
    if (selectedCategory !== 'all' && p.category !== selectedCategory) return false;
    return true;
  });

  const handleJoinContribution = (project: CommunityProject) => {
    showToast(`Félicitations ! Vous avez été pré-inscrit comme contributeur au projet ${project.title}. Vous allez être invité sur le dépôt GitHub.`);
    setContributeProject(null);
  };

  return (
    <div className="w-full min-w-0 px-4 py-6 sm:px-5 sm:py-10 lg:px-6 xl:px-8 2xl:px-8 space-y-10 bg-white animate-fade-in">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-slate-200">
        <div className="space-y-2">
          <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
            Vitrine des Projets Communautaires
          </h1>
          <p className="text-sm text-slate-600">
            Des solutions numériques open-source développées par et pour les informaticiens et citoyens du Niger.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold capitalize transition ${
                selectedCategory === cat
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {cat === 'all' ? 'Tous les Projets' : cat}
            </button>
          ))}
        </div>
      </div>

      {/* Projects Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {filteredProjects.map(proj => (
          <div
            key={proj.id}
            className="flex flex-col justify-between p-6 rounded-3xl bg-white border border-slate-200 hover:border-blue-300 shadow-xs transition space-y-5"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                  {proj.category}
                </span>
                <span className="text-[11px] font-bold font-mono px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200">
                  {proj.status}
                </span>
              </div>

              <h3 className="text-lg font-bold text-slate-900">
                {proj.title}
              </h3>

              <p className="text-xs text-blue-700 font-medium">
                {proj.tagline}
              </p>

              <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed">
                {proj.description}
              </p>

              {/* Tech Stack */}
              <div className="space-y-1.5 pt-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                  Technologies clés :
                </span>
                <div className="flex flex-wrap gap-1">
                  {proj.techStack.map((tech, idx) => (
                    <span
                      key={idx}
                      className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-100 text-slate-800 border border-slate-200"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              {/* Contributors count & leads */}
              <div className="pt-2 flex items-center justify-between text-xs text-slate-500">
                <span className="flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-blue-600" />
                  <strong className="text-slate-800">{proj.contributorsCount}</strong> contributeurs
                </span>
                <span className="truncate max-w-[150px]">
                  Lead : {proj.leads[0]}
                </span>
              </div>
            </div>

            {/* Bottom Actions */}
            <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
              <a
                href={proj.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:text-blue-600 transition"
              >
                <Github className="w-4 h-4" />
                <span>GitHub</span>
              </a>

              <button
                onClick={() => setContributeProject(proj)}
                className="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-xs flex items-center gap-1.5 transition"
              >
                <GitPullRequest className="w-3.5 h-3.5" />
                <span>Contribuer</span>
              </button>
            </div>

          </div>
        ))}
      </div>

      {/* Contribution Modal */}
      {contributeProject && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="max-w-md w-full bg-white rounded-3xl p-6 sm:p-7 space-y-4 shadow-2xl border border-slate-200 animate-fade-in">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FolderGit2 className="w-5 h-5 text-blue-600" />
                <h3 className="font-bold text-sm text-slate-900">
                  Contribuer à {contributeProject.title}
                </h3>
              </div>
              <button
                onClick={() => setContributeProject(null)}
                className="text-slate-400 hover:text-slate-700 text-sm font-bold"
              >
                ✕
              </button>
            </div>

            <div className="space-y-2 text-xs text-slate-600">
              <p>
                Le projet recherche activement des contributeurs sur les compétences suivantes :
              </p>
              <div className="flex flex-wrap gap-1.5">
                {contributeProject.seekingSkills.map((s, i) => (
                  <span key={i} className="px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 font-bold border border-blue-200">
                    {s}
                  </span>
                ))}
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs space-y-1.5 text-slate-600">
              <div className="font-bold text-slate-900">Comment démarrer :</div>
              <ol className="list-decimal list-inside space-y-1">
                <li>Forker le dépôt sur GitHub.</li>
                <li>Créer une branche `feature/mon-amelioration`.</li>
                <li>Suivre les conventions de code et soumettre votre Pull Request.</li>
              </ol>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setContributeProject(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
              >
                Fermer
              </button>
              <button
                onClick={() => handleJoinContribution(contributeProject)}
                className="px-5 py-2.5 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-xs"
              >
                Rejoindre l'équipe du projet
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
