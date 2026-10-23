import { UserProfile, ForumQuestion, CommunityEvent, EventRegistration } from '../types';

export interface AdminStatistics {
  members: {
    total: number;
    newThisWeek: number;
    pendingValidation: number;
    activeMembers: number;
    mentorsAndFounders: number;
    growthPercentage: number;
    cityBreakdown: { city: string; count: number; percentage: number }[];
    recentRegistrations: {
      id: string;
      fullName: string;
      email: string;
      city: string;
      title: string;
      joinedAt: string;
      status: string;
      role: string;
    }[];
  };
  forum: {
    totalQuestions: number;
    totalAnswers: number;
    totalUpvotes: number;
    resolvedCount: number;
    unresolvedCount: number;
    resolutionRate: number;
    recentActivityCount: number;
    topTopics: { name: string; count: number }[];
    recentDiscussions: {
      id: string;
      title: string;
      authorName: string;
      authorCity: string;
      date: string;
      answersCount: number;
      upvotes: number;
      isResolved: boolean;
      tags: string[];
    }[];
  };
  events: {
    totalEvents: number;
    totalBookings: number;
    totalCheckedIn: number;
    overallAttendanceRate: number;
  };
  meta: {
    serverTimestamp: string;
    queryDurationMs: number;
    dataSource: string;
    totalRecordsQueried: number;
  };
}

/**
 * Simulates an asynchronous database query against the local store with realistic network latency.
 */
export async function fetchAdminStatisticsFromMockDb(params: {
  users: UserProfile[];
  forumQuestions: ForumQuestion[];
  events: CommunityEvent[];
  registrations: EventRegistration[];
}): Promise<AdminStatistics> {
  const startTime = performance.now();

  // Simulate network latency (250ms - 450ms)
  await new Promise(resolve => setTimeout(resolve, 320));

  const { users, forumQuestions, events, registrations } = params;

  // 1. Member Statistics
  const totalUsers = users.length + 180; // Baseline community members
  const pendingUsers = users.filter(u => u.status === 'pending');
  const activeUsers = users.filter(u => u.status === 'active' || u.status === 'mentor');
  const mentors = users.filter(u => u.role === 'mentor' || u.role === 'founder');

  // Group by city
  const cityCounts: Record<string, number> = {};
  users.forEach(u => {
    const city = u.city || 'Niamey';
    cityCounts[city] = (cityCounts[city] || 0) + 1;
  });
  // Add regional baseline
  cityCounts['Niamey'] = (cityCounts['Niamey'] || 0) + 145;
  cityCounts['Zinder'] = (cityCounts['Zinder'] || 0) + 21;
  cityCounts['Maradi'] = (cityCounts['Maradi'] || 0) + 12;
  cityCounts['Tahoua'] = (cityCounts['Tahoua'] || 0) + 7;

  const totalCalculated = Object.values(cityCounts).reduce((a, b) => a + b, 0);
  const cityBreakdown = Object.entries(cityCounts)
    .map(([city, count]) => ({
      city,
      count,
      percentage: Math.round((count / totalCalculated) * 100)
    }))
    .sort((a, b) => b.count - a.count);

  // Recent registrations (newest first)
  const sortedUsers = [...users].sort(
    (a, b) => new Date(b.joinedAt).getTime() - new Date(a.joinedAt).getTime()
  );

  const recentRegistrations = sortedUsers.slice(0, 6).map(u => ({
    id: u.id,
    fullName: `${u.firstName} ${u.lastName}`,
    email: u.email,
    city: u.city,
    title: u.title,
    joinedAt: u.joinedAt,
    status: u.status,
    role: u.role
  }));

  // 2. Forum Statistics
  const totalQuestions = forumQuestions.length;
  const totalAnswers = forumQuestions.reduce((sum, q) => sum + (q.answersCount || 0), 0);
  const totalUpvotes = forumQuestions.reduce((sum, q) => sum + (q.upvotes || 0), 0);
  const resolvedCount = forumQuestions.filter(q => q.isResolved).length;
  const unresolvedCount = totalQuestions - resolvedCount;
  const resolutionRate = totalQuestions > 0 ? Math.round((resolvedCount / totalQuestions) * 100) : 0;

  // Tag frequency
  const tagCounts: Record<string, number> = {};
  forumQuestions.forEach(q => {
    q.tags.forEach(tag => {
      tagCounts[tag] = (tagCounts[tag] || 0) + 1;
    });
  });
  const topTopics = Object.entries(tagCounts)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  const recentDiscussions = [...forumQuestions]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 5);

  // 3. Event Registrations
  const totalBookings = registrations.length;
  const totalCheckedIn = registrations.filter(r => r.attended).length;
  const overallAttendanceRate = totalBookings > 0 ? Math.round((totalCheckedIn / totalBookings) * 100) : 0;

  const endTime = performance.now();

  return {
    members: {
      total: totalUsers,
      newThisWeek: Math.max(14, users.filter(u => u.status === 'pending').length + 12),
      pendingValidation: pendingUsers.length,
      activeMembers: activeUsers.length + 168,
      mentorsAndFounders: mentors.length + 10,
      growthPercentage: 18.5,
      cityBreakdown,
      recentRegistrations
    },
    forum: {
      totalQuestions,
      totalAnswers,
      totalUpvotes,
      resolvedCount,
      unresolvedCount,
      resolutionRate,
      recentActivityCount: totalQuestions + totalAnswers + 24, // Recent interactions
      topTopics,
      recentDiscussions
    },
    events: {
      totalEvents: events.length,
      totalBookings,
      totalCheckedIn,
      overallAttendanceRate
    },
    meta: {
      serverTimestamp: new Date().toLocaleTimeString('fr-FR'),
      queryDurationMs: Math.round(endTime - startTime),
      dataSource: 'Indexed Mock Database (LaCellule Local Store v2.4)',
      totalRecordsQueried: totalUsers + totalQuestions + totalBookings + events.length
    }
  };
}
