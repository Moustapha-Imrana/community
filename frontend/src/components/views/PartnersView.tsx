import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  CheckCircle,
  Send,
  Zap,
  Shield
} from 'lucide-react';

export const PartnersView: React.FC = () => {
  const { partners, showToast } = useApp();
  const [partnerOrg, setPartnerOrg] = useState('');
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [supportType, setSupportType] = useState('Mise à disposition de salle ou connexion');
  const [proposalDetails, setProposalDetails] = useState('');

  const handlePartnerSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    showToast(`Merci ! Votre proposition de partenariat pour "${partnerOrg}" a été transmise au bureau de coordination de La Cellule.`);
    setPartnerOrg('');
    setContactName('');
    setContactEmail('');
    setProposalDetails('');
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
          {partners.map(p => (
            <div
              key={p.id}
              className="p-6 rounded-3xl bg-white border border-slate-200 space-y-3 text-center shadow-xs hover:border-slate-300 transition"
            >
              <div className="w-14 h-14 mx-auto rounded-2xl bg-slate-100 flex items-center justify-center font-black text-blue-700 text-sm">
                {p.logo}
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

      {/* Value Exchange Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        
        {/* Ce que vous pouvez soutenir */}
        <div className="p-8 rounded-3xl bg-white border border-slate-200 shadow-xs space-y-5">
          <div className="w-12 h-12 rounded-2xl bg-blue-50 border border-blue-200 text-blue-600 flex items-center justify-center font-bold">
            <Zap className="w-6 h-6" />
          </div>
          <h2 className="text-xl font-bold text-slate-900">
            Ce qu'un Partenaire peut Soutenir
          </h2>
          <ul className="space-y-3 text-xs sm:text-sm text-slate-600">
            <li className="flex items-start gap-2.5">
              <CheckCircle className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
              <span><strong>Mise à disposition de locaux :</strong> Prêt de salles climatisées avec vidéoprojecteur pour les ateliers mensuels (le samedi matin).</span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
              <span><strong>Sécurisation énergétique :</strong> Prise en charge du carburant groupe électrogène pour pallier les délestages électriques à Niamey.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
              <span><strong>Connectivité Internet :</strong> Forfaits de données 4G haut débit ou points d'accès temporaires pour les sessions pratiques.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
              <span><strong>Équipement informatique :</strong> Dons de PC portables reconditionnés pour les étudiants talentueux et défavorisés.</span>
            </li>
          </ul>
        </div>

        {/* Ce que le partenaire reçoit */}
        <div className="p-8 rounded-3xl bg-white border border-slate-200 shadow-xs space-y-5">
          <div className="w-12 h-12 rounded-2xl bg-slate-100 border border-slate-200 text-slate-900 flex items-center justify-center font-bold">
            <Shield className="w-6 h-6 text-blue-600" />
          </div>
          <h2 className="text-xl font-bold text-slate-900">
            Ce que le Partenaire Reçoit
          </h2>
          <ul className="space-y-3 text-xs sm:text-sm text-slate-600">
            <li className="flex items-start gap-2.5">
              <CheckCircle className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
              <span><strong>Participation à la vie communautaire :</strong> Possibilité de contribuer aux ateliers et aux projets de formation des membres.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
              <span><strong>Visibilité institutionnelle :</strong> Mention et logo sur le site officiel, sur les fiches de cours et lors des conférences annuelles.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
              <span><strong>Impact RSE certifié :</strong> Participation concrète à la formation continue et à l'autonomisation économique des jeunes diplômés du Niger.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
              <span><strong>Interventions VIP :</strong> Possibilité d'animer une masterclass exclusive ou d'être membre du jury du Hackathon 48h.</span>
            </li>
          </ul>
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
              className="px-6 py-3 rounded-xl font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-xs flex items-center gap-2 ml-auto transition"
            >
              <Send className="w-4 h-4" />
              <span>Transmettre la Proposition</span>
            </button>
          </div>
        </form>
      </div>

    </div>
  );
};
