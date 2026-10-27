import React, { memo, useEffect, useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  ArrowRight,
  Calendar,
  CheckCircle,
  ChevronDown,
  ChevronRight,
  Code2,
  FileText,
  LogIn,
  Menu,
  MessageSquare,
  Sparkles,
  Terminal,
  UserPlus,
  Users,
  X,
  type LucideIcon
} from 'lucide-react';

/* ------------------------------------------------------------------ */
/* Données statiques (hors composant : créées une seule fois)          */
/* ------------------------------------------------------------------ */

interface Step {
  title: string;
  badge: string;
  desc: string;
  icon: LucideIcon;
  highlight: string;
}

const howItWorksSteps: Step[] = [
  {
    title: 'Création du compte membre',
    badge: '1 minute, 100 % gratuit',
    desc: 'Inscrivez-vous en renseignant votre prénom, nom, spécialité tech (Web, Mobile, DevOps, Étudiant...) et votre ville (Niamey, Zinder, Maradi...). Aucun frais n’est demandé.',
    icon: UserPlus,
    highlight: 'Accès instantané au portail'
  },
  {
    title: 'Réservation de vos places aux ateliers',
    badge: 'En présentiel à Niamey',
    desc: 'Consultez le calendrier des ateliers mensuels. Réservez votre place en 1 clic et recevez votre billet numérique officiel avec QR code et rappel iCal pour votre agenda.',
    icon: Calendar,
    highlight: 'Salles avec groupe électrogène'
  },
  {
    title: 'Supports et fiches techniques hors ligne',
    badge: 'Moins de 50 Ko, économe en 3G/4G',
    desc: 'Téléchargez les fiches de révision condensées au format Markdown. Conçues pour être conservées sur votre smartphone et révisées sans connexion internet.',
    icon: FileText,
    highlight: 'Zéro gaspillage de forfait mobile'
  },
  {
    title: 'Projets open source et parrainage de code',
    badge: 'Git et GitHub collaboratifs',
    desc: 'Rejoignez des projets réels utiles au Niger (AgriTech, santé maternelle, éducation) en binôme avec des développeurs seniors pour enrichir votre CV.',
    icon: Code2,
    highlight: 'Apprentissage par la pratique réelle'
  },
  {
    title: 'Entraide technique sur la Fada Tech',
    badge: 'Questions et réponses',
    desc: 'Bloqué sur un bug Python, Docker ou React ? Posez vos questions sur le forum communautaire et recevez des conseils précis de la communauté nigérienne.',
    icon: MessageSquare,
    highlight: 'Bienveillance et réactivité'
  }
];

interface Pillar {
  title: string;
  desc: string;
  icon: LucideIcon;
  badge: string;
}

const pillars: Pillar[] = [
  {
    title: 'Ateliers pratiques mensuels',
    desc: 'Des sessions concrètes de code sur machines réelles, avec connexion secourue à Niamey.',
    icon: Terminal,
    badge: '100 % pratique'
  },
  {
    title: 'Mentorat junior-senior',
    desc: 'Un binômage bienveillant pour accompagner chaque débutant ou étudiant vers son autonomie technique.',
    icon: Users,
    badge: 'Entraide bénévole'
  },
  {
    title: 'Projets open source locaux',
    desc: 'Conception de logiciels utiles pour le Sahel (AgriTech, santé hors ligne, éducation 3G) sur GitHub.',
    icon: Code2,
    badge: 'Impact Sahel'
  }
];

const workshopTopics = ['Git', 'Docker', 'Python', 'React', 'Linux'];

const stats = [
  { value: '180+', label: 'Informaticiens inscrits', sub: 'À Niamey, Zinder, Maradi et dans la diaspora' },
  { value: '100%', label: 'Ateliers gratuits', sub: 'Salles climatisées avec groupe secouru' },
  { value: '12+', label: 'Mentors et formateurs', sub: 'Développeurs et ingénieurs expérimentés' },
  { value: '0 FCFA', label: 'Frais d’adhésion', sub: 'Engagement 100 % bénévole et solidaire' }
];

const testimonials = [
  {
    quote:
      'Grâce aux ateliers Git et au parrainage de La Cellule, j’ai pu monter en compétence et contribuer à mes premiers projets backend.',
    author: 'Ousmane K.',
    role: 'Étudiant en Licence 3 Informatique',
    city: 'Niamey'
  },
  {
    quote: 'Enfin un cadre technique sérieux au Niger où seniors et débutants codent ensemble sans barrières universitaires.',
    author: 'Amina D.',
    role: 'Développeuse Frontend Junior',
    city: 'Zinder'
  },
  {
    quote:
      'Partager mon expérience de DevOps avec les jeunes de la communauté est un devoir pour bâtir notre souveraineté numérique.',
    author: 'Moussa A.',
    role: 'Ingénieur Cloud et Mentor',
    city: 'Niamey'
  }
];

const platformFaqs = [
  {
    q: 'Dois-je payer une cotisation pour assister aux ateliers ?',
    a: 'Non, jamais. L’adhésion à La Cellule Niger et l’ensemble des sessions en présentiel sont totalement gratuites et animées par des professionnels bénévoles.'
  },
  {
    q: 'Quel matériel dois-je apporter lors des sessions de code ?',
    a: 'Votre ordinateur portable si vous en possédez un. Si ce n’est pas le cas, des binômes sont systématiquement organisés sur place pour que chacun puisse pratiquer.'
  },
  {
    q: 'La plateforme fonctionne-t-elle avec une connexion 3G faible ?',
    a: 'Oui. Le site a été développé avec un budget de performance strict pour le Sahel : bundle léger (< 100 Ko), fiches en texte compressé et fonctionnement hors ligne via PWA.'
  },
  {
    q: 'Puis-je participer si je n’habite pas à Niamey ?',
    a: 'Absolument ! La Cellule dispose de membres actifs à Zinder, Maradi et Tahoua. Les ressources, le forum Fada Tech et les dépôts GitHub sont accessibles partout.'
  }
];

const navLinks = [
  { id: 'chiffres', label: 'Chiffres clés' },
  { id: 'fonctionnement', label: 'Comment ça marche' },
  { id: 'piliers', label: 'Ateliers et piliers' },
  { id: 'faq', label: 'FAQ' }
] as const;

const sectionIds = navLinks.map((link) => link.id);

/* ------------------------------------------------------------------ */
/* Styles partagés                                                     */
/* ------------------------------------------------------------------ */

const focusRing =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500';

const btnPrimary = `inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-blue-600/25 transition duration-200 hover:-translate-y-0.5 hover:bg-blue-700 hover:shadow-xl motion-reduce:transform-none ${focusRing}`;

const btnSecondary = `inline-flex items-center justify-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-bold text-slate-800 ring-1 ring-inset ring-slate-300 transition duration-200 hover:-translate-y-0.5 hover:bg-slate-50 hover:ring-slate-400 motion-reduce:transform-none ${focusRing}`;

const containerClass = 'mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8';

/* ------------------------------------------------------------------ */
/* Utilitaires et hooks                                                */
/* ------------------------------------------------------------------ */

const scrollToId = (id: string) => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.getElementById(id)?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
};

const scrollToTop = () => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
};

const initials = (name: string) =>
  name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .replace('.', '')
    .toUpperCase();

/** Vrai dès que la page a défilé (pour donner un fond à la barre de navigation). */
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

/** Section actuellement visible, pour surligner le lien correspondant dans la navigation. */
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
      {showTagline && <span className="hidden text-[11px] font-medium text-slate-500 sm:block">Communauté des informaticiens</span>}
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
      {/* Décor de fond du haut de page : se prolonge sous la barre de navigation */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[46rem] overflow-hidden">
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

          <nav className="hidden items-center gap-1 md:flex" aria-label="Sections de la page">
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

          <div className="hidden items-center gap-2 md:flex">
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
              S’inscrire
            </button>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((open) => !open)}
            className={`inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white/90 text-slate-700 shadow-sm transition hover:bg-slate-50 md:hidden ${focusRing}`}
            aria-label={mobileMenuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
            aria-expanded={mobileMenuOpen}
            aria-controls="landing-mobile-menu"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {mobileMenuOpen && (
          <div id="landing-mobile-menu" className="border-t border-slate-100 bg-white md:hidden">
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
                  S’inscrire
                </button>
              </div>
            </nav>
          </div>
        )}
      </header>

      {/* ================================ Hero ================================ */}
      <section className="relative z-10 pb-28 pt-10 sm:pb-36 sm:pt-16">
        <div className={`${containerClass} grid items-center gap-14 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10`}>
          <div className="space-y-7">
            <div className="inline-flex items-center gap-2.5 rounded-full bg-white/80 py-1.5 pl-3 pr-4 text-xs font-semibold text-slate-700 shadow-sm ring-1 ring-slate-200 animate-fade-in-up motion-reduce:animate-none">
              <FlagStripe />
              Communauté tech du Niger, gratuite et bénévole
            </div>

            <h1 className="text-4xl font-extrabold leading-[1.08] tracking-tight text-slate-900 animate-fade-in-up motion-reduce:animate-none sm:text-5xl lg:text-[3.5rem]">
              La plateforme d’émulation des développeurs et ingénieurs du Niger.
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-slate-600 animate-fade-in-up delay-100 motion-reduce:animate-none">
              Rejoignez gratuitement la communauté technique de référence au Sahel. Ateliers pratiques mensuels, mentorat
              personnalisé, fiches de révision hors ligne et projets open source.
            </p>

            <div className="flex flex-col gap-3 pt-1 animate-fade-in-up delay-200 motion-reduce:animate-none sm:flex-row">
              <button type="button" onClick={() => goToTab('register')} className={`${btnPrimary} group`}>
                <UserPlus className="h-4 w-4" aria-hidden="true" />
                Créer mon compte gratuit
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true" />
              </button>
              <button type="button" onClick={() => goToTab('login')} className={btnSecondary}>
                <LogIn className="h-4 w-4 text-blue-600" aria-hidden="true" />
                Déjà membre ? Se connecter
              </button>
            </div>

            <ul className="flex flex-col gap-2 pt-2 text-xs font-medium text-slate-600 animate-fade-in delay-300 motion-reduce:animate-none sm:flex-row sm:flex-wrap sm:gap-x-6">
              {[
                'Adhésion 100 % bénévole et gratuite',
                'Salles partenaires avec groupe électrogène',
                'Tous niveaux bienvenus, du débutant au senior'
              ].map((text) => (
                <li key={text} className="flex items-center gap-1.5">
                  <CheckCircle className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
                  {text}
                </li>
              ))}
            </ul>
          </div>

          {/* Fenêtre de code : illustration décorative */}
          <div className="relative mx-auto w-full max-w-md lg:max-w-none" aria-hidden="true">
            <div className="absolute -inset-4 rounded-[2rem] bg-gradient-to-tr from-blue-300/40 via-blue-100/20 to-transparent blur-2xl" />

            <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl shadow-blue-900/10">
              <div className="flex items-center gap-1.5 border-b border-slate-100 bg-slate-50 px-4 py-3">
                <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
                <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
                <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
                <span className="ml-3 text-[11px] font-medium text-slate-500">atelier-niamey</span>
              </div>
              <pre className="overflow-hidden p-5 font-mono text-[12.5px] leading-7 text-slate-700">
                <code>
                  <span className="block"><span className="text-blue-600">$</span> git clone la-cellule/atelier-git</span>
                  <span className="block text-slate-400">Clonage terminé.</span>
                  <span className="block"><span className="text-blue-600">$</span> git checkout -b ma-premiere-contribution</span>
                  <span className="block"><span className="text-blue-600">$</span> git push origin ma-premiere-contribution</span>
                  <span className="block text-emerald-600">✓ Contribution envoyée. Bienvenue !</span>
                </code>
              </pre>
            </div>

            <div className="absolute -right-2 -top-5 flex items-center gap-2.5 rounded-xl bg-white px-3.5 py-2.5 shadow-lg ring-1 ring-slate-200 animate-float-slow motion-reduce:animate-none sm:-right-5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                <Calendar className="h-4 w-4" />
              </span>
              <span>
                <span className="block text-xs font-bold text-slate-900">Ateliers mensuels</span>
                <span className="block text-[11px] text-slate-500">En présentiel à Niamey</span>
              </span>
            </div>

            <div className="absolute -bottom-6 -left-2 flex items-center gap-2.5 rounded-xl bg-white px-3.5 py-2.5 shadow-lg ring-1 ring-slate-200 sm:-left-6">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                <FileText className="h-4 w-4" />
              </span>
              <span>
                <span className="block text-xs font-bold text-slate-900">Fiches hors ligne</span>
                <span className="block text-[11px] text-slate-500">Moins de 50 Ko</span>
              </span>
            </div>
          </div>
        </div>
      </section>

      <main className="relative z-10 flex-1">
        {/* ============================ Chiffres clés ============================ */}
        <section id="chiffres" className="-mt-14 scroll-mt-24 sm:-mt-20">
          <div className={containerClass}>
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-700 via-blue-800 to-blue-950 px-6 py-10 shadow-2xl shadow-blue-900/25 sm:px-10">
              <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full bg-blue-400/20 blur-3xl" />
              <dl className="relative grid grid-cols-2 gap-x-6 gap-y-10 lg:grid-cols-4 lg:gap-x-0 lg:divide-x lg:divide-white/10">
                {stats.map((stat) => (
                  <div key={stat.label} className="flex flex-col gap-1 text-center lg:px-6">
                    <dd className="order-1 text-4xl font-extrabold tabular-nums tracking-tight text-white sm:text-5xl">{stat.value}</dd>
                    <dt className="order-2 mt-1 text-sm font-semibold text-blue-50">{stat.label}</dt>
                    <p className="order-3 hidden text-xs leading-snug text-blue-200 sm:block">{stat.sub}</p>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </section>

        {/* ========================== Comment ça marche ========================== */}
        <section id="fonctionnement" className="scroll-mt-24 py-20 sm:py-28">
          <div className={`${containerClass} grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16`}>
            <div className="lg:sticky lg:top-28 lg:self-start">
              <SectionHeading
                align="left"
                title="Comment fonctionne la plateforme La Cellule ?"
                description="De votre inscription gratuite jusqu’à la maîtrise concrète du code et l’insertion professionnelle : découvrez notre parcours étape par étape."
              />

              <div className="mt-8 rounded-2xl bg-gradient-to-br from-blue-600 to-blue-800 p-6 text-white shadow-xl shadow-blue-900/20">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15">
                  <Sparkles className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="mt-4 text-lg font-bold">Prêt à commencer l’expérience ?</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-blue-100">
                  L’inscription est immédiate. Connectez-vous dès maintenant pour configurer votre profil et rejoindre le réseau.
                </p>
                <button
                  type="button"
                  onClick={() => goToTab('register')}
                  className={`mt-5 w-full rounded-xl bg-white px-4 py-3 text-sm font-bold text-blue-700 transition hover:bg-blue-50 ${focusRing}`}
                >
                  Rejoindre La Cellule Niger
                </button>
              </div>
            </div>

            <ol className="space-y-8">
              {howItWorksSteps.map((step, index) => {
                const Icon = step.icon;
                const isLast = index === howItWorksSteps.length - 1;

                return (
                  <li key={step.title} className="relative flex gap-5">
                    {!isLast && (
                      <span
                        aria-hidden="true"
                        className="absolute -bottom-8 left-[1.375rem] top-12 w-px bg-gradient-to-b from-blue-300 to-blue-100"
                      />
                    )}
                    <span className="relative z-10 flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white text-blue-600 shadow-sm ring-1 ring-blue-200">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>

                    <div className="min-w-0 flex-1 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-shadow duration-200 hover:shadow-md">
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                        <span className="text-xs font-semibold text-blue-600">Étape {index + 1}</span>
                        <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold text-blue-700 ring-1 ring-inset ring-blue-100">
                          {step.badge}
                        </span>
                      </div>
                      <h3 className="mt-2 text-base font-bold text-slate-900">{step.title}</h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{step.desc}</p>
                      <p className="mt-3 flex items-center gap-2 text-xs font-semibold text-emerald-700">
                        <CheckCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                        {step.highlight}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>
        </section>

        {/* ================================ Piliers ================================ */}
        <section id="piliers" className="scroll-mt-24 bg-slate-50 py-20 sm:py-28">
          <div className={`${containerClass} space-y-12`}>
            <SectionHeading
              title="Un écosystème conçu pour faire émerger l’excellence tech locale"
              description="Une approche pragmatique adaptée aux défis de connectivité, d’énergie et de matériel au Sahel."
            />

            <div className="grid gap-5 lg:grid-cols-3 lg:grid-rows-2">
              {/* Pilier principal */}
              {(() => {
                const main = pillars[0];
                const MainIcon = main.icon;
                return (
                  <article className="relative flex flex-col overflow-hidden rounded-3xl bg-gradient-to-br from-blue-600 to-blue-800 p-7 text-white shadow-xl shadow-blue-900/15 lg:row-span-2">
                    <Terminal className="pointer-events-none absolute -bottom-8 -right-8 h-48 w-48 text-white/10" aria-hidden="true" />
                    <span className="inline-flex w-fit rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">{main.badge}</span>
                    <span className="mt-6 flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15">
                      <MainIcon className="h-6 w-6" aria-hidden="true" />
                    </span>
                    <h3 className="mt-5 text-2xl font-bold leading-snug">{main.title}</h3>
                    <p className="mt-3 text-sm leading-relaxed text-blue-100">{main.desc}</p>
                    <ul className="mt-5 flex flex-wrap gap-2">
                      {workshopTopics.map((topic) => (
                        <li key={topic} className="rounded-lg bg-white/10 px-2.5 py-1 text-xs font-medium ring-1 ring-inset ring-white/20">
                          {topic}
                        </li>
                      ))}
                    </ul>
                    <div className="mt-auto pt-8">
                      <button
                        type="button"
                        onClick={() => goToTab('register')}
                        className={`group inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-blue-700 transition hover:bg-blue-50 ${focusRing}`}
                      >
                        Participer
                        <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                      </button>
                    </div>
                  </article>
                );
              })()}

              {/* Piliers secondaires */}
              {pillars.slice(1).map((pillar) => {
                const Icon = pillar.icon;
                return (
                  <article
                    key={pillar.title}
                    className="group flex flex-col gap-5 rounded-3xl border border-slate-200 bg-white p-7 shadow-sm transition-shadow duration-200 hover:shadow-lg sm:flex-row sm:items-start lg:col-span-2"
                  >
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 ring-1 ring-blue-100 transition-colors group-hover:bg-blue-600 group-hover:text-white">
                      <Icon className="h-6 w-6" aria-hidden="true" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                        <h3 className="text-lg font-bold text-slate-900">{pillar.title}</h3>
                        <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold text-blue-700 ring-1 ring-inset ring-blue-100">
                          {pillar.badge}
                        </span>
                      </div>
                      <p className="mt-2 text-sm leading-relaxed text-slate-600">{pillar.desc}</p>
                      <button
                        type="button"
                        onClick={() => goToTab('register')}
                        className={`group/btn mt-4 inline-flex items-center gap-1 rounded text-sm font-bold text-blue-600 transition-colors hover:text-blue-800 ${focusRing}`}
                      >
                        Participer
                        <ChevronRight className="h-4 w-4 transition-transform group-hover/btn:translate-x-0.5" aria-hidden="true" />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* ============================== Témoignages ============================== */}
        <section className="py-20 sm:py-28">
          <div className={`${containerClass} space-y-12`}>
            <SectionHeading title="Ce que disent nos membres à travers le Niger" />

            <div className="grid gap-5 lg:grid-cols-5">
              {testimonials.map((t, index) => {
                const featured = index === 0;
                return (
                  <figure
                    key={t.author}
                    className={`flex flex-col justify-between gap-8 rounded-3xl p-7 sm:p-8 ${
                      featured
                        ? 'bg-blue-50/70 ring-1 ring-blue-100 lg:col-span-3 lg:row-span-2'
                        : 'border border-slate-200 bg-white shadow-sm lg:col-span-2'
                    }`}
                  >
                    <blockquote
                      className={
                        featured
                          ? 'border-l-4 border-blue-500 pl-5 text-lg font-medium leading-relaxed text-slate-900 sm:text-xl'
                          : 'text-sm leading-relaxed text-slate-700'
                      }
                    >
                      « {t.quote} »
                    </blockquote>
                    <figcaption className="flex items-center gap-3">
                      <span
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-blue-700 text-xs font-bold text-white"
                        aria-hidden="true"
                      >
                        {initials(t.author)}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-bold text-slate-900">{t.author}</span>
                        <span className="block text-xs text-slate-500">{t.role}</span>
                      </span>
                      <span className="rounded-lg bg-white px-2.5 py-1 text-[11px] font-semibold text-blue-700 ring-1 ring-slate-200">
                        {t.city}
                      </span>
                    </figcaption>
                  </figure>
                );
              })}
            </div>
          </div>
        </section>

        {/* ================================== FAQ ================================== */}
        <section id="faq" className="scroll-mt-24 bg-slate-50 py-20 sm:py-28">
          <div className="mx-auto w-full max-w-3xl space-y-10 px-4 sm:px-6 lg:px-8">
            <SectionHeading title="Tout comprendre sur La Cellule" />

            <div className="space-y-3">
              {platformFaqs.map((faq, index) => {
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
        <section className="py-20 sm:py-28">
          <div className={containerClass}>
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-700 via-blue-800 to-blue-950 px-6 py-14 text-center text-white shadow-2xl shadow-blue-900/25 sm:px-12 sm:py-16">
              <div aria-hidden="true" className="pointer-events-none absolute -left-20 -top-24 h-72 w-72 rounded-full bg-blue-400/20 blur-3xl" />
              <div aria-hidden="true" className="pointer-events-none absolute -bottom-24 -right-16 h-80 w-80 rounded-full bg-indigo-400/20 blur-3xl animate-float-slow motion-reduce:animate-none" />

              <div className="relative mx-auto max-w-2xl space-y-6">
                <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-xs font-semibold ring-1 ring-inset ring-white/20">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  Rejoignez l’aventure technologique nigérienne
                </div>

                <h2 className="text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">
                  Prêt à accélérer votre parcours dans l’informatique ?
                </h2>

                <p className="text-sm leading-relaxed text-blue-100 sm:text-base">
                  Créez votre profil en 1 minute. Accédez à l’agenda complet des ateliers, aux fiches de cours hors ligne et au
                  forum d’entraide Fada Tech dès l’ouverture officielle.
                </p>

                <div className="flex flex-col items-center justify-center gap-3 pt-2 sm:flex-row">
                  <button
                    type="button"
                    onClick={() => goToTab('register')}
                    className={`inline-flex w-full items-center justify-center gap-2 rounded-xl bg-white px-7 py-3 text-sm font-bold text-blue-700 shadow-lg transition duration-200 hover:-translate-y-0.5 hover:bg-blue-50 motion-reduce:transform-none sm:w-auto ${focusRing}`}
                  >
                    <UserPlus className="h-4 w-4" aria-hidden="true" />
                    Créer mon compte gratuitement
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
            <p className="text-sm leading-relaxed text-slate-500">
              Une communauté bénévole d’informaticiens du Niger : ateliers, mentorat et projets open source.
            </p>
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
              S’inscrire
            </button>
          </nav>
        </div>

        <div className="border-t border-slate-200">
          <div className={`${containerClass} flex items-center justify-between gap-4 py-4 text-xs text-slate-500`}>
            <span>© {new Date().getFullYear()} La Cellule Niger. Tous droits réservés.</span>
            <FlagStripe />
          </div>
        </div>
      </footer>
    </div>
  );
};