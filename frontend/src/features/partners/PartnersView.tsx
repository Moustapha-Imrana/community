import React, { useRef, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useApp } from '../../app/providers/AppContext';
import type { Partner, PartnerProposalPayload } from '../../shared/types';
import { queryKeys } from '../../shared/lib/queryKeys';
import { requireApiData } from '../../shared/lib/apiClient';
import {
  Loader2,
  Send,
} from 'lucide-react';
import { partnerService } from './partnerService';

export const PartnersView: React.FC = () => {
  const { showToast } = useApp();
  const queryClient = useQueryClient();
  const partnersQuery = useQuery({
    queryKey: queryKeys.partners.list,
    queryFn: async ({ signal }) =>
      requireApiData(await partnerService.getPartners({ signal })),
  });
  const partners = partnersQuery.data ?? [];
  const partnersLoading = partnersQuery.isLoading;
  const partnersError = partnersQuery.error instanceof Error
    ? partnersQuery.error.message
    : partnersQuery.error
      ? 'Impossible de charger les partenaires.'
      : null;
  const [partnerOrg, setPartnerOrg] = useState('');
  const [partnerType, setPartnerType] = useState<Partner['type']>('Entreprise');
  const [partnerCity, setPartnerCity] = useState('');
  const [publicDescription, setPublicDescription] = useState('');
  const [partnerWebsite, setPartnerWebsite] = useState('');
  const [partnerLogo, setPartnerLogo] = useState<File | null>(null);
  const partnerLogoInput = useRef<HTMLInputElement>(null);
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [supportType, setSupportType] = useState('Mise à disposition de salle ou connexion');
  const [proposalDetails, setProposalDetails] = useState('');
  const proposalMutation = useMutation({
    mutationFn: async (payload: PartnerProposalPayload) =>
      requireApiData(await partnerService.submitProposal(payload), 201),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.partners.all });
    },
  });
  const proposalLoading = proposalMutation.isPending;
  const loadPartners = () => partnersQuery.refetch();

  const handlePartnerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (proposalLoading) return;

    try {
      await proposalMutation.mutateAsync({
        organization: partnerOrg.trim(),
        partner_type: partnerType,
        city: partnerCity.trim(),
        public_description: publicDescription.trim(),
        website: partnerWebsite.trim(),
        contact_name: contactName.trim(),
        contact_email: contactEmail.trim(),
        support_type: supportType,
        details: proposalDetails.trim(),
        logo: partnerLogo,
      });

      showToast(
        `Merci ! Votre proposition de partenariat pour "${partnerOrg}" a été transmise au bureau de coordination de La Cellule.`,
        'success'
      );
      setPartnerOrg('');
      setPartnerType('Entreprise');
      setPartnerCity('');
      setPublicDescription('');
      setPartnerWebsite('');
      setPartnerLogo(null);
      if (partnerLogoInput.current) partnerLogoInput.current.value = '';
      setContactName('');
      setContactEmail('');
      setSupportType('Mise à disposition de salle ou connexion');
      setProposalDetails('');
    } catch (error) {
      console.error('Impossible de transmettre la proposition de partenariat.', error);
      showToast(
        error instanceof Error ? error.message : 'Impossible de contacter le serveur.',
        'error'
      );
    }
  };

  const downloadPartnershipDossier = () => {
    const text = `# DOSSIER DE PARTENARIAT & MÉCÉNAT OFFICIEL
COMMUNAUTÉ DES INFORMATICIENS DU NIGER — LA CELLULE
Slogan : « Apprendre. Partager. Innover. »
Siège Provisoire : Niamey, Niger • Contact : partenariats@lacellule.ne

---

## 1. PRÉSENTATION DE LA CELLULE
LA CELLULE est le collectif de référence des étudiants, professionnels du numérique et autodidactes du Niger. Notre objectif est de former gratuitement la jeunesse nigérienne aux technologies de pointe et de catalyser l'émergence d'innovations adaptées au contexte sahélien.

## 2. POURQUOI DEVENIR PARTENAIRE ?
1. ACCÈS PRIVILÉGIÉ AUX TALENTS : Accédez en direct à notre vivier de développeurs, DevOps, designers et spécialistes réseaux formés aux standards modernes.
2. VISIBILITÉ DE MARQUE : Présence de votre logo sur le portail web, sur les supports d'ateliers et sur la scène du grand hackathon annuel.
3. IMPACT RSE MAJEUR : Participez concrètement à l'insertion professionnelle des jeunes diplômés nigériens.

## 3. CE QUE VOUS POUVEZ SOUTENIR :
- Fourniture de salles d'ateliers équipées à Niamey, Zinder ou Maradi
- Sponsorisation de packs data 4G ou liaisons fibre optique
- Dotation de carburant pour groupe électrogène lors des coupures d'électricité
- Don de matériel informatique reconditionné (PC portables pour étudiants méritants)
- Bourses de prix pour les lauréats du « La Cellule Challenge » (Hackathon 48h)

---
Signé : Le Bureau de Coordination de La Cellule Niger
`;

    const blob = new Blob([text], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `dossier_partenariat_lacellule_niger_2026.md`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Dossier officiel de partenariat téléchargé !');
  };

  return (
    <div className="w-full px-4 sm:px-5 lg:px-6 xl:px-8 2xl:px-8 py-10 space-y-12 bg-white animate-fade-in">

      {/* Header */}
      <div className="w-full space-y-3">
        <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
          Partenariats & Soutien Institutionnel
        </h1>
        <p className="text-sm text-slate-600">
          Entreprises télécoms, universités, institutions et mécènes : construisons ensemble l'écosystème numérique du Niger.
        </p>
      </div>

      {/* Partenaires Confirmés */}
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {partnersLoading ? (
            <p className="col-span-full text-center text-sm text-slate-500">
              Chargement des partenaires...
            </p>
          ) : partnersError ? (
            <div className="col-span-full text-center space-y-3">
              <p className="text-sm text-red-600">{partnersError}</p>
              <button
                type="button"
                onClick={() => void loadPartners()}
                className="text-sm font-semibold text-blue-700 hover:text-blue-800"
              >
                Réessayer
              </button>
            </div>
          ) : partners.length === 0 ? (
            <p className="col-span-full text-center text-sm text-slate-500">
              Les partenaires seront affichés ici prochainement.
            </p>
          ) : partners.map(p => (
            <div
              key={p.id}
              className="p-6 rounded-3xl bg-white border border-slate-200 space-y-3 text-center shadow-xs hover:border-slate-300 transition"
            >
              <div className="w-14 h-14 mx-auto rounded-2xl bg-slate-100 flex items-center justify-center font-black text-blue-700 text-sm">
                {p.logo ? (
                  <img
                    src={p.logo}
                    alt={`Logo ${p.name}`}
                    className="w-full h-full rounded-2xl object-contain p-1"
                  />
                ) : (
                  p.name
                    .split(/\s+/)
                    .slice(0, 2)
                    .map(word => word[0])
                    .join('')
                    .toUpperCase()
                )}
              </div>
              <div>
                <h4 className="font-bold text-sm text-slate-900">{p.name}</h4>
                <p className="text-xs text-blue-700 font-semibold">{p.type}</p>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                {p.description}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Formulaire de Proposition de Partenariat */}
      <div className="w-full p-8 rounded-3xl bg-white border border-slate-200 shadow-xs space-y-6">
        <div className="text-center space-y-1">
          <h3 className="text-xl font-bold text-slate-900">
            Proposer un Partenariat ou un Soutien
          </h3>
          <p className="text-xs text-slate-500">
            Remplissez ce formulaire et notre responsable des partenariats vous recontactera sous 48 heures.
          </p>
        </div>

        <form onSubmit={handlePartnerSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block text-slate-800 font-semibold mb-1">
              Nom de l'organisation, entreprise ou institution
            </label>
            <input
              type="text"
              required
              value={partnerOrg}
              onChange={e => setPartnerOrg(e.target.value)}
              placeholder="Ex: Entreprise Télécom / Agence / Université"
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-slate-800 font-semibold mb-1">
                Type de partenaire
              </label>
              <select
                value={partnerType}
                onChange={e => setPartnerType(e.target.value as Partner['type'])}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="Entreprise">Entreprise</option>
                <option value="Université / École">Université / École</option>
                <option value="Institution">Institution</option>
                <option value="Espace Coworking">Espace Coworking</option>
              </select>
            </div>
            <div>
              <label className="block text-slate-800 font-semibold mb-1">
                Ville
              </label>
              <input
                type="text"
                value={partnerCity}
                onChange={e => setPartnerCity(e.target.value)}
                placeholder="Ex: Niamey"
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-slate-800 font-semibold mb-1">
              Description publique du partenaire
            </label>
            <textarea
              rows={3}
              required
              value={publicDescription}
              onChange={e => setPublicDescription(e.target.value)}
              placeholder="Cette description sera affichée sur l’interface après validation."
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-slate-800 font-semibold mb-1">
                Site web (facultatif)
              </label>
              <input
                type="url"
                value={partnerWebsite}
                onChange={e => setPartnerWebsite(e.target.value)}
                placeholder="https://exemple.ne"
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-slate-800 font-semibold mb-1">
                Logo (facultatif, 5 Mo maximum)
              </label>
              <input
                ref={partnerLogoInput}
                type="file"
                accept="image/*"
                onChange={e => {
                  const file = e.target.files?.[0] ?? null;
                  if (file && file.size > 5 * 1024 * 1024) {
                    showToast('Le logo ne doit pas dépasser 5 Mo.', 'error');
                    e.target.value = '';
                    setPartnerLogo(null);
                    return;
                  }
                  setPartnerLogo(file);
                }}
                className="w-full text-slate-700 file:mr-3 file:rounded-lg file:border-0 file:bg-blue-50 file:px-3 file:py-2 file:font-semibold file:text-blue-700"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-slate-800 font-semibold mb-1">
                Nom du représentant
              </label>
              <input
                type="text"
                required
                value={contactName}
                onChange={e => setContactName(e.target.value)}
                placeholder="Ex: M. Oumarou Sanda"
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-slate-800 font-semibold mb-1">
                E-mail professionnel
              </label>
              <input
                type="email"
                required
                value={contactEmail}
                onChange={e => setContactEmail(e.target.value)}
                placeholder="contact@entreprise.ne"
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-slate-800 font-semibold mb-1">
              Nature principale du soutien envisagé
            </label>
            <select
              value={supportType}
              onChange={e => setSupportType(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium"
            >
              <option value="Mise à disposition de salle ou connexion">Mise à disposition de salle équipée ou connexion 4G</option>
              <option value="Dotation matériel ou carburant groupe">Dotation matériel (PC portables) ou carburant groupe électrogène</option>
              <option value="Sponsoring de prix Hackathon 48h">Sponsoring financier / Bourses pour le Hackathon 48h</option>
              <option value="Animation d’ateliers techniques">Animation d’ateliers techniques pour la communauté</option>
              <option value="Autre forme de mécénat">Autre forme de mécénat institutionnel</option>
            </select>
          </div>

          <div>
            <label className="block text-slate-800 font-semibold mb-1">
              Détails ou message complémentaire
            </label>
            <textarea
              rows={3}
              value={proposalDetails}
              onChange={e => setProposalDetails(e.target.value)}
              placeholder="Précisez votre proposition, vos disponibilités pour un échange..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="pt-2 text-right">
            <button
              type="submit"
              disabled={proposalLoading}
              className="px-6 py-3 rounded-xl font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-xs flex items-center gap-2 ml-auto transition"
            >
              {proposalLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Send className="w-4 h-4" />
              )}
              <span>{proposalLoading ? 'Transmission...' : 'Transmettre la Proposition'}</span>
            </button>
          </div>
        </form>
      </div>

    </div>
  );
};
