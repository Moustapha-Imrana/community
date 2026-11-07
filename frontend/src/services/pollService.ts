import { ApiResponse, apiClient, RequestOptions } from '../lib/apiClient';
import { WorkshopPollOption } from '../types';

interface WorkshopPollOptionResponse {
  id: string;
  title: string;
  description: string;
  suggested_instructor: string;
  votes: number;
}

interface WorkshopPollResponse {
  options: WorkshopPollOptionResponse[];
  has_voted: boolean;
  voted_option_id: string | null;
}

export interface WorkshopPollState {
  options: WorkshopPollOption[];
  hasVoted: boolean;
  votedOptionId: string | null;
}

const mapPollState = (poll: WorkshopPollResponse): WorkshopPollState => ({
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
    const response = await apiClient.get<WorkshopPollResponse>('/polls/workshop/', options);
    return {
      ...response,
      data: response.data ? mapPollState(response.data) : null,
    };
  },

  async voteForWorkshop(optionId: string): Promise<ApiResponse<WorkshopPollState>> {
    const response = await apiClient.post<WorkshopPollResponse>('/polls/workshop/', {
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
