import { ApiResponse, apiClient, RequestOptions } from '../lib/apiClient';
import { TrainingPathStep, TrainingResource } from '../types';

interface TrainingResourceResponse {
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

interface TrainingPathStepResponse {
  step: number;
  title: string;
  desc: string;
  tags: string[];
}

const mapTrainingResource = (resource: TrainingResourceResponse): TrainingResource => ({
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
    const response = await apiClient.getList<TrainingResourceResponse>(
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
    const response = await apiClient.get<TrainingResourceResponse>(
      `/trainings/resources/${encodeURIComponent(resourceId)}/`,
      options
    );
    return {
      ...response,
      data: response.data ? mapTrainingResource(response.data) : null,
    };
  },

  async getLearningPath(options?: RequestOptions): Promise<ApiResponse<TrainingPathStep[]>> {
    const response = await apiClient.getList<TrainingPathStepResponse>(
      '/trainings/learning-path/',
      options
    );
    return {
      ...response,
      data: response.data ?? null,
    };
  },
};
