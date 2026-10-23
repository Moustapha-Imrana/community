import React, { useState } from 'react';
import { Gauge, Zap, CheckCircle2 } from 'lucide-react';

export const DataSimulatorView: React.FC = () => {
  const [weeklyGuidesCount, setWeeklyGuidesCount] = useState<number>(4);
  const [meetupHours, setMeetupHours] = useState<number>(3);
  const costPerGbFcfa = 750; // Average cost of 1 GB data with Niger telecom operators (Airtel / Zamani / Moov)

  // Heavy web consumption (heavy bloated JS framework, unoptimized images, video tutorials)
  const heavyWebMbPerMonth = (weeklyGuidesCount * 4 * 120) + (meetupHours * 4 * 450); // 120MB per typical heavy article, 450MB per video hour
  // La Cellule ultra-lean architecture (clean markdown < 50KB, optimized audio/slides, zero heavy trackers)
  const laCelluleMbPerMonth = (weeklyGuidesCount * 4 * 0.05) + (meetupHours * 4 * 15); // 0.05MB per guide, 15MB for optimized slides/audio

  const savedMb = Math.round(heavyWebMbPerMonth - laCelluleMbPerMonth);
  const savedGb = (savedMb / 1024).toFixed(2);
  const savedFcfa = Math.round((Number(savedGb)) * costPerGbFcfa);

  return (
    <div className="w-full px-4 sm:px-5 lg:px-6 xl:px-8 2xl:px-8 py-10 space-y-10 animate-fade-in bg-white">
      
      {/* Header */}
      <div className="w-full space-y-3">
        <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
          Simulateur d'Économie de Données 3G/4G
        </h1>
        <p className="text-sm text-slate-600">
          Mesurez concrètement l'impact financier de l'architecture ultra-légère de La Cellule sur votre forfait mobile au Niger.
        </p>
      </div>

      {/* Simulator Inputs & Result Dashboard */}
      <div className="grid w-full grid-cols-1 gap-8 lg:grid-cols-2">
        
        {/* Sliders Input Card */}
        <div className="p-6 sm:p-8 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-6">
          <h2 className="font-bold text-base text-slate-900 flex items-center gap-2">
            <Gauge className="w-5 h-5 text-blue-600" />
            <span>Vos habitudes d'apprentissage</span>
          </h2>

          <div className="space-y-3">
            <div className="flex justify-between text-xs font-semibold text-slate-700">
              <span>Fiches et tutoriels consultés par semaine :</span>
              <span className="font-mono text-blue-700 font-bold">{weeklyGuidesCount} fiches</span>
            </div>
            <input
              type="range"
              min="1"
              max="15"
              value={weeklyGuidesCount}
              onChange={e => setWeeklyGuidesCount(Number(e.target.value))}
              className="w-full accent-blue-600 cursor-pointer"
            />
            <span className="text-[11px] text-slate-400">Guides Git, Linux, Python, Docker...</span>
          </div>

          <div className="space-y-3">
            <div className="flex justify-between text-xs font-semibold text-slate-700">
              <span>Heures d'ateliers et meetups par mois :</span>
              <span className="font-mono text-blue-700 font-bold">{meetupHours} heures</span>
            </div>
            <input
              type="range"
              min="1"
              max="12"
              value={meetupHours}
              onChange={e => setMeetupHours(Number(e.target.value))}
              className="w-full accent-blue-600 cursor-pointer"
            />
            <span className="text-[11px] text-slate-400">Atelier mensuel en direct ou retransmis</span>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-600 space-y-1">
            <span className="font-bold text-slate-800 block">Tarif de référence au Niger :</span>
            <p>Calculé sur une moyenne de ~{costPerGbFcfa} FCFA par Go de recharge données mobiles.</p>
          </div>
        </div>

        {/* Results Card */}
        <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-blue-600 to-blue-800 text-white shadow-md flex flex-col justify-between space-y-6">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 text-white text-xs font-bold uppercase tracking-wider backdrop-blur-xs">
              <Zap className="w-3.5 h-3.5" />
              <span>Économie Mensuelle Estimée</span>
            </div>

            <div className="pt-2">
              <div className="text-4xl sm:text-5xl font-black font-mono tracking-tight">
                {savedFcfa.toLocaleString('fr-FR')} <span className="text-2xl font-normal">FCFA</span>
              </div>
              <p className="text-blue-100 text-xs mt-1">
                soit environ <strong>{savedGb} Go</strong> de bande passante préservée chaque mois !
              </p>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-white/10 backdrop-blur-xs border border-white/20 text-xs space-y-2">
            <div className="flex items-center justify-between">
              <span>Sur un site web classique non optimisé :</span>
              <strong className="font-mono">{Math.round(heavyWebMbPerMonth / 1024 * 10) / 10} Go / mois</strong>
            </div>
            <div className="flex items-center justify-between text-blue-100">
              <span>Sur la plateforme La Cellule :</span>
              <strong className="font-mono">{Math.round(laCelluleMbPerMonth)} Mo / mois</strong>
            </div>
          </div>
        </div>

      </div>

      {/* Why it matters section */}
      <div className="w-full p-6 sm:p-8 rounded-3xl bg-white border border-slate-200 shadow-2xs space-y-4">
        <h3 className="font-bold text-base text-slate-900">
          Les 4 Engagements Techniques de La Cellule pour le Sahel
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-slate-600">
          <div className="flex items-start gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
            <div>
              <strong className="text-slate-900 block">Zéro librairie UI lourde</strong>
              Pas de bundles JavaScript de 3 Mo téléchargés à chaque page. Rendu fluide même sur Android d'entrée de gamme.
            </div>
          </div>

          <div className="flex items-start gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
            <div>
              <strong className="text-slate-900 block">Fiches téléchargeables en Markdown</strong>
              Chaque ressource pèse moins de 50 Ko et peut être conservée sur son téléphone pour réviser hors-ligne dans le bus ou au campus.
            </div>
          </div>

          <div className="flex items-start gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
            <div>
              <strong className="text-slate-900 block">PWA avec cache local</strong>
              Une fois la page ouverte, la liste des ateliers et des fiches reste disponible sans consommer de données supplémentaires.
            </div>
          </div>

          <div className="flex items-start gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
            <div>
              <strong className="text-slate-900 block">Mode Éco 3G & Plein Soleil</strong>
              Bouton à un clic pour bloquer les médias lourds et booster le contraste sous forte luminosité à Niamey.
            </div>
          </div>
        </div>
      </div>

    </div>
  );
};
