import { apiClient } from '../lib/apiClient';
import type {
  ApiResponse,
  ApiTrainingPathStep,
  ApiTrainingResource,
  RequestOptions,
  TrainingPathStep,
  TrainingResource,
} from '../types';

const mapTrainingResource = (resource: ApiTrainingResource): TrainingResource => ({
  id: resource.id,
  title: resource.title,
  category: resource.category,
  level: resource.level,
  summary: resource.summary,
  contentMarkdown: resource.contentMarkdown,
  durationMinutes: resource.durationMinutes,
  instructor: resource.instructor,
  downloadSizeKb: resource.downloadSizeKb,
  tags: resource.tags,
});

export const trainingService = {
  async getResources(options?: RequestOptions): Promise<ApiResponse<TrainingResource[]>> {
    const response = await apiClient.getFirstPageList<ApiTrainingResource>(
      '/trainings/resources/',
      options
    );
    return {
      ...response,
      data: response.data?.map(mapTrainingResource) ?? null,
    };
  },

  async getResource(
    resourceId: string,
    options?: RequestOptions
  ): Promise<ApiResponse<TrainingResource>> {
    const response = await apiClient.get<ApiTrainingResource>(
      `/trainings/resources/${encodeURIComponent(resourceId)}/`,
      options
    );
    return {
      ...response,
      data: response.data ? mapTrainingResource(response.data) : null,
    };
  },

  async getLearningPath(options?: RequestOptions): Promise<ApiResponse<TrainingPathStep[]>> {
    const response = await apiClient.getFirstPageList<ApiTrainingPathStep>(
      '/trainings/learning-path/',
      options
    );
    return {
      ...response,
      data: response.data ?? null,
    };
  },
};
