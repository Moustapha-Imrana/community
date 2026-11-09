import { apiClient } from '@/src/shared/lib/apiClient';
import type {
  ApiForumAnswer,
  ApiForumQuestion,
  ApiPage,
  ApiResponse,
  ForumAnswer,
  ForumQuestion,
  RequestOptions,
} from '@/src/shared/types';

const mapQuestion = (question: ApiForumQuestion): ForumQuestion => ({
  id: question.id,
  title: question.title,
  content: question.content,
  tags: question.tags,
  authorName: question.author_name,
  authorCity: question.author_city,
  authorRole: question.author_role,
  date: new Date(question.created_at).toLocaleDateString('fr-FR'),
  answersCount: question.answers_count,
  upvotes: question.upvotes,
  isResolved: false,
  hasVoted: question.has_voted,
});

const mapAnswer = (answer: ApiForumAnswer): ForumAnswer => ({
  id: answer.id,
  questionId: answer.question,
  parentId: answer.parent,
  authorId: answer.author_id,
  authorName: answer.author_name,
  content: answer.content,
  createdAt: answer.created_at,
  upvotes: answer.upvotes,
  isAccepted: answer.is_accepted,
});

export const forumService = {
  async getQuestionsPage(
    page: number,
    options?: RequestOptions
  ): Promise<ApiResponse<ApiPage<ForumQuestion>>> {
    const response = await apiClient.getPage<ApiForumQuestion>(
      `/forum/questions/?page=${page}`,
      options
    );
    return {
      ...response,
      data: response.data
        ? { ...response.data, results: response.data.results.map(mapQuestion) }
        : null,
    };
  },

  async createQuestion(payload: {
    title: string;
    content: string;
    tags: string[];
  }): Promise<ApiResponse<ForumQuestion>> {
    const response = await apiClient.post<ApiForumQuestion>('/forum/questions/', payload);
    return {
      ...response,
      data: response.data ? mapQuestion(response.data) : null,
    };
  },

  async toggleQuestionVote(questionId: string): Promise<ApiResponse<ForumQuestion>> {
    const response = await apiClient.post<ApiForumQuestion>(
      `/forum/questions/${questionId}/vote/`
    );
    return {
      ...response,
      data: response.data ? mapQuestion(response.data) : null,
    };
  },

  async getAnswers(
    questionId: string,
    options?: RequestOptions
  ): Promise<ApiResponse<ForumAnswer[]>> {
    const response = await apiClient.getAllPages<ApiForumAnswer>(
      `/forum/questions/${questionId}/answers/`,
      options
    );
    return {
      ...response,
      data: response.data?.map(mapAnswer) ?? null,
    };
  },

  async createAnswer(
    questionId: string,
    content: string,
    parentId: string | null = null
  ): Promise<ApiResponse<ForumAnswer>> {
    const response = await apiClient.post<ApiForumAnswer>(
      `/forum/questions/${questionId}/answers/`,
      { content, parent: parentId }
    );
    return {
      ...response,
      data: response.data ? mapAnswer(response.data) : null,
    };
  },
};