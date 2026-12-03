export type UserRole = 'visitor' | 'member' | 'mentor' | 'founder';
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
  category: string;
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
  contentMarkdown?: string;
  durationMinutes: number;
  instructor: string;
  downloadSizeKb: number;
  tags: string[];
}

export interface TrainingPathStep {
  step: number;
  title: string;
  desc: string;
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
  logo: string | null;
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
  content?: string;
  author: string;
  authorRole: string;
  publishedAt: string;
  readTime: string;
  category: 'Annonce' | 'Compte-rendu' | 'Portrait' | 'Tutoriel';
  tags: string[];
  coverImage?: string | null;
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
  hasVoted?: boolean;
}

export interface ForumAnswer {
  id: string;
  questionId: string;
  parentId: string | null;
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

export interface ApiResponse<T = any> {
  code: number;
  message: string;
  data: T | null;
}

export interface ApiPage<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export interface RequestOptions {
  signal?: AbortSignal;
}

export interface User {
  id: string;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  title: string;
  city: string;
  phone: string;
  agree_terms: boolean;
  bio: string;
  github_url: string;
  linkedin_url: string;
  website: string;
  skills: string;
  avatar: string | null;
  is_mentor: boolean;
  talent_directory_consent: boolean;
}

export interface TalentDirectoryUser {
  id: string;
  first_name: string;
  last_name: string;
  title: string;
  city: string;
  phone: string;
  bio: string;
  github_url: string;
  linkedin_url: string;
  website: string;
  skills: string;
  avatar: string | null;
  is_mentor: boolean;
}

export interface TalentContactPayload {
  subject: string;
  message: string;
}

export interface AuthResponse {
  access: string;
  refresh: string;
  user: User;
  created?: boolean;
}

export interface GoogleLoginResponse {
  access?: string;
  refresh?: string;
  user?: User;
  created?: boolean;
  password_setup_required?: boolean;
}

export interface RegisterPayload {
  first_name: string;
  last_name: string;
  email: string;
  password: string;
  title: string;
  city: string;
  phone?: string;
  agree_terms: boolean;
}

export interface LoginPayload {
  email?: string;
  username?: string;
  password: string;
}

export interface ApiCommunityEvent {
  id_event: string;
  title: string;
  pole_id: number;
  pole_name: string;
  category: string;
  summary: string;
  description: string;
  prerequisites?: string | null;
  materials_provided?: string | null;
  location: string;
  city: string;
  date: string;
  time: string;
  duration: string;
  max_attendees: number;
  current_attendees: number;
  waiting_list_count: number;
  is_online: boolean;
  meeting_link?: string | null;
  is_featured: boolean;
}

export interface EventRegistrationPayload {
  name: string;
  email: string;
  phone?: string;
}

export interface MyEventRegistration {
  id: string;
  event: string;
  event_detail?: ApiCommunityEvent;
  name: string;
  email: string;
  phone: string;
  created_at: string;
}

export interface ApiCommunityProject {
  id: string;
  created_by?: string;
  created_by_username?: string;
  title: string;
  slug: string;
  tagline: string;
  description: string;
  category: string;
  status: string;
  githubUrl?: string;
  demoUrl?: string;
  techStack: string[];
  leads: string[];
  seekingSkills: string[];
  contributorsCount: number;
  needsContributors: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface ProjectPayload {
  title: string;
  slug: string;
  tagline: string;
  description: string;
  category: string;
  status: string;
  githubUrl?: string;
  demoUrl?: string;
  techStack?: string[];
  leads?: string[];
  seekingSkills?: string[];
  contributorsCount?: number;
  needsContributors?: boolean;
}

export interface ProjectFilters {
  category?: string;
  status?: string;
  search?: string;
  needsContributors?: boolean;
}

export interface ProjectContribution {
  id: string;
  project: string;
  project_title?: string;
  user?: string;
  username?: string;
  status: 'pending' | 'accepted' | 'rejected';
  message?: string;
  created_at?: string;
}

export interface ApiCommunityNotification {
  id: string;
  title: string;
  message: string;
  target_tab: 'events' | 'forum' | 'projects' | 'trainings' | 'news' | 'partners' | 'poll';
  created_at: string;
  is_read: boolean;
}

export interface UpdateProfilePayload {
  first_name?: string;
  last_name?: string;
  email?: string;
  title?: string;
  city?: string;
  phone?: string;
  bio?: string;
  github_url?: string;
  linkedin_url?: string;
  website?: string;
  skills?: string;
  is_mentor?: boolean;
  talent_directory_consent?: boolean;
}

export interface ChangePasswordPayload {
  old_password: string;
  new_password: string;
}

export interface ChangePasswordResponse {
  message: string;
  access: string;
  refresh: string;
}

export interface MembershipRequestPayload {
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  city: string;
  status_category: string;
  title: string;
  skills: string;
  availability: string;
  motivation: string;
  talent_directory_consent: boolean;
  accepts_charter: boolean;
}

export interface PartnerProposalPayload {
  organization: string;
  partner_type: Partner['type'];
  city: string;
  public_description: string;
  website: string;
  contact_name: string;
  contact_email: string;
  support_type: string;
  details: string;
  logo: File | null;
}

export interface PartnerProposal {
  id: string;
  organization: string;
  created_at: string;
}

export interface WorkshopPollState {
  options: WorkshopPollOption[];
  hasVoted: boolean;
  votedOptionId: string | null;
}

export interface ApiWorkshopPollOption {
  id: string;
  title: string;
  description: string;
  suggested_instructor: string;
  votes: number;
}

export interface ApiWorkshopPollResponse {
  options: ApiWorkshopPollOption[];
  has_voted: boolean;
  voted_option_id: string | null;
}

export interface ApiForumQuestion {
  id: string;
  title: string;
  content: string;
  tags: string[];
  created_at: string;
  author_name: string;
  author_city: string;
  author_role: string;
  answers_count: number;
  upvotes: number;
  has_voted: boolean;
}

export interface ApiForumAnswer {
  id: string;
  question: string;
  parent: string | null;
  author_id: string;
  author_name: string;
  content: string;
  created_at: string;
  upvotes: number;
  is_accepted: boolean;
}

export interface ApiTrainingResource {
  id: string;
  title: string;
  category: TrainingResource['category'];
  level: TrainingResource['level'];
  summary: string;
  contentMarkdown?: string;
  durationMinutes: number;
  instructor: string;
  downloadSizeKb: number;
  tags: string[];
}

export interface ApiTrainingPathStep {
  step: number;
  title: string;
  desc: string;
  tags: string[];
}

export interface ToastMessage {
  message: string;
  type: 'success' | 'error' | 'info';
}
