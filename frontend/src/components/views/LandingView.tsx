import React, { memo, useEffect, useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  ArrowRight,
  CheckCircle,
  ChevronDown,
  Code2,
  Cpu,
  GitBranch,
  GraduationCap,
  Laptop,
  Lightbulb,
  LogIn,
  MapPin,
  Menu,
  Mic,
  Network,
  Palette,
  ShieldCheck,
  Sparkles,
  Trophy,
  UserPlus,
  X,
  type LucideIcon
} from 'lucide-react';

/* ------------------------------------------------------------------ */
/* Contenu (issu du document de présentation de l'association)         */
/* ------------------------------------------------------------------ */

const ORG_NAME = 'Association pour le Numérique et l’Innovation au Niger';

const navLinks = [
  { id: 'apropos', label: 'À propos' },
  { id: 'domaines', label: 'Domaines' },
  { id: 'activites', label: 'Activités' },
  { id: 'feuille-de-route', label: 'Feuille de route' },
  { id: 'faq', label: 'FAQ' }
] as const;

const sectionIds = navLinks.map((link) => link.id);

const keyFacts = [
  { value: 'Niamey', label: 'Point de départ', sub: 'Avec l’ambition de s’étendre progressivement au Niger' },
  { value: '7', label: 'Domaines d’intervention', sub: 'Du développement à l’entrepreneuriat' },
  { value: '8', label: 'Types d’activités', sub: 'Ateliers, défis, projets, rencontres…' },
  { value: '9', label: 'Valeurs fondatrices', sub: 'Elles guident nos décisions et nos relations' }
];

const purposeRows: [string, string][] = [
  ['Celui qui sait', 'peut transmettre.'],
  ['Celui qui apprend', 'peut poser des questions et progresser.'],
  ['Celui qui a une idée', 'peut trouver des collaborateurs.'],
  ['Celui qui a de l’expérience', 'peut accompagner les débutants.'],
  ['Celui qui cherche une opportunité', 'peut découvrir des pistes pour avancer.'],
  ['Chacun', 'peut contribuer selon ses compétences et ses possibilités.']
];

interface Domain {
  short: string;
  title: string;
  blurb: string;
  icon: LucideIcon;
}

const domains: Domain[] = [
  { short: 'Développement', title: 'Informatique et développement logiciel', blurb: 'Programmation, web, mobile et bases de données', icon: Code2 },
  { short: 'Réseaux', title: 'Réseaux et administration système', blurb: 'Réseaux, systèmes d’exploitation et maintenance', icon: Network },
  { short: 'Cybersécurité', title: 'Cybersécurité et protection numérique', blurb: 'Sécurité des comptes, des données et des usages', icon: ShieldCheck },
  { short: 'IA', title: 'Intelligence artificielle et technologies émergentes', blurb: 'Découvrir et utiliser l’IA de façon responsable', icon: Cpu },
  { short: 'Design', title: 'Design et création numérique', blurb: 'Infographie, UI/UX et création de contenus', icon: Palette },
  { short: 'Bases du numérique', title: 'Compétences numériques de base', blurb: 'Informatique, bureautique et outils collaboratifs', icon: Laptop },
  { short: 'Innovation', title: 'Entrepreneuriat et innovation', blurb: 'Transformer une idée en projet ou en prototype', icon: Lightbulb }
];

/** La cellule centrale du nid d'abeille : le socle sur lequel tout le reste s'appuie. */
const centerDomain = domains[5];
const ringDomains = domains.filter((_, index) => index !== 5);

interface Activity {
  title: string;
  desc: string;
  icon: LucideIcon;
}

const activities: Activity[] = [
  {
    title: 'Formations et ateliers pratiques',
    desc: 'Découvrir une technologie, acquérir une compétence ou réaliser un exercice concret. Certaines formations pourront être gratuites, selon les ressources.',
    icon: GraduationCap
  },
  {
    title: 'Conférences et rencontres',
    desc: 'Échanger avec des développeurs, entrepreneurs, techniciens et enseignants.',
    icon: Mic
  },
  {
    title: 'Concours et défis technologiques',
    desc: 'Programmation, robotique, création numérique : créativité et travail d’équipe.',
    icon: Trophy
  },
  {
    title: 'Projets collaboratifs',
    desc: 'Concevoir en équipe des solutions à des besoins réels.',
    icon: GitBranch
  }
];

const values = [
  'Le partage',
  'La solidarité',
  'L’innovation',
  'Le respect',
  'La responsabilité',
  'L’intégrité et la transparence',
  'L’inclusion',
  'L’esprit d’équipe',
  'L’excellence pratique'
];

const memberCommitments = [
  'Respecter la vision, la mission et les valeurs',
  'Participer aux activités selon ses possibilités',
  'Tenir les engagements que l’on accepte'
];

const memberRights = [
  'Des informations claires sur les activités',
  'Un environnement respectueux',
  'Des occasions d’apprendre et de proposer ses idées'
];

const roadmap = [
  'Structurer l’association',
  'Identifier les besoins',
  'Organiser une première activité',
  'Évaluer les résultats',
  'Développer progressivement'
];

const faqs = [
  {
    q: 'Faut-il payer pour rejoindre La Cellule ?',
    a: 'Les conditions d’adhésion et l’éventuel montant d’une cotisation sont en cours de définition par l’équipe fondatrice. Nous visons des activités accessibles, avec des formations gratuites lorsque les ressources le permettent.'
  },
  {
    q: 'Je débute en informatique : ai-je ma place ici ?',
    a: 'Oui. La Cellule accueille les débutants comme les professionnels. Chacun peut apprendre des autres et partager ce qu’il sait, à son niveau.'
  },
  {
    q: 'Quelle sera la première activité ?',
    a: 'Elle reste à choisir par l’équipe. Nous préférons commencer par une activité bien préparée et réussie, et nous n’annoncerons que des activités suffisamment préparées. Nous démarrons à Niamey, avec l’ambition de nous étendre progressivement au Niger.'
  }
];

/* ------------------------------------------------------------------ */
/* Styles partagés                                                     */
/* ------------------------------------------------------------------ */

const focusRing =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500';

const btnPrimary = `inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-blue-600/25 transition duration-200 hover:-translate-y-0.5 hover:bg-blue-700 hover:shadow-xl motion-reduce:transform-none ${focusRing}`;

const btnSecondary = `inline-flex items-center justify-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-bold text-slate-800 ring-1 ring-inset ring-slate-300 transition duration-200 hover:-translate-y-0.5 hover:bg-slate-50 hover:ring-slate-400 motion-reduce:transform-none ${focusRing}`;

const containerClass = 'mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8';
const sectionClass = 'py-14 sm:py-20';

/* ------------------------------------------------------------------ */
/* Utilitaires et hooks                                                */
/* ------------------------------------------------------------------ */

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const scrollToId = (id: string) => {
  document.getElementById(id)?.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
};

const scrollToTop = () => {
  window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
};

/** Vrai dès que la page a défilé (donne un fond à la barre de navigation). */
function useScrolled(threshold = 8) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > threshold);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [threshold]);

  return scrolled;
}

/** Section actuellement visible, pour surligner le lien correspondant. */
function useActiveSection(ids: readonly string[]) {
  const [active, setActive] = useState('');

  useEffect(() => {
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(entry.target.id);
        });
      },
      { rootMargin: '-35% 0px -55% 0px' }
    );
    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [ids]);

  return active;
}

/* ------------------------------------------------------------------ */
/* Petits composants                                                   */
/* ------------------------------------------------------------------ */

const BrandMark = memo(function BrandMark() {
  return (
    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-blue-700 shadow-sm shadow-blue-600/30">
      <svg className="h-6 w-6" viewBox="0 0 100 100" fill="none" aria-hidden="true">
        <polygon points="50,15 85,32 85,68 50,85 15,68 15,32" stroke="white" strokeWidth="6" strokeLinejoin="round" />
        <circle cx="50" cy="50" r="10" fill="white" />
        <circle cx="50" cy="15" r="5" fill="white" />
        <circle cx="85" cy="68" r="5" fill="white" />
        <circle cx="15" cy="68" r="5" fill="white" />
        <line x1="50" y1="50" x2="50" y2="15" stroke="white" strokeWidth="4" />
        <line x1="50" y1="50" x2="85" y2="68" stroke="white" strokeWidth="4" />
        <line x1="50" y1="50" x2="15" y2="68" stroke="white" strokeWidth="4" />
      </svg>
    </span>
  );
});

/** Clin d'œil discret aux couleurs du drapeau nigérien : orange, blanc, vert. */
const FlagStripe = memo(function FlagStripe() {
  return (
    <span className="inline-flex h-2 w-8 overflow-hidden rounded-full ring-1 ring-slate-900/10" aria-hidden="true">
      <span className="flex-1 bg-orange-500" />
      <span className="flex-1 bg-white" />
      <span className="flex-1 bg-green-600" />
    </span>
  );
});

const Wordmark = memo(function Wordmark({ showTagline }: { showTagline: boolean }) {
  return (
    <span className="min-w-0 text-left">
      <span className="flex items-center gap-2">
        <span className="text-base font-black tracking-tight text-slate-900 sm:text-lg">LA CELLULE</span>
        <span className="rounded-md bg-blue-50 px-1.5 py-0.5 text-[10px] font-semibold text-blue-700 ring-1 ring-inset ring-blue-200">
          Niger
        </span>
      </span>
      {showTagline && <span className="hidden text-[11px] font-medium text-slate-500 xl:block">{ORG_NAME}</span>}
    </span>
  );
});

interface SectionHeadingProps {
  title: string;
  description?: string;
  align?: 'center' | 'left';
}

const SectionHeading = memo<SectionHeadingProps>(({ title, description, align = 'center' }) => (
  <div className={align === 'center' ? 'mx-auto max-w-2xl text-center' : 'max-w-xl'}>
    <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">{title}</h2>
    {description && <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">{description}</p>}
  </div>
));
SectionHeading.displayName = 'SectionHeading';

/* ---------- Nid d'abeille : les domaines, en forme de « cellules » ---------- */

const HEX_CLIP = 'polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)';
const CELL_W = 30; // largeur d'une cellule, en % du conteneur carré
const CELL_H = CELL_W * (2 / Math.sqrt(3));
const CELL_DISTANCE = CELL_W * 1.05; // distance entre les centres, avec un petit espace

const ringPositions = ringDomains.map((_, index) => {
  const angle = ((-120 + 60 * index) * Math.PI) / 180;
  return {
    left: 50 + CELL_DISTANCE * Math.cos(angle) - CELL_W / 2,
    top: 50 + CELL_DISTANCE * Math.sin(angle) - CELL_H / 2
  };
});

interface HexCellProps {
  left: number;
  top: number;
  icon: LucideIcon;
  label: string;
  center?: boolean;
}

const HexCell = memo<HexCellProps>(({ left, top, icon: Icon, label, center }) => (
  <div
    className="absolute drop-shadow-md transition-transform duration-300 hover:-translate-y-1 motion-reduce:transform-none"
    style={{ left: `${left}%`, top: `${top}%`, width: `${CELL_W}%`, height: `${CELL_H}%` }}
  >
    <div className={`h-full w-full p-[2px] ${center ? 'bg-blue-800' : 'bg-blue-200'}`} style={{ clipPath: HEX_CLIP }}>
      <div
        className={`flex h-full w-full flex-col items-center justify-center gap-1 px-1 text-center ${
          center ? 'bg-gradient-to-br from-blue-500 to-blue-700 text-white' : 'bg-white text-slate-700'
        }`}
        style={{ clipPath: HEX_CLIP }}
      >
        <Icon className={`h-5 w-5 sm:h-6 sm:w-6 ${center ? 'text-white' : 'text-blue-600'}`} />
        <span className="text-[10px] font-semibold leading-tight sm:text-xs">{label}</span>
      </div>
    </div>
  </div>
));
HexCell.displayName = 'HexCell';

const Honeycomb = memo(function Honeycomb() {
  return (
    <div className="relative mx-auto aspect-square w-full max-w-[26rem] lg:max-w-none" aria-hidden="true">
      <div className="absolute inset-8 rounded-full bg-blue-300/30 blur-3xl" />
      {ringDomains.map((domain, index) => (
        <HexCell
          key={domain.short}
          left={ringPositions[index].left}
          top={ringPositions[index].top}
          icon={domain.icon}
          label={domain.short}
        />
      ))}
      <HexCell
        left={50 - CELL_W / 2}
        top={50 - CELL_H / 2}
        icon={centerDomain.icon}
        label={centerDomain.short}
        center
      />
    </div>
  );
});

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

export const LandingView: React.FC = () => {
  const { setActiveTab } = useApp();
  const [activeFaq, setActiveFaq] = useState<number | null>(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const scrolled = useScrolled();
  const activeSection = useActiveSection(sectionIds);

  // Échap referme le menu mobile
  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileMenuOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [mobileMenuOpen]);

  const goToSection = (id: string) => {
    setMobileMenuOpen(false);
    scrollToId(id);
  };

  const goToTab = (tab: 'login' | 'register') => {
    setMobileMenuOpen(false);
    setActiveTab(tab);
  };

  return (
    <div className="relative flex min-h-screen w-full flex-col overflow-x-hidden bg-white animate-fade-in">
      {/* Décor du haut de page : se prolonge sous la barre de navigation */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[48rem] overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-blue-50/80 via-white to-white" />
        <div
          className="absolute inset-0 opacity-60"
          style={{
            backgroundImage: 'radial-gradient(#bfdbfe 1px, transparent 1px)',
            backgroundSize: '24px 24px',
            maskImage: 'linear-gradient(to bottom, black 10%, transparent 75%)',
            WebkitMaskImage: 'linear-gradient(to bottom, black 10%, transparent 75%)'
          }}
        />
        <div className="absolute left-[8%] top-10 h-80 w-80 rounded-full bg-blue-400/20 blur-3xl animate-float-slow motion-reduce:animate-none" />
        <div className="absolute right-[6%] top-24 h-96 w-96 rounded-full bg-indigo-400/15 blur-3xl animate-float-slow-reverse motion-reduce:animate-none" />
      </div>

      {/* ============================ Navigation ============================ */}
      <header
        className={`sticky top-0 z-50 border-b transition-colors duration-200 ${
          scrolled || mobileMenuOpen
            ? 'border-slate-200/80 bg-white/85 shadow-sm backdrop-blur-md'
            : 'border-transparent bg-transparent'
        }`}
      >
        <div className={`${containerClass} flex h-16 items-center justify-between gap-4 sm:h-[4.5rem]`}>
          <button
            type="button"
            onClick={scrollToTop}
            className={`flex items-center gap-3 rounded-xl ${focusRing}`}
            aria-label="La Cellule Niger, retour en haut de page"
          >
            <BrandMark />
            <Wordmark showTagline />
          </button>

          <nav className="hidden items-center gap-1 lg:flex" aria-label="Sections de la page">
            {navLinks.map(({ id, label }) => (
              <button
                key={id}
                type="button"
                onClick={() => goToSection(id)}
                aria-current={activeSection === id ? 'true' : undefined}
                className={`rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${focusRing} ${
                  activeSection === id ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                {label}
              </button>
            ))}
          </nav>

          <div className="hidden items-center gap-2 lg:flex">
            <button
              type="button"
              onClick={() => goToTab('login')}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold text-slate-700 transition-colors hover:bg-slate-100 hover:text-blue-700 ${focusRing}`}
            >
              <LogIn className="h-3.5 w-3.5 text-blue-600" aria-hidden="true" />
              Se connecter
            </button>
            <button
              type="button"
              onClick={() => goToTab('register')}
              className={`inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white shadow-md shadow-blue-600/25 transition hover:bg-blue-700 ${focusRing}`}
            >
              <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
              Devenir membre
            </button>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((open) => !open)}
            className={`inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white/90 text-slate-700 shadow-sm transition hover:bg-slate-50 lg:hidden ${focusRing}`}
            aria-label={mobileMenuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
            aria-expanded={mobileMenuOpen}
            aria-controls="landing-mobile-menu"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {mobileMenuOpen && (
          <div id="landing-mobile-menu" className="border-t border-slate-100 bg-white lg:hidden">
            <nav className={`${containerClass} flex flex-col gap-1 py-3`} aria-label="Navigation principale">
              {navLinks.map(({ id, label }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => goToSection(id)}
                  className={`rounded-lg px-3 py-2.5 text-left text-sm font-semibold text-slate-700 transition-colors hover:bg-blue-50 hover:text-blue-700 ${focusRing}`}
                >
                  {label}
                </button>
              ))}
              <div className="mt-2 grid grid-cols-2 gap-2 border-t border-slate-100 pt-3">
                <button
                  type="button"
                  onClick={() => goToTab('login')}
                  className={`rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-bold text-slate-700 transition-colors hover:bg-slate-50 ${focusRing}`}
                >
                  Se connecter
                </button>
                <button
                  type="button"
                  onClick={() => goToTab('register')}
                  className={`rounded-xl bg-blue-600 px-3 py-2.5 text-sm font-bold text-white transition-colors hover:bg-blue-700 ${focusRing}`}
                >
                  Devenir membre
                </button>
              </div>
            </nav>
          </div>
        )}
      </header>

      {/* ================================ Hero ================================ */}
      <section className="relative z-10 pb-28 pt-10 sm:pb-36 sm:pt-16">
        <div className={`${containerClass} grid items-center gap-14 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12`}>
          <div className="space-y-7">
            <div className="inline-flex max-w-full items-center gap-2.5 rounded-full bg-white/80 py-1.5 pl-3 pr-4 text-xs font-semibold text-slate-700 shadow-sm ring-1 ring-slate-200 animate-fade-in-up motion-reduce:animate-none">
              <FlagStripe />
              <span className="truncate">{ORG_NAME}</span>
            </div>

            <h1 className="text-5xl font-extrabold leading-[1.05] tracking-tight text-slate-900 animate-fade-in-up motion-reduce:animate-none sm:text-6xl lg:text-7xl">
              Le numérique nous unit.
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-slate-600 animate-fade-in-up delay-100 motion-reduce:animate-none sm:text-lg">
              La Cellule est une communauté pour apprendre, innover et construire ensemble : formations pratiques, partage de
              compétences et projets collaboratifs au service de la société nigérienne.
            </p>

            <div className="flex flex-col gap-3 pt-1 animate-fade-in-up delay-200 motion-reduce:animate-none sm:flex-row">
              <button type="button" onClick={() => goToTab('register')} className={`${btnPrimary} group`}>
                <UserPlus className="h-4 w-4" aria-hidden="true" />
                Devenir membre
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true" />
              </button>
              <button type="button" onClick={() => goToTab('login')} className={btnSecondary}>
                <LogIn className="h-4 w-4 text-blue-600" aria-hidden="true" />
                Déjà membre ? Se connecter
              </button>
            </div>

            <ul className="flex flex-col gap-2 pt-2 text-xs font-medium text-slate-600 animate-fade-in delay-300 motion-reduce:animate-none sm:flex-row sm:flex-wrap sm:gap-x-6">
              {['Tous les niveaux sont bienvenus', 'Apprendre en pratiquant', 'Une communauté solidaire et engagée'].map(
                (text) => (
                  <li key={text} className="flex items-center gap-1.5">
                    <CheckCircle className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
                    {text}
                  </li>
                )
              )}
            </ul>
          </div>

          <div>
            <Honeycomb />
            <p className="mt-4 flex items-center justify-center gap-2 text-xs font-medium text-slate-500">
              <MapPin className="h-3.5 w-3.5 text-blue-600" aria-hidden="true" />
              Sept domaines, une communauté. Démarrage à Niamey.
            </p>
          </div>
        </div>
      </section>

      <main className="relative z-10 flex-1">
        {/* ============================ La Cellule en bref ============================ */}
        <section aria-label="La Cellule en bref" className="-mt-14 sm:-mt-20">
          <div className={containerClass}>
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-700 via-blue-800 to-blue-950 px-6 py-10 shadow-2xl shadow-blue-900/25 sm:px-10">
              <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full bg-blue-400/20 blur-3xl" />
              <dl className="relative grid grid-cols-2 gap-x-6 gap-y-10 lg:grid-cols-4 lg:gap-x-0 lg:divide-x lg:divide-white/10">
                {keyFacts.map((fact) => (
                  <div key={fact.label} className="flex flex-col gap-1 text-center lg:px-6">
                    <dd className="order-1 text-4xl font-extrabold tabular-nums tracking-tight text-white sm:text-5xl">{fact.value}</dd>
                    <dt className="order-2 mt-1 text-sm font-semibold text-blue-50">{fact.label}</dt>
                    <dd className="order-3 hidden text-xs leading-snug text-blue-200 sm:block">{fact.sub}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </section>

        {/* ================================ À propos ================================ */}
        <section id="apropos" className={`scroll-mt-24 ${sectionClass}`}>
          <div className={`${containerClass} space-y-14`}>
            <div className="grid gap-12 lg:grid-cols-2 lg:gap-16">
              <div>
                <SectionHeading
                  align="left"
                  title="Pourquoi avons-nous créé La Cellule ?"
                  description="De nombreux jeunes ont besoin de davantage d’occasions pour découvrir les métiers du numérique, acquérir des compétences pratiques et rencontrer des professionnels. La Cellule veut rapprocher ces personnes et transformer leurs compétences individuelles en une force collective."
                />
                <p className="mt-5 max-w-xl text-sm leading-relaxed text-slate-600 sm:text-base">
                  Notre objectif n’est pas de prétendre que nous avons déjà toutes les solutions, mais de construire
                  progressivement une organisation capable d’apprendre, de collaborer et d’obtenir des résultats concrets.
                </p>
              </div>

              <div>
                <p className="text-sm font-semibold text-blue-700">Nous voulons créer un cadre dans lequel :</p>
                <ul className="mt-3 divide-y divide-slate-200 border-y border-slate-200">
                  {purposeRows.map(([lead, rest]) => (
                    <li key={lead} className="flex items-start gap-3 py-3.5 text-sm leading-relaxed text-slate-700 sm:text-base">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-600" aria-hidden="true" />
                      <span>
                        <strong className="font-bold text-slate-900">{lead}</strong> {rest}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              <article className="rounded-3xl bg-blue-50/70 p-7 ring-1 ring-blue-100 sm:p-8">
                <h3 className="text-lg font-bold text-blue-800">Notre vision</h3>
                <p className="mt-3 border-l-4 border-blue-500 pl-5 text-base font-medium leading-relaxed text-slate-900">
                  Un Niger où chaque jeune et chaque personne motivée peut accéder aux connaissances numériques, développer ses
                  compétences et participer à l’innovation au service de la société.
                </p>
              </article>
              <article className="rounded-3xl bg-gradient-to-br from-blue-700 to-blue-900 p-7 text-white shadow-xl shadow-blue-900/15 sm:p-8">
                <h3 className="text-lg font-bold text-blue-100">Notre mission</h3>
                <p className="mt-3 border-l-4 border-white/60 pl-5 text-base font-medium leading-relaxed">
                  Promouvoir l’apprentissage, le partage des connaissances, l’utilisation responsable des technologies et la
                  création de solutions innovantes grâce à la mobilisation d’une communauté engagée.
                </p>
              </article>
            </div>
          </div>
        </section>

        {/* ================================ Domaines ================================ */}
        <section id="domaines" className={`scroll-mt-24 bg-slate-50 ${sectionClass}`}>
          <div className={`${containerClass} space-y-10`}>
            <SectionHeading title="Sept domaines pour apprendre et créer" />

            <ul className="flex flex-wrap justify-center gap-3">
              {domains.map(({ short, blurb, icon: Icon }) => (
                <li
                  key={short}
                  className="flex w-full items-start gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition-shadow duration-200 hover:shadow-md sm:w-[calc(50%_-_0.375rem)] lg:w-[calc(25%_-_0.5625rem)]"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 ring-1 ring-blue-100">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm font-bold text-slate-900">{short}</span>
                    <span className="mt-0.5 block text-xs leading-relaxed text-slate-600">{blurb}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ================================ Activités ================================ */}
        <section id="activites" className={`scroll-mt-24 ${sectionClass}`}>
          <div className={`${containerClass} space-y-8`}>
            <SectionHeading title="Des activités pour passer de l’idée à la pratique" />

            <ul className="grid gap-x-12 md:grid-cols-2">
              {activities.map(({ title, desc, icon: Icon }) => (
                <li key={title} className="flex gap-4 border-b border-slate-200 py-6">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 ring-1 ring-blue-100">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-base font-bold text-slate-900">{title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-slate-600">{desc}</p>
                  </div>
                </li>
              ))}
            </ul>

            <p className="mx-auto max-w-2xl text-center text-sm text-slate-500">
              Et aussi : sensibilisation au numérique, activités de cohésion, visites professionnelles et valorisation des
              réalisations des membres.
            </p>
          </div>
        </section>

        {/* ================================ Valeurs ================================ */}
        <section id="valeurs" className={`scroll-mt-24 bg-slate-50 ${sectionClass}`}>
          <div className={`${containerClass} space-y-8`}>
            <SectionHeading title="Les valeurs qui nous guident" />

            <ul className="mx-auto flex max-w-3xl flex-wrap justify-center gap-2.5">
              {values.map((value) => (
                <li
                  key={value}
                  className="flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-semibold text-slate-800 ring-1 ring-slate-200"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-blue-600" aria-hidden="true" />
                  {value}
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ============================== Rejoindre ============================== */}
        <section id="rejoindre" className={`scroll-mt-24 ${sectionClass}`}>
          <div className={`${containerClass} space-y-10`}>
            <SectionHeading
              title="Une place pour chacun"
              description="Élèves, étudiants, débutants, passionnés, professionnels, porteurs de projets : chacun peut apprendre, transmettre et contribuer, selon ses disponibilités et ses capacités."
            />

            <div className="mx-auto grid max-w-4xl gap-5 md:grid-cols-2">
              <article className="rounded-3xl border border-slate-200 bg-white p-7 shadow-sm">
                <h3 className="text-lg font-bold text-slate-900">Ce que nous attendons de vous</h3>
                <ul className="mt-4 space-y-3">
                  {memberCommitments.map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-sm leading-relaxed text-slate-700">
                      <CheckCircle className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" aria-hidden="true" />
                      {item}
                    </li>
                  ))}
                </ul>
              </article>

              <article className="rounded-3xl border border-slate-200 bg-white p-7 shadow-sm">
                <h3 className="text-lg font-bold text-slate-900">Ce que vous pouvez attendre de nous</h3>
                <ul className="mt-4 space-y-3">
                  {memberRights.map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-sm leading-relaxed text-slate-700">
                      <CheckCircle className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
                      {item}
                    </li>
                  ))}
                </ul>
              </article>
            </div>

            <div className="flex flex-col items-center gap-3 text-center">
              <button type="button" onClick={() => goToTab('register')} className={`${btnPrimary} group`}>
                <UserPlus className="h-4 w-4" aria-hidden="true" />
                Devenir membre
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true" />
              </button>
              <p className="max-w-md text-xs leading-relaxed text-slate-500">
                Une école, une entreprise ou une organisation ? Les partenariats sont un levier important de notre
                développement. Les conditions d’adhésion seront formalisées dans les textes officiels de l’association.
              </p>
            </div>
          </div>
        </section>

        {/* ============================ Feuille de route ============================ */}
        <section id="feuille-de-route" className={`scroll-mt-24 bg-slate-50 ${sectionClass}`}>
          <div className={`${containerClass} space-y-10`}>
            <SectionHeading
              title="Notre feuille de route"
              description="Avancer progressivement, sans vouloir tout faire en même temps : mieux vaut une activité bien préparée que plusieurs initiatives mal suivies."
            />

            <ol className="grid gap-6 lg:grid-cols-5 lg:gap-4">
              {roadmap.map((title, index) => (
                <li key={title} className="relative flex items-center gap-4 lg:flex-col lg:gap-4 lg:text-center">
                  {index < roadmap.length - 1 && (
                    <span
                      aria-hidden="true"
                      className="absolute left-[calc(50%_+_1.5rem)] right-[calc(-50%_+_1.5rem)] top-[1.125rem] hidden h-px bg-gradient-to-r from-blue-300 to-blue-100 lg:block"
                    />
                  )}
                  <span className="relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-600 text-sm font-bold text-white shadow-md shadow-blue-600/30">
                    {index + 1}
                  </span>
                  <span className="text-sm font-semibold leading-snug text-slate-900 sm:text-base">{title}</span>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* ================================== FAQ ================================== */}
        <section id="faq" className={`scroll-mt-24 ${sectionClass}`}>
          <div className="mx-auto w-full max-w-3xl space-y-8 px-4 sm:px-6 lg:px-8">
            <SectionHeading title="Questions fréquentes" />

            <div className="space-y-3">
              {faqs.map((faq, index) => {
                const isOpen = activeFaq === index;
                return (
                  <div
                    key={faq.q}
                    className={`rounded-2xl border bg-white transition-colors duration-200 ${
                      isOpen ? 'border-blue-300 shadow-sm' : 'border-slate-200 hover:border-blue-200'
                    }`}
                  >
                    <h3>
                      <button
                        type="button"
                        id={`faq-button-${index}`}
                        aria-expanded={isOpen}
                        aria-controls={`faq-panel-${index}`}
                        onClick={() => setActiveFaq(isOpen ? null : index)}
                        className={`flex w-full items-center justify-between gap-4 rounded-2xl px-5 py-4 text-left ${focusRing}`}
                      >
                        <span className="text-sm font-semibold text-slate-900 sm:text-base">{faq.q}</span>
                        <ChevronDown
                          className={`h-4 w-4 shrink-0 transition-transform duration-200 ${
                            isOpen ? 'rotate-180 text-blue-600' : 'text-slate-400'
                          }`}
                          aria-hidden="true"
                        />
                      </button>
                    </h3>
                    <div
                      id={`faq-panel-${index}`}
                      role="region"
                      aria-labelledby={`faq-button-${index}`}
                      aria-hidden={!isOpen}
                      className={`grid transition-[grid-template-rows] duration-300 motion-reduce:transition-none ${
                        isOpen ? '[grid-template-rows:1fr]' : '[grid-template-rows:0fr]'
                      }`}
                    >
                      <div className="overflow-hidden">
                        <p className="px-5 pb-5 text-sm leading-relaxed text-slate-600">{faq.a}</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ============================== Appel final ============================== */}
        <section className={sectionClass}>
          <div className={containerClass}>
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-700 via-blue-800 to-blue-950 px-6 py-14 text-center text-white shadow-2xl shadow-blue-900/25 sm:px-12 sm:py-16">
              <div aria-hidden="true" className="pointer-events-none absolute -left-20 -top-24 h-72 w-72 rounded-full bg-blue-400/20 blur-3xl" />
              <div aria-hidden="true" className="pointer-events-none absolute -bottom-24 -right-16 h-80 w-80 rounded-full bg-indigo-400/20 blur-3xl animate-float-slow motion-reduce:animate-none" />

              <div className="relative mx-auto max-w-2xl space-y-6">
                <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-xs font-semibold ring-1 ring-inset ring-white/20">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  Une vision, une équipe, un engagement
                </div>

                <h2 className="text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl">
                  Apprendre. Partager. Innover. Construire ensemble.
                </h2>

                <p className="text-sm leading-relaxed text-blue-100 sm:text-base">
                  Chaque membre compte. Chaque contribution peut faire la différence.
                </p>

                <div className="flex flex-col items-center justify-center gap-3 pt-2 sm:flex-row">
                  <button
                    type="button"
                    onClick={() => goToTab('register')}
                    className={`inline-flex w-full items-center justify-center gap-2 rounded-xl bg-white px-7 py-3 text-sm font-bold text-blue-700 shadow-lg transition duration-200 hover:-translate-y-0.5 hover:bg-blue-50 motion-reduce:transform-none sm:w-auto ${focusRing}`}
                  >
                    <UserPlus className="h-4 w-4" aria-hidden="true" />
                    Devenir membre
                  </button>
                  <button
                    type="button"
                    onClick={() => goToTab('login')}
                    className={`inline-flex w-full items-center justify-center gap-2 rounded-xl px-7 py-3 text-sm font-bold text-white ring-1 ring-inset ring-white/30 transition duration-200 hover:-translate-y-0.5 hover:bg-white/10 motion-reduce:transform-none sm:w-auto ${focusRing}`}
                  >
                    <LogIn className="h-4 w-4" aria-hidden="true" />
                    Se connecter
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* ================================ Pied de page ================================ */}
      <footer className="border-t border-slate-200 bg-slate-50">
        <div className={`${containerClass} flex flex-col gap-8 py-10 md:flex-row md:items-start md:justify-between`}>
          <div className="max-w-xs space-y-3">
            <div className="flex items-center gap-3">
              <BrandMark />
              <Wordmark showTagline={false} />
            </div>
            <p className="text-sm leading-relaxed text-slate-500">{ORG_NAME}. « Le numérique nous unit. »</p>
          </div>

          <nav aria-label="Pied de page" className="flex flex-wrap gap-x-8 gap-y-3 text-sm font-medium text-slate-600">
            {navLinks.map(({ id, label }) => (
              <button
                key={id}
                type="button"
                onClick={() => goToSection(id)}
                className={`rounded transition-colors hover:text-blue-700 ${focusRing}`}
              >
                {label}
              </button>
            ))}
            <button type="button" onClick={() => goToTab('login')} className={`rounded transition-colors hover:text-blue-700 ${focusRing}`}>
              Se connecter
            </button>
            <button type="button" onClick={() => goToTab('register')} className={`rounded transition-colors hover:text-blue-700 ${focusRing}`}>
              Devenir membre
            </button>
          </nav>
        </div>

        <div className="border-t border-slate-200">
          <div className={`${containerClass} flex items-center justify-between gap-4 py-4 text-xs text-slate-500`}>
            <span>© {new Date().getFullYear()} La Cellule. Tous droits réservés.</span>
            <FlagStripe />
          </div>
        </div>
      </footer>
    </div>
  );
};