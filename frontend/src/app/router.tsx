import React, { lazy, Suspense } from 'react';
import { createBrowserRouter } from 'react-router-dom';
import { AppShell } from './AppShell';
import { AppProvider } from './providers/AppContext';
import { ToastProvider } from '../shared/context/ToastContext';
import { ErrorBoundary } from '../shared/components/ErrorBoundary';
import { LandingView } from '../features/home/LandingView';
import { LoginView } from '../features/auth/LoginView';
import { RegisterView } from '../features/auth/RegisterView';
import { AuthProvider, ProtectedRoute } from '../features/auth';
import { UiProvider } from './providers/UiContext';
import { developmentFeatures } from './routes';

const AboutView = lazy(() =>
  import('../features/static/AboutView').then(({ AboutView }) => ({
    default: AboutView,
  }))
);
const GithubCallbackView = lazy(() =>
  import('../features/auth/GithubCallbackView').then(({ GithubCallbackView }) => ({
    default: GithubCallbackView,
  }))
);
const ChallengeView = lazy(() =>
  import('../features/static/ChallengeView').then(({ ChallengeView }) => ({
    default: ChallengeView,
  }))
);
const GalleryView = lazy(() =>
  import('../features/static/GalleryView').then(({ GalleryView }) => ({
    default: GalleryView,
  }))
);
const MessagesView = lazy(() =>
  import('../features/static/MessagesView').then(({ MessagesView }) => ({
    default: MessagesView,
  }))
);
const DevelopmentView = lazy(() =>
  import('../features/static/DevelopmentView').then(({ DevelopmentView }) => ({
    default: DevelopmentView,
  }))
);
const JoinView = lazy(() =>
  import('../features/members/JoinView').then(({ JoinView }) => ({
    default: JoinView,
  }))
);
const PolesView = lazy(() =>
  import('../features/static/PolesView').then(({ PolesView }) => ({
    default: PolesView,
  }))
);
const HomeView = lazy(() =>
  import('../features/home/HomeView').then(({ HomeView }) => ({
    default: HomeView,
  }))
);
const ContactView = lazy(() =>
  import('../features/static/ContactView').then(({ ContactView }) => ({
    default: ContactView,
  }))
);
const DataSimulatorView = lazy(() =>
  import('../features/static/DataSimulatorView').then(({ DataSimulatorView }) => ({
    default: DataSimulatorView,
  }))
);
const EventsView = lazy(() =>
  import('../features/events/EventsView').then(({ EventsView }) => ({
    default: EventsView,
  }))
);
const ForumView = lazy(() =>
  import('../features/forum/ForumView').then(({ ForumView }) => ({
    default: ForumView,
  }))
);
const MemberSpaceView = lazy(() =>
  import('../features/members/MemberSpaceView').then(({ MemberSpaceView }) => ({
    default: MemberSpaceView,
  }))
);
const NewsView = lazy(() =>
  import('../features/news/NewsView').then(({ NewsView }) => ({
    default: NewsView,
  }))
);
const PartnersView = lazy(() =>
  import('../features/partners/PartnersView').then(({ PartnersView }) => ({
    default: PartnersView,
  }))
);
const PollView = lazy(() =>
  import('../features/polls/PollView').then(({ PollView }) => ({
    default: PollView,
  }))
);
const ProjectsView = lazy(() =>
  import('../features/projects/ProjectsView').then(({ ProjectsView }) => ({
    default: ProjectsView,
  }))
);
const TalentsView = lazy(() =>
  import('../features/members/TalentsView').then(({ TalentsView }) => ({
    default: TalentsView,
  }))
);
const TrainingsView = lazy(() =>
  import('../features/trainings/TrainingsView').then(({ TrainingsView }) => ({
    default: TrainingsView,
  }))
);
const NotFoundView = lazy(() =>
  import('../app/NotFoundView').then(({ NotFoundView }) => ({
    default: NotFoundView,
  }))
);

const routeElement = (view: React.ReactNode, label: string) => (
  <ErrorBoundary label={label}>
    <Suspense fallback={<div className="p-8 text-center" role="status">Chargement...</div>}>
      {view}
    </Suspense>
  </ErrorBoundary>
);

const AppProviders: React.FC = () => (
  <ToastProvider>
    <AuthProvider>
      <UiProvider>
        <AppProvider>
          <AppShell />
        </AppProvider>
      </UiProvider>
    </AuthProvider>
  </ToastProvider>
);

export const router = createBrowserRouter([
  {
    element: <AppProviders />,
    children: [
      { index: true, element: routeElement(<LandingView />, 'Accueil') },
      { path: 'login', element: routeElement(<LoginView />, 'Connexion') },
      { path: 'register', element: routeElement(<RegisterView />, 'Inscription') },
      { path: 'about', element: routeElement(<AboutView />, 'À propos') },
      {
        path: 'auth/github/callback',
        element: routeElement(<GithubCallbackView />, 'Connexion GitHub'),
      },
      {
        element: <ProtectedRoute />,
        children: [
          { path: 'home', element: routeElement(<HomeView />, 'Tableau de bord') },
          { path: 'poles', element: routeElement(<PolesView />, 'Pôles') },
          { path: 'events', element: routeElement(<EventsView />, 'Événements') },
          { path: 'trainings', element: routeElement(<TrainingsView />, 'Formations') },
          { path: 'talents', element: routeElement(<TalentsView />, 'Talents') },
          { path: 'projects', element: routeElement(<ProjectsView />, 'Projets') },
          { path: 'partners', element: routeElement(<PartnersView />, 'Partenaires') },
          { path: 'news', element: routeElement(<NewsView />, 'Actualités') },
          { path: 'contact', element: routeElement(<ContactView />, 'Contact') },
          { path: 'join', element: routeElement(<JoinView />, 'Adhésion') },
          { path: 'member', element: routeElement(<MemberSpaceView />, 'Espace membre') },
          { path: 'forum', element: routeElement(<ForumView />, 'Forum') },
          { path: 'forum/:id', element: routeElement(<ForumView />, 'Discussion') },
          { path: 'poll', element: routeElement(<PollView />, 'Sondage') },
          { path: 'simulator', element: routeElement(<DataSimulatorView />, 'Simulateur') },
          { path: 'challenge', element: routeElement(<ChallengeView />, 'Défi') },
          { path: 'messages', element: routeElement(<MessagesView />, 'Messages') },
          { path: 'gallery', element: routeElement(<GalleryView />, 'Galerie') },
          ...developmentFeatures.map(({ id, title }) => ({
            path: id,
            element: routeElement(<DevelopmentView title={title} />, title),
          })),
        ],
      },
      { path: '*', element: routeElement(<NotFoundView />, 'Page introuvable') },
    ],
  },
]);
