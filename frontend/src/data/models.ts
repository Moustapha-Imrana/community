export type UserRole = 'visitor' | 'member' | 'mentor' | 'founder' | 'admin';
export type MemberStatus = 'pending' | 'active' | 'suspended' | 'mentor';

export interface UserProfile {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  city: string;
  title: string;
  bio: string;
  skills: string[];
  githubUrl?: string;
  linkedinUrl?: string;
  role: UserRole;
  status: MemberStatus;
  isInTalentDirectory: boolean;
  joinedAt: string;
  avatarUrl?: string;
  completedSteps: {
    registered: boolean;
    validated: boolean;
    firstWorkshopAttended: boolean;
    firstProjectSubmitted: boolean;
    mentorRole: boolean;
  };
}

export type EventCategory = 'workshop' | 'conference' | 'hackathon' | 'networking' | 'training';

export interface EventSpeaker {
  name: string;
  role: string;
  companyOrSchool: string;
}

export interface CommunityEvent {
  id: string;
  title: string;
  poleId: number;
  poleName: string;
  category: EventCategory;
  summary: string;
  description: string;
  location: string;
  city: string;
  date: string;
  time: string;
  duration: string;
  maxAttendees: number;
  currentAttendees: number;
  waitingListCount: number;
  isOnline: boolean;
  meetingLink?: string;
  speakers: EventSpeaker[];
  prerequisites: string[];
  materialsProvided: string[];
  isFeatured?: boolean;
}

export type EventRegistrationStatus = 'confirmed' | 'waiting' | 'cancelled';

export interface EventRegistration {
  id: string;
  eventId: string;
  userId: string;
  userName: string;
  userEmail: string;
  userPhone: string;
  registeredAt: string;
  status: EventRegistrationStatus;
  attended: boolean;
  ticketCode: string;
}

export interface TrainingResource {
  id: string;
  title: string;
  category: 'linux' | 'git' | 'web' | 'python' | 'devops' | 'mobile';
  level: 'Débutant' | 'Intermédiaire' | 'Avancé';
  summary: string;
  contentMarkdown: string;
  durationMinutes: number;
  instructor: string;
  downloadSizeKb: number;
  tags: string[];
}

export interface CommunityProject {
  id: string;
  title: string;
  slug: string;
  tagline: string;
  description: string;
  category: 'SahelTech' | 'AgriTech' | 'Santé' | 'Éducation' | 'OpenSource';
  status: 'Idée' | 'En cours' | 'Prototype' | 'En production';
  githubUrl: string;
  demoUrl?: string;
  techStack: string[];
  contributorsCount: number;
  leads: string[];
  needsContributors: boolean;
  seekingSkills: string[];
}

export interface Partner {
  id: string;
  name: string;
  type: 'Entreprise' | 'Université / École' | 'Institution' | 'Espace Coworking';
  city: string;
  logo: string;
  description: string;
  supportedPoles: string[];
  website?: string;
  status: 'confirmed' | 'in_discussion';
}

export interface NewsArticle {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  author: string;
  authorRole: string;
  publishedAt: string;
  readTime: string;
  category: 'Annonce' | 'Compte-rendu' | 'Portrait' | 'Tutoriel';
  tags: string[];
}

export interface WorkshopBudget {
  venueRentFcta: number;
  internet4GDataFcfa: number;
  generatorFuelFcfa: number;
  printBadgesAndSheetsFcfa: number;
  refreshmentsAndWaterFcfa: number;
  miscellaneousFcfa: number;
  expectedAttendees: number;
}

export interface ForumQuestion {
  id: string;
  title: string;
  authorName: string;
  authorCity: string;
  authorRole: string;
  date: string;
  content: string;
  answersCount: number;
  upvotes: number;
  isResolved: boolean;
  tags: string[];
}

export interface ForumAnswer {
  id: string;
  questionId: string;
  authorId: string;
  authorName: string;
  content: string;
  createdAt: string;
  updatedAt?: string;
  upvotes: number;
  isAccepted: boolean;
}

export interface WorkshopPollOption {
  id: string;
  title: string;
  description: string;
  suggestedInstructor: string;
  votes: number;
}

export interface WorkshopPollVote {
  id: string;
  optionId: string;
  userId: string;
  votedAt: string;
}

export interface Pole {
  id: number;
  name: string;
  description: string;
  leadUserIds: string[];
  isActive: boolean;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: 'new' | 'in_progress' | 'resolved';
  createdAt: string;
}

export interface CommunityNotification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'event' | 'membership' | 'forum' | 'project' | 'system';
  relatedEntityId?: string;
  isRead: boolean;
  createdAt: string;
}

export interface CertificateData {
  eventTitle: string;
  attendeeName: string;
  date: string;
  ticketCode: string;
}
