import { ApiResponse, apiClient } from '../lib/apiClient';
import { TrainingPathStep, TrainingResource } from '../data/models';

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
  async getResources(): Promise<ApiResponse<TrainingResource[]>> {
    const response = await apiClient.get<TrainingResourceResponse[]>(
      '/trainings/resources/'
    );
    return {
      ...response,
      data: response.data?.map(mapTrainingResource) ?? null,
    };
  },

  async getResource(resourceId: string): Promise<ApiResponse<TrainingResource>> {
    const response = await apiClient.get<TrainingResourceResponse>(
      `/trainings/resources/${encodeURIComponent(resourceId)}/`
    );
    return {
      ...response,
      data: response.data ? mapTrainingResource(response.data) : null,
    };
  },

  async getLearningPath(): Promise<ApiResponse<TrainingPathStep[]>> {
    const response = await apiClient.get<TrainingPathStepResponse[]>(
      '/trainings/learning-path/'
    );
    return {
      ...response,
      data: response.data ?? null,
    };
  },
};
