import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Sidebar } from './components/layout/Sidebar';
import { Topbar } from './components/layout/Topbar';
import { Toast } from './components/common/Toast';
import { SearchModal } from './components/modals/SearchModal';
import { CertificateModal } from './components/modals/CertificateModal';

import { LandingView } from './components/views/LandingView';
import { LoginView } from './components/views/LoginView';
import { RegisterView } from './components/views/RegisterView';
import { HomeView } from './components/views/HomeView';
import { AboutView } from './components/views/AboutView';
import { PolesView } from './components/views/PolesView';
import { EventsView } from './components/views/EventsView';
import { TrainingsView } from './components/views/TrainingsView';
import { TalentsView } from './components/views/TalentsView';
import { ProjectsView } from './components/views/ProjectsView';
import { PartnersView } from './components/views/PartnersView';
import { NewsView } from './components/views/NewsView';
import { ContactView } from './components/views/ContactView';
import { JoinView } from './components/views/JoinView';
import { MemberSpaceView } from './components/views/MemberSpaceView';
import { ForumView } from './components/views/ForumView';
import { PollView } from './components/views/PollView';
import { DataSimulatorView } from './components/views/DataSimulatorView';
import { ChallengeView } from './components/views/ChallengeView';
import { MessagesView } from './components/views/MessagesView';
import { GalleryView } from './components/views/GalleryView';
import { GithubCallbackView } from './components/views/GithubCallbackView';

const MainContent: React.FC = () => {
  const { activeTab, isAuthenticated } = useApp();

  if (window.location.pathname === '/auth/github/callback') {
    return <GithubCallbackView />;
  }

  // Visitors only have access to public pages.
  if (!isAuthenticated) {
    if (activeTab === 'login') return <LoginView />;
    if (activeTab === 'register') return <RegisterView />;
    if (activeTab === 'about') return <AboutView />;
    return <LandingView />;
  }

  // When user is authenticated: full access to the entire site platform
  return (
    <main className="flex w-full min-w-0 flex-1 flex-col bg-white">
      {activeTab === 'landing' && <LandingView />}
      {activeTab === 'login' && <LoginView />}
      {activeTab === 'register' && <RegisterView />}
      {activeTab === 'dashboard' && <HomeView />}
      {activeTab === 'home' && <HomeView />}
      {activeTab === 'about' && <AboutView />}
      {activeTab === 'poles' && <PolesView />}
      {activeTab === 'events' && <EventsView />}
      {activeTab === 'trainings' && <TrainingsView />}
      {activeTab === 'talents' && <TalentsView />}
      {activeTab === 'projects' && <ProjectsView />}
      {activeTab === 'partners' && <PartnersView />}
      {activeTab === 'news' && <NewsView />}
      {activeTab === 'contact' && <ContactView />}
      {activeTab === 'join' && <JoinView />}
      {activeTab === 'member' && <MemberSpaceView />}
      {activeTab === 'forum' && <ForumView />}
      {activeTab === 'poll' && <PollView />}
      {activeTab === 'simulator' && <DataSimulatorView />}
      {activeTab === 'challenge' && <ChallengeView />}
      {activeTab === 'messages' && <MessagesView />}
      {activeTab === 'gallery' && <GalleryView />}
    </main>
  );
};

const AppShell: React.FC = () => {
  const { activeTab, isAuthenticated, isLoading } = useApp();
  const showSidebar = !['landing', 'login', 'register'].includes(activeTab);
  const [sidebarOpen, setSidebarOpen] = React.useState(false);

  if (isLoading) {
    return (
      <div
        className="flex min-h-dvh items-center justify-center bg-white text-sm text-slate-600"
        role="status"
        aria-live="polite"
      >
        Restauration de votre session...
      </div>
    );
  }

  return (
    <div className="flex min-h-dvh w-full bg-white text-slate-900 transition-colors">
      {showSidebar && (
        <Sidebar
          isOpen={sidebarOpen}
          onOpen={() => setSidebarOpen(true)}
          onClose={() => setSidebarOpen(false)}
        />
      )}
      <div className="flex min-h-dvh min-w-0 flex-1 flex-col">
        {showSidebar && isAuthenticated && (
          <Topbar onMenuClick={() => setSidebarOpen(true)} />
        )}
        <div className="flex w-full min-w-0 flex-1 flex-col">
          <MainContent />
        </div>
      </div>
      <Toast />
      <SearchModal />
      <CertificateModal />
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
}
