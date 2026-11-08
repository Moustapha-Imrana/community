import React, { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useApp } from '../../context/AppContext';
import { projectService } from '../../services/projectService';
import { ApiResponseError, requireApiData } from '../../lib/apiClient';
import { queryKeys } from '../../lib/queryKeys';
import type { ApiCommunityProject, ProjectContribution, ProjectPayload } from '../../types';
import {
  FolderGit2,
  Github,
  Users,
  GitPullRequest,
  Loader2,
  Trash2,
  Edit3,
  Plus,
  X,
  AlertTriangle,
  ExternalLink,
  UserCheck,
  Check,
  Ban,
  Clock,
  ShieldCheck
} from 'lucide-react';

export const ProjectsView: React.FC = () => {
  const {
    user,
    showToast,
    projects,
    projectsLoading,
    projectsError,
    projectsHasNextPage,
    projectsLoadingMore,
    loadMoreProjects,
  } = useApp();
  const queryClient = useQueryClient();
  
  // Modals states
  const [contributeProject, setContributeProject] = useState<ApiCommunityProject | null>(null);
  const [joinMessage, setJoinMessage] = useState<string>('');

  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [editingProject, setEditingProject] = useState<ApiCommunityProject | null>(null);
  
  // Modal de confirmation de suppression
  const [projectToDelete, setProjectToDelete] = useState<ApiCommunityProject | null>(null);

  // Gestion des demandes de contribution (pour le créateur)
  const [managingProject, setManagingProject] = useState<ApiCommunityProject | null>(null);
  const myContributionsQuery = useQuery({
    queryKey: queryKeys.projects.mine(user?.id),
    enabled: Boolean(user),
    queryFn: async ({ signal }) =>
      requireApiData(await projectService.getUserContributions({ signal })),
  });
  const myContributions = myContributionsQuery.data ?? [];
  const contributionsQuery = useQuery({
    queryKey: queryKeys.projects.contributions(managingProject?.id ?? ''),
    enabled: Boolean(managingProject),
    queryFn: async ({ signal }) => {
      if (!managingProject) throw new Error('Aucun projet sélectionné.');
      return requireApiData(
        await projectService.getProjectContributions(managingProject.id, { signal })
      );
    },
  });
  const contributions = contributionsQuery.data ?? [];
  const loadingContributions = contributionsQuery.isLoading;
  const joinMutation = useMutation({
    mutationFn: async ({ projectId, message }: { projectId: string; message: string }) =>
      requireApiData(await projectService.joinProject(projectId, message)),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.projects.mine(user?.id) });
    },
  });
  const joining = joinMutation.isPending;
  const statusMutation = useMutation({
    mutationFn: async ({
      contributionId,
      status,
    }: {
      projectId: string;
      contributionId: string;
      status: 'accepted' | 'rejected';
    }) => requireApiData(await projectService.updateContributionStatus(contributionId, status)),
    onSuccess: async (_data, variables) => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: queryKeys.projects.contributions(variables.projectId),
        }),
        queryClient.invalidateQueries({ queryKey: queryKeys.projects.all }),
      ]);
    },
  });
  const deleteMutation = useMutation({
    mutationFn: async (projectId: string) => {
      const response = await projectService.deleteProject(projectId);
      if (response.code !== 200 && response.code !== 204) requireApiData(response);
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.projects.all });
    },
  });
  const saveProjectMutation = useMutation({
    mutationFn: async ({
      projectId,
      payload,
    }: {
      projectId: string | null;
      payload: ProjectPayload;
    }) => {
      const response = projectId
        ? await projectService.updateProject(projectId, payload)
        : await projectService.createProject(payload);
      return requireApiData(response, projectId ? 200 : 201);
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.projects.all });
    },
  });

  // Form states
  const [formData, setFormData] = useState<ProjectPayload>({
    title: '',
    slug: '',
    tagline: '',
    description: '',
    category: 'OpenSource',
    status: 'En cours',
    githubUrl: '',
    demoUrl: '',
    techStack: [],
    leads: [],
    seekingSkills: [],
    contributorsCount: 1,
    needsContributors: true,
  });
  const [techInput, setTechInput] = useState('');
  const [skillInput, setSkillInput] = useState('');

  // Tri des projets : ceux de l'utilisateur en premier, puis les autres
  const sortedProjects = [...projects].sort((a, b) => {
    if (!user) return 0;
    const aIsCreator = a.created_by === user.id || (a as any).created_by_username === user.username;
    const bIsCreator = b.created_by === user.id || (b as any).created_by_username === user.username;

    if (aIsCreator && !bIsCreator) return -1;
    if (!aIsCreator && bIsCreator) return 1;
    return 0;
  });

  // Action de candidature au projet avec gestion du cas "déjà inscrit" (400)
  const handleJoinContribution = async (project: ApiCommunityProject) => {
    if (!user) {
      showToast("Veuillez vous connecter pour rejoindre un projet.");
      return;
    }

    try {
      await joinMutation.mutateAsync({ projectId: project.id, message: joinMessage });
      showToast(`Votre demande de contribution pour ${project.title} a été envoyée !`);
      setContributeProject(null);
      setJoinMessage('');
    } catch (error) {
      if (error instanceof ApiResponseError && error.response.code === 400) {
        showToast('Vous avez déjà soumis une demande pour ce projet.');
        setContributeProject(null);
        setJoinMessage('');
      } else {
        showToast(error instanceof Error ? error.message : "Erreur lors de l'envoi de la demande.");
      }
    }
  };

  const handleOpenManager = (project: ApiCommunityProject) => {
    setManagingProject(project);
  };

  // Changer le statut d'une contribution (Accepter / Refuser)
  const handleUpdateStatus = async (
    projectId: string,
    contributionId: string,
    newStatus: 'accepted' | 'rejected'
  ) => {
    try {
      await statusMutation.mutateAsync({
        projectId,
        contributionId,
        status: newStatus,
      });
      showToast(newStatus === 'accepted' ? "Candidature acceptée !" : "Candidature refusée.");
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Erreur lors de la mise à jour du statut.');
    }
  };

  // Suppression du projet
  const confirmDeleteProject = async () => {
    if (!projectToDelete) return;

    try {
      await deleteMutation.mutateAsync(projectToDelete.id);
      showToast("Projet supprimé avec succès.");
      setProjectToDelete(null);
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Erreur lors de la suppression du projet.');
    }
  };

  // Ouverture du modal de création / édition
  const handleOpenModal = (project?: ApiCommunityProject) => {
    if (project) {
      setEditingProject(project);
      setFormData({
        title: project.title,
        slug: project.slug,
        tagline: project.tagline,
        description: project.description,
        category: project.category,
        status: project.status,
        githubUrl: project.githubUrl || '',
        demoUrl: project.demoUrl || '',
        techStack: project.techStack || [],
        leads: project.leads || [],
        seekingSkills: project.seekingSkills || [],
        contributorsCount: project.contributorsCount,
        needsContributors: project.needsContributors,
      });
    } else {
      setEditingProject(null);
      setFormData({
        title: '',
        slug: '',
        tagline: '',
        description: '',
        category: 'OpenSource',
        status: 'En cours',
        githubUrl: '',
        demoUrl: '',
        techStack: [],
        leads: [],
        seekingSkills: [],
        contributorsCount: 1,
        needsContributors: true,
      });
    }
    setIsModalOpen(true);
  };

  // Soumission du formulaire
  const handleSubmitProject = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const slug = formData.slug || formData.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    const payload = { ...formData, slug };

    if (editingProject) {
      try {
        await saveProjectMutation.mutateAsync({ projectId: editingProject.id, payload });
        showToast("Projet mis à jour avec succès !");
        setIsModalOpen(false);
      } catch (error) {
        showToast(error instanceof Error ? error.message : 'Erreur lors de la mise à jour du projet.');
      }
    } else {
      try {
        await saveProjectMutation.mutateAsync({ projectId: null, payload });
        showToast("Projet créé avec succès !");
        setIsModalOpen(false);
      } catch (error) {
        showToast(error instanceof Error ? error.message : 'Erreur lors de la création du projet.');
      }
    }
  };

  const addToList = (field: 'techStack' | 'seekingSkills', value: string, setter: (val: string) => void) => {
    if (!value.trim()) return;
    setFormData(prev => ({
      ...prev,
      [field]: [...(prev[field] || []), value.trim()]
    }));
    setter('');
  };

  const removeFromList = (field: 'techStack' | 'seekingSkills', index: number) => {
    setFormData(prev => ({
      ...prev,
      [field]: (prev[field] || []).filter((_, i) => i !== index)
    }));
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

        {user && (
          <div>
            <button
              onClick={() => handleOpenModal()}
              className="px-4 py-2 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-xs flex items-center gap-1.5 transition"
            >
              <Plus className="w-4 h-4" />
              <span>Créer un projet</span>
            </button>
          </div>
        )}
      </div>

      {/* Loading State */}
      {projectsLoading ? (
        <div className="flex justify-center items-center py-20">
          <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
        </div>
      ) : projectsError ? (
        <div className="space-y-3 py-12 text-center" role="alert">
          <p className="text-sm text-red-700">{projectsError}</p>
          <button
            type="button"
            onClick={() => void queryClient.invalidateQueries({ queryKey: queryKeys.projects.list() })}
            className="text-sm font-semibold text-blue-700 hover:text-blue-800"
          >
            Réessayer
          </button>
        </div>
      ) : sortedProjects.length === 0 ? (
        <div className="text-center py-20 text-slate-500 text-sm">
          Aucun projet trouvé.
        </div>
      ) : (
        /* Projects Grid */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {sortedProjects.map(proj => {
            const isCreator = user && (proj.created_by === user.id || (proj as any).created_by_username === user.username);
            const userContribution = myContributions.find(c => c.project === proj.id);

            return (
              <div
                key={proj.id}
                className="flex flex-col justify-between p-6 rounded-3xl bg-white border border-slate-200 hover:border-blue-300 shadow-xs transition space-y-5 relative group"
              >
                {/* Boutons d'action au survol pour le créateur */}
                {isCreator && (
                  <div className="absolute top-4 right-4 flex items-center gap-1 bg-white/95 backdrop-blur-xs p-1 rounded-xl border border-slate-200 shadow-sm z-10 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                    <button
                      onClick={() => handleOpenManager(proj)}
                      className="p-1.5 text-slate-500 hover:text-green-600 rounded-lg transition"
                      title="Gérer les demandes de contribution"
                    >
                      <UserCheck className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleOpenModal(proj)}
                      className="p-1.5 text-slate-500 hover:text-blue-600 rounded-lg transition"
                      title="Modifier mon projet"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setProjectToDelete(proj)}
                      className="p-1.5 text-slate-500 hover:text-red-600 rounded-lg transition"
                      title="Supprimer mon projet"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                )}

                <div className="space-y-3">
                  <div className="flex items-center justify-between pr-20">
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
                      {proj.techStack?.map((tech, idx) => (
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
                    {proj.leads && proj.leads.length > 0 && (
                      <span className="truncate max-w-[150px]">
                        Lead : {proj.leads[0]}
                      </span>
                    )}
                  </div>
                </div>

                {/* Bottom Actions */}
                <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                  {proj.githubUrl && (
                    <a
                      href={proj.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:text-blue-600 transition"
                    >
                      <Github className="w-4 h-4" />
                      <span>GitHub</span>
                    </a>
                  )}

                  {/* Si c'est le créateur, on affiche un badge "Mon projet", sinon on gère le bouton de contribution */}
                  {isCreator ? (
                    <div className="px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-100 text-slate-700 border border-slate-200 flex items-center gap-1.5 ml-auto">
                      <ShieldCheck className="w-3.5 h-3.5 text-blue-600" />
                      <span>Mon projet</span>
                    </div>
                  ) : userContribution ? (
                    <div className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 ml-auto ${
                      userContribution.status === 'accepted' ? 'bg-green-50 text-green-700 border border-green-200' :
                      userContribution.status === 'rejected' ? 'bg-red-50 text-red-700 border border-red-200' :
                      'bg-amber-50 text-amber-700 border border-amber-200'
                    }`}>
                      {userContribution.status === 'accepted' && <Check className="w-3.5 h-3.5" />}
                      {userContribution.status === 'rejected' && <Ban className="w-3.5 h-3.5" />}
                      {userContribution.status === 'pending' && <Clock className="w-3.5 h-3.5 animate-pulse" />}
                      <span>
                        {userContribution.status === 'accepted' ? 'Accepté' :
                         userContribution.status === 'rejected' ? 'Refusé' : 'En attente'}
                      </span>
                    </div>
                  ) : (
                    <button
                      onClick={() => setContributeProject(proj)}
                      className="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-xs flex items-center gap-1.5 transition ml-auto"
                    >
                      <GitPullRequest className="w-3.5 h-3.5" />
                      <span>Contribuer</span>
                    </button>
                  )}
                </div>

              </div>
            );
          })}
        </div>
      )}

      {!projectsLoading && !projectsError && projectsHasNextPage && (
        <div className="flex justify-center">
          <button
            type="button"
            onClick={() => void loadMoreProjects().catch((error) => {
              console.error('Impossible de charger la suite des projets.', error);
              showToast('Impossible de charger la suite des projets.', 'error');
            })}
            disabled={projectsLoadingMore}
            className="rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
          >
            {projectsLoadingMore ? 'Chargement…' : 'Afficher plus de projets'}
          </button>
        </div>
      )}

      {/* Modale de Gestion des Demandes (Pour le Créateur) */}
      {managingProject && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="max-w-xl w-full bg-white rounded-3xl p-6 sm:p-7 space-y-5 shadow-2xl border border-slate-200 animate-fade-in max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="font-black text-base text-slate-900">
                  Demandes pour : {managingProject.title}
                </h3>
                <p className="text-xs text-slate-500">Gérez les candidatures des contributeurs</p>
              </div>
              <button
                onClick={() => setManagingProject(null)}
                className="text-slate-400 hover:text-slate-700 p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {contributionsQuery.error ? (
              <div className="space-y-2 py-8 text-center" role="alert">
                <p className="text-sm text-red-700">
                  {contributionsQuery.error instanceof Error
                    ? contributionsQuery.error.message
                    : 'Impossible de charger les demandes.'}
                </p>
                <button
                  type="button"
                  onClick={() => void contributionsQuery.refetch()}
                  className="text-xs font-semibold text-blue-700"
                >
                  Réessayer
                </button>
              </div>
            ) : loadingContributions ? (
              <div className="flex justify-center py-10">
                <Loader2 className="w-6 h-6 text-blue-600 animate-spin" />
              </div>
            ) : contributions.length === 0 ? (
              <div className="text-center py-10 text-slate-400 text-xs">
                Aucune demande de contribution reçue pour le moment.
              </div>
            ) : (
              <div className="space-y-3">
                {contributions.map(contrib => (
                  <div key={contrib.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs text-slate-900">
                        {contrib.username || "Utilisateur"}
                      </span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                        contrib.status === 'accepted' ? 'bg-green-100 text-green-700' :
                        contrib.status === 'rejected' ? 'bg-red-100 text-red-700' :
                        'bg-amber-100 text-amber-700'
                      }`}>
                        {contrib.status === 'accepted' ? 'Accepté' : contrib.status === 'rejected' ? 'Refusé' : 'En attente'}
                      </span>
                    </div>

                    {contrib.message && (
                      <p className="text-xs text-slate-600 italic bg-white p-2.5 rounded-xl border border-slate-100">
                        "{contrib.message}"
                      </p>
                    )}

                    <div className="flex items-center justify-end gap-2 pt-1">
                      {contrib.status !== 'accepted' && (
                        <button
                          onClick={() => handleUpdateStatus(managingProject.id, contrib.id, 'accepted')}
                          className="px-3 py-1 rounded-xl text-xs font-bold bg-green-600 hover:bg-green-700 text-white flex items-center gap-1 transition"
                        >
                          <Check className="w-3.5 h-3.5" /> Accepter
                        </button>
                      )}
                      {contrib.status !== 'rejected' && (
                        <button
                          onClick={() => handleUpdateStatus(managingProject.id, contrib.id, 'rejected')}
                          className="px-3 py-1 rounded-xl text-xs font-bold bg-red-100 hover:bg-red-200 text-red-700 flex items-center gap-1 transition"
                        >
                          <Ban className="w-3.5 h-3.5" /> Refuser
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setManagingProject(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
              >
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal de Confirmation de Suppression */}
      {projectToDelete && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="max-w-md w-full bg-white rounded-3xl p-6 sm:p-7 space-y-5 shadow-2xl border border-slate-200 animate-fade-in">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center shrink-0 border border-red-100">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-base text-slate-900">
                  Supprimer le projet
                </h3>
                <p className="text-xs text-slate-500">
                  Cette action est irréversible.
                </p>
              </div>
            </div>

            <p className="text-xs text-slate-600">
              Êtes-vous sûr de vouloir supprimer définitivement le projet <strong className="text-slate-900">"{projectToDelete.title}"</strong> ?
            </p>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setProjectToDelete(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition"
              >
                Annuler
              </button>
              <button
                onClick={confirmDeleteProject}
                className="px-5 py-2.5 rounded-xl text-xs font-bold bg-red-600 hover:bg-red-700 text-white shadow-xs transition"
              >
                Oui, supprimer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Création / Édition de Projet */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="max-w-xl w-full bg-white rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl border border-slate-200 my-8 animate-fade-in max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <h3 className="font-black text-lg text-slate-900">
                {editingProject ? "Modifier le projet" : "Créer un nouveau projet"}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-700 p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitProject} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Titre du projet *</label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={e => setFormData({ ...formData, title: e.target.value })}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:border-blue-600"
                  placeholder="Ex: Kayan Sauki"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Slogan (Tagline)</label>
                <input
                  type="text"
                  value={formData.tagline}
                  onChange={e => setFormData({ ...formData, tagline: e.target.value })}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:border-blue-600"
                  placeholder="Courte description percutante..."
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Catégorie</label>
                  <select
                    value={formData.category}
                    onChange={e => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:border-blue-600 bg-white"
                  >
                    <option value="OpenSource">OpenSource</option>
                    <option value="AgriTech">AgriTech</option>
                    <option value="Santé">Santé</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Statut</label>
                  <select
                    value={formData.status}
                    onChange={e => setFormData({ ...formData, status: e.target.value })}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:border-blue-600 bg-white"
                  >
                    <option value="En cours">En cours</option>
                    <option value="Prototype">Prototype</option>
                    <option value="Idée">Idée</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Description détaillée *</label>
                <textarea
                  required
                  rows={4}
                  value={formData.description}
                  onChange={e => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:border-blue-600"
                  placeholder="Présentez les objectifs, l'architecture..."
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Lien GitHub</label>
                  <input
                    type="url"
                    value={formData.githubUrl}
                    onChange={e => setFormData({ ...formData, githubUrl: e.target.value })}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:border-blue-600"
                    placeholder="https://github.com/..."
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Lien Demo</label>
                  <input
                    type="url"
                    value={formData.demoUrl}
                    onChange={e => setFormData({ ...formData, demoUrl: e.target.value })}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:border-blue-600"
                    placeholder="https://..."
                  />
                </div>
              </div>

              {/* Stack Technique */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Technologies clés (Tech Stack)</label>
                <div className="flex gap-2 mb-2">
                  <input
                    type="text"
                    value={techInput}
                    onChange={e => setTechInput(e.target.value)}
                    className="flex-1 px-3 py-1.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:border-blue-600"
                    placeholder="Ex: Python, Django, React"
                  />
                  <button
                    type="button"
                    onClick={() => addToList('techStack', techInput, setTechInput)}
                    className="px-3 py-1.5 bg-slate-900 text-white rounded-xl text-xs font-bold"
                  >
                    Ajouter
                  </button>
                </div>
                <div className="flex flex-wrap gap-1">
                  {formData.techStack?.map((tech, idx) => (
                    <span key={idx} className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-100 text-xs font-mono border border-slate-200">
                      {tech}
                      <button type="button" onClick={() => removeFromList('techStack', idx)} className="text-red-500 font-bold ml-1">×</button>
                    </span>
                  ))}
                </div>
              </div>

              {/* Compétences recherchées */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Compétences recherchées</label>
                <div className="flex gap-2 mb-2">
                  <input
                    type="text"
                    value={skillInput}
                    onChange={e => setSkillInput(e.target.value)}
                    className="flex-1 px-3 py-1.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:border-blue-600"
                    placeholder="Ex: Flutter, UI/UX"
                  />
                  <button
                    type="button"
                    onClick={() => addToList('seekingSkills', skillInput, setSkillInput)}
                    className="px-3 py-1.5 bg-slate-900 text-white rounded-xl text-xs font-bold"
                  >
                    Ajouter
                  </button>
                </div>
                <div className="flex flex-wrap gap-1">
                  {formData.seekingSkills?.map((skill, idx) => (
                    <span key={idx} className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-blue-50 text-blue-700 text-xs font-bold border border-blue-200">
                      {skill}
                      <button type="button" onClick={() => removeFromList('seekingSkills', idx)} className="text-red-500 font-bold ml-1">×</button>
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-xs"
                >
                  {editingProject ? "Enregistrer les modifications" : "Publier le projet"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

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
              <p className="font-medium text-slate-700">
                Compétences recherchées pour ce projet :
              </p>
              <div className="flex flex-wrap gap-1.5">
                {contributeProject.seekingSkills && contributeProject.seekingSkills.length > 0 ? (
                  contributeProject.seekingSkills.map((s, i) => (
                    <span key={i} className="px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 font-bold border border-blue-200">
                      {s}
                    </span>
                  ))
                ) : (
                  <span className="text-slate-400 italic">Aucune compétence spécifique répertoriée</span>
                )}
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs space-y-2 text-slate-600">
              <div className="font-bold text-slate-900">À propos du projet :</div>
              <p className="whitespace-pre-line leading-relaxed text-slate-700">
                {contributeProject.description}
              </p>

              {contributeProject.githubUrl && (
                <div className="pt-2 border-t border-slate-200 flex items-center justify-between">
                  <span className="text-slate-500 font-medium">Dépôt du code :</span>
                  <a
                    href={contributeProject.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 font-bold hover:underline inline-flex items-center gap-1"
                  >
                    Voir sur GitHub <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Message pour le responsable du projet (optionnel)
              </label>
              <textarea
                rows={2}
                value={joinMessage}
                onChange={e => setJoinMessage(e.target.value)}
                placeholder="Précisez votre rôle ou vos compétences..."
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:border-blue-600"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setContributeProject(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
              >
                Fermer
              </button>
              <button
                disabled={joining}
                onClick={() => handleJoinContribution(contributeProject)}
                className="px-5 py-2.5 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-xs flex items-center gap-1.5 transition disabled:opacity-50"
              >
                {joining && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>Rejoindre l'équipe du projet</span>
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};