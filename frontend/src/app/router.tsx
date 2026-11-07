import React, { lazy, Suspense } from 'react';
import { createBrowserRouter } from 'react-router-dom';
import { AppShell } from './AppShell';
import { ProtectedRoute } from './ProtectedRoute';
import { AppProvider } from '../context/AppContext';
import { AuthProvider } from '../context/AuthContext';
import { ToastProvider } from '../context/ToastContext';
import { UiProvider } from '../context/UiContext';
import { ErrorBoundary } from '../components/common/ErrorBoundary';
import { LandingView } from '../components/views/LandingView';
import { LoginView } from '../components/views/LoginView';
import { RegisterView } from '../components/views/RegisterView';

const AboutView = lazy(() =>
  import('../components/views/AboutView').then(({ AboutView }) => ({
    default: AboutView,
  }))
);
const GithubCallbackView = lazy(() =>
  import('../components/views/GithubCallbackView').then(({ GithubCallbackView }) => ({
    default: GithubCallbackView,
  }))
);
const ChallengeView = lazy(() =>
  import('../components/views/ChallengeView').then(({ ChallengeView }) => ({
    default: ChallengeView,
  }))
);
const GalleryView = lazy(() =>
  import('../components/views/GalleryView').then(({ GalleryView }) => ({
    default: GalleryView,
  }))
);
const MessagesView = lazy(() =>
  import('../components/views/MessagesView').then(({ MessagesView }) => ({
    default: MessagesView,
  }))
);
const JoinView = lazy(() =>
  import('../components/views/JoinView').then(({ JoinView }) => ({
    default: JoinView,
  }))
);
const PolesView = lazy(() =>
  import('../components/views/PolesView').then(({ PolesView }) => ({
    default: PolesView,
  }))
);
const HomeView = lazy(() =>
  import('../components/views/HomeView').then(({ HomeView }) => ({
    default: HomeView,
  }))
);
const ContactView = lazy(() =>
  import('../components/views/ContactView').then(({ ContactView }) => ({
    default: ContactView,
  }))
);
const DataSimulatorView = lazy(() =>
  import('../components/views/DataSimulatorView').then(({ DataSimulatorView }) => ({
    default: DataSimulatorView,
  }))
);
const EventsView = lazy(() =>
  import('../components/views/EventsView').then(({ EventsView }) => ({
    default: EventsView,
  }))
);
const ForumView = lazy(() =>
  import('../components/views/ForumView').then(({ ForumView }) => ({
    default: ForumView,
  }))
);
const MemberSpaceView = lazy(() =>
  import('../components/views/MemberSpaceView').then(({ MemberSpaceView }) => ({
    default: MemberSpaceView,
  }))
);
const NewsView = lazy(() =>
  import('../components/views/NewsView').then(({ NewsView }) => ({
    default: NewsView,
  }))
);
const PartnersView = lazy(() =>
  import('../components/views/PartnersView').then(({ PartnersView }) => ({
    default: PartnersView,
  }))
);
const PollView = lazy(() =>
  import('../components/views/PollView').then(({ PollView }) => ({
    default: PollView,
  }))
);
const ProjectsView = lazy(() =>
  import('../components/views/ProjectsView').then(({ ProjectsView }) => ({
    default: ProjectsView,
  }))
);
const TalentsView = lazy(() =>
  import('../components/views/TalentsView').then(({ TalentsView }) => ({
    default: TalentsView,
  }))
);
const TrainingsView = lazy(() =>
  import('../components/views/TrainingsView').then(({ TrainingsView }) => ({
    default: TrainingsView,
  }))
);
const NotFoundView = lazy(() =>
  import('../components/views/NotFoundView').then(({ NotFoundView }) => ({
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
        ],
      },
      { path: '*', element: routeElement(<NotFoundView />, 'Page introuvable') },
    ],
  },
]);
