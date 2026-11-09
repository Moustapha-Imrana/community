import { apiClient } from '@/src/shared/lib/apiClient';
import type {
  ApiResponse,
  ApiWorkshopPollResponse,
  RequestOptions,
  WorkshopPollState,
} from '@/src/shared/types';

const mapPollState = (poll: ApiWorkshopPollResponse): WorkshopPollState => ({
  options: poll.options.map((option) => ({
    id: option.id,
    title: option.title,
    description: option.description,
    suggestedInstructor: option.suggested_instructor,
    votes: option.votes,
  })),
  hasVoted: poll.has_voted,
  votedOptionId: poll.voted_option_id,
});

export const pollService = {
  async getWorkshopPoll(options?: RequestOptions): Promise<ApiResponse<WorkshopPollState>> {
    const response = await apiClient.get<ApiWorkshopPollResponse>('/polls/workshop/', options);
    return {
      ...response,
      data: response.data ? mapPollState(response.data) : null,
    };
  },

  async voteForWorkshop(optionId: string): Promise<ApiResponse<WorkshopPollState>> {
    const response = await apiClient.post<ApiWorkshopPollResponse>('/polls/workshop/', {
      option_id: optionId,
    });
    return {
      ...response,
      data: response.data ? mapPollState(response.data) : null,
    };
  },

  submitTopicSuggestion(topic: string): Promise<ApiResponse<{ message: string }>> {
    return apiClient.post('/polls/workshop/suggestions/', { topic });
  },
};
