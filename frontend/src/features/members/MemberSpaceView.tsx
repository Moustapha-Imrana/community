import React, { useRef, useState } from 'react';
import { useQueryClient, type InfiniteData } from '@tanstack/react-query';
import { useApp } from '../../app/providers/AppContext';
import { queryKeys } from '../../shared/lib/queryKeys';
import type { ApiPage, TalentDirectoryUser, User as ApiUser } from '../../shared/types';
import {
  MapPin,
  Mail,
  Phone,
  Facebook,
  Github,
  Linkedin,
  Globe,
  Camera,
  Loader2,
  Lock,
  Trash2,
  User,
  AtSign,
  Link2,
  Shield,
  Eye,
  EyeOff,
  X,
  AlertTriangle,
  MessageCircle,
  Upload,
} from 'lucide-react';
import { memberService } from './memberService';

export const MemberSpaceView: React.FC = () => {
  const {
    currentUser,
    user,
    showToast,
    loginWithTokens,
    updateUser,
    logout,
    toggleTalentDirectoryConsent,
  } = useApp();
  const queryClient = useQueryClient();

  const [form, setForm] = useState({
    first_name: user?.first_name || '',
    last_name: user?.last_name || '',
    email: user?.email || '',
    title: user?.title || '',
    city: user?.city || '',
    phone: user?.phone || '',
    bio: user?.bio || '',
    github_url: user?.github_url || '',
    linkedin_url: user?.linkedin_url || '',
    website: user?.website || '',
    skills: user?.skills || '',
    is_mentor: user?.is_mentor || false,
  });

  const [saving, setSaving] = useState(false);
  const [consentSaving, setConsentSaving] = useState(false);
  const [consentOverride, setConsentOverride] = useState<boolean | null>(null);
  const [avatarLoading, setAvatarLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraVideoRef = useRef<HTMLVideoElement>(null);
  const cameraRequestId = useRef(0);
  const [showAvatarModal, setShowAvatarModal] = useState(false);
  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);
  const [cameraLoading, setCameraLoading] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);

  const [pwdForm, setPwdForm] = useState({
    old_password: '',
    new_password: '',
    confirm_password: '',
  });
  const [pwdLoading, setPwdLoading] = useState(false);
  const [showOld, setShowOld] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  // Modal suppression
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState('');

  const initials =
    `${(user?.first_name || currentUser.firstName || '?')[0]}${(user?.last_name || currentUser.lastName || '?')[0]}`.toUpperCase();
  const hasPassword = user?.has_password ?? true;

  React.useEffect(() => {
    if (!user) return;
    setForm({
      first_name: user.first_name || '',
      last_name: user.last_name || '',
      email: user.email || '',
      title: user.title || '',
      city: user.city || '',
      phone: user.phone || '',
      bio: user.bio || '',
      github_url: user.github_url || '',
      linkedin_url: user.linkedin_url || '',
      website: user.website || '',
      skills: user.skills || '',
      is_mentor: user.is_mentor || false,
    });
  }, [user]);

  const isFormDirty =
    form.first_name !== (user?.first_name || '') ||
    form.last_name !== (user?.last_name || '') ||
    form.email !== (user?.email || '') ||
    form.title !== (user?.title || '') ||
    form.city !== (user?.city || '') ||
    form.phone !== (user?.phone || '') ||
    form.bio !== (user?.bio || '') ||
    form.github_url !== (user?.github_url || '') ||
    form.linkedin_url !== (user?.linkedin_url || '') ||
    form.website !== (user?.website || '') ||
    form.skills !== (user?.skills || '') ||
    form.is_mentor !== (user?.is_mentor || false);

  const syncUpdatedUser = (updatedUser: ApiUser) => {
    updateUser(updatedUser);
    queryClient.setQueryData<InfiniteData<ApiPage<TalentDirectoryUser>>>(
      queryKeys.auth.talentDirectory,
      (current) =>
        current && {
          ...current,
          pages: current.pages.map((page) => ({
            ...page,
            results: page.results.map((talent) =>
              talent.id === updatedUser.id
                ? {
                    ...talent,
                    first_name: updatedUser.first_name,
                    last_name: updatedUser.last_name,
                    title: updatedUser.title,
                    city: updatedUser.city,
                    phone: updatedUser.phone,
                    bio: updatedUser.bio,
                    skills: updatedUser.skills,
                    github_url: updatedUser.github_url,
                    linkedin_url: updatedUser.linkedin_url,
                    website: updatedUser.website,
                    avatar: updatedUser.avatar,
                    is_mentor: updatedUser.is_mentor,
                  }
                : talent
            ),
          })),
        }
    );
    void queryClient.invalidateQueries({ queryKey: queryKeys.auth.talentDirectory });
  };

  const handleSave = async () => {
    if (saving || !isFormDirty) return;
    setSaving(true);
    try {
      const res = await memberService.updateProfile({
        first_name: form.first_name.trim(),
        last_name: form.last_name.trim(),
        email: form.email.trim(),
        title: form.title.trim(),
        city: form.city.trim(),
        phone: form.phone.trim(),
        bio: form.bio.trim(),
        github_url: form.github_url.trim(),
        linkedin_url: form.linkedin_url.trim(),
        website: form.website.trim(),
        skills: form.skills.trim(),
        is_mentor: form.is_mentor,
      });
      if (res.code === 200 && res.data) {
        syncUpdatedUser(res.data);
        showToast('Profil enregistré.', 'success');
      } else {
        showToast(res.message || 'Erreur lors de l’enregistrement.', 'error');
      }
    } catch {
      showToast('Impossible de contacter le serveur.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleTalentDirectoryConsentChange = async (enabled: boolean) => {
    setConsentOverride(enabled);
    setConsentSaving(true);
    try {
      await toggleTalentDirectoryConsent(enabled);
      showToast(
        enabled
          ? 'Votre profil est publié dans l’annuaire des talents.'
          : 'Votre profil a été retiré de l’annuaire des talents.',
        'success'
      );
    } catch (error) {
      setConsentOverride(null);
      showToast(
        error instanceof Error
          ? error.message
          : 'Impossible de mettre à jour le consentement.',
        'error'
      );
    } finally {
      setConsentSaving(false);
      setConsentOverride(null);
    }
  };

  React.useEffect(() => {
    const video = cameraVideoRef.current;
    if (!video || !cameraStream) return;

    video.srcObject = cameraStream;
    return () => {
      video.srcObject = null;
      cameraStream.getTracks().forEach((track) => track.stop());
    };
  }, [cameraStream]);

  const stopCamera = () => {
    cameraRequestId.current += 1;
    setCameraStream(null);
    setCameraLoading(false);
  };

  const closeAvatarModal = () => {
    stopCamera();
    setCameraError(null);
    setShowAvatarModal(false);
  };

  const startCamera = async () => {
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError('La caméra n’est pas accessible dans ce navigateur ou cette connexion.');
      return;
    }

    const requestId = ++cameraRequestId.current;
    setCameraError(null);
    setCameraLoading(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user' },
        audio: false,
      });
      if (cameraRequestId.current !== requestId) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }
      setCameraStream(stream);
    } catch (error) {
      if (cameraRequestId.current === requestId) {
        setCameraError(
          error instanceof DOMException && error.name === 'NotAllowedError'
            ? 'Autorisez l’accès à la caméra dans votre navigateur, puis réessayez.'
            : 'Impossible d’accéder à la caméra. Vérifiez qu’elle est disponible et réessayez.'
        );
      }
    } finally {
      if (cameraRequestId.current === requestId) setCameraLoading(false);
    }
  };

  const uploadAvatar = async (file: File) => {
    if (!file.type.startsWith('image/')) {
      showToast('Veuillez sélectionner une image.', 'error');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      showToast('Image trop lourde (max 5 Mo).', 'error');
      return;
    }

    const fd = new FormData();
    fd.append('avatar', file);
    setAvatarLoading(true);
    try {
      const res = await memberService.updateProfileWithAvatar(fd);
      if (res.code === 200 && res.data) {
        syncUpdatedUser(res.data);
        showToast('Photo mise à jour.', 'success');
      } else {
        showToast(res.message || 'Erreur upload.', 'error');
      }
    } catch {
      showToast('Impossible de contacter le serveur.', 'error');
    } finally {
      setAvatarLoading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    closeAvatarModal();
    await uploadAvatar(file);
  };

  const captureAvatar = () => {
    const video = cameraVideoRef.current;
    if (!video || video.videoWidth === 0 || video.videoHeight === 0) {
      setCameraError('La caméra n’est pas encore prête. Réessayez dans un instant.');
      return;
    }

    const scale = Math.min(1, 1280 / Math.max(video.videoWidth, video.videoHeight));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(video.videoWidth * scale);
    canvas.height = Math.round(video.videoHeight * scale);
    const context = canvas.getContext('2d');
    if (!context) {
      setCameraError('Impossible de préparer la photo. Réessayez.');
      return;
    }
    context.drawImage(video, 0, 0, canvas.width, canvas.height);
    canvas.toBlob((blob) => {
      if (!blob) {
        setCameraError('Impossible de générer la photo. Réessayez.');
        return;
      }
      const file = new File([blob], 'photo-profil.jpg', { type: 'image/jpeg' });
      closeAvatarModal();
      void uploadAvatar(file);
    }, 'image/jpeg', 0.9);
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pwdForm.new_password.length < 8) {
      showToast('Le mot de passe doit faire au moins 8 caractères.', 'error');
      return;
    }
    if (pwdForm.new_password !== pwdForm.confirm_password) {
      showToast('Les mots de passe ne correspondent pas.', 'error');
      return;
    }
    setPwdLoading(true);
    try {
      const res = await memberService.changePassword({
        ...(hasPassword ? { old_password: pwdForm.old_password } : {}),
        new_password: pwdForm.new_password,
      });
      if (res.code === 200 && res.data) {
        if (res.data.access && res.data.refresh && user) {
          loginWithTokens(
            res.data.access,
            res.data.refresh,
            { ...user, has_password: true },
            false
          );
        }
        showToast(res.data.message || 'Mot de passe mis à jour.', 'success');
        setPwdForm({ old_password: '', new_password: '', confirm_password: '' });
      } else {
        const err = res.data as any;
        showToast(
          err?.old_password?.[0] || err?.new_password?.[0] || res.message || 'Erreur.',
          'error'
        );
      }
    } catch {
      showToast('Impossible de contacter le serveur.', 'error');
    } finally {
      setPwdLoading(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (deleteConfirmText.trim().toUpperCase() !== 'SUPPRIMER') {
      showToast('Tapez SUPPRIMER pour confirmer.', 'error');
      return;
    }
    setDeleteLoading(true);
    try {
      const res = await memberService.deleteAccount();
      if (res.code !== 204) {
        showToast(res.message || 'Erreur lors de la suppression du compte.', 'error');
        return;
      }

      await logout(false);
      showToast('Votre compte a été supprimé.', 'success');
    } catch {
      showToast('Impossible de contacter le serveur.', 'error');
    } finally {
      setDeleteLoading(false);
    }
  };

  const inputClass =
    'w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400 transition';
  const labelClass =
    'block text-[11px] font-bold uppercase tracking-wide text-slate-500 mb-1.5';
  const cardClass =
    'rounded-2xl border border-slate-200/80 bg-white shadow-sm p-5 sm:p-6 space-y-4';

  return (
    <div className="w-full min-h-full bg-white">
      {/* Contenu pleine largeur */}
      <div className="w-full px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* ========== COLONNE GAUCHE ========== */}
          <div className="lg:col-span-4 space-y-5">
            {/* Carte identité */}
            <div className={cardClass}>
              <div className="flex items-start gap-4">
                <div className="relative group shrink-0">
                  <div className="w-16 h-16 rounded-xl overflow-hidden bg-slate-100 border border-slate-200">
                    {user?.avatar ? (
                      <img src={user.avatar} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-blue-600 text-white font-black text-lg">
                        {initials}
                      </div>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setCameraError(null);
                      setShowAvatarModal(true);
                    }}
                    disabled={avatarLoading}
                    className="absolute inset-0 rounded-xl bg-black/45 opacity-0 group-hover:opacity-100 transition flex items-center justify-center text-white"
                    title="Changer la photo"
                  >
                    {avatarLoading ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Camera className="w-4 h-4" />
                    )}
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleAvatarChange}
                  />
                </div>
                <div className="min-w-0 space-y-1">
                  <h2 className="font-bold text-slate-900 text-base truncate">
                    {form.first_name || user?.first_name} {form.last_name || user?.last_name}
                  </h2>
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-slate-500">
                    {(form.city || user?.city) && (
                      <span className="inline-flex items-center gap-0.5">
                        <MapPin className="w-3 h-3" />
                        {form.city || user?.city}
                      </span>
                    )}
                    <span className="inline-flex items-center gap-0.5 text-emerald-600 font-semibold">
                      ● {user?.is_mentor || form.is_mentor ? 'Mentor' : 'Disponible'}
                    </span>
                  </div>
                  {user?.username && (
                    <p className="text-[11px] text-slate-400 flex items-center gap-0.5">
                      <AtSign className="w-3 h-3" />
                      {user.username}
                    </p>
                  )}
                  <p className="text-[10px] text-slate-400 pt-0.5">
                    Cliquez sur la photo pour importer une image ou prendre une photo
                  </p>
                </div>
              </div>
            </div>

            {/* Liens sociaux */}
            <div className={cardClass}>
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                  <Link2 className="w-4 h-4 text-slate-500" />
                  Liens sociaux
                </div>
                <button
                  type="button"
                  onClick={handleSave}
                  disabled={saving || !isFormDirty}
                  className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : null}
                  Enregistrer
                </button>
              </div>
              <div className="space-y-3">
                <div>
                  <label className={labelClass}>GitHub</label>
                  <div className="relative">
                    <Github className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                    <input
                      value={form.github_url}
                      onChange={(e) => setForm({ ...form, github_url: e.target.value })}
                      placeholder="https://github.com/..."
                      className={`${inputClass} pl-9`}
                    />
                  </div>
                </div>
                <div>
                  <label className={labelClass}>LinkedIn</label>
                  <div className="relative">
                    <Linkedin className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                    <input
                      value={form.linkedin_url}
                      onChange={(e) => setForm({ ...form, linkedin_url: e.target.value })}
                      placeholder="https://linkedin.com/in/..."
                      className={`${inputClass} pl-9`}
                    />
                  </div>
                </div>
                <div>
                  <label className={labelClass}>Site / Portfolio</label>
                  <div className="relative">
                    <Globe className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                    <input
                      value={form.website}
                      onChange={(e) => setForm({ ...form, website: e.target.value })}
                      placeholder="https://..."
                      className={`${inputClass} pl-9`}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Groupe WhatsApp */}
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-5 space-y-3">
              <div className="flex items-center gap-2 text-sm font-bold text-emerald-800">
                <MessageCircle className="w-4 h-4" />
                Rejoindre notre groupe WhatsApp
              </div>
              <p className="text-[11px] text-emerald-700/80 leading-relaxed">
                Retrouvez la communauté et échangez avec ses membres.
              </p>
              <button
                type="button"
                disabled
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-emerald-600 text-white opacity-60 cursor-not-allowed"
              >
                Lien bientôt disponible
              </button>
            </div>

            {/* Réseaux sociaux */}
            <div className="rounded-2xl border border-slate-200/80 bg-white shadow-sm p-5 space-y-4">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <Link2 className="w-4 h-4 text-slate-500" />
                Suivez-nous
              </div>
              <div className="grid grid-cols-[repeat(2,minmax(0,1fr))] divide-x divide-slate-200">
                <div className="flex min-w-0 flex-col gap-2 pr-3">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-blue-800">
                    <Facebook className="w-4 h-4 shrink-0" />
                    Facebook
                  </div>
                  <p className="min-h-8 text-[11px] text-slate-600 leading-relaxed">
                    Suivez les actualités de la communauté.
                  </p>
                  <button
                    type="button"
                    disabled
                    className="mt-auto h-8 w-full whitespace-nowrap rounded-xl bg-blue-600 px-1 text-[10px] font-bold text-white opacity-60 cursor-not-allowed"
                  >
                    Lien bientôt disponible
                  </button>
                </div>
                <div className="flex min-w-0 flex-col gap-2 pl-3">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-sky-800">
                    <Linkedin className="w-4 h-4 shrink-0" />
                    LinkedIn
                  </div>
                  <p className="min-h-8 text-[11px] text-slate-600 leading-relaxed">
                    Retrouvez-nous et restez informé.
                  </p>
                  <button
                    type="button"
                    disabled
                    className="mt-auto h-8 w-full whitespace-nowrap rounded-xl bg-sky-600 px-1 text-[10px] font-bold text-white opacity-60 cursor-not-allowed"
                  >
                    Lien bientôt disponible
                  </button>
                </div>
              </div>
            </div>

          </div>

          {/* ========== COLONNE DROITE ========== */}
          <div className="lg:col-span-8 space-y-5">
            {/* Informations du compte */}
            <div className={cardClass}>
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                  <User className="w-4 h-4 text-slate-500" />
                  Informations du compte
                </div>
                <button
                  type="button"
                  onClick={handleSave}
                  disabled={saving || !isFormDirty}
                  className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : null}
                  Enregistrer
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelClass}>Prénom</label>
                  <input
                    value={form.first_name}
                    onChange={(e) => setForm({ ...form, first_name: e.target.value })}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Nom</label>
                  <input
                    value={form.last_name}
                    onChange={(e) => setForm({ ...form, last_name: e.target.value })}
                    className={inputClass}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className={labelClass}>Email</label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                    <input
                      type="email"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      placeholder="votre@email.com"
                      className={`${inputClass} pl-9`}
                    />
                  </div>
                </div>
                <div className="sm:col-span-2">
                  <label className={labelClass}>Profil technique</label>
                  <input
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    placeholder="Ex: Développeur Full Stack"
                    className={inputClass}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className={labelClass}>Bio</label>
                  <textarea
                    rows={3}
                    value={form.bio}
                    onChange={(e) => setForm({ ...form, bio: e.target.value })}
                    placeholder="Courte description de votre parcours..."
                    className={`${inputClass} resize-none`}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className={labelClass}>Compétences (séparées par des virgules)</label>
                  <input
                    value={form.skills}
                    onChange={(e) => setForm({ ...form, skills: e.target.value })}
                    placeholder="React, Django, Flutter..."
                    className={inputClass}
                  />
                </div>
              </div>
            </div>

            {/* Coordonnées */}
            <div className={cardClass}>
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                  <MapPin className="w-4 h-4 text-slate-500" />
                  Coordonnées
                </div>
                <button
                  type="button"
                  onClick={handleSave}
                  disabled={saving || !isFormDirty}
                  className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : null}
                  Enregistrer
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className={labelClass}>Localisation</label>
                  <div className="relative">
                    <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                    <input
                      value={form.city}
                      onChange={(e) => setForm({ ...form, city: e.target.value })}
                      placeholder="Ex: Niamey"
                      className={`${inputClass} pl-9`}
                    />
                  </div>
                </div>
                <div className="sm:col-span-2">
                  <label className={labelClass}>Téléphone / WhatsApp</label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                    <input
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      placeholder="+227 9X XX XX XX"
                      className={`${inputClass} pl-9`}
                    />
                  </div>
                </div>
              </div>
              <label className="flex items-center gap-2.5 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={form.is_mentor}
                  onChange={(e) => setForm({ ...form, is_mentor: e.target.checked })}
                  className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 w-4 h-4"
                />
                <span className="text-sm text-slate-700">
                  Disponible pour être mentor / nouvelles opportunités
                </span>
              </label>
              <label className="flex items-start gap-2.5 cursor-pointer border-t border-slate-100 pt-4">
                <input
                  type="checkbox"
                  checked={consentOverride ?? currentUser.isInTalentDirectory}
                  onChange={(event) =>
                    void handleTalentDirectoryConsentChange(event.target.checked)
                  }
                  disabled={consentSaving}
                  className="mt-0.5 rounded border-slate-300 text-blue-600 focus:ring-blue-500 w-4 h-4"
                />
                <span className="text-sm text-slate-700">
                  Afficher mon profil dans l’annuaire des talents
                  <span className="block text-xs text-slate-500">
                    Votre téléphone sera visible aux membres connectés ; votre e-mail reste privé.
                  </span>
                </span>
              </label>
            </div>

          </div>
          <div className="lg:col-span-12">
            {/* Sécurité */}
            <form
              onSubmit={handleChangePassword}
              className={cardClass}
            >
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <Shield className="w-4 h-4 text-slate-500" />
                Sécurité
              </div>
              {!hasPassword && (
                <p className="text-xs leading-relaxed text-slate-600">
                  Votre compte a été créé avec Google. Vous pouvez définir ici un mot de passe
                  pour vous connecter aussi avec votre adresse e-mail.
                </p>
              )}
              <div className={`grid grid-cols-1 gap-4 ${hasPassword ? 'sm:grid-cols-3' : 'sm:grid-cols-2'}`}>
                {hasPassword && (
                  <div>
                    <label className={labelClass}>Ancien mot de passe</label>
                    <div className="relative">
                      <input
                        type={showOld ? 'text' : 'password'}
                        value={pwdForm.old_password}
                        onChange={(e) => setPwdForm({ ...pwdForm, old_password: e.target.value })}
                        className={`${inputClass} pr-10`}
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowOld((v) => !v)}
                        className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600"
                      >
                        {showOld ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                )}
                <div>
                  <label className={labelClass}>Nouveau</label>
                  <div className="relative">
                    <input
                      type={showNew ? 'text' : 'password'}
                      value={pwdForm.new_password}
                      onChange={(e) => setPwdForm({ ...pwdForm, new_password: e.target.value })}
                      className={`${inputClass} pr-10`}
                      required
                      minLength={8}
                    />
                    <button
                      type="button"
                      onClick={() => setShowNew((v) => !v)}
                      className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600"
                    >
                      {showNew ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
                <div>
                  <label className={labelClass}>Confirmation</label>
                  <div className="relative">
                    <input
                      type={showConfirm ? 'text' : 'password'}
                      value={pwdForm.confirm_password}
                      onChange={(e) =>
                        setPwdForm({ ...pwdForm, confirm_password: e.target.value })
                      }
                      className={`${inputClass} pr-10`}
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirm((v) => !v)}
                      className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600"
                    >
                      {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              </div>
              <button
                type="submit"
                disabled={pwdLoading}
                className="inline-flex items-center gap-2 self-start rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 transition hover:bg-slate-50 disabled:opacity-60"
              >
                <Lock className="w-3.5 h-3.5" />
                {pwdLoading ? 'Mise à jour...' : 'Mettre à jour le mot de passe'}
              </button>
            </form>
          </div>
          <div className="lg:col-span-12">
            {/* Zone dangereuse */}
            <div className="flex flex-col gap-4 rounded-2xl border border-red-200 bg-red-50/40 p-5 md:flex-row md:items-center md:justify-between">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 text-sm font-bold text-red-700">
                  <Trash2 className="w-4 h-4" />
                  Zone dangereuse
                </div>
                <p className="text-[11px] text-red-600/80 leading-relaxed">
                  La suppression de votre compte est définitive : profil et données associées
                  seront effacés. Cette action est irréversible.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setDeleteConfirmText('');
                  setShowDeleteModal(true);
                }}
                className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-xl border border-red-300 bg-white px-3.5 py-2 text-xs font-bold text-red-700 transition hover:border-red-600 hover:bg-red-600 hover:text-white md:self-center"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Supprimer mon compte
              </button>
            </div>
          </div>
        </div>
      </div>

      {showAvatarModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <button
            type="button"
            className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm"
            onClick={closeAvatarModal}
            aria-label="Fermer le choix de photo"
          />
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="avatar-dialog-title"
            className="relative w-full max-w-lg space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl animate-fade-in"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 id="avatar-dialog-title" className="text-base font-bold text-slate-900">
                  Modifier la photo de profil
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Importez une image ou prenez une photo avec votre caméra.
                </p>
              </div>
              <button
                type="button"
                onClick={closeAvatarModal}
                className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
                aria-label="Fermer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {cameraStream ? (
              <div className="space-y-4">
                <video
                  ref={cameraVideoRef}
                  autoPlay
                  playsInline
                  muted
                  className="aspect-[4/3] w-full rounded-xl bg-slate-950 object-cover"
                />
                <div className="flex flex-wrap justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      stopCamera();
                      fileInputRef.current?.click();
                    }}
                    className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-bold text-slate-700 transition hover:bg-slate-50"
                  >
                    <Upload className="h-4 w-4" />
                    Choisir une image
                  </button>
                  <button
                    type="button"
                    onClick={captureAvatar}
                    className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-blue-700"
                  >
                    <Camera className="h-4 w-4" />
                    Prendre cette photo
                  </button>
                </div>
              </div>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={avatarLoading}
                  className="flex min-h-32 flex-col items-center justify-center gap-2 rounded-xl border border-slate-200 p-4 text-center transition hover:border-blue-300 hover:bg-blue-50 disabled:opacity-60"
                >
                  <Upload className="h-6 w-6 text-blue-600" />
                  <span className="text-sm font-bold text-slate-800">Importer une image</span>
                  <span className="text-xs text-slate-500">Choisir un fichier sur l’appareil</span>
                </button>
                <button
                  type="button"
                  onClick={() => void startCamera()}
                  disabled={cameraLoading || avatarLoading}
                  className="flex min-h-32 flex-col items-center justify-center gap-2 rounded-xl border border-slate-200 p-4 text-center transition hover:border-blue-300 hover:bg-blue-50 disabled:opacity-60"
                >
                  {cameraLoading ? (
                    <Loader2 className="h-6 w-6 animate-spin text-blue-600" />
                  ) : (
                    <Camera className="h-6 w-6 text-blue-600" />
                  )}
                  <span className="text-sm font-bold text-slate-800">
                    {cameraLoading ? 'Ouverture de la caméra…' : 'Prendre une photo'}
                  </span>
                  <span className="text-xs text-slate-500">Utiliser la caméra de l’appareil</span>
                </button>
              </div>
            )}

            {cameraError && (
              <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">
                {cameraError}
              </p>
            )}
          </section>
        </div>
      )}

      {/* ========== MODAL CONFIRMATION SUPPRESSION ========== */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm"
            onClick={() => !deleteLoading && setShowDeleteModal(false)}
          />
          <div className="relative w-full max-w-md rounded-2xl bg-white shadow-2xl border border-slate-200 p-6 space-y-5 animate-fade-in">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-red-100 text-red-600 flex items-center justify-center shrink-0">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    Supprimer mon compte ?
                  </h3>
                  <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                    Cette action est <strong>irréversible</strong>. Toutes vos données
                    (profil, inscriptions, etc.) seront définitivement effacées.
                  </p>
                </div>
              </div>
              <button
                type="button"
                disabled={deleteLoading}
                onClick={() => setShowDeleteModal(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Tapez <span className="text-red-600 font-mono">SUPPRIMER</span> pour confirmer
              </label>
              <input
                type="text"
                value={deleteConfirmText}
                onChange={(e) => setDeleteConfirmText(e.target.value)}
                placeholder="SUPPRIMER"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-red-500/30 focus:border-red-400"
                autoFocus
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                disabled={deleteLoading}
                onClick={() => setShowDeleteModal(false)}
                className="px-4 py-2.5 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition"
              >
                Annuler
              </button>
              <button
                type="button"
                disabled={
                  deleteLoading || deleteConfirmText.trim().toUpperCase() !== 'SUPPRIMER'
                }
                onClick={handleConfirmDelete}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-red-600 hover:bg-red-700 text-white disabled:opacity-40 disabled:cursor-not-allowed transition"
              >
                {deleteLoading ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Trash2 className="w-3.5 h-3.5" />
                )}
                {deleteLoading ? 'Suppression...' : 'Supprimer définitivement'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};