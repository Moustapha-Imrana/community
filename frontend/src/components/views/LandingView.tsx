import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  ArrowRight,
  Sparkles,
  Menu,
  X,
  CheckCircle,
  Users,
  Code2,
  Calendar,
  LogIn,
  UserPlus,
  ChevronRight,
  Terminal,
  HelpCircle,
  FileText,
  MessageSquare,
  ChevronDown
} from 'lucide-react';

export const LandingView: React.FC = () => {
  const { setActiveTab } = useApp();
  const [activeFaq, setActiveFaq] = useState<number | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
    setMobileMenuOpen(false);
  };

  const howItWorksSteps = [
    {
      step: '01',
      title: 'Création du Compte Membre',
      badge: '1 minute • 100% Gratuit',
      desc: 'Inscrivez-vous en renseignant votre prénom, nom, spécialité tech (Web, Mobile, DevOps, Étudiant...) et votre ville (Niamey, Zinder, Maradi...). Aucun frais n’est demandé.',
      icon: UserPlus,
      highlight: 'Accès instantané au portail'
    },
    {
      step: '02',
      title: 'Réservation de vos Places aux Ateliers',
      badge: 'En Présentiel à Niamey',
      desc: 'Consultez le calendrier des ateliers mensuels. Réservez votre place en 1 clic et recevez votre billet numérique officiel avec QR code et rappel iCal pour votre agenda.',
      icon: Calendar,
      highlight: 'Salles avec groupe électrogène'
    },
    {
      step: '03',
      title: 'Supports & Fiches Techniques Hors-Ligne',
      badge: '< 50 Ko • Éco 3G/4G',
      desc: 'Téléchargez les fiches de révision condensées au format Markdown. Conçues spécialement pour être conservées sur votre smartphone et révisées sans connexion internet.',
      icon: FileText,
      highlight: 'Zéro gaspillage de forfait mobile'
    },
    {
      step: '04',
      title: 'Projets Open Source & Parrainage de Code',
      badge: 'Git & GitHub Collaboratif',
      desc: 'Rejoignez des projets réels utiles au Niger (AgriTech, santé maternelle, éducation) en binôme avec des développeurs seniors pour enrichir votre CV.',
      icon: Code2,
      highlight: 'Apprentissage par la pratique réelle'
    },
    {
      step: '05',
      title: 'Entraide Technique sur la Fada Tech',
      badge: 'Questions & Réponses',
      desc: 'Bloqué sur un bug Python, Docker ou React ? Posez vos questions sur le forum communautaire et recevez des conseils précis de la communauté nigérienne.',
      icon: MessageSquare,
      highlight: 'Bienveillance & Réactivité'
    }
  ];

  const pillars = [
    {
      title: 'Ateliers Pratiques Mensuels',
      desc: 'Des sessions concrètes de code (Git, Docker, Python, React, Linux) sur machines réelles avec connexion secourue à Niamey.',
      icon: Terminal,
      badge: '100% Pratique'
    },
    {
      title: 'Mentorat Junior-Senior',
      desc: 'Un binômage bienveillant pour accompagner chaque débutant ou étudiant vers son autonomie technique.',
      icon: Users,
      badge: 'Entraide Bénévole'
    },
    {
      title: 'Projets Open Source Locaux',
      desc: 'Conception de logiciels utiles pour le Sahel (AgriTech, santé hors-ligne, éducation 3G) sur GitHub.',
      icon: Code2,
      badge: 'Impact Sahel'
    }
  ];

  const stats = [
    {
      value: '180+',
      label: 'Informaticiens Inscrits',
      sub: 'À Niamey, Zinder, Maradi et diaspora',
      highlight: true
    },
    {
      value: '100%',
      label: 'Ateliers Gratuits',
      sub: 'Salles climatisées avec groupe secouru',
      highlight: false
    },
    {
      value: '12+',
      label: 'Mentors & Formateurs',
      sub: 'Développeurs et ingénieurs expérimentés',
      highlight: true
    },
    {
      value: '0 FCFA',
      label: "Frais d'Adhésion",
      sub: 'Engagement 100% bénévole et solidaire',
      highlight: false
    }
  ];

  const testimonials = [
    {
      quote: 'Grâce aux ateliers Git et au parrainage de La Cellule, j’ai pu monter en compétence et contribuer à mes premiers projets backend.',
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
      quote: 'Partager mon expérience de DevOps avec les jeunes de la communauté est un devoir pour bâtir notre souveraineté numérique.',
      author: 'Moussa A.',
      role: 'Ingénieur Cloud & Mentor',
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
      a: 'Oui. Le site a été développé avec un budget de performance strict pour le Sahel : bundle léger (< 100 Ko), fiches en texte compressé et fonctionnement hors-ligne via PWA.'
    },
    {
      q: 'Puis-je participer si je n’habite pas à Niamey ?',
      a: 'Absolument ! La Cellule dispose de membres actifs à Zinder, Maradi et Tahoua. Les ressources, le forum Fada Tech et les dépôts GitHub sont accessibles partout.'
    }
  ];

  return (
    <div className="w-full bg-white animate-fade-in overflow-x-hidden min-h-screen flex flex-col">
      
      {/* ========================================================
          1. HERO SECTION AVEC NAVIGATION TOTALEMENT INTÉGRÉE
          (Fait 100% corps avec la page : zéro barre déposée, zéro coupure)
          ======================================================== */}
      <section className="relative overflow-hidden pt-6 sm:pt-8 pb-16 sm:pb-24 border-b border-slate-100 bg-gradient-to-b from-blue-50/70 via-white to-white w-full">
        
        {/* Floating animated ambient light orbs spanning the entire top canvas */}
        <div className="absolute top-2 left-1/4 w-80 h-80 bg-blue-400/15 rounded-full blur-3xl pointer-events-none animate-float-slow" />
        <div className="absolute top-16 right-1/4 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl pointer-events-none animate-float-slow-reverse" />
        <div className="absolute -bottom-10 left-1/2 -translate-x-1/2 w-96 h-96 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none" />

        {/* Seamless Navigation Row (Directly part of the page, matching container width, zero border) */}
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 mb-12 sm:mb-16 relative z-20">
          <div className="flex items-center justify-between">
            
            {/* Logo & Branding */}
            <div
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="flex items-center gap-3 cursor-pointer group select-none"
            >
              <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-xs group-hover:scale-105 group-hover:bg-blue-700 transition-all duration-300">
                <svg className="w-6 h-6 text-white" viewBox="0 0 100 100" fill="none">
                  <polygon points="50,15 85,32 85,68 50,85 15,68 15,32" stroke="white" strokeWidth="6" strokeLinejoin="round" />
                  <circle cx="50" cy="50" r="10" fill="white" />
                  <circle cx="50" cy="15" r="5" fill="white" />
                  <circle cx="85" cy="68" r="5" fill="white" />
                  <circle cx="15" cy="68" r="5" fill="white" />
                  <line x1="50" y1="50" x2="50" y2="15" stroke="white" strokeWidth="4" />
                  <line x1="50" y1="50" x2="85" y2="68" stroke="white" strokeWidth="4" />
                  <line x1="50" y1="50" x2="15" y2="68" stroke="white" strokeWidth="4" />
                </svg>
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="font-black text-base sm:text-lg tracking-tight text-slate-900 group-hover:text-blue-600 transition-colors">
                    LA CELLULE
                  </span>
                  <span className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded bg-blue-100/70 text-blue-700 border border-blue-200">
                    Niger
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 font-medium hidden sm:block">
                  Communauté des Informaticiens
                </p>
              </div>
            </div>

            {/* Seamless in-page smooth scroll links (Desktop) */}
            <nav className="hidden md:flex items-center gap-1 lg:gap-2">
              <button
                onClick={() => scrollToSection('chiffres')}
                className="px-3 py-1.5 text-xs font-semibold text-slate-600 hover:text-blue-600 hover:bg-white/70 rounded-lg transition"
              >
                Chiffres Clés
              </button>
              <button
                onClick={() => scrollToSection('fonctionnement')}
                className="px-3 py-1.5 text-xs font-semibold text-slate-600 hover:text-blue-600 hover:bg-white/70 rounded-lg transition"
              >
                Comment ça Marche
              </button>
              <button
                onClick={() => scrollToSection('piliers')}
                className="px-3 py-1.5 text-xs font-semibold text-slate-600 hover:text-blue-600 hover:bg-white/70 rounded-lg transition"
              >
                Ateliers & Piliers
              </button>
              <button
                onClick={() => scrollToSection('faq')}
                className="px-3 py-1.5 text-xs font-semibold text-slate-600 hover:text-blue-600 hover:bg-white/70 rounded-lg transition"
              >
                F.A.Q
              </button>
            </nav>

            {/* Action CTAs (Login & Register) */}
            <div className="hidden md:flex items-center gap-2">
              <button
                onClick={() => setActiveTab('login')}
                className="px-3 py-2 rounded-xl text-xs font-bold text-slate-700 hover:text-blue-600 hover:bg-white/80 transition-all duration-200 flex items-center gap-1.5 group cursor-pointer"
              >
                <LogIn className="w-3.5 h-3.5 text-blue-600 group-hover:-translate-x-0.5 transition-transform" />
                <span>Se Connecter</span>
              </button>
              <button
                onClick={() => setActiveTab('register')}
                className="px-3.5 sm:px-4 py-2 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-xs hover:shadow-md hover:scale-105 transition-all duration-200 flex items-center gap-1.5 cursor-pointer"
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>S'inscrire</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((open) => !open)}
              className="md:hidden inline-flex h-10 w-10 items-center justify-center rounded-xl border border-blue-100 bg-white/80 text-blue-700 shadow-sm transition hover:bg-blue-50"
              aria-label={mobileMenuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
              aria-expanded={mobileMenuOpen}
              aria-controls="landing-mobile-menu"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>

          {mobileMenuOpen && (
            <div id="landing-mobile-menu" className="mt-3 rounded-2xl border border-blue-100 bg-white p-3 shadow-lg md:hidden">
              <nav className="flex flex-col gap-1" aria-label="Navigation principale">
                {[
                  ['chiffres', 'Chiffres clés'],
                  ['fonctionnement', 'Comment ça marche'],
                  ['piliers', 'Ateliers & piliers'],
                  ['faq', 'F.A.Q']
                ].map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => scrollToSection(id)}
                    className="rounded-lg px-3 py-2.5 text-left text-sm font-semibold text-slate-700 transition hover:bg-blue-50 hover:text-blue-700"
                  >
                    {label}
                  </button>
                ))}
                <div className="mt-2 grid grid-cols-2 gap-2 border-t border-slate-100 pt-3">
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      setActiveTab('login');
                    }}
                    className="rounded-xl border border-blue-100 px-3 py-2.5 text-sm font-bold text-blue-700 transition hover:bg-blue-50"
                  >
                    Se connecter
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      setActiveTab('register');
                    }}
                    className="rounded-xl bg-blue-600 px-3 py-2.5 text-sm font-bold text-white transition hover:bg-blue-700"
                  >
                    S’inscrire
                  </button>
                </div>
              </nav>
            </div>
          )}
        </div>

        {/* Hero Content */}
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6 relative z-10">
            
            {/* Slogan with fade-in-up */}
            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-slate-900 tracking-tight leading-tight animate-fade-in-up">
              La plateforme d’émulation des{' '}
              <span className="text-blue-600 relative inline-block">
                développeurs & ingénieurs
              </span>{' '}
              du Niger.
            </h1>

            <p className="text-sm sm:text-base text-slate-600 leading-relaxed font-normal max-w-2xl mx-auto animate-fade-in-up delay-100">
              Rejoignez gratuitement la communauté technique de référence au Sahel. Ateliers pratiques mensuels, mentorat personnalisé, fiches de révision hors-ligne et projets open-source.
            </p>

            {/* Action CTAs */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-4 animate-fade-in-up delay-200">
              <button
                onClick={() => setActiveTab('register')}
                className="w-full sm:w-auto px-7 py-3.5 rounded-xl font-bold text-xs sm:text-sm bg-blue-600 hover:bg-blue-700 text-white shadow-xs hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 flex items-center justify-center gap-2 group cursor-pointer"
              >
                <UserPlus className="w-4 h-4" />
                <span>Créer mon Compte Gratuit</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1.5 transition-transform duration-200" />
              </button>

              <button
                onClick={() => setActiveTab('login')}
                className="w-full sm:w-auto px-6 py-3.5 rounded-xl font-bold text-xs sm:text-sm bg-white text-slate-800 border border-slate-300 hover:bg-slate-50 hover:border-slate-400 hover:-translate-y-0.5 transition-all duration-200 flex items-center justify-center gap-2 shadow-2xs cursor-pointer"
              >
                <LogIn className="w-4 h-4 text-blue-600" />
                <span>Déjà Membre ? Se Connecter</span>
              </button>
            </div>

            {/* Reassurance points */}
            <div className="pt-4 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-medium text-slate-500 animate-fade-in delay-300">
              <span className="flex items-center gap-1.5 hover:text-blue-600 transition-colors">
                <CheckCircle className="w-4 h-4 text-blue-600" />
                Adhésion 100% bénévole & gratuite
              </span>
              <span className="flex items-center gap-1.5 hover:text-blue-600 transition-colors">
                <CheckCircle className="w-4 h-4 text-blue-600" />
                Salles partenaires avec groupe électrogène
              </span>
              <span className="flex items-center gap-1.5 hover:text-blue-600 transition-colors">
                <CheckCircle className="w-4 h-4 text-blue-600" />
                Tous niveaux bienvenus (Débutant à Senior)
              </span>
            </div>

          </div>
        </section>

        {/* Main Sections Content */}
        <main className="flex-1 space-y-20 pb-20 pt-16 sm:pt-20">

        {/* ========================================================
            3. BANNIÈRE CHIFFRES CLÉS (ANIMÉE & VALEUR MISE EN AVANT)
            180+ Informaticiens Inscrits
            100% Ateliers Gratuits
            12+ Mentors & Formateurs
            0 FCFA Frais d'Adhésion
            ======================================================== */}
        <section id="chiffres" className="w-full scroll-mt-24">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 p-6 sm:p-8 rounded-3xl bg-slate-50 border border-slate-200 shadow-2xs hover:shadow-md transition-all duration-300">
              {stats.map((s, idx) => (
                <div
                  key={idx}
                  className={`text-center p-3 sm:p-4 group cursor-default transition-all duration-300 hover:-translate-y-1 ${
                    idx > 0 ? (idx % 2 === 0 ? 'border-l-0 lg:border-l border-slate-200' : 'border-l border-slate-200') : ''
                  }`}
                >
                  <div className={`text-3xl sm:text-4xl lg:text-5xl font-black font-mono tracking-tight group-hover:scale-105 transition-transform duration-300 ${
                    s.highlight ? 'text-blue-700' : 'text-slate-900'
                  }`}>
                    {s.value}
                  </div>
                  <div className="text-xs sm:text-sm font-bold text-slate-800 mt-1">
                    {s.label}
                  </div>
                  <div className="text-[11px] text-slate-500 hidden sm:block mt-0.5">
                    {s.sub}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ========================================================
            4. SECTION COMMENT ÇA FONCTIONNE (ÉTAPES ANIMÉES)
            ======================================================== */}
        <section id="fonctionnement" className="w-full scroll-mt-24">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
            <div className="text-center max-w-2xl mx-auto space-y-2">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-bold uppercase tracking-wider">
                Guide d'Utilisation
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                Comment fonctionne la plateforme La Cellule ?
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                De votre inscription gratuite jusqu’à la maîtrise concrète du code et l'insertion professionnelle : découvrez notre parcours étape par étape.
              </p>
            </div>

            {/* Steps Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {howItWorksSteps.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <div
                    key={idx}
                    className="p-6 rounded-3xl bg-white border border-slate-200 hover:border-blue-400 hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300 flex flex-col justify-between space-y-4 group cursor-default"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="w-9 h-9 rounded-xl bg-blue-600 text-white font-mono font-black text-xs flex items-center justify-center shadow-xs group-hover:scale-110 group-hover:bg-blue-700 transition-all duration-300">
                          {item.step}
                        </span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200 group-hover:bg-blue-100 transition-colors">
                          {item.badge}
                        </span>
                      </div>

                      <h3 className="font-bold text-sm sm:text-base text-slate-900 leading-snug group-hover:text-blue-600 transition-colors">
                        {item.title}
                      </h3>

                      <p className="text-xs text-slate-600 leading-relaxed">
                        {item.desc}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-slate-100 flex items-center gap-2 text-[11px] font-bold text-blue-700">
                      <CheckCircle className="w-4 h-4 text-blue-600 shrink-0 group-hover:scale-110 transition-transform" />
                      <span>{item.highlight}</span>
                    </div>
                  </div>
                );
              })}

              {/* 6th Card : Call to action directly */}
              <div className="p-6 rounded-3xl bg-gradient-to-br from-blue-600 to-blue-800 text-white shadow-md hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300 flex flex-col justify-between space-y-6 group">
                <div className="space-y-3">
                  <div className="w-9 h-9 rounded-xl bg-white/20 backdrop-blur-xs flex items-center justify-center text-white group-hover:scale-110 transition-transform">
                    <Sparkles className="w-5 h-5" />
                  </div>
                  <h3 className="font-bold text-lg sm:text-xl text-white">
                    Prêt à commencer l'expérience ?
                  </h3>
                  <p className="text-xs text-blue-100 leading-relaxed">
                    L'inscription est immédiate. Connectez-vous dès maintenant pour configurer votre profil et rejoindre le réseau.
                  </p>
                </div>

                <button
                  onClick={() => setActiveTab('register')}
                  className="w-full py-3 rounded-xl bg-white text-blue-700 hover:bg-blue-50 hover:shadow-md font-bold text-xs transition shadow-xs text-center hover:scale-102 cursor-pointer"
                >
                  Rejoindre La Cellule Niger
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* ========================================================
            5. LES 3 PILIERS (ATELIERS, MENTORAT, OPEN SOURCE)
            ======================================================== */}
        <section id="piliers" className="w-full scroll-mt-24">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
            <div className="text-center max-w-2xl mx-auto space-y-2">
              <div className="text-xs font-bold uppercase tracking-wider text-blue-600">
                Pourquoi Rejoindre La Cellule ?
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
                Un écosystème conçu pour faire émerger l'excellence tech locale
              </h2>
              <p className="text-xs sm:text-sm text-slate-500">
                Une approche pragmatique adaptée aux défis de connectivité, d'énergie et de matériel au Sahel.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {pillars.map((p, idx) => {
                const Icon = p.icon;
                return (
                  <div
                    key={idx}
                    className="p-6 rounded-3xl bg-white border border-slate-200 hover:border-blue-400 hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300 flex flex-col justify-between space-y-4 group cursor-default"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="w-9 h-9 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600 group-hover:scale-110 group-hover:bg-blue-600 group-hover:text-white transition-all duration-300">
                          <Icon className="w-4 h-4" />
                        </div>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                          {p.badge}
                        </span>
                      </div>
                      <h3 className="font-bold text-base text-slate-900 group-hover:text-blue-600 transition-colors">
                        {p.title}
                      </h3>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        {p.desc}
                      </p>
                    </div>

                    <button
                      onClick={() => setActiveTab('register')}
                      className="text-xs font-bold text-blue-600 hover:text-blue-800 flex items-center gap-1 pt-2 border-t border-slate-100 group/btn cursor-pointer"
                    >
                      <span>Participer</span>
                      <ChevronRight className="w-3.5 h-3.5 group-hover/btn:translate-x-1 transition-transform" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ========================================================
            6. FOIRE AUX QUESTIONS (F.A.Q INTERACTIVE)
            ======================================================== */}
        <section id="faq" className="w-full scroll-mt-24">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
            <div className="text-center max-w-2xl mx-auto space-y-1">
              <span className="text-xs font-bold uppercase tracking-wider text-blue-600">
                Foire Aux Questions
              </span>
              <h3 className="text-xl sm:text-2xl font-bold text-slate-900">
                Tout comprendre sur La Cellule
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {platformFaqs.map((faq, i) => {
                const isExpanded = activeFaq === i;
                return (
                  <div
                    key={i}
                    onClick={() => setActiveFaq(isExpanded ? null : i)}
                    className="p-5 sm:p-6 rounded-2xl bg-slate-50 border border-slate-200 hover:border-blue-300 hover:bg-white hover:shadow-md transition-all duration-300 space-y-2 cursor-pointer group"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="font-bold text-sm text-slate-900 flex items-start gap-2 group-hover:text-blue-600 transition-colors">
                        <HelpCircle className="w-4 h-4 text-blue-600 shrink-0 mt-0.5 group-hover:scale-110 transition-transform" />
                        <span>{faq.q}</span>
                      </h4>
                      <ChevronDown className={`w-4 h-4 text-slate-400 group-hover:text-blue-600 shrink-0 transition-transform duration-200 ${
                        isExpanded ? 'rotate-180 text-blue-600' : ''
                      }`} />
                    </div>
                    <p className={`text-xs text-slate-600 leading-relaxed pl-6 transition-all duration-200 ${
                      isExpanded ? 'block animate-step-slide' : 'block sm:line-clamp-2'
                    }`}>
                      {faq.a}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ========================================================
            7. TÉMOIGNAGES DES MEMBRES
            ======================================================== */}
        <section className="w-full">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
            <div className="text-center max-w-2xl mx-auto space-y-1">
              <span className="text-xs font-bold uppercase tracking-wider text-blue-600">
                Témoignages
              </span>
              <h3 className="text-xl sm:text-2xl font-bold text-slate-900">
                Ce que disent nos membres à travers le Niger
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {testimonials.map((t, i) => (
                <div
                  key={i}
                  className="p-6 rounded-3xl bg-slate-50 border border-slate-200 hover:border-blue-300 hover:bg-white hover:shadow-md hover:-translate-y-1 transition-all duration-300 space-y-4 shadow-2xs flex flex-col justify-between group cursor-default"
                >
                  <p className="text-xs sm:text-sm text-slate-700 italic leading-relaxed group-hover:text-slate-900 transition-colors">
                    « {t.quote} »
                  </p>
                  <div className="flex items-center justify-between border-t border-slate-200/80 pt-3 text-xs">
                    <div>
                      <div className="font-bold text-slate-900">{t.author}</div>
                      <div className="text-[11px] text-slate-500">{t.role}</div>
                    </div>
                    <span className="px-2 py-0.5 rounded bg-white text-[11px] font-semibold text-blue-700 border border-slate-200 group-hover:border-blue-300 transition-colors">
                      {t.city}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ========================================================
            8. BANNIÈRE FINALE AVEC ANIMATION AURA
            ======================================================== */}
        <section className="w-full">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="rounded-3xl bg-gradient-to-br from-slate-900 via-slate-900 to-blue-950 text-white p-8 sm:p-12 text-center space-y-6 shadow-xl relative overflow-hidden">
              {/* Ambient animated aura */}
              <div className="absolute -right-20 -bottom-20 w-80 h-80 bg-blue-600/20 rounded-full blur-3xl pointer-events-none animate-float-slow" />
              
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-blue-600 text-white text-xs font-bold shadow-xs">
                <Sparkles className="w-3.5 h-3.5 animate-spin-slow" />
                <span>Rejoignez l'aventure technologique nigérienne</span>
              </div>

              <h2 className="text-2xl sm:text-4xl font-black text-white max-w-2xl mx-auto leading-tight">
                Prêt à accélérer votre parcours dans l'informatique ?
              </h2>

              <p className="text-xs sm:text-sm text-slate-300 max-w-xl mx-auto leading-relaxed">
                Créez votre profil en 1 minute. Accédez à l'agenda complet des ateliers, aux fiches de cours hors-ligne et au forum d'entraide Fada Tech dès l'ouverture officielle.
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2 relative z-10">
                <button
                  onClick={() => setActiveTab('register')}
                  className="w-full sm:w-auto px-8 py-3.5 rounded-xl font-bold text-xs bg-blue-600 hover:bg-blue-700 text-white shadow-xs hover:shadow-lg hover:scale-105 transition-all duration-200 cursor-pointer"
                >
                  Créer mon Compte Gratuitement
                </button>
                <button
                  onClick={() => setActiveTab('login')}
                  className="w-full sm:w-auto px-7 py-3.5 rounded-xl font-bold text-xs bg-slate-800 text-white hover:bg-slate-700 border border-slate-700 hover:scale-105 transition-all duration-200 cursor-pointer"
                >
                  Se Connecter
                </button>
              </div>
            </div>
          </div>
        </section>

      </main>

    </div>
  );
};
